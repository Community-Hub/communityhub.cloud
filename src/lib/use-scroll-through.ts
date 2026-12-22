import { useEffect, useRef, type RefObject } from "react";
import { keyAction, normalizeWheelDelta, scrollerCanMove, WheelGesture } from "@/lib/gesture";

/** A screen may be this much taller than the window (its own bottom padding) and still count as fitting. */
const FITS_PX = 48;
/** A move that has not arrived by now was interrupted (a link, the scroll bar). */
const MOVE_MS = 1500;

type Walker = { active: number; count: number; show: (index: number) => void };
/** The home sections that hold several products, by their element. */
const walkers = new Map<Element, RefObject<Walker>>();

/**
 * Lets scrolling walk a home section's products before the page moves on (Madeleine, 3 Dec 2026: "if you land on Engage
 * and scroll, rather than scrolling directly to Educate it would scroll through all of the applications").
 * The strokes themselves are read by useDeckStrokes, once for the whole page.
 */
export function useScrollThrough(ref: RefObject<HTMLElement | null>, active: number, count: number, show: (index: number) => void) {
  const latest = useRef<Walker>({ active, count, show });
  latest.current = { active, count, show };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    walkers.set(el, latest);
    return () => {
      walkers.delete(el);
    };
  }, [ref]);
}

/**
 * One stroke, one stop, for the home page: a wheel or trackpad stroke, Page Down, Space or Arrow Down shows the next
 * product of the section on screen, or, after its last product, the next section. The same upwards.
 *
 * The page owns every stroke from its first event. It used to leave the strokes between sections to the browser, and a
 * trackpad flick keeps sending movement for about a second after the fingers lift: that carried the page past products
 * and whole sections, and a browser does not let a page stop a stroke once it has let it begin.
 *
 * A section reached going down starts at its first product, and one reached going up at its last. A section opened by a
 * link keeps the product the link names. A box inside the page that can still scroll keeps the stroke.
 *
 * Touch is left alone: on a phone the products are tabs to tap and a swipe scrolls the page, as on any phone page.
 */
export function useDeckStrokes(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    /** The move under way, and the one stroke made during it, answered on arrival. */
    let move: { top: number; until: number } | null = null;
    let waiting: 1 | -1 | 0 = 0;

    /** Every stop with the scroll positions it covers: one for a section that fits, a range for a taller one. */
    const stops = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      const header = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      const at = (n: number) => Math.min(max, Math.max(0, Math.round(n)));
      const pages = Array.from(ref.current?.querySelectorAll<HTMLElement>(".page") ?? []).map((el) => {
        const box = el.getBoundingClientRect();
        const start = at(box.top + window.scrollY - header);
        const end = at(box.bottom + window.scrollY - window.innerHeight);
        return { el: el as Element | null, start, end: end - start > FITS_PX ? end : start };
      });
      // The footer: the very end of the page.
      if (pages.length && max - pages[pages.length - 1].end > 8) pages.push({ el: null, start: max, end: max });
      return pages;
    };
    const locate = () => {
      const list = stops();
      const y = window.scrollY;
      const away = (s: (typeof list)[number]) => Math.max(s.start - y, y - s.end, 0);
      let index = 0;
      list.forEach((s, n) => {
        if (away(s) < away(list[index])) index = n;
      });
      return { list, index, y };
    };
    const scrollTo = (top: number) => {
      if (Math.abs(window.scrollY - top) < 2) return;
      move = { top, until: performance.now() + MOVE_MS };
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top, behavior: still ? "instant" : "smooth" });
    };
    /** Ends a move that has arrived and answers the stroke made during it. Every input asks this first: a trailing
     *  wheel event can notice the arrival before the scroll event does. */
    const settle = () => {
      if (!move) return;
      const arrived = Math.abs(window.scrollY - move.top) < 4;
      if (!arrived && performance.now() <= move.until) return;
      const dir = waiting;
      move = null;
      waiting = 0;
      if (arrived && dir) step(dir);
    };

    /** False at the very top and bottom of the page, where the stroke is the browser's. */
    const canStep = (dir: 1 | -1) => {
      if (move) return true;
      const { list, index, y } = locate();
      const stop = list[index];
      if (!stop) return false;
      const walker = stop.el && walkers.get(stop.el)?.current;
      if (walker && (dir > 0 ? walker.active < walker.count - 1 : walker.active > 0)) return true;
      return Boolean(list[index + dir]) || (dir > 0 ? stop.end - y > 2 : y - stop.start > 2);
    };
    const step = (dir: 1 | -1) => {
      if (move) {
        waiting = dir;
        return;
      }
      const { list, index, y } = locate();
      const stop = list[index];
      if (!stop) return;
      const walker = stop.el && walkers.get(stop.el)?.current;
      const product = walker ? walker.active + dir : -1;
      if (walker && product >= 0 && product < walker.count) {
        walker.show(product);
        // Caught slightly off its place (a link or the scroll bar was still moving the page): settle it.
        scrollTo(Math.min(stop.end, Math.max(stop.start, y)));
        return;
      }
      // The rest of a section taller than the window comes before the next one.
      const rest = dir > 0 ? stop.end - y : y - stop.start;
      if (stop.end > stop.start && rest > 8) {
        scrollTo(y + dir * Math.min(rest, window.innerHeight * 0.8));
        return;
      }
      const next = list[index + dir];
      if (!next) return;
      const entered = next.el && walkers.get(next.el)?.current;
      if (entered) {
        const entry = dir > 0 ? 0 : entered.count - 1;
        if (entry !== entered.active) entered.show(entry);
      }
      scrollTo(dir > 0 ? next.start : next.end);
    };

    /** A list or box under the pointer that can still scroll this way, or that never hands its strokes on, keeps them. */
    const innerKeeps = (target: EventTarget | null, dir: number) => {
      for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement) {
        if (el.scrollHeight <= el.clientHeight + 2) continue;
        const style = getComputedStyle(el);
        if (style.overflowY !== "auto" && style.overflowY !== "scroll") continue;
        if (style.overscrollBehaviorY !== "auto" || scrollerCanMove(el, dir)) return true;
      }
      return false;
    };
    const dialogOpen = () => document.body.dataset.dialog === "open";

    const wheel = new WheelGesture();
    const onWheel = (event: WheelEvent) => {
      // Pinch zoom and sideways strokes belong to the browser.
      if (event.ctrlKey || event.defaultPrevented || dialogOpen()) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const delta = normalizeWheelDelta(event.deltaY, event.deltaMode, window.innerHeight);
      if (!delta) return;
      const dir = delta > 0 ? 1 : -1;
      settle();
      const decision = wheel.next(delta, event.timeStamp, innerKeeps(event.target, dir) || !canStep(dir));
      if (decision.kind === "native") return;
      if (event.cancelable) event.preventDefault();
      if (decision.kind === "step") step(decision.direction);
    };

    const onKey = (event: KeyboardEvent) => {
      // A widget that used the key (the tab row's own arrows, a slider) keeps it.
      if (event.defaultPrevented || dialogOpen()) return;
      const el = event.target as HTMLElement | null;
      const tag = el?.tagName ?? "";
      const editable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(el?.isContentEditable);
      const role = el?.getAttribute?.("role") ?? "";
      const activator = tag === "BUTTON" || tag === "A" || tag === "SUMMARY" || role === "button" || role === "tab" || role === "link";
      const action = keyAction(event, { editable, activator });
      if (action !== "next" && action !== "prev") return;
      const dir = action === "next" ? 1 : -1;
      settle();
      if (innerKeeps(el, dir) || !canStep(dir)) return;
      event.preventDefault();
      step(dir);
    };

    window.addEventListener("scroll", settle, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", settle);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [ref]);
}
