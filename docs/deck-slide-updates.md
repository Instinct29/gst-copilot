# Deck: suggested text for slides 1, 2, 4 and 5 (p1.4 round)

Draft text for you to edit and re-export. The current deck is made of images, so these are written as replacement text, not as patches.

## Slide 1: problem

**Title:** Status rules recommend Reject for invoices that probably match

**The user (illustrative persona):** An enterprise AP / GST team: 3 GSTINs, monthly filers, many suppliers. Nov-2026: 500 purchase invoices, 40 exceptions, 2 days to draft GSTR-2B.

**The need:** Which exceptions matter before the draft GSTR-2B, what the evidence says, and the safest IMS action. Then confirm the fix in the next period.

**The gap (from Masters India's public IMS docs):**
Purchase register INV-2026-0418 · supplier-saved INV/26-27/418 · invoice copy (OCR) INV/26-27/418, IRN present.
GSTIN, date, ₹1,00,000 value and ₹18,000 tax all agree.
Probable Match → recommended **Reject**. The evidence says: **Accept in IMS and fix our register (Force Match)**. The supplier's number is the legal one; our ERP reformatted ours.

**What already exists:** Masters India already has Force Match, tolerances, auto-accept rules and supplier emails. The Copilot doesn't replace them. It makes the review queue that remains evidence-based and deadline-aware, instead of one invoice at a time.

*Footnote:* Hypotheses from public documentation, to validate with accountants.

## Slide 2: counters only

~1.5 h idea → live · **48** automated tests · **21** logged prompts · **p1.0 → p1.4**
REVIEW · Me + a peer: caught **5** GST errors that tests missed (including my own round-16 Typo A mistake).

## Slide 4: prototype

**Title:** From recommended Reject to evidence-backed decision

1. Queue: 40 exceptions, every rank explained, 2B timing conditional on supplier filing
2. Supplier: 12 invoices, two separate statuses (exception and ITC)
3. Investigate: invoice copy + field checks → recommended IMS action + ITC effect of each option
4. Fix and follow up: register fix in our books (Typo A); one email only for what needs the supplier (Typo B, late invoices, credit note)
5. Next period: closes only when reconciliation confirms it

**Architecture:** Rules engine and evidence set the facts → LLM reasons from the evidence and drafts → accountant approves → audit trail logs every step.

## Slide 5: OKRs

**Objective:** Every IMS exception decided on evidence, before the deadline.

| Type | Key result | Pilot target |
|---|---|---|
| North Star | % of IMS exceptions decided before draft GSTR-2B with evidence attached | ≥ 85% |
| Value | ITC delayed by avoidable Pending/Reject (₹, should fall) | −60% vs baseline |
| Guardrail | False acceptance (sampled audit) | < 1% |
| Guardrail | Human override rate | Alert if > 20% |
| Efficiency | Median time to resolution | ≤ 7 days |

All numbers are pilot targets; baselines are measured in the pilot. "Avoidable" means the record was later accepted unchanged.

## Optional: pilot note (slide 6)

*Hypothesis, not verified:* if the Masters India group runs its own manufacturing business with its own purchase invoices, that AP team could be a first dogfooding pilot, before external customers. Confirm the group structure before you use this line.
