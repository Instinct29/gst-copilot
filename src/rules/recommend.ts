import type { Invoice } from "@/data/types";
import { DEMO, daysBetween, fmtDate } from "@/data/calendar";
import { matchScore, type MatchResult } from "./matchScore";
import { pendingAllowed } from "./pendingAllowed";

export type CopilotCode =
  | "verify_dont_reject"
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
  const noActionNote =`With no action it will be deemed accepted at draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)}; the action can still be changed before GSTR-3B (${fmtDate(DEMO.gstr3bDue)}) with a GSTR-2B recompute.`;

  if (inv.issue === "invoice_number_mismatch" && inv.supplierReported) {
    const m = matchScore(inv, inv.pr, inv.supplierReported);
    const missing = m.checks.filter((c) => c.supporting && !c.pass).map((c) => `${c.field} not available to confirm`);
    const canPend = pendingAllowed(inv, DEMO.period).allowed;
    if (m.band === "high") {
      return {
        code: "verify_dont_reject",
        headline: canPend
          ? `Don't execute Reject. Mark Pending in IMS with a remark asking the supplier to correct the invoice number before filing their ${DEMO.period} GSTR-1.`
          : "Don't execute Reject. Verify with the supplier.",
        summary: `Only the number format differs. Pending keeps ITC out of this 2B; a correction can be accepted before GSTR-3B.`,
        detail: `Rules found the same serial in a different format, and GSTIN, date, value and tax all agree. The existing rule recommends Reject only because the number strings differ, so the case is one to verify with the supplier, not to reject. ${notFiledNote} ${canPend ? pendingNote + " The remark is visible to the supplier." : ""} ${noActionNote}`.replace(/  +/g, " "),
        differsFromExisting: true,
        match: m,
        uncertainty: [
          "The number format differs, so the records are a potential match, not confirmed as the same transaction.",
          ...missing,
          "The supplier has not yet confirmed which number is the legal invoice number.",
        ],
      };
    }
    if (m.band === "medium" && canPend) {
      return {
        code: "pending_with_remark",
        headline: "Mark Pending in IMS with a remark asking the supplier which invoice number is correct.",
        summary: `Two digits are transposed. Pending with a remark (visible to the supplier) keeps ITC out of this 2B.`,
        detail: `Two adjacent digits are transposed. All values agree, but a transposition can also be a genuinely different invoice. Pending is allowed for a normal invoice, and the remark is visible to the supplier. ${notFiledNote} ${pendingNote} Leaving it with no action is not neutral: it would be deemed accepted at draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)}.`,
        differsFromExisting: true,
        match: m,
        uncertainty: [
          "Transposed digits could be a data-entry error or a separate invoice with the same value.",
          ...missing,
          "No document reference (PO/GRN) links this entry to the supplier's record.",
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
      headline: `Action in IMS before draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)} (${d14} days).`,
      detail: `Records match. Accept is the available primary action, consistent with the existing recommendation; Reject is the alternative. Accepting in IMS is not final ITC eligibility, which the accountant reviews separately. ${noActionNote}`,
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
