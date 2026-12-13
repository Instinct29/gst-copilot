import type { DocRecord, Invoice } from "./types";

const G = "09AAKCK4821M1Z3"; // Kaveri Packaging (fictional), intra-state → CGST+SGST

function rec(invoiceNo: string, date: string, taxable: number): DocRecord {
  const half = Math.round(taxable * 0.09);
  return { gstin: G, invoiceNo, date, taxable, igst: 0, cgst: half, sgst: half };
}

function late(n: number, no: string, date: string, taxable: number, reported: boolean): Invoice {
  return {
    id: `kav-late-${n}`,
    supplierId: "kaveri",
    docType: "Invoice",
    isAmendment: false,
    issue: "reporting_timing",
    pr: rec(no, date, taxable),
    supplierReported: null,
    imsAction: "Not in IMS",
    reconStatus: "Missing in GSTR-2B",
    existingRec: "None (not in IMS)",
    po: `PO-7${700 + n}`,
    exceptionStatus: "Open",
    itcStatus: "Eligibility review",
    nextPeriod: reported
      ? { outcome: "Supplier filed Nov GSTR-1 late; invoice now in Dec IMS/2B with matching values", reportedAfter: rec(no, date, taxable) }
      : { outcome: "Still not reported by supplier; carried forward to next cycle", reportedAfter: null },
  };
}

export const HERO_TYPO_A = "kav-typo-a";
export const HERO_TYPO_B = "kav-typo-b";
export const CREDIT_NOTE = "kav-crn";
export const IMS_CHECKPOINT = "kav-ims";

export const invoices: Invoice[] = [
  late(1, "INV-2026-0402", "2026-11-03", 42000, true),
  late(2, "INV-2026-0409", "2026-11-06", 38500, true),
  late(3, "INV-2026-0423", "2026-11-12", 61000, true),
  late(4, "INV-2026-0431", "2026-11-15", 27500, true),
  late(5, "INV-2026-0440", "2026-11-19", 54000, true),
  late(6, "INV-2026-0447", "2026-11-22", 33000, true),
  late(7, "INV-2026-0455", "2026-11-26", 46500, true),
  late(8, "INV-2026-0462", "2026-11-29", 29000, false),

  // Typo A: format difference only. Same serial, same values.
  {
    id: HERO_TYPO_A,
    supplierId: "kaveri",
    docType: "Invoice",
    isAmendment: false,
    issue: "invoice_number_mismatch",
    pr: rec("INV-2026-0418", "2026-11-10", 100000),
    supplierReported: rec("INV/26-27/418", "2026-11-10", 100000),
    imsAction: "No action",
    reconStatus: "Probable Match",
    existingRec: "Reject",
    po: "PO-7781",
    grn: "GRN-5512",
    // Simulated Invoice OCR of the supplier's invoice copy: the supplier's number is the legal one.
    invoiceCopy: { invoiceNo: "INV/26-27/418", irnPresent: true },
    exceptionStatus: "Open",
    itcStatus: "Eligibility review",
    nextPeriod: {
      outcome: "Purchase register corrected to the supplier's legal number INV/26-27/418 (Force Match in our books); next reconciliation shows Match",
      correctedPr: { invoiceNo: "INV/26-27/418" },
    },
  },

  // Typo B: transposed digits. Same values, but serial differs.
  {
    id: HERO_TYPO_B,
    supplierId: "kaveri",
    docType: "Invoice",
    isAmendment: false,
    issue: "invoice_number_mismatch",
    pr: rec("INV-2026-0672", "2026-11-17", 50000),
    supplierReported: rec("INV-2026-0627", "2026-11-17", 50000),
    imsAction: "No action",
    reconStatus: "Invoice Number Mismatch",
    existingRec: "Reject",
    exceptionStatus: "Open",
    itcStatus: "Eligibility review",
    nextPeriod: {
      outcome: "Supplier confirmed the correct number is INV-2026-0627 (data-entry error on our side); purchase register corrected; next reconciliation shows Match",
      correctedPr: { invoiceNo: "INV-2026-0627" },
    },
  },

  // Matched but no IMS action yet, near the 14th checkpoint.
  {
    id: IMS_CHECKPOINT,
    supplierId: "kaveri",
    docType: "Invoice",
    isAmendment: false,
    issue: "ims_checkpoint",
    pr: rec("INV-2026-0436", "2026-11-14", 40000),
    supplierReported: rec("INV-2026-0436", "2026-11-14", 40000),
    imsAction: "No action",
    reconStatus: "Match",
    existingRec: "Accept",
    po: "PO-7790",
    grn: "GRN-5530",
    exceptionStatus: "Open",
    itcStatus: "Eligibility review",
  },

  // Credit note from supplier, not yet booked by us. Already kept Pending in Oct-2026.
  {
    id: CREDIT_NOTE,
    supplierId: "kaveri",
    docType: "Credit note",
    isAmendment: false,
    issue: "credit_note_review",
    pr: { ...rec("CRN/26-27/031", "2026-10-24", 20000), invoiceNo: "(not booked)" },
    supplierReported: rec("CRN/26-27/031", "2026-10-24", 20000),
    imsAction: "Pending",
    pendingHistory: ["Oct-2026"],
    reconStatus: "Not Present in Purchase",
    existingRec: "Pending",
    exceptionStatus: "Open",
    itcStatus: "ITC impact review",
  },
];

export function getInvoice(id: string) {
  return invoices.find((i) => i.id === id);
}

export function tax(r: DocRecord) {
  return r.igst + r.cgst + r.sgst;
}
