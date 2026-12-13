import type { DocRecord, Invoice } from "@/data/types";

export type NumberRelation = "identical" | "format_only" | "transposition" | "different";
export type SimilarityBand = "high" | "medium" | "low";

export interface Check {
  field: string;
  pass: boolean;
  detail: string;
  /** Supporting checks (PO/GRN/IRN) are "where available" and never decide the band on their own. */
  supporting?: boolean;
}

export interface MatchResult {
  checks: Check[];
  relation: NumberRelation;
  numberSimilarity: number; // 0..1
  band: SimilarityBand;
  label: string;
}

const digitGroups = (s: string) => s.match(/\d+/g) ?? [];
const alnum = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

function yearSuffixes(groups: string[]): Set<string> {
  const out = new Set<string>();
  for (const g of groups) {
    if (g.length === 4 && g.startsWith("20")) out.add(g.slice(2));
    else if (g.length === 2) out.add(g);
  }
  return out;
}

function isAdjacentTransposition(a: string, b: string): boolean {
  const len = Math.max(a.length, b.length);
  a = a.padStart(len, "0");
  b = b.padStart(len, "0");
  const diff: number[] = [];
  for (let i = 0; i < len; i++) if (a[i] !== b[i]) diff.push(i);
  return diff.length === 2 && diff[1] === diff[0] + 1 && a[diff[0]] === b[diff[1]] && a[diff[1]] === b[diff[0]];
}

function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

/** Compares two invoice numbers. Pure, deterministic. */
export function compareInvoiceNumbers(a: string, b: string): { relation: NumberRelation; similarity: number } {
  if (alnum(a) === alnum(b)) return { relation: "identical", similarity: 1 };
  const ga = digitGroups(a);
  const gb = digitGroups(b);
  const sa = ga.at(-1);
  const sb = gb.at(-1);
  if (sa && sb) {
    if (parseInt(sa, 10) === parseInt(sb, 10)) {
      const ya = yearSuffixes(ga.slice(0, -1));
      const yb = yearSuffixes(gb.slice(0, -1));
      const compatible = ya.size === 0 || yb.size === 0 || [...ya].some((y) => yb.has(y));
      if (compatible) return { relation: "format_only", similarity: 0.95 };
    }
    if (isAdjacentTransposition(sa, sb)) return { relation: "transposition", similarity: 0.75 };
  }
  const x = alnum(a);
  const y = alnum(b);
  const sim = 1 - levenshtein(x, y) / Math.max(x.length, y.length, 1);
  return { relation: "different", similarity: Math.round(sim * 100) / 100 };
}

const RELATION_TEXT: Record<NumberRelation, string> = {
  identical: "Identical",
  format_only: "Same serial, different format",
  transposition: "Two adjacent digits transposed",
  different: "Different numbers",
};

/** Rules-computed similarity between the recipient's record and the supplier-reported record. */
export function matchScore(inv: Pick<Invoice, "po" | "grn" | "irn" | "invoiceCopy">, pr: DocRecord, sup: DocRecord): MatchResult {
  const num = compareInvoiceNumbers(pr.invoiceNo, sup.invoiceNo);
  const taxOk = pr.igst === sup.igst && pr.cgst === sup.cgst && pr.sgst === sup.sgst;
  const checks: Check[] = [
    { field: "Supplier GSTIN", pass: pr.gstin === sup.gstin, detail: pr.gstin === sup.gstin ? `Both ${pr.gstin}` : `${pr.gstin} vs ${sup.gstin}` },
    { field: "Invoice date", pass: pr.date === sup.date, detail: pr.date === sup.date ? `Both ${pr.date}` : `${pr.date} vs ${sup.date}` },
    { field: "Taxable value", pass: Math.abs(pr.taxable - sup.taxable) <= 1, detail: `${pr.taxable.toLocaleString("en-IN")} vs ${sup.taxable.toLocaleString("en-IN")}` },
    { field: "Tax breakup (IGST/CGST/SGST)", pass: taxOk, detail: taxOk ? "Identical" : "Differs" },
    {
      field: "Invoice number",
      pass: num.relation !== "different",
      detail: `${pr.invoiceNo} vs ${sup.invoiceNo}: ${RELATION_TEXT[num.relation]}`,
    },
    {
      field: "PO / GRN",
      pass: Boolean(inv.po || inv.grn),
      supporting: true,
      detail: inv.po || inv.grn ? `${[inv.po, inv.grn].filter(Boolean).join(", ")} on file (recipient side)` : "Not available",
    },
    { field: "IRN", pass: Boolean(inv.irn || inv.invoiceCopy?.irnPresent), supporting: true, detail: inv.irn ? inv.irn : inv.invoiceCopy?.irnPresent ? "Present on the invoice copy (Invoice OCR, simulated)" : "Not available" },
  ];

  const coreOk = checks.filter((c) => !c.supporting && c.field !== "Invoice number").every((c) => c.pass);
  let band: SimilarityBand = "low";
  if (coreOk && (num.relation === "identical" || num.relation === "format_only")) band = "high";
  else if (coreOk && num.relation === "transposition") band = "medium";

  const label =
    band === "high"
      ? "Potential match: high evidence similarity"
      : band === "medium"
        ? "Potential match: medium evidence similarity"
        : "Low evidence similarity";

  return { checks, relation: num.relation, numberSimilarity: num.similarity, band, label };
}
