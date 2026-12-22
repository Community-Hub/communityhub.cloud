/**
 * Draws bold and italic. Every piece of the site's own page code passes through here when it makes an element (see
 * jsx-runtime.ts and the `jsxImportSource` setting in vite.config.ts), so no page has to do anything to show an
 * editor's formatting: wherever a wording reaches the screen as text, its marks become <strong> and <em>.
 *
 * A wording an editor deleted takes the element it stood in with it: the paragraph, heading, button or list item is not
 * drawn, so no gap is left. An element that also holds something else (an icon, other wording) stays.
 *
 * Wording with no marks, which is all of it until an editor makes something bold or italic, is handed on untouched.
 * This file keeps nothing between calls, so it does not matter how many copies of it the build makes.
 */
import { createElement, Fragment, type ReactNode } from "react";
import { hasMarks, isDeleted, runsOfMarked, stripMarks } from "../cms/marks.ts";

/** Elements whose content can only be text. */
const TEXT_ONLY = new Set(["title", "option", "textarea", "script", "style", "noscript"]);
/** Elements that stay even when empty: a page or a table without them is broken. */
const KEPT = new Set([...TEXT_ONLY, "html", "head", "body", "main", "table", "thead", "tbody", "tr", "td", "th"]);
/** Attributes that are read, not drawn: a description for a screen reader, a hint in a field. Marks are taken out. */
const TEXT_PROPS = ["alt", "title", "aria-label", "aria-description", "aria-valuetext", "aria-roledescription", "aria-placeholder", "placeholder", "content", "label", "summary", "value", "defaultValue"];

/** Stands where an element was, when all it said was deleted. */
export function Deleted(): null {
  return null;
}
Deleted.cmsDeleted = true;

const isGone = (node: unknown): boolean =>
  typeof node === "string"
    ? isDeleted(node)
    : Array.isArray(node)
      ? allGone(node)
      : typeof node === "object" && node !== null && (node as { type?: { cmsDeleted?: boolean } }).type?.cmsDeleted === true;

/** Something was deleted here and nothing else is left: only spaces, or parts that are not shown. */
function allGone(nodes: readonly unknown[]): boolean {
  let gone = false;
  for (const node of nodes) {
    if (node === null || node === undefined || typeof node === "boolean" || (typeof node === "string" && !hasMarks(node) && !node.trim())) continue;
    if (!isGone(node)) return false;
    gone = true;
  }
  return gone;
}

/** True when an element should not be drawn, because all it says was deleted. A component decides for itself, unless it is a link. */
export function isEmptied(type: unknown, props: unknown): boolean {
  if (props === null || typeof props !== "object") return false;
  const { children, to, href } = props as { children?: unknown; to?: unknown; href?: unknown };
  if (typeof type === "string" ? KEPT.has(type) : type !== Fragment && to === undefined && href === undefined) return false;
  return isGone(children);
}

/** One marked wording as elements. */
export function richNode(marked: string, key?: string): ReactNode {
  const pieces = runsOfMarked(marked).map((run) => {
    if (!run.bold && !run.italic) return run.text;
    const inner = run.italic ? createElement("em", null, run.text) : run.text;
    return run.bold ? createElement("strong", null, inner) : inner;
  });
  return createElement(Fragment, key === undefined ? null : { key }, ...pieces);
}

function fixChildren(children: unknown, textOnly: boolean): unknown {
  if (typeof children === "string") return hasMarks(children) ? (textOnly ? stripMarks(children) : richNode(children)) : children;
  if (!Array.isArray(children)) return children;
  let out: unknown[] | null = null;
  for (let i = 0; i < children.length; i++) {
    const child = children[i];
    let next = child;
    if (typeof child === "string") {
      if (hasMarks(child)) next = textOnly ? stripMarks(child) : richNode(child, `rich-${i}`);
    } else if (Array.isArray(child)) {
      next = fixChildren(child, textOnly);
    }
    if (next !== child) (out ??= children.slice())[i] = next;
  }
  return out ?? children;
}

/** The props an element is really made with: marked text among its children drawn, marked text in its attributes cleaned. */
export function fix<P>(type: unknown, props: P): P {
  if (props === null || typeof props !== "object") return props;
  const given = props as Record<string, unknown>;
  const host = typeof type === "string";
  let next = given;
  const children = given.children;
  if (typeof children === "string" || Array.isArray(children)) {
    const fixed = fixChildren(children, host && TEXT_ONLY.has(type as string));
    if (fixed !== children) next = { ...given, children: fixed };
  }
  if (host) {
    for (const name of TEXT_PROPS) {
      const value = given[name];
      if (typeof value !== "string" || !hasMarks(value)) continue;
      if (next === given) next = { ...given };
      next[name] = stripMarks(value);
    }
  }
  return next as P;
}
