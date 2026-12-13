import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteFooter, AFFILIATION } from "@/components/SiteFooter";

type HNode = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HNode[] };
const textOf = (n: HNode): string => (n.type === "text" ? n.value ?? "" : (n.children ?? []).map(textOf).join(""));
const walk = (n: HNode, fn: (n: HNode) => void) => { fn(n); (n.children ?? []).forEach((c) => walk(c, fn)); };
/** Copies each column's header text onto its cells (data-label), so stacked mobile rows stay labelled. */
function rehypeCellLabels() {
  return (tree: HNode) =>
    walk(tree, (table) => {
      if (table.tagName !== "table") return;
      const heads: string[] = [];
      walk(table, (n) => { if (n.tagName === "th") heads.push(textOf(n).trim()); });
      walk(table, (row) => {
        if (row.tagName !== "tr") return;
        (row.children ?? []).filter((c) => c.tagName === "td").forEach((td, i) => { td.properties = { ...td.properties, dataLabel: heads[i] ?? "" }; });
      });
    });
}

/** Element styles for rendered Markdown (no typography plugin; kept in one place). */
const components: Components = {
  h1: (p) => <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl" {...p} />,
  h2: (p) => <h2 className="mt-10 border-b border-line pb-2 font-display text-xl font-semibold text-ink" {...p} />,
  h3: (p) => <h3 className="mt-7 font-display text-base font-semibold text-ink" {...p} />,
  p: (p) => <p className="mt-4 leading-7 text-ink/85" {...p} />,
  ul: (p) => <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-ink/85 marker:text-brand-500" {...p} />,
  ol: (p) => <ol className="mt-4 list-decimal space-y-2 pl-6 leading-7 text-ink/85 marker:text-brand-600" {...p} />,
  li: (p) => <li className="pl-1" {...p} />,
  a: ({ href, ...p }) => (
    <a href={href} className="font-medium text-brand-700 underline decoration-brand-200 underline-offset-2 hover:decoration-brand-600" {...(href?.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} {...p} />
  ),
  strong: (p) => <strong className="font-semibold text-ink" {...p} />,
  blockquote: (p) => <blockquote className="mt-4 rounded-r-lg border-l-4 border-brand-400 bg-brand-50/60 px-4 py-1 text-ink/80" {...p} />,
  code: (p) => <code className="rounded bg-surface px-1 py-0.5 font-mono text-[0.85em] text-ink" {...p} />,
  pre: (p) => <pre className="mt-4 overflow-x-auto rounded-lg border border-line bg-surface p-4 text-sm" {...p} />,
  hr: () => <hr className="my-8 border-line" />,
  // Wide tables scroll inside their own box instead of widening the page.
  table: (p) => (
    <div className="doc-table mt-5 overflow-x-auto rounded-lg border border-line bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm" {...p} />
    </div>
  ),
  thead: (p) => <thead className="bg-surface" {...p} />,
  th: (p) => <th className="border-b border-line px-3 py-2 align-bottom text-xs font-semibold uppercase tracking-wide text-muted" {...p} />,
  td: (p) => <td className="border-b border-line/70 px-3 py-2 align-top leading-6 text-ink/85" {...p} />,
};

/**
 * Wide variant (PROMPTS.md): full content width, and tables wrap their text instead of scrolling.
 * On small screens each table row stacks into a card (see .doc-wide in globals.css).
 */
const wideComponents: Components = {
  ...components,
  table: (p) => (
    <div className="doc-table mt-5 rounded-lg border border-line bg-white">
      <table className="w-full border-collapse text-left text-sm" {...p} />
    </div>
  ),
  td: (p) => <td className="border-b border-line/70 px-3 py-2.5 align-top leading-6 text-ink/85 [overflow-wrap:anywhere]" {...p} />,
};

/** Header shared by the document pages (write-up, prompt log, reviews). */
export function DocHeader({ shell = "max-w-4xl" }: { shell?: string }) {
  return (
    <header className="border-b border-line bg-white print:hidden">
      <div className={`mx-auto flex ${shell} flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6`}>
        <Link href="/" className="rounded font-display text-sm font-semibold text-ink">
          GST Exception Resolution <span className="text-brand-600">Copilot</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="rounded text-muted hover:text-brand-700">About</Link>
          <Link href="/reviews" className="rounded text-muted hover:text-brand-700">Reviews</Link>
          <Link href="/queue" className="rounded text-muted hover:text-brand-700">Demo</Link>
        </nav>
      </div>
      <div className={`mx-auto ${shell} px-4 pb-2 text-[11px] text-muted sm:px-6`}>{AFFILIATION}</div>
    </header>
  );
}

export function MarkdownDoc({ markdown, eyebrow, actions, wide = false }: { markdown: string; eyebrow: string; actions?: React.ReactNode; wide?: boolean }) {
  const shell = wide ? "max-w-7xl" : "max-w-4xl";
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <DocHeader shell={shell} />
      <main className={`doc-main mx-auto w-full flex-1 px-4 py-10 sm:px-6 sm:py-12 ${wide ? "doc-wide max-w-7xl" : "max-w-[720px]"}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <p className="h-section">{eyebrow}</p>
          {actions}
        </div>
        <article className="doc-article mt-2 rounded-xl border border-line bg-white px-5 py-8 shadow-sm sm:px-10">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={wide ? [rehypeCellLabels] : []} components={wide ? wideComponents : components}>
            {markdown}
          </ReactMarkdown>
        </article>
      </main>
      <div className="print:hidden">
        <SiteFooter />
      </div>
    </div>
  );
}
