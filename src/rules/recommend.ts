import type { Invoice } from "@/data/types";
import { DEMO, daysBetween, fmtDate, inr } from "@/data/calendar";
import { tax } from "@/data/invoices";
import { supplierFiled } from "@/data/suppliers";
import { matchScore, type MatchResult } from "./matchScore";
import { pendingAllowed } from "./pendingAllowed";

export type CopilotCode =
  | "accept_fix_register"
  | "pending_with_remark"
  | "manual_review"
  | "review_accept_or_reject_before_3b"
  | "act_before_checkpoint"
  | "follow_up_supplier";

export interface CopilotRecommendation {
  code: CopilotCode;
  headline: string;
  /** Two short lines for the Copilot card; full reasoning stays in detail and implications. */
  summary: string;
  detail: string;
  /** ITC effect of each IMS option, where the choice matters for this period's ITC. */
  itcEffects?: string[];
  differsFromExisting: boolean;
  match?: MatchResult;
  /** Deterministic uncertainty factors (the AI may phrase them, never invent new facts). */
  uncertainty: string[];
}

export function recommend(inv: Invoice): CopilotRecommendation {
  const d3b = daysBetween(DEMO.today, DEMO.gstr3bDue);
  const d14 = daysBetween(DEMO.today, DEMO.imsCheckpoint);
  /** IMS: records with no action are deemed accepted at draft GSTR-2B generation; actions can change until GSTR-3B with a recompute. */
  /** Kaveri's Nov GSTR-1 is not filed yet, so the supplier can still correct the record. */
  const notFiledNote = `The supplier's ${DEMO.period} GSTR-1 is not filed yet, so the supplier can still correct the invoice number before filing; any IMS action taken now resets if the supplier changes the record.`;
  const draft2b = fmtDate(DEMO.imsCheckpoint);
  const d3bDate = fmtDate(DEMO.gstr3bDue);
  /** What Pending does here, given the supplier's GSTR-1 is not filed. */
  const pendingNote = `Pending keeps the ITC out of this month's GSTR-2B. If the supplier corrects the record before filing their ${DEMO.period} GSTR-1, the IMS action resets and the corrected record can be accepted before GSTR-3B (${d3bDate}).`;
  const supRec = inv.supplierReported;
  const filed = supRec ? supplierFiled(inv.supplierId, supRec.date) : true;
  /** Only records the supplier has filed by the cut-off reach this period's draft GSTR-2B. */
  const notInDraftNote = `The supplier's ${DEMO.period} GSTR-1 is not filed yet, so this record goes into the ${DEMO.period} draft GSTR-2B (${draft2b}) only if the supplier files by the cut-off; otherwise it moves to the next period's GSTR-2B.`;
  const noActionNote =`With no action it will be deemed accepted at draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)}; the action can still be changed before GSTR-3B (${fmtDate(DEMO.gstr3bDue)}) with a GSTR-2B recompute.`;

  if (inv.issue === "invoice_number_mismatch" && inv.supplierReported) {
    const m = matchScore(inv, inv.pr, inv.supplierReported);
    const missing = m.checks.filter((c) => c.supporting && !c.pass).map((c) => `${c.field} not available to confirm`);
    const canPend = pendingAllowed(inv, DEMO.period).allowed;
    const timing = filed ? noActionNote : `${notInDraftNote} If it is included, no action means it is deemed accepted at draft GSTR-2B generation; the action can still be changed before GSTR-3B (${d3bDate}) with a GSTR-2B recompute.`;
    const amt = inr(tax(inv.supplierReported));
    const effects = (acceptNote: string) => [
      `Accept: ${amt} counts in ${DEMO.period} ITC${filed ? "" : " (if the supplier files by the cut-off; otherwise next period)"}${acceptNote}.`,
      `Pending: ${amt} is deferred to a later period until the record is accepted.`,
      `Reject: ${amt} is out of GSTR-2B (ITC rejected) until the supplier reports the record again.`,
    ];
    const copy = inv.invoiceCopy;
    if (m.band === "high" && copy && copy.invoiceNo === inv.supplierReported.invoiceNo) {
      return {
        code: "accept_fix_register",
        headline: "Accept in IMS and fix our purchase register (Force Match). No request to the supplier.",
        summary: `Invoice copy (OCR) shows ${copy.invoiceNo}${copy.irnPresent ? " with an IRN" : ""}: our ERP reformatted the number. Accept, then Force Match.`,
        detail: `The invoice copy (Invoice OCR, simulated) shows ${copy.invoiceNo}${copy.irnPresent ? ", with an IRN" : ""}, the same number the supplier saved, so the supplier's record matches the legal document. Our purchase register shows ${inv.pr.invoiceNo} because our ERP reformatted the number. GSTIN, date, value and tax agree. The existing rule recommends Reject only because the number strings differ. Recommended: Accept in IMS and fix our purchase register by Force Match; the fix is in our books, so nothing is asked of the supplier. ${timing} Accepting in IMS is not final ITC eligibility, which the accountant reviews separately.`,
        itcEffects: effects(""),
        differsFromExisting: true,
        match: m,
        uncertainty: [
          "The invoice copy is read by OCR (simulated here); in production the accountant confirms the reading against the image.",
          "Accepting in IMS is not a final ITC eligibility decision.",
          "If the supplier edits the saved record before filing, the IMS action resets.",
        ],
      };
    }
    if ((m.band === "medium" || m.band === "high") && canPend) {
      const what =
        m.relation === "transposition"
          ? "Two adjacent digits are transposed. All values agree, but a transposition can also be a genuinely different invoice, and no invoice copy is available to settle it."
          : "Only the number format differs, but no invoice copy is available to confirm which number is the legal one.";
      return {
        code: "pending_with_remark",
        headline: "Mark Pending in IMS with a remark asking the supplier which invoice number is correct.",
        summary: m.relation === "transposition" ? `Two digits are transposed and no invoice copy is available. Pending with a remark (visible to the supplier).` : `No invoice copy to confirm the number. Pending with a remark (visible to the supplier).`,
        detail: `${what} Pending is allowed for a normal invoice, and the remark is visible to the supplier. ${notFiledNote} ${pendingNote} ${filed ? `Leaving it with no action is not neutral: it would be deemed accepted at draft GSTR-2B generation on ${draft2b}.` : `It goes into the ${DEMO.period} draft GSTR-2B (${draft2b}) only if the supplier files by the cut-off; otherwise it moves to the next period's GSTR-2B. If it is included, leaving it with no action is not neutral: it would be deemed accepted at draft GSTR-2B generation.`}`,
        itcEffects: effects(", but only if it is the same invoice"),
        differsFromExisting: true,
        match: m,
        uncertainty: [
          "Transposed digits could be a data-entry error or a separate invoice with the same value.",
          ...missing,
          "No invoice copy or document reference (PO/GRN) links this entry to the supplier's record.",
        ],
      };
    }
    return {
      code: "manual_review",
      headline: "Low similarity. Review manually.",
      summary: "Values or identifiers do not align.",
      detail: "Values or identifiers do not align.",
      differsFromExisting: false,
      match: m,
      uncertainty: ["Records may be unrelated."],
    };
  }

  if (inv.issue === "credit_note_review") {
    const p = pendingAllowed(inv, DEMO.period);
    if (p.allowed)
      return {
        code: "review_accept_or_reject_before_3b",
        headline: `Review against records. Pending is available for this period only.`,
        summary: p.reason,
        detail: `${p.reason} ${d3b} days to GSTR-3B.`,
        differsFromExisting: false,
        uncertainty: ["The credit note is not booked in the purchase register yet, so the commercial basis is unverified."],
      };
    const prior = (inv.pendingHistory ?? []).filter((x) => x !== DEMO.period).join(", ");
    return {
      code: "review_accept_or_reject_before_3b",
      summary: `Already kept Pending in ${prior}, so Pending isn't available now. No action = deemed accepted on ${draft2b}.`,
      headline: `Pending isn't available (already kept Pending in ${prior}). Review against records, then Accept or Reject before GSTR-3B (${fmtDate(DEMO.gstr3bDue)}).`,
      detail: `${p.reason} The existing recommendation (Pending) can't be executed for ${DEMO.period}. ${noActionNote} ${d3b} days to GSTR-3B.`,
      differsFromExisting: true,
      uncertainty: [
        "The credit note is not booked in the purchase register yet, so the commercial basis is unverified.",
        "Accepting may require a corresponding ITC reduction; that is an accountant decision.",
      ],
    };
  }

  if (inv.issue === "ims_checkpoint") {
    return {
      code: "act_before_checkpoint",
      summary: `Records match. Accept is the available primary action; Reject is the alternative. Accepting in IMS isn't final ITC eligibility.`,
      headline: filed
        ? `Action in IMS before draft GSTR-2B generation on ${draft2b} (${d14} days).`
        : `Records match: Accept in IMS. It reaches the ${DEMO.period} draft GSTR-2B (${draft2b}) only if the supplier files by the cut-off.`,
      detail: `Records match. Accept is the available primary action, consistent with the existing recommendation; Reject is the alternative. Accepting in IMS is not final ITC eligibility, which the accountant reviews separately. ${filed ? noActionNote : `${notInDraftNote} If it is included, no action means it is deemed accepted at draft GSTR-2B generation; the action can still be changed before GSTR-3B (${d3bDate}) with a GSTR-2B recompute.`}`,
      differsFromExisting: false,
      uncertainty: ["Matching records does not establish ITC eligibility; accepting in IMS is not a final eligibility decision."],
    };
  }

  return {
    code: "follow_up_supplier",
    headline: "Supplier hasn't reported this invoice yet. Include it in the follow-up.",
    summary: `Not in GSTR-2B/IMS yet; the supplier's ${DEMO.period} GSTR-1 is not filed.`,
    detail: `Not in GSTR-2B/IMS. Supplier's Nov GSTR-1 is not filed (Filing-status API). ${d3b} days to GSTR-3B.`,
    differsFromExisting: false,
    uncertainty: ["The filing-status signal proves only whether the supplier filed, not whether this invoice is included."],
  };
}
