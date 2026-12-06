import { useEffect, useRef, type RefObject } from "react";
import { keyAction, normalizeWheelDelta, scrollerCanMove, WheelGesture } from "@/lib/gesture";

/** How long the page must have been still before a stroke counts as a new one (a snap animation is still moving). */
const AT_REST_MS = 220;
/** A section entered within this long after the visitor's own wheel stroke or key was reached by scrolling. */
const OWN_INPUT_MS = 1200;

/**
 * Scrolling walks a home section's products before the page moves on (Madeleine, 3 Dec 2026: "if you land on Engage
 * and scroll, rather than scrolling directly to Educate it would scroll through all of the applications").
 *
 * While the section `ref` covers the screen and the page is at rest, one wheel stroke, Page Down, Space or Arrow Down
 * shows the next product, and the same keys up show the previous one. At the last product (or the first, going up) the
 * stroke is left to the browser, so the page scrolls on and nobody is held in a section. A stroke is one gesture: the
 * WheelGesture in gesture.ts tells a deliberate swipe from a trackpad's inertia, so one flick moves one product.
 *
 * A section reached by scrolling down starts at its first product, and one reached by scrolling up at its last, so a
 * second trip down the page shows every product again. A section opened by a link keeps the product the link names.
 *
 * Touch is left alone: on a phone the products are tabs to tap and a swipe scrolls the page, as on any phone page.
 */
export function useScrollThrough(
  ref: RefObject<HTMLElement | null>,
  active: number,
  count: number,
  show: (index: number) => void,
) {
  const latest = useRef({ active, count, show });
  latest.current = { active, count, show };

  useEffect(() => {
    let lastScroll = -Infinity;
    let lastOwnInput = -Infinity;
    /** The way the visitor's own last stroke or key went. The page's own movement cannot tell: a snap can overshoot
     *  the section and settle back the other way. */
    let ownDir: 1 | -1 = 1;
    let wasCovering = false;

    /** True while the section fills the screen under the fixed header (at its top, its bottom, or anywhere between). */
    const covering = () => {
      const el = ref.current;
      if (!el) return false;
      const snapTop = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const box = el.getBoundingClientRect();
      return box.top <= snapTop + 8 && box.bottom >= window.innerHeight - 8;
    };
    const settled = () =>
      document.body.dataset.dialog !== "open" && performance.now() - lastScroll > AT_REST_MS && covering();
    /** The section takes a step in `dir` only while it is the screen and has a product that way. */
    const canTake = (dir: 1 | -1) => {
      const { active, count } = latest.current;
      return settled() && (dir > 0 ? active < count - 1 : active > 0);
    };
    const take = (dir: 1 | -1) => {
      const { active, show } = latest.current;
      show(active + dir);
    };

    // Entering by scrolling: the first product when coming down, the last when coming up.
    const onScroll = () => {
      lastScroll = performance.now();
      const now = covering();
      if (now && !wasCovering && performance.now() - lastOwnInput < OWN_INPUT_MS) {
        const { active, count, show } = latest.current;
        const entry = ownDir > 0 ? 0 : count - 1;
        if (entry !== active) show(entry);
      }
      wasCovering = now;
    };

    /** A list or box inside the section that can still scroll this way keeps the stroke. */
    const innerCanMove = (target: EventTarget | null, dir: number) => {
      for (let el = target instanceof Element ? target : null; el && el !== ref.current; el = el.parentElement) {
        if (el.scrollHeight <= el.clientHeight + 2) continue;
        const overflow = getComputedStyle(el).overflowY;
        if ((overflow === "auto" || overflow === "scroll") && scrollerCanMove(el, dir)) return true;
      }
      return false;
    };

    const wheel = new WheelGesture();
    const onWheel = (event: WheelEvent) => {
      // Pinch zoom and sideways strokes belong to the browser.
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const delta = normalizeWheelDelta(event.deltaY, event.deltaMode, window.innerHeight);
      if (!delta) return;
      lastOwnInput = performance.now();
      const dir = delta > 0 ? 1 : -1;
      ownDir = dir;
      // In the gesture's terms the page "can scroll" (and keeps the stroke) unless this section can take the step.
      const decision = wheel.next(delta, event.timeStamp, innerCanMove(event.target, dir) || !canTake(dir));
      if (decision.kind === "native") return;
      event.preventDefault();
      if (decision.kind === "step" && canTake(decision.direction)) take(decision.direction);
    };

    const onKey = (event: KeyboardEvent) => {
      // A widget that used the key (the tab row's own arrows, a slider) keeps it.
      if (event.defaultPrevented) return;
      const el = event.target as HTMLElement | null;
      const tag = el?.tagName ?? "";
      const editable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(el?.isContentEditable);
      const role = el?.getAttribute?.("role") ?? "";
      const activator = tag === "BUTTON" || tag === "A" || tag === "SUMMARY" || role === "button" || role === "tab" || role === "link";
      const action = keyAction(event, { editable, activator });
      if (action !== "next" && action !== "prev") return;
      lastOwnInput = performance.now();
      const dir = action === "next" ? 1 : -1;
      ownDir = dir;
      if (!canTake(dir)) return;
      event.preventDefault();
      take(dir);
    };

    wasCovering = covering();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [ref]);
}
