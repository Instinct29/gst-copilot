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
  const noActionNote =`With no action it will be deemed accepted at draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)}; the action can still be changed before GSTR-3B (${fmtDate(DEMO.gstr3bDue)}) with a GSTR-2B recompute.`;

  if (inv.issue === "invoice_number_mismatch" && inv.supplierReported) {
    const m = matchScore(inv, inv.pr, inv.supplierReported);
    const missing = m.checks.filter((c) => c.supporting && !c.pass).map((c) => `${c.field} not available to confirm`);
    if (m.band === "high") {
      return {
        code: "verify_dont_reject",
        headline: "Don't execute Reject. Verify with the supplier.",
        summary: `GSTIN, date, value and tax agree; only the number format differs. Supplier can still correct before filing; no action = deemed accepted on ${draft2b}.`,
        detail: `Rules found the same serial in a different format, and GSTIN, date, value and tax all agree. The existing rule recommends Reject only because the number strings differ. ${notFiledNote} ${noActionNote}`,
        differsFromExisting: true,
        match: m,
        uncertainty: [
          "The number format differs, so the records are a potential match, not confirmed as the same transaction.",
          ...missing,
          "The supplier has not yet confirmed which number is the legal invoice number.",
        ],
      };
    }
    if (m.band === "medium" && pendingAllowed(inv, DEMO.period).allowed) {
      return {
        code: "pending_with_remark",
        headline: "Mark Pending in IMS with a remark asking the supplier to confirm the invoice number.",
        summary: `Values agree but two digits are transposed. Pending with a remark (visible to the supplier) avoids deemed acceptance on ${draft2b}.`,
        detail: `Two adjacent digits are transposed. All values agree, but a transposition can also be a genuinely different invoice. Pending is allowed for a normal invoice, and the remark is visible to the supplier. ${notFiledNote} Leaving it with no action is not neutral: it would be deemed accepted at draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)}.`,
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
      summary: `Records match; Accept agrees with the existing recommendation. No action = deemed accepted on ${draft2b}.`,
      headline: `Action in IMS before draft GSTR-2B generation on ${fmtDate(DEMO.imsCheckpoint)} (${d14} days).`,
      detail: `Records match. Accept is consistent with the existing recommendation. ${noActionNote}`,
      differsFromExisting: false,
      uncertainty: ["Matching records does not establish ITC eligibility."],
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
