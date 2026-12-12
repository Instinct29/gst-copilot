import { supplierRecordSource } from "@/data/suppliers";
import { describe, expect, it } from "vitest";
import { compareInvoiceNumbers, matchScore } from "./matchScore";
import { pendingAllowed } from "./pendingAllowed";
import { recommend } from "./recommend";
import { rank, summarise } from "./priority";
import { getInvoice, invoices, HERO_TYPO_A, HERO_TYPO_B, CREDIT_NOTE, IMS_CHECKPOINT } from "@/data/invoices";
import { otherSupplierSummaries } from "@/data/suppliers";

describe("compareInvoiceNumbers", () => {
  it("treats a format-only difference as the same serial", () => {
    expect(compareInvoiceNumbers("INV/26-27/418", "INV-2026-0418").relation).toBe("format_only");
  });
  it("detects adjacent transposition", () => {
    expect(compareInvoiceNumbers("INV-2026-0672", "INV-2026-0627").relation).toBe("transposition");
    expect(compareInvoiceNumbers("INV-2026-0418", "INV-2026-0481").relation).toBe("transposition");
  });
  it("does not call a non-overlapping FY a format difference", () => {
    // 25-26 vs 2026 is genuinely ambiguous (Jan–Mar 2026 is in FY 25-26), so test a clear case.
    expect(compareInvoiceNumbers("INV/24-25/418", "INV-2026-0418").relation).not.toBe("format_only");
  });
  it("flags unrelated numbers", () => {
    expect(compareInvoiceNumbers("INV-2026-0418", "INV-2026-0999").relation).toBe("different");
  });
});

describe("matchScore", () => {
  it("Typo A is high similarity", () => {
    const a = getInvoice(HERO_TYPO_A)!;
    expect(matchScore(a, a.pr, a.supplierReported!).band).toBe("high");
  });
  it("Typo B is medium similarity", () => {
    const b = getInvoice(HERO_TYPO_B)!;
    expect(matchScore(b, b.pr, b.supplierReported!).band).toBe("medium");
  });
  it("a value difference drops the band to low", () => {
    const a = getInvoice(HERO_TYPO_A)!;
    expect(matchScore(a, a.pr, { ...a.supplierReported!, taxable: 90000 }).band).toBe("low");
  });
  it("never labels a match as 'same'", () => {
    const a = getInvoice(HERO_TYPO_A)!;
    expect(matchScore(a, a.pr, a.supplierReported!).label.toLowerCase()).not.toContain("same");
  });
});

describe("pendingAllowed", () => {
  it("allows Pending for a credit note's first period", () => {
    expect(pendingAllowed({ docType: "Credit note", isAmendment: false, pendingHistory: [] }, "Nov-2026").allowed).toBe(true);
  });
  it("still allows Pending when the only history is the current period", () => {
    expect(pendingAllowed({ docType: "Credit note", isAmendment: false, pendingHistory: ["Nov-2026"] }, "Nov-2026").allowed).toBe(true);
  });
  it("blocks Pending for a credit note already kept Pending in a prior period, and says why", () => {
    const r = pendingAllowed({ docType: "Credit note", isAmendment: false, pendingHistory: ["Oct-2026"] }, "Nov-2026");
    expect(r.allowed).toBe(false);
    expect(r.reason).toContain("already kept Pending in Oct-2026");
  });
  it("applies the same one-period limit to amendments", () => {
    expect(pendingAllowed({ docType: "Invoice", isAmendment: true, pendingHistory: ["Oct-2026"] }, "Nov-2026").allowed).toBe(false);
  });
  it("allows Pending for an ordinary invoice", () => {
    expect(pendingAllowed({ docType: "Invoice", isAmendment: false, pendingHistory: ["Oct-2026"] }, "Nov-2026").allowed).toBe(true);
  });
});

describe("recommend", () => {
  it("Typo A: don't execute Reject, verify", () => {
    expect(recommend(getInvoice(HERO_TYPO_A)!).code).toBe("verify_dont_reject");
  });
  it("Typo A: states deemed acceptance at draft 2B and the recompute window", () => {
    const d = recommend(getInvoice(HERO_TYPO_A)!).detail;
    expect(d).toContain("deemed accepted at draft GSTR-2B generation on 14 Dec 2026");
    expect(d).toContain("before GSTR-3B (20 Dec 2026) with a GSTR-2B recompute");
  });
  it("Typo B: mark Pending with a remark to the supplier", () => {
    const r = recommend(getInvoice(HERO_TYPO_B)!);
    expect(r.code).toBe("pending_with_remark");
    expect(r.headline).toContain("Pending");
    expect(r.headline).toContain("remark");
    expect(r.detail).toContain("visible to the supplier");
  });
  it("Typo A and B: supplier can still correct before filing Nov GSTR-1; IMS action resets on change", () => {
    for (const id of [HERO_TYPO_A, HERO_TYPO_B]) {
      const d = recommend(getInvoice(id)!).detail;
      expect(d).toContain("Nov-2026 GSTR-1 is not filed yet");
      expect(d).toContain("any IMS action taken now resets if the supplier changes the record");
    }
  });
  it("card summaries are short (two lines) and keep the key timing fact", () => {
    for (const i of invoices) expect(recommend(i).summary.length).toBeLessThanOrEqual(130);
    expect(recommend(getInvoice(HERO_TYPO_A)!).summary).toContain("accepted before GSTR-3B");
    expect(recommend(getInvoice(HERO_TYPO_B)!).summary).toContain("visible to the supplier");
  });
  it("Typo A: primary action is Pending with a remark to correct before filing; verify stays as context", () => {
    const r = recommend(getInvoice(HERO_TYPO_A)!);
    expect(r.headline).toContain("Mark Pending in IMS with a remark asking the supplier to correct the invoice number before filing their Nov-2026 GSTR-1");
    expect(r.detail).toContain("verify with the supplier");
  });
  it("Typo B: remark asks which number is correct", () => {
    expect(recommend(getInvoice(HERO_TYPO_B)!).headline).toContain("which invoice number is correct");
  });
  it("Typo A and B: Pending keeps ITC out of this 2B; a correction resets the action and can be accepted before GSTR-3B", () => {
    for (const id of [HERO_TYPO_A, HERO_TYPO_B]) {
      const d = recommend(getInvoice(id)!).detail;
      expect(d).toContain("Pending keeps the ITC out of this month's GSTR-2B");
      expect(d).toContain("the IMS action resets and the corrected record can be accepted before GSTR-3B (20 Dec 2026)");
    }
  });
  it("INV-2026-0436: Accept is the available primary action, Reject the alternative, not final eligibility", () => {
    const r = recommend(invoices.find((i) => i.pr.invoiceNo === "INV-2026-0436")!);
    const t = r.headline + r.detail + r.summary;
    expect(t).not.toMatch(/can.t be executed|cannot be executed/);
    expect(r.detail).toContain("Accept is the available primary action");
    expect(r.detail).toContain("Reject is the alternative");
    expect(r.detail).toContain("Accepting in IMS is not final ITC eligibility");
  });
  it("supplier copy is tagged supplier-saved while GSTR-1 for that period is not filed", () => {
    expect(supplierRecordSource("kaveri", "2026-11-10")).toBe("Supplier-saved (visible in IMS, GSTR-1 not yet filed)");
    expect(supplierRecordSource("kaveri", "2026-10-24")).toBe("GSTR-1/IFF (supplier-reported)");
  });
  it("similarity percentage is labelled as a rules-based score, not a probability", () => {
    const a = getInvoice(HERO_TYPO_A)!;
    const num = matchScore(a, a.pr, a.supplierReported!).checks.find((c) => c.field === "Invoice number")!;
    expect(num.detail).toContain("rules-based score, not a probability");
  });
  it("credit note carries the ITC impact review status", () => {
    expect(getInvoice(CREDIT_NOTE)!.itcStatus).toBe("ITC impact review");
  });
  it("Typo B: never suggests Pending when Pending is not allowed", () => {
    const b = { ...getInvoice(HERO_TYPO_B)!, isAmendment: true, pendingHistory: ["Oct-2026"] };
    expect(recommend(b).code).not.toBe("pending_with_remark");
  });
  it("no recommendation text says a record 'stays open' without action", () => {
    for (const i of invoices) {
      const r = recommend(i);
      expect((r.headline + r.detail).toLowerCase()).not.toContain("stays open");
      expect((r.headline + r.detail).toLowerCase()).not.toContain("checkpoint");
    }
  });
  it("Credit note: Pending not available, decide before 3B", () => {
    const r = recommend(getInvoice(CREDIT_NOTE)!);
    expect(r.code).toBe("review_accept_or_reject_before_3b");
    expect(r.headline).toContain("Pending isn't available (already kept Pending in Oct-2026)");
    expect(r.detail).toContain("deemed accepted");
  });
  it("credit notes are not counted as ITC exposure in the queue", () => {
    const k = invoices.filter((i) => i.supplierId === "kaveri");
    const withCn = summarise("kaveri", "K", "G", k).exposure;
    const withoutCn = summarise("kaveri", "K", "G", k.filter((i) => i.docType !== "Credit note")).exposure;
    expect(withCn).toBe(withoutCn);
  });
  it("Typo A and B carry the statuses that map to Reject in the public table", () => {
    expect(getInvoice(HERO_TYPO_A)!.reconStatus).toBe("Probable Match");
    expect(getInvoice(HERO_TYPO_B)!.reconStatus).toBe("Invoice Number Mismatch");
    expect(getInvoice(HERO_TYPO_A)!.existingRec).toBe("Reject");
    expect(getInvoice(HERO_TYPO_B)!.existingRec).toBe("Reject");
  });
  it("IMS record near the 14th", () => {
    expect(recommend(getInvoice(IMS_CHECKPOINT)!).code).toBe("act_before_checkpoint");
  });
});

describe("demo scenario integrity", () => {
  it("hero supplier has 12 exceptions in the agreed mix", () => {
    const k = invoices.filter((i) => i.supplierId === "kaveri");
    expect(k).toHaveLength(12);
    expect(k.filter((i) => i.issue === "reporting_timing")).toHaveLength(8);
    expect(k.filter((i) => i.issue === "invoice_number_mismatch")).toHaveLength(2);
  });
  it("40 exceptions in total", () => {
    expect(12 + otherSupplierSummaries.reduce((s, x) => s + x.exceptions, 0)).toBe(40);
  });
  it("hero supplier ranks first", () => {
    const k = rank(summarise("kaveri", "K", "G", invoices));
    expect(otherSupplierSummaries.every((o) => rank(o).score < k.score)).toBe(true);
  });
});
