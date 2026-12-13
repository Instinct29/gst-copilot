import type { Invoice, SupplierSummary } from "@/data/types";
import { DEMO, daysBetween, fmtDate, inr } from "@/data/calendar";
import { tax } from "@/data/invoices";
import { matchScore } from "./matchScore";
import { pendingAllowed } from "./pendingAllowed";

export interface Reason {
  label: string;
  points: number;
}

export interface Ranked {
  summary: SupplierSummary;
  score: number;
  reasons: Reason[];
}

/** Builds a queue summary from the detailed invoices of one supplier. */
export function summarise(supplierId: string, name: string, gstin: string, invs: Invoice[]): SupplierSummary {
  const ims = invs.filter((i) => i.imsAction === "No action" || i.imsAction === "Pending");
  return {
    supplierId,
    name,
    gstin,
    exceptions: invs.length,
    // Credit notes reduce ITC if accepted; they are not counted as exposure.
    exposure: invs.filter((i) => i.docType !== "Credit note").reduce((s, i) => s + tax(i.supplierReported ?? i.pr), 0),
    missingIn2B: invs.filter((i) => !i.supplierReported).length,
    imsAwaiting: ims.length,
    rejectOnHighSimilarity: invs.filter(
      (i) => i.existingRec === "Reject" && i.supplierReported && matchScore(i, i.pr, i.supplierReported).band === "high",
    ).length,
    pendingNotAllowed: ims.filter((i) => !pendingAllowed(i, DEMO.period).allowed).length,
    headline: "",
  };
}

/** Deterministic, explainable priority. Every point has a reason the accountant can read. */
export function rank(s: SupplierSummary): Ranked {
  const d14 = daysBetween(DEMO.today, DEMO.imsCheckpoint);
  const d3b = daysBetween(DEMO.today, DEMO.gstr3bDue);
  const reasons: Reason[] = [];

  if (s.rejectOnHighSimilarity > 0)
    reasons.push({ label: `${s.rejectOnHighSimilarity} Reject recommendation(s) where every key field matches`, points: 30 });
  if (s.imsAwaiting > 0)
    reasons.push({ label: `${s.imsAwaiting} IMS record(s) not yet accepted or rejected; ${d14} days to draft GSTR-2B generation (${fmtDate(DEMO.imsCheckpoint)}). No-action records in it are deemed accepted; records go in only if the supplier files by the cut-off, otherwise next period`, points: Math.min(25, 10 + s.imsAwaiting * 3) });
  if (s.pendingNotAllowed > 0)
    reasons.push({ label: `Pending not available for ${s.pendingNotAllowed} document(s); decide before GSTR-3B (${fmtDate(DEMO.gstr3bDue)})`, points: 15 });
  if (s.missingIn2B > 0)
    reasons.push({ label: `${s.missingIn2B} invoice(s) missing in 2B; ${d3b} days to GSTR-3B`, points: Math.min(15, 5 + s.missingIn2B) });
  reasons.push({ label: `${inr(s.exposure)} potential ITC exposure`, points: Math.min(30, Math.round(s.exposure / 5000)) });

  reasons.sort((a, b) => b.points - a.points);
  return { summary: s, score: reasons.reduce((t, r) => t + r.points, 0), reasons };
}

export type PriorityLevel = "High" | "Medium" | "Low";

/**
 * Plain-language priority shown in the queue. The points stay in "Why ranked here" only, so a
 * score such as 99 is never read as a 99% chance of anything (user feedback, 13 Dec 2026).
 */
export function priorityLevel(score: number): PriorityLevel {
  return score >= 60 ? "High" : score >= 35 ? "Medium" : "Low";
}
