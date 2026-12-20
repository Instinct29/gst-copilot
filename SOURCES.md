# Sources (public documentation, checked 12 Dec 2026)

Use these in the deck footers and the write-up. Wording: "based on public documentation".

## 1. The gap: status-based IMS recommendations in GST compliance software
- Public docs of a leading GST software provider, IMS Invoice Actions (link removed for public sharing)
  - Recommendation table: Match/Accepted/Force Match → Accept; Mismatch / Invoice Number or Date Mismatch → Reject; Rejected / Probable Match → Reject; Not Present in Purchase → Pending.
  - Recommendations are NOT auto-applied: the user selects invoices, acts, then uploads to the GST portal. So we say "recommended Reject".
  - "Probable Match" is not defined on that page.
- Provider docs, Reconciliation (matching is on Supplier GSTIN + Invoice Number first)
- Provider docs, IMS vs Purchase Register reconciliation (includes an "Invoice Number Mismatch" bucket and Bulk Force Match)

## 2. IMS rules (the 14th, recompute, deemed acceptance, Pending)
- ClearTax IMS FAQ: actions allowed after the 14th, then recompute GSTR-2B; allowed until GSTR-3B is filed; "No action" = deemed accepted: https://cleartax.in/s/faqs-on-invoice-management-system-ims-gst
- Tally: draft 2B on the 14th; change actions after the 14th and recompute before GSTR-3B; credit note can be kept Pending for one tax period; on acceptance you can declare the ITC reduction amount: https://tallysolutions.com/gst/gst-ims-and-gstr-2b-new-mechanism-to-correct-itc-mismatches-in-gstr-3b/
- GSTN advisory (via Maharashtra GST): credit-note Pending option from the October 2025 period onward: https://www.mahagst.gov.in/public/uploads/gstnadvisory/1768890416_375%20Attention%20%20Important%20Advisory%20on%20IMS.pdf
- Sovos help: a credit note already held Pending for one period cannot be held again; it must be Accepted or Rejected: https://sovos.com/in/wiki/?p=1010
- Remarks on Reject/Pending are visible in GSTR-2B and to suppliers: https://cleartax.in/s/future-of-gst-compliance-with-ims

## 3. Section 16(4) outer time limit
- GST Council / PIB press release (30 Nov of next FY or annual return, whichever is earlier): https://gstcouncil.gov.in/sites/default/files/2024-02/pib1865179.pdf
- Taxmann (FY 2025-26 context; GSTR-9 due 31 Dec 2026; 30 Nov cut-off): https://www.taxmann.com/post/blog/gstr-9-due-date

## 4. GST software ecosystem (APIs we build on)
- Track Return API (GSTIN-level return filing status → proves "supplier filed", not "invoice reported") (provider docs)
- Vendor verification APIs (provider docs)
- About the provider (a GSP appointed by GSTN)

## 5. Competitors (why we don't pitch matching or vendor emails)
- ClearTax: AI + fuzzy matching of 2B vs purchase register; automated bulk vendor communication with audit trails; vendor compliance ratings: https://cleartax.in/s/vendor-compliance-risk
- ClearTax Max ITC: vendor communication via email/WhatsApp, vendor risk categorisation: https://cleartax.in/s/max-itc
- Sovos: "probable invoice number match" removes prefixes, "/", "-" and leading zeros: https://sovos.com/in/wiki/knowledge-base/probable-invoice-number-match-concept/

## What this means for our pitch
- Fuzzy matching of format differences is NOT new (Sovos, ClearTax do it). Vendor emails with audit trails are NOT new (ClearTax).
- Our differentiator is narrower and sharper: what happens AFTER a near-match is found. The provider's public table still recommends Reject for Probable Match and Invoice Number Mismatch. We replace that with an evidence-based recommendation + uncertainty, a deadline-aware queue, and closure only when the next cycle verifies it, with Exception status kept separate from ITC status.
