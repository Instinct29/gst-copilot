import Link from "next/link";
import { ArrowRight, FileText, Presentation, Code2, ScrollText, BadgeCheck, Play, MessageSquareQuote } from "lucide-react";
import { LINKS } from "@/data/links";
import { HIGHLIGHTS, REVIEW_BADGE, REVIEWS } from "@/data/reviews";
import { SiteFooter, AFFILIATION } from "@/components/SiteFooter";

const DELIVERABLES: { href: string; label: string; icon: typeof FileText; external?: boolean }[] = [
  { href: LINKS.deck, label: "Slide deck (PDF)", icon: Presentation, external: true },
  { href: LINKS.writeup, label: "Write-up", icon: FileText },
  { href: LINKS.reviews, label: "User reviews", icon: MessageSquareQuote },
  { href: LINKS.prompts, label: "Prompt log", icon: ScrollText },
  { href: LINKS.repo, label: "GitHub repo", icon: Code2, external: true },
];

// Links from SOURCES.md.
const SOURCES = {
  imsActions: "https://docs.mastersindia.co/masters-india-gst-software/introduction/invoice-management-system-ims/ims-invoice-actions",
};

const SOURCE_LIST: [string, string, string][] = [
  ["Masters India: IMS Invoice Actions", SOURCES.imsActions, "status-based recommendation table"],
  ["Masters India: IMS vs Purchase Register reconciliation", "https://docs.mastersindia.co/masters-india-gst-software/introduction/reconciliation/ims-vs-purchase-register-reconciliation", "Invoice Number Mismatch bucket"],
  ["Masters India: Track Return API", "https://docs.mastersindia.co/gst-verification-api/track-return", "proves filing status only, not that an invoice was reported"],
  ["ClearTax: IMS FAQ", "https://cleartax.in/s/faqs-on-invoice-management-system-ims-gst", "draft GSTR-2B on the 14th, recompute, deemed acceptance"],
  ["GSTN advisory (via Maharashtra GST)", "https://www.mahagst.gov.in/public/uploads/gstnadvisory/1768890416_375%20Attention%20%20Important%20Advisory%20on%20IMS.pdf", "credit-note Pending from the Oct 2025 period"],
  ["Sovos: credit note Pending", "https://sovos.com/in/wiki/?p=1010", "a credit note held Pending once must then be Accepted or Rejected"],
  ["GST Council / PIB", "https://gstcouncil.gov.in/sites/default/files/2024-02/pib1865179.pdf", "Section 16(4) outer time limit"],
];

const TABLE = [
  ["Match / Accepted / Force Match", "Accept"],
  ["Mismatch / Invoice Number or Date Mismatch", "Reject"],
  ["Rejected / Probable Match", "Reject"],
  ["Not Present in Purchase", "Pending"],
];

function LinkCard({ href, label, icon: Icon, extra }: { href: string; label: string; icon: typeof FileText; extra?: { href: string; label: string } }) {
  const inner = (
    <>
      <Icon size={18} className="text-brand-600" />
      <span className="font-medium">{label}</span>
      {!href && <span className="ml-auto text-xs text-slate-400">coming soon</span>}
    </>
  );
  return href ? (
    <div className="card flex items-center gap-3 hover:border-brand-300">
      <a href={href} target="_blank" rel="noreferrer" className="flex flex-1 items-center gap-3 rounded">{inner}</a>
      {extra && <a href={extra.href} download className="rounded text-xs font-medium text-brand-700 hover:underline">{extra.label}</a>}
    </div>
  ) : (
    <div className="card flex items-center gap-3 opacity-70">{inner}</div>
  );
}

export default function About() {
  return (
    <>
    <div className="border-b border-line bg-white">
      <div className="mx-auto max-w-4xl px-4 py-2 text-[11px] text-muted sm:px-6">{AFFILIATION}</div>
    </div>
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <p className="h-section">Associate Product Manager assignment · Masters India</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">GST Exception Resolution <span className="text-brand-600">Copilot</span></h1>
      <p className="mt-2 text-lg text-muted sm:text-xl">From status-based rules to evidence-based resolution.</p>

      {/* First screen: the assignment deliverables, the review badge and two review highlights. */}
      <Link
        href={LINKS.reviews}
        className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 hover:border-emerald-400"
      >
        <BadgeCheck size={16} className="shrink-0 text-emerald-600" />
        <span>{REVIEW_BADGE} →</span>
      </Link>

      <nav aria-label="Assignment deliverables" className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <Link href="/queue" className="btn-primary justify-center">
          <Play size={15} /> Start demo
        </Link>
        {DELIVERABLES.map(({ href, label, icon: Icon, external }) => (
          <a key={label} href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className="btn-secondary justify-center">
            <Icon size={15} className="text-brand-600" /> {label}
          </a>
        ))}
      </nav>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {HIGHLIGHTS.map((h) => {
          const r = REVIEWS.find((x) => x.id === h.reviewId)!;
          return (
            <figure key={h.reviewId} className="rounded-lg border-l-4 border-brand-400 bg-white px-3 py-2 shadow-sm">
              <blockquote className="text-sm text-ink/90">&ldquo;{h.text}&rdquo;</blockquote>
              <figcaption className="mt-0.5 text-xs text-muted">
                {r.name}, {r.role}{r.firm ? `, ${r.firm}` : ""}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <Link href={LINKS.reviews} className="mt-2 inline-block rounded text-sm font-medium text-brand-700 hover:underline">
        Read all reviews →
      </Link>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold">The problem</h2>
          <p className="mt-2 text-slate-700">
            For an enterprise AP / GST team handling many suppliers across several GSTINs. Masters India already has
            <b> Force Match</b>, tolerances and auto-accept rules. What reaches the review queue is the hard part: based on public
            documentation, IMS action recommendations there are driven by reconciliation <i>status</i>, so an invoice whose number
            differs only in format still gets a recommended <b>Reject</b>, reviewed one invoice at a time.
          </p>
          <p className="mt-3 text-slate-700">
            The Copilot makes that queue <b>evidence-based and deadline-aware</b>. It reads the evidence (for example the invoice
            copy), recommends the IMS action and any fix in our own books, shows the ITC effect of each option, and ranks the work by
            the GSTR-2B and GSTR-3B dates. A supplier email is part of the loop when the evidence needs the supplier, not the headline.
          </p>
          <p className="mt-3 text-sm text-slate-500">These gaps are hypotheses to validate with users, not claims about product behaviour.</p>
        </div>
        <div className="card self-start">
          <p className="h-section mb-2">Status-based recommendation table (public docs)</p>
          <table className="w-full text-sm">
            <tbody>
              {TABLE.map(([s, r]) => (
                <tr key={s} className="border-t border-line/70 first:border-0">
                  <td className="py-1.5 pr-2 text-slate-700">{s}</td>
                  <td className={`py-1.5 font-semibold ${r === "Reject" ? "text-rose-600" : r === "Accept" ? "text-emerald-600" : "text-amber-600"}`}>{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 border-t border-line/70 pt-2 text-xs text-slate-500">
            Source:{" "}
            <a href={SOURCES.imsActions} target="_blank" rel="noreferrer" className="text-brand-600 underline">
              Masters India docs, IMS Invoice Actions
            </a>
            . These are recommendations, not automatic actions: the user selects invoices, acts, then uploads to the GST portal.
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">How it stays safe</h2>
        <ul className="mt-2 grid gap-2 text-sm text-slate-700 md:grid-cols-3">
          <li className="card">Deterministic rules establish the facts. The LLM explains and drafts. The accountant approves every action.</li>
          <li className="card">AI never decides ITC eligibility and never says two invoices are &ldquo;the same&rdquo;.</li>
          <li className="card">Every evidence line shows its source, and every step is recorded in an audit trail.</li>
        </ul>
      </section>

      <div className="mt-10">
        <Link href="/queue" className="btn-primary px-5 py-3 text-base">
          Start demo <ArrowRight size={18} />
        </Link>
        <span className="ml-4 text-sm text-slate-500">About 3 minutes · fictional company and suppliers</span>
      </div>

      <section className="mt-12 grid gap-3 sm:grid-cols-2">
        <LinkCard href={LINKS.deck} label="Slide deck (6 slides)" icon={Presentation} extra={{ href: LINKS.deckPptx, label: "download .pptx" }} />
        <LinkCard href={LINKS.writeup} label="Write-up" icon={FileText} />
        <LinkCard href={LINKS.repo} label="Code repository" icon={Code2} />
        <LinkCard href={LINKS.prompts} label="PROMPTS.md (real prompt log)" icon={ScrollText} />
      </section>

      <section id="sources" className="mt-12 scroll-mt-6 border-t border-line pt-6">
        <h2 className="h-section">Sources (public documentation, checked 12 Dec 2026)</h2>
        <ul className="mt-3 space-y-1.5 text-sm">
          {SOURCE_LIST.map(([label, href, note]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noreferrer" className="text-brand-600 underline">{label}</a>
              <span className="text-slate-500">: {note}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-500">
          Fuzzy matching of format differences and automated vendor emails already exist in the market. This prototype focuses on
          what happens after a near-match is found.
        </p>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
