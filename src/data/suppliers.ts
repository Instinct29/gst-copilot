import type { Supplier, SupplierSummary } from "./types";

// All names and GSTINs are fictional.
export const HERO_SUPPLIER_ID = "kaveri";

export const suppliers: Supplier[] = [
  {
    id: "kaveri",
    name: "Kaveri Packaging Pvt Ltd",
    gstin: "09AAKCK4821M1Z3",
    email: "accounts@kaveri-packaging.example",
    signals: [
      {
        label: "GSTR-1 for Oct-2026",
        value: "Filed on 11 Nov 2026",
        source: "Filing-status API",
        proves: "filing status only",
      },
      {
        label: "GSTR-1 for Nov-2026",
        value: "Not filed as of 12 Dec 2026 (due 11 Dec)",
        source: "Filing-status API",
        proves: "filing status only",
      },
      {
        label: "Nov invoices visible in IMS",
        value: "4 of 12 exception documents",
        source: "IMS",
        proves: "invoice reported by supplier",
      },
    ],
  },
];

export const otherSupplierSummaries: SupplierSummary[] = [
  { supplierId: "northline", name: "Northline Steel Traders", gstin: "07AAFCN7719K1ZQ", exceptions: 9, exposure: 126000, missingIn2B: 9, imsAwaiting: 0, rejectOnHighSimilarity: 0, pendingNotAllowed: 0, headline: "9 invoices missing in 2B, supplier filed late" },
  { supplierId: "rapid", name: "Rapid Freight Logistics", gstin: "09AAGFR3302P1Z8", exceptions: 7, exposure: 31500, missingIn2B: 2, imsAwaiting: 5, rejectOnHighSimilarity: 0, pendingNotAllowed: 0, headline: "5 IMS records with no action before the 14th" },
  { supplierId: "orbit", name: "Orbit Electricals", gstin: "06AAHCO5561L1Z2", exceptions: 5, exposure: 22000, missingIn2B: 0, imsAwaiting: 5, rejectOnHighSimilarity: 0, pendingNotAllowed: 0, headline: "5 taxable-value mismatches (Reject recommended)" },
  { supplierId: "greenleaf", name: "Greenleaf Office Supplies", gstin: "09AAJFG8840B1Z6", exceptions: 4, exposure: 6800, missingIn2B: 4, imsAwaiting: 0, rejectOnHighSimilarity: 0, pendingNotAllowed: 0, headline: "4 low-value invoices missing in 2B" },
  { supplierId: "metro", name: "Metro Facility Services", gstin: "09AAKCM2290Q1Z1", exceptions: 3, exposure: 12600, missingIn2B: 0, imsAwaiting: 3, rejectOnHighSimilarity: 0, pendingNotAllowed: 1, headline: "1 credit note in IMS, 2 date mismatches" },
];

export function getSupplier(id: string) {
  return suppliers.find((s) => s.id === id);
}
