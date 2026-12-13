import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageSquareQuote, Smartphone, Video } from "lucide-react";
import { DocHeader } from "@/components/MarkdownDoc";
import { SiteFooter } from "@/components/SiteFooter";
import { IMPROVE_NEXT, LEARNINGS, REVIEW_BADGE, REVIEW_NOTE, REVIEWS } from "@/data/reviews";

export const metadata: Metadata = { title: "User reviews · GST Exception Resolution Copilot" };

/** Changes made in this round, each tied to the reviewer who raised it. */
const CHANGED_NOW: [string, string][] = [
  ["Priority is shown as High / Medium / Low with the rank, not a bare number. The points appear only under “Why ranked here”, labelled as rules-based priority points, not a percentage.", "Mahak Goyal"],
  ["The investigation screen opens with a 4-step summary: Problem → Evidence → Recommended action → What happens if you take it (ITC effect). The details stay below.", "Shubham Chaudhary"],
  ["Typo A shows a preview of the invoice copy (simulated OCR) with the fields that match our purchase register highlighted, and every evidence line links to the source record it came from.", "Jyoti Tripathi"],
  ["The OKR dashboard adds median review time per exception, recommendations accepted / overridden, and exceptions resolved with evidence, all marked “measured in pilot” with no invented numbers.", "Shubham Chaudhary"],
];

/** Points the current build already covered when this round started (p1.4, 13 Dec 2026). */
const ALREADY: [string, string][] = [
  ["No similarity percentage: the field checks show an evidence label (for example “Potential match: high evidence similarity”).", "Jyoti Tripathi"],
  ["One recommendation per invoice, from one rules function, on the supplier and investigation screens; the follow-up email leaves Typo A out because nothing is asked of the supplier.", "Jyoti Tripathi, Shubham Chaudhary"],
  ["Every demo screen says “Demo mode · AI outputs pre-generated”, and each investigation shows the prompt version and model.", "Shubham Chaudhary"],
];

const ROADMAP = [
  "Assign an exception to a team member.",
  "Filter by GSTIN, business unit, supplier and due date.",
  "Manager views for overdue exceptions and exceptions awaiting a supplier response.",
  "Test with many suppliers at enterprise scale (volume and accuracy), beyond the one-supplier demo workflow.",
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="border-b border-line pb-2 font-display text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function ReviewsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <DocHeader shell="max-w-5xl" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        <p className="h-section">User reviews · 13 Dec 2026</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">User Feedback &amp; Product Validation</h1>
        <p className="mt-3 max-w-3xl text-ink/80">
          {REVIEW_BADGE}. Each saw the live prototype, on WhatsApp or in a Google Meet walkthrough. Their words are quoted; the
          change requests are my notes from the session.
        </p>

        <div className="mt-8 space-y-6">
          {REVIEWS.map((r, i) => (
            <article key={r.id} id={r.id} className="card scroll-mt-6 p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-muted">Reviewer {i + 1}</p>
                  <h3 className="font-display text-lg font-semibold">{r.name}</h3>
                  <p className="text-sm text-ink/80">
                    {r.role}
                    {(r.firm ?? r.place) && <>, {r.firm ?? r.place}</>}
                    {r.linkedin && (
                      <>
                        {" · "}
                        <a href={r.linkedin} target="_blank" rel="noreferrer" className="font-medium text-brand-700 underline decoration-brand-200 underline-offset-2">
                          LinkedIn
                        </a>
                      </>
                    )}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink/80">
                  {r.channel === "Google Meet" ? <Video size={13} /> : <Smartphone size={13} />} {r.channel}
                </span>
              </div>

              <p className="mt-4 text-sm text-muted"><b className="text-ink">How {r.pronoun} saw it:</b> {r.howSeen}</p>

              <figure className="mt-4">
                <figcaption className="h-section mb-1.5 flex items-center gap-1"><MessageSquareQuote size={14} /> What {r.pronoun} said</figcaption>
                <blockquote className="rounded-r-lg border-l-4 border-brand-400 bg-brand-50/60 px-4 py-3 leading-7 text-ink/90">&ldquo;{r.quote}&rdquo;</blockquote>
              </figure>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div>
                  <h4 className="h-section mb-1.5 text-emerald-700">What {r.pronoun} liked</h4>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-ink/85">{r.liked.map((x) => <li key={x}>{x}</li>)}</ul>
                </div>
                <div>
                  <h4 className="h-section mb-1.5 text-amber-700">What {r.pronoun}&apos;d change · findings from the session (my notes)</h4>
                  <ul className="list-disc space-y-1.5 pl-5 text-sm leading-6 text-ink/85">{r.changes.map((x) => <li key={x}>{x}</li>)}</ul>
                  {r.gstCorrections && <p className="mt-3 text-sm text-ink/85"><b>GST practice corrections:</b> {r.gstCorrections}</p>}
                </div>
              </div>
            </article>
          ))}
        </div>

        <Section title="Overall learnings">
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LEARNINGS.map(([t, d], i) => (
              <li key={t} className="card">
                <p className="font-semibold"><span className="mr-1.5 text-brand-600">{i + 1}.</span>{t}</p>
                <p className="mt-1 text-sm text-ink/80">{d}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="What we should improve next">
          <ul className="mt-4 list-disc space-y-1.5 pl-6 leading-7 text-ink/85 marker:text-brand-500">{IMPROVE_NEXT.map((x) => <li key={x}>{x}</li>)}</ul>
        </Section>

        <Section title="What we changed after feedback">
          <h3 className="mt-5 font-semibold">Changed in this round</h3>
          <ul className="mt-2 space-y-2">
            {CHANGED_NOW.map(([x, who]) => (
              <li key={x} className="card text-sm leading-6"><span className="text-ink/85">{x}</span> <span className="whitespace-nowrap text-xs text-muted">Raised by {who}</span></li>
            ))}
          </ul>
          <h3 className="mt-6 font-semibold">Already in the build when this round started</h3>
          <ul className="mt-2 space-y-2">
            {ALREADY.map(([x, who]) => (
              <li key={x} className="card text-sm leading-6"><span className="text-ink/85">{x}</span> <span className="text-xs text-muted">Raised by {who}</span></li>
            ))}
          </ul>
        </Section>

        <Section title="Roadmap from feedback">
          <ul className="mt-4 list-disc space-y-1.5 pl-6 leading-7 text-ink/85 marker:text-brand-500">{ROADMAP.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="mt-3 text-sm text-muted">Not built in the prototype. These come first in a pilot, together with measuring real time saved per exception.</p>
        </Section>

        <div className="mt-10">
          <Link href="/queue" className="btn-primary">Try the demo <ArrowRight size={16} /></Link>
        </div>

        <p className="mt-10 border-t border-line pt-4 text-xs text-muted">{REVIEW_NOTE}</p>
      </main>
      <SiteFooter />
    </div>
  );
}
