/**
 * Prompts sent to Claude by scripts/generate-ai.ts. The rules engine supplies every fact;
 * the model only explains and drafts. Outputs are saved to src/ai/generated/outputs.json.
 */
import { DEMO, fmtDate, inr } from "@/data/calendar";
import { CREDIT_NOTE, HERO_TYPO_A, HERO_TYPO_B, getInvoice, invoices, tax } from "@/data/invoices";
import { getSupplier, HERO_SUPPLIER_ID, supplierRecordSource } from "@/data/suppliers";
import { recommend } from "@/rules/recommend";
import { pendingAllowed } from "@/rules/pendingAllowed";
import { needsSupplier } from "@/rules/followUp";

export const PROMPT_VERSION = "p1.4";
export const MODEL = "claude-sonnet-5-5";

export const SYSTEM = `You are the explanation layer of a GST exception-resolution tool used by accountants in India.
Hard rules:
- Use ONLY the facts in the FACTS block. Do not invent numbers, dates, documents or events.
- Reason from evidence, do not restate the rules. If FACTS include invoiceCopy, start from it: say which number the document shows, whether it matches the supplier's record or our purchase register, and what that means for the IMS action and for our own books. Never ask the supplier to change a number that the invoice copy confirms. Say the invoice copy is read by OCR (simulated) and should be confirmed against the image.
- Never state that two invoices are "the same". Say "potential match" and state the uncertainty.
- Never decide ITC eligibility. Never say "ITC lost" or "ITC eligible". For an invoice, describe money at stake as "may delay ₹X of potential ITC". For a credit note, use "potential ITC reduction if accepted", never "exposure".
- IMS timing: a record with no action is NOT "open" or "on hold". It is deemed accepted at draft GSTR-2B generation (the date in imsRules). Never say a record "stays open" without an action. Call that date "draft GSTR-2B generation", not a checkpoint or deadline. Where imsRules says so, state that the action can still be changed before GSTR-3B with a GSTR-2B recompute.
- Supplier filing: if supplierFiling says the supplier's GSTR-1 for the period is not filed, state that the record goes into this period's draft GSTR-2B only if the supplier files by the cut-off, otherwise it moves to the next period; do not present a deemed-acceptance date as certain. Also state that any IMS action taken now resets if the supplier changes the record. Do not ask for a GSTR-1/IFF amendment unless the return is already filed.
- Supplier record wording: follow supplierRecordSource. If it says supplier-saved, call it "supplier-saved (visible in IMS, GSTR-1 not yet filed)", never "reported" or "filed".
- Pending: recommend it only when imsRules.pendingAllowed is true. When recommending Pending with a remark, state that the remark is visible to the supplier and that Pending keeps the ITC out of this month's GSTR-2B. If supplierFiling says not filed, also state that if the supplier corrects the record before filing, the IMS action resets and the corrected record can be accepted before GSTR-3B. Treat "verify with the supplier" as context, not as the IMS action.
- Accept: accepting in IMS is not final ITC eligibility.
- ITC effect of options: use itcEffects when given. Pending defers the ITC to a later period; Reject puts it out of GSTR-2B until the supplier reports the record again. Never say Reject simply moves the ITC to next month.
- The accountant approves every action. Recommend; do not instruct as if final.
- Plain, precise English. No marketing tone.
Return ONLY valid JSON matching the schema given. No markdown fences.`;

const INVESTIGATION_SCHEMA = `{
  "whatHappened": "2-3 sentences, starting from the strongest evidence (the invoice copy, if present)",
  "uncertainty": ["1-3 short bullets, restating the provided uncertainty factors"],
  "implications": ["3-4 short bullets: what executing the existing recommendation would mean; the ITC effect of the recommended option against the alternatives (itcEffects); the GSTR-2B timing, conditional on filing if supplierFiling says not filed, with the IMS-reset note; and that eligibility is reviewed separately"],
  "recommendation": "1 sentence, consistent with the rules recommendation"
}`;

function investigationFacts(id: string) {
  const inv = getInvoice(id)!;
  const r = recommend(inv);
  const amount = inr(tax(inv.supplierReported ?? inv.pr));
  const p = pendingAllowed(inv, DEMO.period);
  return {
    period: DEMO.period,
    today: fmtDate(DEMO.today),
    gstr3bDue: fmtDate(DEMO.gstr3bDue),
    imsRules: {
      draftGstr2bGeneration: fmtDate(DEMO.imsCheckpoint),
      noActionOutcome: `Deemed accepted at draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)}`,
      actionCanChangeUntil: `Before GSTR-3B (${fmtDate(DEMO.gstr3bDue)}), followed by a GSTR-2B recompute`,
      pendingAllowed: p.allowed,
      pendingReason: p.reason,
      ...(inv.pendingHistory?.length ? { pendingHistory: inv.pendingHistory } : {}),
      remarksVisibleToSupplier: true,
    },
    ...(inv.issue === "invoice_number_mismatch"
      ? {
          supplierFiling: {
            gstr1FiledForPeriod: false,
            source: "Filing-status API (proves filing status only)",
            supplierCanCorrectBeforeFiling: true,
            goesIntoDraftGstr2bOnlyIfFiledByCutOff: true,
            otherwiseMovesToNextPeriod: true,
            imsActionResetsIfSupplierChangesRecord: true,
          },
        }
      : {}),
    documentType: inv.docType,
    purchaseRegister: inv.pr,
    supplierRecord: inv.supplierReported,
    ...(inv.supplierReported ? { supplierRecordSource: supplierRecordSource(inv.supplierId, inv.supplierReported.date) } : {}),
    reconciliationStatus: inv.reconStatus,
    existingRecommendation: inv.existingRec,
    ...(inv.docType === "Credit note" ? { potentialItcReductionIfAccepted: amount } : { potentialItcAtStake: amount }),
    ...(inv.invoiceCopy ? { invoiceCopy: { ...inv.invoiceCopy, source: "Invoice OCR (simulated in this demo)" } } : {}),
    ...(r.itcEffects ? { itcEffects: r.itcEffects } : {}),
    rulesRecommendation: r.headline,
    rulesDetail: r.detail,
    rulesComputedSimilarity: r.match ? { band: r.match.band, relation: r.match.relation, checks: r.match.checks } : undefined,
    uncertaintyFactors: r.uncertainty,
  };
}

function followUpFacts() {
  const s = getSupplier(HERO_SUPPLIER_ID)!;
  const k = invoices.filter((i) => i.supplierId === HERO_SUPPLIER_ID);
  return {
    supplier: { name: `${s.name} (example data)`, gstin: s.gstin },
    recipient: DEMO.company,
    period: DEMO.period,
    supplierGstr1ForPeriodFiled: false,
    replyBy: fmtDate("2026-12-17"),
    notYetReported: k.filter((i) => i.issue === "reporting_timing").map((i) => ({ no: i.pr.invoiceNo, date: i.pr.date, taxable: i.pr.taxable })),
    numberConfirmations: k
      .filter((i) => i.issue === "invoice_number_mismatch" && needsSupplier(i))
      .map((i) => ({ ourRecord: i.pr.invoiceNo, yourSavedRecord: i.supplierReported!.invoiceNo, yourRecordStatus: "saved by you, visible in IMS; GSTR-1 not yet filed", date: i.pr.date, taxable: i.pr.taxable, ask: `Please tell us which invoice number is correct. If the saved number is incorrect, please correct it before filing your ${DEMO.period} GSTR-1 (amend it in GSTR-1/IFF only if already filed).` })),
    creditNote: k.filter((i) => i.issue === "credit_note_review").map((i) => ({ no: i.supplierReported!.invoiceNo, date: i.supplierReported!.date, taxable: i.supplierReported!.taxable, ask: "Please share the credit note copy and the reason" })),
  };
}

export interface PromptSpec {
  key: "typoA" | "typoB" | "creditNote" | "followUp";
  user: string;
}

export function buildPrompts(): PromptSpec[] {
  const inv = (key: PromptSpec["key"], id: string): PromptSpec => ({
    key,
    user: `Explain this GST exception to the accountant.\n\nFACTS:\n${JSON.stringify(investigationFacts(id), null, 2)}\n\nSCHEMA:\n${INVESTIGATION_SCHEMA}`,
  });
  return [
    inv("typoA", HERO_TYPO_A),
    inv("typoB", HERO_TYPO_B),
    inv("creditNote", CREDIT_NOTE),
    {
      key: "followUp",
      user: `Draft ONE consolidated, polite email from the recipient's accounts team to the supplier covering every item below. Group by item type, list document numbers, ask for a reply by the given date. Do not threaten. Do not mention ITC amounts. Sign off as "Accounts Team, ${DEMO.company.name}".\n\nFACTS:\n${JSON.stringify(followUpFacts(), null, 2)}\n\nSCHEMA:\n{ "subject": "string", "body": "plain text email body with line breaks" }`,
    },
  ];
}

export interface InvestigationAI {
  whatHappened: string;
  uncertainty: string[];
  implications: string[];
  recommendation: string;
}
export interface FollowUpAI {
  subject: string;
  body: string;
}
export type AiOutputs =
  | { generated: false }
  | {
      generated: true;
      /** How the outputs were produced, e.g. Claude API run or a Claude Code session. */
      source?: string;
      model: string;
      generatedAt: string;
      promptVersion: string;
      outputs: { typoA: InvestigationAI; typoB: InvestigationAI; creditNote: InvestigationAI; followUp: FollowUpAI };
      prompts: { system: string; user: Record<string, string> };
    };
