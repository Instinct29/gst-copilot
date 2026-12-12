/**
 * Saves AI outputs that were generated in a Claude Code session (no API call, no cost).
 * The responses below were written by Claude (claude-opus-5-5) in that session, answering
 * the exact prompts from src/ai/prompts.ts, which are embedded verbatim from buildPrompts().
 * p1.3: Typo A primary action is Pending with a remark (verify is context); Pending keeps ITC out of this month's 2B;
 *       supplier copy is "supplier-saved" while GSTR-1 is not filed; accepting in IMS isn't final eligibility.
 * p1.2: adds that Kaveri's Nov GSTR-1 is not filed, so the supplier can still correct the number and any IMS action resets.
 * p1.1: regenerated after review caught that "verify / keep under review" ignored IMS deemed acceptance.
 * Usage: npx tsx scripts/save-session-outputs.ts
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import { buildPrompts, PROMPT_VERSION, SYSTEM } from "../src/ai/prompts";

const outputs = {
  typoA: {
    whatHappened:
      "The supplier-saved record (visible in IMS, GSTR-1 not yet filed) shows invoice INV/26-27/418, while our purchase register records INV-2026-0418. GSTIN, invoice date (10 Nov 2026), taxable value (₹1,00,000) and tax breakup (CGST ₹9,000 + SGST ₹9,000) agree, and the serial 418 appears in both numbers. Reconciliation classified the pair as Probable Match, which the existing rule maps to a recommended Reject.",
    uncertainty: [
      "The number format differs, so this is a potential match, not a confirmed one.",
      "IRN is not available to confirm the link.",
      "The supplier has not yet confirmed which number is the legal invoice number.",
    ],
    implications: [
      "Executing Reject would notify the supplier and may delay ₹18,000 of potential ITC.",
      "Marking Pending with a remark (visible to the supplier) asking them to correct the invoice number keeps the ITC out of this month's GSTR-2B. Taking no action is not neutral: the record would be deemed accepted at draft GSTR-2B generation on 14 Dec 2026.",
      "The supplier's Nov-2026 GSTR-1 is not filed yet (Filing-status API), so the supplier can still correct the invoice number before filing; any IMS action taken now resets if the supplier changes the record, and the corrected record can be accepted before GSTR-3B (20 Dec 2026).",
      "ITC eligibility is reviewed separately by the accountant; a potential match does not establish it.",
    ],
    recommendation:
      "Recommend not executing Reject and instead marking the record Pending in IMS with a remark, visible to the supplier, asking them to correct the invoice number before filing their Nov-2026 GSTR-1; the accountant decides.",
  },
  typoB: {
    whatHappened:
      "Our purchase register records INV-2026-0672, while the supplier-saved record (visible in IMS, GSTR-1 not yet filed) shows INV-2026-0627 with a matching GSTIN, date (17 Nov 2026), taxable value (₹50,000) and tax breakup (CGST ₹4,500 + SGST ₹4,500). The two numbers differ by two adjacent digits. Reconciliation classified this as Invoice Number Mismatch, which the existing rule maps to a recommended Reject.",
    uncertainty: [
      "Transposed digits could be a data-entry error or a separate invoice with an identical value.",
      "No PO/GRN or IRN is available to link our entry to the supplier's record.",
    ],
    implications: [
      "Executing Reject would notify the supplier and may delay ₹9,000 of potential ITC.",
      "Marking Pending with a remark asking the supplier which invoice number is correct avoids a premature Reject or Accept and keeps the ITC out of this month's GSTR-2B; Pending is allowed for this invoice and the remark is visible to the supplier. Taking no action is not neutral: the record would be deemed accepted at draft GSTR-2B generation on 14 Dec 2026.",
      "The supplier's Nov-2026 GSTR-1 is not filed yet (Filing-status API), so the supplier can still correct the invoice number before filing; any IMS action taken now resets if the supplier changes the record, and the corrected record can be accepted before GSTR-3B (20 Dec 2026).",
      "ITC eligibility is reviewed separately by the accountant; a potential match does not establish it.",
    ],
    recommendation:
      "Recommend marking this record Pending in IMS with a remark, visible to the supplier, asking them which invoice number is correct; the accountant decides.",
  },
  creditNote: {
    whatHappened:
      "The supplier reported credit note CRN/26-27/031 dated 24 Oct 2026 (taxable value ₹20,000, CGST ₹1,800 + SGST ₹1,800), but it is not booked in our purchase register, so reconciliation shows Not Present in Purchase and the existing rule recommends Pending. This credit note was already kept Pending in Oct-2026, and a credit note can be kept Pending for only one tax period, so Pending isn't available for Nov-2026.",
    uncertainty: [
      "The credit note is not booked in the purchase register yet, so its commercial basis is unverified.",
      "Accepting may require a corresponding ITC reduction; that is an accountant decision.",
    ],
    implications: [
      "The existing recommendation (Pending) can't be executed for Nov-2026. Potential ITC reduction if accepted: ₹3,600.",
      "With no action, the credit note will be deemed accepted at draft GSTR-2B generation on 14 Dec 2026. The accountant should review it against records and choose Accept or Reject before GSTR-3B is due on 20 Dec 2026 (8 days); the action can still be changed until then, followed by a GSTR-2B recompute.",
      "Any ITC impact and eligibility are reviewed separately by the accountant.",
    ],
    recommendation:
      "Recommend reviewing the credit note against records and choosing Accept or Reject before 20 Dec 2026, since Pending isn't available this period and no action means deemed acceptance on 14 Dec 2026; the accountant decides.",
  },
  followUp: {
    subject: "Nov-2026 GST records: invoices and a credit note to confirm (reply by 17 Dec 2026)",
    body: `Dear Kaveri Packaging Pvt Ltd (example data) team (GSTIN 09AAKCK4821M1Z3),

While reconciling our Nov-2026 purchase records, we found a few items we would like to check with you. Your help with the points below would be much appreciated.

1. Invoices we have recorded that are not yet visible in your filed data
   - INV-2026-0402 dated 03 Nov 2026, taxable value ₹42,000
   - INV-2026-0409 dated 06 Nov 2026, taxable value ₹38,500
   - INV-2026-0423 dated 12 Nov 2026, taxable value ₹61,000
   - INV-2026-0431 dated 15 Nov 2026, taxable value ₹27,500
   - INV-2026-0440 dated 19 Nov 2026, taxable value ₹54,000
   - INV-2026-0447 dated 22 Nov 2026, taxable value ₹33,000
   - INV-2026-0455 dated 26 Nov 2026, taxable value ₹46,500
   - INV-2026-0462 dated 29 Nov 2026, taxable value ₹29,000
   Could you let us know whether these will be reported, and in which return?

2. Invoice numbers to confirm (saved by you and visible to us in IMS; your Nov-2026 GSTR-1 is not yet filed)
   - Our record INV-2026-0418 / your saved record INV/26-27/418, dated 10 Nov 2026, taxable value ₹1,00,000
   - Our record INV-2026-0672 / your saved record INV-2026-0627, dated 17 Nov 2026, taxable value ₹50,000
   Please confirm the correct invoice number for each. If the saved number is incorrect, please correct it before filing your Nov-2026 GSTR-1 (amend it in GSTR-1/IFF only if already filed).

3. Credit note
   - CRN/26-27/031 dated 24 Oct 2026, taxable value ₹20,000
   Please share a copy of the credit note and the reason it was issued.

We would be grateful for your reply by 17 Dec 2026. Thank you for your support.

Regards,
Accounts Team, Acme Industries Pvt Ltd (fictional)`,
  },
};

const prompts = buildPrompts();
const file = {
  generated: true,
  source: "Generated in a Claude Code session (cached for demo reliability)",
  model: "claude-opus-5-5",
  generatedAt: "2026-12-12",
  promptVersion: PROMPT_VERSION,
  outputs,
  prompts: { system: SYSTEM, user: Object.fromEntries(prompts.map((p) => [p.key, p.user])) },
};
const out = path.join(__dirname, "..", "src", "ai", "generated", "outputs.json");
writeFileSync(out, JSON.stringify(file, null, 2));
console.log("Saved", out);
