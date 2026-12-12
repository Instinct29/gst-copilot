/** Hard-coded demo clock so the story is identical on every run. */
export const DEMO = {
  today: "2026-12-12",
  period: "Nov-2026",
  nextPeriod: "Dec-2026",
  /** Draft GSTR-2B for Nov is generated on 14 Dec; IMS records with no action are deemed accepted. */
  imsCheckpoint: "2026-12-14",
  gstr3bDue: "2026-12-20",
  /** Section 16(4): 30 Nov after the FY end, or annual return date if earlier. FY 2026-27. */
  sec164Limit: "2027-11-30",
  rulesVersion: "rules v1.3",
  company: { name: "Acme Industries Pvt Ltd (fictional)", gstin: "09AABCA1234D1Z9" },
  totals: { invoices: 500, exceptions: 40 },
} as const;

export function daysBetween(fromIso: string, toIso: string): number {
  const ms = Date.parse(toIso + "T00:00:00Z") - Date.parse(fromIso + "T00:00:00Z");
  return Math.round(ms / 86_400_000);
}

export function fmtDate(iso: string): string {
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function inr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}
