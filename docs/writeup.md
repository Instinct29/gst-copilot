# Write-up: building the GST Exception Resolution Copilot

**Manthan Gour · a GST compliance problem I studied in fintech companies · 14 Dec 2026**

## How AI cut the cycle
I used AI in four roles and kept the decisions myself. **Claude (chat)** read public GST software docs and the JD, and helped me narrow four ideas to one. GST compliance platforms already have Force Match, tolerances and auto-accept rules, but a leading platform's public IMS table still maps *Probable Match* and *Invoice Number Mismatch* to a recommended *Reject*. The Copilot makes that review queue evidence-based and deadline-aware instead of one invoice at a time. Claude drafted **CLAUDE.md**, the brief **Claude Code** read before building the prototype, rules engine and tests. The AI text is generated from versioned prompts and cached, so the demo is free and reliable.

Idea to live deployment took about 1.5 hours, then several review rounds: 24 logged prompts, 50 tests, prompts p1.0 → p1.4.

## Prompts that mattered
- *"Summarise the locked approach and the demo scenario in 10 lines… Do not write any code yet."*
- *"For each screen, list the components, the data shown and the user actions…"* The spec became a contract I could correct before code existed.
- p1.4: *"Reason from evidence, do not restate the rules."* For Typo A the invoice copy (OCR, simulated) shows INV/26-27/418 with an IRN, so our ERP reformatted the number: **Accept in IMS and fix our register (Force Match)**, asking nothing of the supplier.

## What worked
Rules decide facts, the LLM explains, the accountant approves. Keeping **Exception status** apart from **ITC status** stops a match implying eligibility. North Star: share of IMS exceptions decided before draft GSTR-2B with evidence attached. Value metric: ITC delayed by avoidable Pending/Reject, which should fall.

## What failed
AI was fast but confidently wrong on GST logic, and tests missed it:
- It treated "verify" as leaving a record open. In IMS, no action means **deemed acceptance** at draft GSTR-2B generation.
- It stated that timing as certain, though the supplier had not filed GSTR-1 yet.
- An outdated rule said credit notes can never be Pending. Since October 2025 they can, for one period.
- In round 16 I made Typo A "Pending, ask the supplier to correct the number". That was backwards: the supplier's number was the legal one.

Human review caught each; the fix went into the prompt, the rules and a new test.

## What real users said
On 13 Dec 2026 four professionals reviewed the prototype: a CA, an audit consultant (Grant Thornton), a manager (EY) and a product manager ([user reviews](https://gst-copilot-tau.vercel.app/reviews)). They valued less manual checking, evidence a reviewer can cross-check, and a ranked queue. They asked for the actual invoice document, a priority that doesn't read as a percentage, a simpler investigation screen and measured time saved. So I added an invoice-copy preview with source links, High/Medium/Low priority, a 4-step summary and pilot measures. Four reviews are early feedback, not proof: a pilot with 6–8 accountant teams comes next.
