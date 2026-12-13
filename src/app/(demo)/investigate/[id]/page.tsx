"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Check, X, Minus, ShieldAlert, Scale, HelpCircle, Sparkles } from "lucide-react";
import { getInvoice, tax, HERO_TYPO_A, HERO_TYPO_B, CREDIT_NOTE } from "@/data/invoices";
import { getSupplier, supplierRecordSource } from "@/data/suppliers";
import { DEMO, fmtDate, inr } from "@/data/calendar";
import type { DocRecord, Source } from "@/data/types";
import { recommend } from "@/rules/recommend";
import { ai } from "@/ai/outputs";
import type { InvestigationAI } from "@/ai/prompts";
import { useDemo, type DecisionAction } from "@/state/store";
import { AiLabel, ExceptionBadge, ItcBadge, RecChip, SourceTag } from "@/components/badges";
import { InvoiceCopyPreview } from "@/components/InvoiceCopyPreview";

/** Where each evidence source is shown, so every evidence line links to its record. */
const SOURCE_ANCHOR = (s: Source): string =>
  s === "Invoice OCR" ? "#invoice-copy" : s === "Filing-status API" ? "#src-filing" : s === "Purchase register" ? "#src-register" : s === "PO/GRN" ? "#src-pogrn" : s === "IMS" || s === "Reconciliation" ? "#src-ims" : "#src-supplier";

const AI_KEY: Record<string, "typoA" | "typoB" | "creditNote"> = { [HERO_TYPO_A]: "typoA", [HERO_TYPO_B]: "typoB", [CREDIT_NOTE]: "creditNote" };

const docLine = (r: DocRecord) => `${r.invoiceNo} · ${fmtDate(r.date)} · taxable ${inr(r.taxable)} · CGST ${inr(r.cgst)} · SGST ${inr(r.sgst)}`;

export default function InvestigatePage() {
  const { id } = useParams<{ id: string }>();
  const inv = getInvoice(id);
  const st = useDemo((s) => (inv ? s.status[inv.id] : undefined));
  const decision = useDemo((s) => (inv ? s.decisions[inv.id] : undefined));
  const decide = useDemo((s) => s.decide);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState<DecisionAction | null>(null);

  if (!inv || !st) return <div className="card">Document not found. <Link href="/queue" className="text-brand-600">Back</Link></div>;
  const supplier = getSupplier(inv.supplierId)!;
  const r = recommend(inv);
  const aiOut: InvestigationAI | undefined = ai.generated && AI_KEY[inv.id] ? ai.outputs[AI_KEY[inv.id]] : undefined;
  const exposure = tax(inv.supplierReported ?? inv.pr);

  const evidence: { text: string; source: Source }[] = [
    { text: inv.issue === "credit_note_review" ? "No matching credit note booked in the purchase register" : docLine(inv.pr), source: "Purchase register" },
    ...(inv.supplierReported ? [{ text: docLine(inv.supplierReported), source: supplierRecordSource(inv.supplierId, inv.supplierReported.date) }] : []),
    ...(inv.invoiceCopy ? [{ text: `Invoice copy (OCR, simulated): shows ${inv.invoiceCopy.invoiceNo}${inv.invoiceCopy.irnPresent ? ", IRN present" : ""}`, source: "Invoice OCR" as Source }] : []),
    { text: `IMS action so far: ${inv.imsAction}`, source: "IMS" },
    { text: `Reconciliation status: ${inv.reconStatus} → existing recommendation: ${inv.existingRec}`, source: "Reconciliation" },
    ...(inv.po || inv.grn ? [{ text: `${[inv.po, inv.grn].filter(Boolean).join(" / ")} on file (where available)`, source: "PO/GRN" as Source }] : []),
    { text: supplier.signals[0].label + ": " + supplier.signals[0].value + " (proves filing status only)", source: "Filing-status API" },
  ];

  const sup = inv.supplierReported;
  const FIELD_WORD: Record<string, string> = { "Supplier GSTIN": "GSTIN", "Invoice date": "date", "Taxable value": "value", "Tax breakup (IGST/CGST/SGST)": "tax" };
  const okWords = r.match?.checks.filter((c) => !c.supporting && c.pass && c.field !== "Invoice number").map((c) => FIELD_WORD[c.field] ?? c.field.toLowerCase()) ?? [];
  const okText = okWords.length > 1 ? `${okWords.slice(0, -1).join(", ")} and ${okWords[okWords.length - 1]}` : okWords.join("");
  const keyFieldsOk = [okText.charAt(0).toUpperCase() + okText.slice(1)];
  const problem =
    inv.issue === "invoice_number_mismatch" && sup
      ? `Invoice number differs: our register has ${inv.pr.invoiceNo}, the supplier saved ${sup.invoiceNo}. The status rule (${inv.reconStatus}) recommends ${inv.existingRec}.`
      : inv.issue === "credit_note_review"
        ? `Credit note ${sup?.invoiceNo ?? ""} is in IMS but not booked in our register. The existing recommendation (${inv.existingRec}) can't be used this period.`
        : `Records match, but there is no IMS action yet. The existing recommendation is ${inv.existingRec}.`;
  const evidenceStep = inv.invoiceCopy
    ? `Invoice copy shows ${inv.invoiceCopy.invoiceNo}${inv.invoiceCopy.irnPresent ? " with an IRN" : ""}. ${keyFieldsOk.join(", ")} match our register.`
    : r.match
      ? `${keyFieldsOk.join(", ")} match. ${r.match.relation === "transposition" ? "Two digits are transposed" : "The number differs"}, and no invoice copy is available.`
      : inv.issue === "credit_note_review"
        ? `Not in our purchase register. IMS history: kept Pending in ${(inv.pendingHistory ?? []).filter((x) => x !== DEMO.period).join(", ") || "an earlier period"}.`
        : "Purchase register and supplier record agree field by field.";
  const recOption = r.code === "accept_fix_register" || r.code === "act_before_checkpoint" ? "Accept" : r.code === "pending_with_remark" ? "Pending" : undefined;
  const effectLine = recOption && r.itcEffects?.find((e) => e.startsWith(recOption + ":"));
  const outcome =
    r.code === "accept_fix_register"
      ? `${effectLine ?? ""} Our register is corrected to ${inv.invoiceCopy?.invoiceNo} (Force Match); nothing is asked of the supplier.`
      : r.code === "pending_with_remark"
        ? `${effectLine ?? ""} The supplier sees the remark and can correct the record before filing.`
        : r.code === "review_accept_or_reject_before_3b"
          ? `Accepting may reduce ITC by ${inr(exposure)} (an accountant decision). With no action it is deemed accepted on ${fmtDate(DEMO.imsCheckpoint)}.`
          : r.code === "act_before_checkpoint"
            ? `Accept: ${inr(exposure)} counts in ${DEMO.period} ITC if the supplier files by the cut-off. Accepting in IMS is not final ITC eligibility.`
            : r.detail;
  const steps: { title: string; body: string; href?: string; tone: string }[] = [
    { title: "Problem", body: problem, tone: "border-t-rose-300" },
    { title: "Evidence", body: evidenceStep, href: "#evidence", tone: "border-t-slate-300" },
    { title: "Recommended action", body: r.headline, tone: "border-t-brand-500" },
    { title: "What happens if you take it", body: outcome, tone: "border-t-emerald-400" },
  ];

  const implications = aiOut?.implications ?? (r.code === "act_before_checkpoint" ? [
    "Accept is the available primary action, consistent with the existing recommendation; Reject is the alternative.",
    r.headline,
    "Accepting in IMS is not final ITC eligibility; eligibility is reviewed separately by the accountant.",
  ] : [
    inv.existingRec === "Reject"
      ? `Executing Reject notifies the supplier and may delay ${inr(exposure)} of potential ITC.`
      : inv.docType === "Credit note"
      ? `The existing recommendation (${inv.existingRec}) cannot be executed for this document. Potential ITC reduction if accepted: ${inr(exposure)}.`
      : `The existing recommendation (${inv.existingRec}) cannot be executed for this document.`,
    r.headline,
    "ITC eligibility is reviewed separately. Matching records does not make the ITC eligible.",
  ]);

  type Act = { action: DecisionAction; label: string; kind: "primary" | "secondary" | "danger"; recommended?: boolean };
  const acts: Act[] =
    r.code === "accept_fix_register"
      ? [
          { action: "accept_fix_register", label: "Accept in IMS + fix our register (Force Match)", kind: "primary", recommended: true },
          { action: "pending_remark", label: "Mark Pending instead", kind: "secondary" },
          { action: "execute_reject", label: "Execute Reject anyway", kind: "danger" },
          { action: "different_invoice", label: "Mark as different invoice", kind: "secondary" },
        ]
      : r.code === "pending_with_remark"
        ? [
            { action: "pending_remark", label: "Mark Pending with remark to supplier", kind: "primary", recommended: true },
            { action: "execute_reject", label: "Execute Reject anyway", kind: "danger" },
            { action: "different_invoice", label: "Mark as different invoice", kind: "secondary" },
          ]
        : [
            { action: "accept", label: "Accept", kind: r.code === "act_before_checkpoint" ? "primary" : "secondary", recommended: r.code === "act_before_checkpoint" },
            { action: "reject", label: r.code === "act_before_checkpoint" ? "Reject (alternative)" : "Reject", kind: "secondary" },
          ];

  const confirm = (a: Act) => {
    if (!a.recommended && !note.trim()) {
      setPending(a.action);
      return;
    }
    decide(inv.id, { action: a.action, note: note.trim() });
    setPending(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/supplier/${supplier.id}`} className="rounded text-xs font-medium text-brand-700 hover:underline">← {supplier.name}</Link>
          <h1 className="mt-1 break-words">Investigation · <span className="font-mono text-xl">{(inv.supplierReported ?? inv.pr).invoiceNo}</span></h1>
          <p className="text-sm text-muted">{inv.docType} · {fmtDate(inv.pr.date)} · {inv.docType === "Credit note" ? "potential ITC reduction if accepted" : "potential ITC at stake"} {inr(exposure)}</p>
        </div>
        <div className="flex flex-wrap gap-2"><ExceptionBadge s={st.exception} /><ItcBadge s={st.itc} /></div>
      </div>

      {/* 4-step summary: the main flow at a glance; details follow below. */}
      <ol aria-label="Summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className={`card border-t-4 p-4 ${s.tone}`}>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] text-white">{i + 1}</span>
              {s.title}
            </div>
            <p className="mt-2 text-sm leading-snug text-ink/90">{s.body}</p>
            {s.href && <a href={s.href} className="mt-1 inline-block rounded text-xs font-medium text-brand-700 hover:underline">See all evidence ↓</a>}
          </li>
        ))}
      </ol>

      {/* Existing vs Copilot: the hero comparison */}
      <div className="grid items-stretch gap-4 md:grid-cols-5">
        <div className="card flex flex-col bg-surface md:col-span-2">
          <div className="h-section">Existing recommendation (status-based)</div>
          <div className="mt-3 flex items-center gap-2 text-lg font-semibold"><RecChip rec={inv.existingRec} /></div>
          <p className="mt-3 text-sm text-muted">Rule: <i>{inv.reconStatus}</i> → {inv.existingRec}</p>
        </div>
        <div className="relative overflow-hidden rounded-xl border-2 border-brand-500 bg-gradient-to-br from-brand-50 via-white to-white p-5 shadow-[0_8px_24px_-12px_rgba(12,117,255,0.45)] md:col-span-3">
          <div className="absolute inset-y-0 left-0 w-1.5 bg-brand-500" aria-hidden />
          <div className="h-section text-brand-700">Copilot assessment (evidence-based)</div>
          <div className="mt-2 font-display text-xl font-semibold leading-snug text-brand-900">{r.headline}</div>
          <p className="mt-3 text-sm leading-relaxed text-ink/80" title={r.detail}>{r.summary}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="min-w-0 space-y-5 lg:col-span-3">
          <div className="card">
            <div className="flex items-center justify-between"><div className="h-section">What happened</div>{aiOut && <AiLabel text="AI explanation of rules facts" />}</div>
            <p className="mt-2 text-sm">{aiOut?.whatHappened ?? r.detail}</p>
            {!aiOut && AI_KEY[inv.id] && <p className="mt-2 text-xs text-amber-700">AI explanation not generated yet (run <code>npm run generate:ai</code>). Showing the rules engine&apos;s text.</p>}
          </div>

          <div id="evidence" className="card scroll-mt-28">
            <div className="h-section mb-2">Evidence</div>
            <ul className="space-y-2">
              {evidence.map((e) => (
                <li key={e.text}>
                  <a href={SOURCE_ANCHOR(e.source)} className="-mx-1 flex items-start justify-between gap-3 rounded px-1 py-0.5 text-sm hover:bg-brand-50" title={`Go to the ${e.source} record`}>
                    <span className="font-mono text-xs leading-5">{e.text}</span>
                    <SourceTag s={e.source} />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">Each line links to the source record it came from.</p>
          </div>

          {r.code === "accept_fix_register" && inv.invoiceCopy && sup && (
            <InvoiceCopyPreview supplierName={supplier.name} doc={sup} copyNo={inv.invoiceCopy.invoiceNo} irnPresent={inv.invoiceCopy.irnPresent} register={inv.pr} />
          )}

          {r.match && (
            <div className="card">
              <div className="flex items-center justify-between">
                <div className="h-section">Rules-computed field checks</div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.match.band === "high" ? "bg-emerald-100 text-emerald-800" : r.match.band === "medium" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800"}`}>{r.match.label}</span>
              </div>
              <div className="overflow-x-auto"><table className="mt-2 w-full text-sm">
                <tbody>
                  {r.match.checks.map((c) => (
                    <tr key={c.field} className="border-t border-line/70">
                      <td className="py-1.5 pr-2">{c.pass ? <Check size={15} className="text-emerald-600" /> : c.supporting ? <Minus size={15} className="text-slate-400" /> : <X size={15} className="text-rose-600" />}</td>
                      <td className="py-1.5 pr-3 font-medium">{c.field}{c.supporting && <span className="ml-1 text-xs font-normal text-slate-400">(supporting)</span>}</td>
                      <td className="break-words py-1.5 font-mono text-xs text-muted">{c.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
              <p className="mt-2 text-xs text-slate-500">Computed by {DEMO.rulesVersion}. A potential match, not confirmation that these are the same invoice.</p>
            </div>
          )}

          <div className="card">
            <div className="h-section mb-2">Source records (simulated)</div>
            <dl className="space-y-2 text-sm">
              <div id="src-register" className="scroll-mt-28 rounded-lg border border-line p-2.5">
                <dt className="flex justify-between gap-2"><span className="font-medium">Our purchase register</span><SourceTag s="Purchase register" /></dt>
                <dd className="mt-1 font-mono text-xs text-muted">{inv.issue === "credit_note_review" ? "No matching credit note booked" : docLine(inv.pr)}</dd>
              </div>
              {sup && (
                <div id="src-supplier" className="scroll-mt-28 rounded-lg border border-line p-2.5">
                  <dt className="flex justify-between gap-2"><span className="font-medium">Supplier&apos;s record</span><SourceTag s={supplierRecordSource(inv.supplierId, sup.date)} /></dt>
                  <dd className="mt-1 font-mono text-xs text-muted">GSTIN {sup.gstin} · {docLine(sup)}</dd>
                </div>
              )}
              <div id="src-ims" className="scroll-mt-28 rounded-lg border border-line p-2.5">
                <dt className="flex justify-between gap-2"><span className="font-medium">IMS and reconciliation</span><SourceTag s="IMS" /></dt>
                <dd className="mt-1 text-xs text-muted">IMS action: {inv.imsAction}{inv.pendingHistory?.length ? ` · kept Pending in ${inv.pendingHistory.join(", ")}` : ""} · reconciliation status {inv.reconStatus} → {inv.existingRec}. <Link href="/#sources" className="text-brand-700 underline">Public status table</Link></dd>
              </div>
              {(inv.po || inv.grn) && (
                <div id="src-pogrn" className="scroll-mt-28 rounded-lg border border-line p-2.5">
                  <dt className="flex justify-between gap-2"><span className="font-medium">Purchase order / goods receipt</span><SourceTag s="PO/GRN" /></dt>
                  <dd className="mt-1 font-mono text-xs text-muted">{[inv.po, inv.grn].filter(Boolean).join(" · ")}</dd>
                </div>
              )}
              <div id="src-filing" className="scroll-mt-28 rounded-lg border border-line p-2.5">
                <dt className="flex justify-between gap-2"><span className="font-medium">Supplier filing status</span><SourceTag s="Filing-status API" /></dt>
                <dd className="mt-1 text-xs text-muted">{supplier.signals.map((x) => `${x.label}: ${x.value}`).join(" · ")}. Proves filing status only. <Link href={`/supplier/${supplier.id}`} className="text-brand-700 underline">Supplier page</Link></dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="min-w-0 space-y-5 lg:col-span-2">
          <div className="card border-amber-200">
            <div className="h-section flex items-center gap-1 text-amber-700"><HelpCircle size={14} /> Uncertainty</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">{(aiOut?.uncertainty ?? r.uncertainty).map((u) => <li key={u}>{u}</li>)}</ul>
          </div>
          {r.itcEffects && (
            <div className="card">
              <div className="h-section">ITC effect of each option (rules-computed)</div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {r.itcEffects.map((e) => {
                  const [opt, rest] = [e.slice(0, e.indexOf(":")), e.slice(e.indexOf(":") + 1)];
                  return <li key={e}><b className={opt === "Accept" ? "text-emerald-700" : opt === "Reject" ? "text-rose-700" : "text-amber-700"}>{opt}:</b>{rest}</li>;
                })}
              </ul>
            </div>
          )}
          <div className="card">
            <div className="h-section flex items-center gap-1"><Scale size={14} /> Financial &amp; compliance implications</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">{implications.map((u) => <li key={u}>{u}</li>)}</ul>
          </div>

          <div className="card border-brand-200">
            <div className="h-section flex items-center gap-1"><ShieldAlert size={14} /> Accountant decision</div>
            {decision ? (
              <p className="mt-2 text-sm">Recorded: <b>{acts.find((a) => a.action === decision.action)?.label}</b>{decision.note && <> · &ldquo;{decision.note}&rdquo;</>}. Logged in the audit trail.</p>
            ) : (
              <>
                {aiOut && <p className="mt-2 flex items-center gap-1 text-xs text-fuchsia-700"><Sparkles size={12} /> {aiOut.recommendation}</p>}
                <div className="mt-3 flex flex-col gap-2">
                  {acts.map((a) => (
                    <button key={a.action} onClick={() => confirm(a)} className={a.kind === "primary" ? "btn-primary justify-center" : a.kind === "danger" ? "btn-danger justify-center" : "btn-secondary justify-center"}>
                      {a.label}{a.recommended && " (recommended)"}
                    </button>
                  ))}
                  {r.code === "review_accept_or_reject_before_3b" && (
                    <button disabled className="btn-secondary justify-center" title="Pending isn't available for this credit note">Pending (not available)</button>
                  )}
                </div>
                <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason / note (required when not following the recommendation)" className={`mt-3 w-full rounded-lg border p-2 text-sm ${pending ? "border-rose-400" : "border-slate-300"}`} rows={2} />
                {pending && <p className="text-xs text-rose-600">Add a reason to record this decision.</p>}
              </>
            )}
            {decision && (
              <Link href={`/follow-up/${supplier.id}`} className="btn-primary mt-3 w-full justify-center">Next: consolidated supplier follow-up →</Link>
            )}
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 font-mono text-[11px] text-slate-500">
        <span>Rules: {DEMO.rulesVersion}</span>
        <span>Prompts: {ai.generated ? ai.promptVersion : "not generated"}</span>
        <span>Model: {ai.generated ? ai.model : "n/a"}</span>
        <span>AI output: {ai.generated ? "cached (pre-generated for demo reliability)" : "not generated"}</span>
      </footer>
    </div>
  );
}
