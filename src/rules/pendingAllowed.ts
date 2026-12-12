import type { Invoice } from "@/data/types";

/**
 * Whether "Pending" is an available IMS action for this document in the given period.
 * Since Oct 2025, credit notes (and downward amendments) can be kept Pending for ONE tax period only.
 * So the rule checks the document's Pending history, not just its type.
 * Simplified for the prototype; to validate with domain experts.
 */
export function pendingAllowed(
  inv: Pick<Invoice, "docType" | "isAmendment" | "pendingHistory">,
  period: string,
): { allowed: boolean; reason: string } {
  const limited = inv.docType === "Credit note" || inv.isAmendment;
  if (!limited) return { allowed: true, reason: "Pending is available for this document type." };

  const label = inv.docType === "Credit note" ? "credit note" : "amendment";
  const prior = (inv.pendingHistory ?? []).filter((p) => p !== period);
  if (prior.length > 0)
    return {
      allowed: false,
      reason: `Pending isn't available: this ${label} was already kept Pending in ${prior.join(", ")}, and a ${label} can be kept Pending for only one tax period.`,
    };
  return { allowed: true, reason: `Pending is available for this ${label}, for one tax period only.` };
}
