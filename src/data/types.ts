export type ExceptionStatus = "Open" | "Investigated" | "Awaiting supplier" | "Matched" | "Resolved";
export type ItcStatus = "Eligibility review" | "ITC impact review" | "Eligible" | "Claimed" | "Reversed" | "Not eligible";
export type DocType = "Invoice" | "Credit note";
export type ExistingRec = "Accept" | "Reject" | "Pending" | "None (not in IMS)";

export type IssueType =
  | "reporting_timing"
  | "invoice_number_mismatch"
  | "ims_checkpoint"
  | "credit_note_review";

export type Source =
  | "Purchase register"
  | "IMS"
  | "GSTR-2B"
  | "GSTR-1/IFF (supplier-reported)"
  | "Supplier-saved (visible in IMS, GSTR-1 not yet filed)"
  | "Filing-status API"
  | "PO/GRN"
  | "Reconciliation"
  | "Invoice OCR";

/** A tax document as it appears in one source. */
export interface DocRecord {
  gstin: string;
  invoiceNo: string;
  date: string; // ISO yyyy-mm-dd
  taxable: number;
  igst: number;
  cgst: number;
  sgst: number;
}

export interface Invoice {
  id: string;
  supplierId: string;
  docType: DocType;
  isAmendment: boolean;
  issue: IssueType;
  /** Recipient's purchase register entry. */
  pr: DocRecord;
  /** Supplier-reported record (GSTR-1/IFF → IMS/2B). null = not reported yet. */
  supplierReported: DocRecord | null;
  imsAction: "No action" | "Accepted" | "Rejected" | "Pending" | "Not in IMS";
  /** Tax periods in which this document was kept Pending in IMS (e.g. ["Oct-2026"]). */
  pendingHistory?: string[];
  reconStatus: string;
  existingRec: ExistingRec;
  po?: string; // where available
  grn?: string; // where available
  irn?: string; // where available
  /** The invoice document itself, read by Invoice OCR (simulated in the demo). */
  invoiceCopy?: { invoiceNo: string; irnPresent: boolean };
  exceptionStatus: ExceptionStatus;
  itcStatus: ItcStatus;
  /** Used only by the next-period simulation. */
  nextPeriod?: { outcome: string; reportedAfter?: DocRecord | null; correctedPr?: Partial<DocRecord> };
}

export interface FilingSignal {
  label: string;
  value: string;
  source: Source;
  proves: "filing status only" | "invoice reported by supplier" | "invoice saved by supplier (GSTR-1 not yet filed)" | "invoice matched recipient records";
}

export interface Supplier {
  id: string;
  name: string;
  gstin: string;
  email: string;
  signals: FilingSignal[];
  /** Tax periods for which the supplier's GSTR-1 is filed (demo data, from the Filing-status API). */
  gstr1FiledPeriods: string[];
}

/** Aggregates for suppliers outside the deep-dive (queue only). */
export interface SupplierSummary {
  supplierId: string;
  name: string;
  gstin: string;
  exceptions: number;
  exposure: number;
  missingIn2B: number;
  imsAwaiting: number;
  rejectOnHighSimilarity: number;
  pendingNotAllowed: number;
  headline: string;
}
