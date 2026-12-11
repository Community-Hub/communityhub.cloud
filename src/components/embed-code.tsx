import { useEffect, useId, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { embedSnippet, type EmbedExample } from "@/lib/embed-examples";
import { txt } from "@/lib/page-text/embedCode";

/**
 * A copyable embed code for live CommunityHub content: pick an example, see its iframe code, copy it.
 * A native select and button, so it works by keyboard and screen reader; the code box scrolls sideways on a phone
 * instead of covering anything.
 */
export function EmbedCode({ examples }: { examples: EmbedExample[] }) {
  const [index, setIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const codeId = useId();
  const example = examples[index] ?? examples[0];
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);
  useEffect(() => setCopied(false), [index]);
  if (!example) return null;
  const snippet = embedSnippet(example);
  const Icon = copied ? Check : Copy;

  return (
    <div data-embed-code className="grid min-w-0 gap-3 rounded-xl border border-pine/30 bg-paper p-4 shadow-sm md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        {examples.length > 1 ? (
          <label className="grid gap-1 t-small font-bold text-ink sm:min-w-64">
            {txt.label1}
            <select
              value={index}
              onChange={(e) => setIndex(Number(e.target.value))}
              className="min-h-11 min-w-0 rounded border border-line bg-paper px-3 font-normal text-ink shadow-[inset_0_1px_2px_rgba(36,75,56,0.06)] focus-visible:border-pine"
            >
              {examples.map((item, n) => (
                <option key={item.id} value={n}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="t-body font-bold text-ink">{example.label}</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="btn-secondary"
            aria-describedby={codeId}
            onClick={() => {
              navigator.clipboard?.writeText(snippet).then(
                () => setCopied(true),
                () => setCopied(false),
              );
            }}
          >
            <Icon className="size-4" aria-hidden />
            <span>{copied ? txt.copied1 : txt.copy1}</span>
          </button>
          <span className="sr-only" aria-live="polite">{copied ? txt.copiedAnnounce1 : ""}</span>
          <a href={example.src} target="_blank" rel="noopener" className="link">
            {txt.open1}
            <ArrowUpRight className="size-4" aria-hidden />
            <span className="sr-only"> {txt.span1}</span>
          </a>
        </div>
      </div>
      <pre
        id={codeId}
        tabIndex={0}
        className="max-w-full overflow-x-auto rounded-lg border border-line bg-field/60 p-4 text-sm leading-relaxed text-ink"
      >
        <code>{snippet}</code>
      </pre>
      <p className="t-small text-ink/70">{txt.note1}</p>
    </div>
  );
}
