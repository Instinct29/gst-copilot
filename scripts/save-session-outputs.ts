/**
 * Saves AI outputs that were generated in a Claude Code session (no API call, no cost).
 * The responses below were written by Claude (claude-opus-5-5) in that session, answering
 * the exact prompts from src/ai/prompts.ts, which are embedded verbatim from buildPrompts().
 * p1.4: the AI reasons from the invoice copy (Invoice OCR, simulated): Typo A becomes Accept + fix our register (Force Match),
 *       with no request to the supplier; GSTR-2B timing is conditional on the supplier filing by the cut-off; the
 *       follow-up email covers Typo B only for number confirmation.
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
      "The invoice copy, read by OCR (simulated in this demo), shows invoice number INV/26-27/418 with an IRN, which matches the supplier-saved record (visible in IMS, GSTR-1 not yet filed). Our purchase register shows INV-2026-0418, so the difference comes from how our ERP formatted the number, not from the supplier's record; GSTIN, date (10 Nov 2026), taxable value (₹1,00,000) and tax (CGST ₹9,000 + SGST ₹9,000) all agree. Reconciliation classified the pair as Probable Match, which the existing rule maps to a recommended Reject.",
    uncertainty: [
      "The invoice copy is read by OCR (simulated here); the accountant should confirm the reading against the image.",
      "Accepting in IMS is not a final ITC eligibility decision.",
      "If the supplier edits the saved record before filing, the IMS action resets.",
    ],
    implications: [
      "Executing Reject would notify the supplier and put ₹18,000 of potential ITC out of GSTR-2B until the supplier reports the record again, for a number the invoice copy shows is already correct.",
      "Accepting in IMS keeps ₹18,000 in Nov-2026 ITC if the supplier files their Nov-2026 GSTR-1 by the cut-off (otherwise next period); Pending would defer it to a later period. The fix belongs in our purchase register (Force Match), so nothing needs to be asked of the supplier.",
      "The supplier's Nov-2026 GSTR-1 is not filed yet, so this record goes into the Nov-2026 draft GSTR-2B (14 Dec 2026) only if they file by the cut-off; otherwise it moves to the next period. Any IMS action taken now resets if the supplier changes the record.",
      "ITC eligibility is reviewed separately by the accountant; accepting in IMS is not a final eligibility decision.",
    ],
    recommendation:
      "Recommend accepting the record in IMS and correcting our purchase register to INV/26-27/418 by Force Match, after confirming the OCR reading against the invoice image; no request to the supplier is needed, and the accountant decides.",
  },
  typoB: {
    whatHappened:
      "Our purchase register records INV-2026-0672, while the supplier-saved record (visible in IMS, GSTR-1 not yet filed) shows INV-2026-0627 with a matching GSTIN, date (17 Nov 2026), taxable value (₹50,000) and tax (CGST ₹4,500 + SGST ₹4,500). The two numbers differ by two adjacent digits, and no invoice copy, PO/GRN or IRN is available to show which number is correct. Reconciliation classified this as Invoice Number Mismatch, which the existing rule maps to a recommended Reject.",
    uncertainty: [
      "Transposed digits could be a data-entry error or a separate invoice with an identical value.",
      "No invoice copy, PO/GRN or IRN links our entry to the supplier's record.",
    ],
    implications: [
      "Executing Reject would notify the supplier and put ₹9,000 of potential ITC out of GSTR-2B until the supplier reports the record again.",
      "Marking Pending with a remark asking the supplier which invoice number is correct keeps the ITC out of this month's GSTR-2B and defers ₹9,000 to a later period, instead of a premature Accept or Reject; Pending is allowed for this invoice and the remark is visible to the supplier. Accepting now would count ₹9,000 only if both numbers refer to one transaction, which no document confirms.",
      "The supplier's Nov-2026 GSTR-1 is not filed yet (Filing-status API), so they can still correct the invoice number before filing; any IMS action taken now resets if the supplier changes the record, and the corrected record can be accepted before GSTR-3B (20 Dec 2026). The record goes into the Nov-2026 draft GSTR-2B only if they file by the cut-off; otherwise it moves to the next period.",
      "ITC eligibility is reviewed separately by the accountant; a potential match does not establish it.",
    ],
    recommendation:
      "Recommend marking this record Pending in IMS with a remark, visible to the supplier, asking which invoice number is correct; the accountant decides.",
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

2. Invoice number to confirm (saved by you and visible to us in IMS; your Nov-2026 GSTR-1 is not yet filed)
   - Our record INV-2026-0672 / your saved record INV-2026-0627, dated 17 Nov 2026, taxable value ₹50,000
   Please tell us which invoice number is correct. If the saved number is incorrect, please correct it before filing your Nov-2026 GSTR-1 (amend it in GSTR-1/IFF only if already filed).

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
