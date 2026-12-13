# Write-up: building the GST Exception Resolution Copilot

**Manthan Gour · Masters India APM assignment · 13 Dec 2026**

## How AI cut the cycle
I used AI in four roles and kept the decisions myself. **Claude (chat)** read Masters India's public docs and the JD, and helped me narrow four ideas to one. Masters India already has Force Match, tolerances and auto-accept rules, but its IMS table still maps *Probable Match* and *Invoice Number Mismatch* to a recommended *Reject*. The Copilot makes that review queue evidence-based and deadline-aware instead of one invoice at a time. Claude drafted **CLAUDE.md**, a brief **Claude Code** read before building the prototype, rules engine and tests; Vercel deploys every push. The AI text is generated in a Claude Code session from versioned prompts and cached, so the demo is free and reliable.

Idea to live deployment took about 1.5 hours, then several review rounds: 21 logged prompts, 48 tests, prompts p1.0 → p1.4.

## Prompts that mattered
- *"Summarise the locked approach and the demo scenario in 10 lines… Do not write any code yet."*
- *"For each screen, list the components, the data shown and the user actions…"* The spec became a contract I could correct before code existed.
- p1.4: *"Reason from evidence, do not restate the rules."* The AI now starts from the invoice copy (Invoice OCR, simulated). For Typo A it shows INV/26-27/418 with an IRN: the supplier's number is legal and our ERP reformatted ours. So **Accept in IMS and fix our register (Force Match)**, asking nothing of the supplier. Accept keeps ₹18,000 in Nov ITC; Pending defers it; Reject removes it until re-reported.

## What worked
Rules decide facts, the LLM explains, the accountant approves. Keeping **Exception status** apart from **ITC status** stops a match implying eligibility. The supplier email is part of the loop, not the headline. North Star: share of IMS exceptions decided before draft GSTR-2B with evidence attached. Value metric: ITC delayed by avoidable Pending/Reject, which should fall.

## What failed
AI was fast but confidently wrong on GST logic, and tests did not catch it:
- It treated "verify" as leaving a record open. In IMS, no action means **deemed acceptance** at draft GSTR-2B generation.
- It stated that timing as certain although the supplier had not filed Nov GSTR-1; a record reaches the draft 2B only if filed by the cut-off.
- An outdated rule said credit notes can never be Pending. Since October 2025 they can, for one period.
- In round 16 I made Typo A "Pending, ask the supplier to correct the number". That was backwards: the supplier's number was the legal one.

Human review caught each; the fix went into the prompt, the rules and a new test.

## Not done yet
I have **not** validated this with real accountants. The gaps are hypotheses from public documentation. Validation with 6–8 accountants comes first, before shadow mode and an A/B test.
