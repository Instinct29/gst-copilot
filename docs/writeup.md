# Write-up: building the GST Exception Resolution Copilot

**Manthan Gour · Masters India APM assignment · 12 Dec 2026**

## How AI cut the cycle
I used AI in four roles and kept the decisions myself. **Claude (chat)** was my research and planning partner: it read Masters India's public docs, the JD and competitor pages, and helped me narrow four ideas to one. The gap it surfaced was in Masters India's own IMS table, where *Probable Match* and *Invoice Number Mismatch* both map to a recommended *Reject*. Claude then drafted **CLAUDE.md**, a shared brief that **Claude Code** read before writing any code. Claude Code built the Next.js prototype, the rules engine and the tests, checked screens in a browser and pushed to GitHub; Vercel deploys every push. The AI explanation text was generated in a Claude Code session from versioned prompts and cached as JSON, so the demo is free and reliable.

From locking the idea (~14:20) to a live deployment (~15:45) took about 1.5 hours, followed by four review-and-fix rounds the same afternoon: 16 logged prompts, 45 automated tests, prompt versions p1.0 → p1.3.

## Prompts that mattered
- *"Summarise the locked approach and the demo scenario in 10 lines… Do not write any code yet."* An alignment check before building.
- *"For each screen, list the components, the data shown and the user actions… Do not write code yet."* The spec became a contract I could correct before code existed.
- System prompt rules: *"Use ONLY the facts in the FACTS block. Never state that two invoices are 'the same'. Never decide ITC eligibility."* Tests check that cached outputs match the current prompts and contain no banned phrases.

## What worked
Separating facts from language: deterministic rules decide what is true, the LLM explains and drafts, and the accountant approves. Keeping **Exception status** apart from **ITC status** stopped the product from implying that a match means eligibility. PROMPTS.md and SOURCES.md made every prompt and claim auditable.

## What failed
AI was fast but confidently wrong on GST logic, and automated checks did not catch it:
- It treated "verify / keep under review" as leaving a record open. In IMS, no action means **deemed acceptance** at draft GSTR-2B generation on the 14th.
- I first treated the 14th as a deadline. It is a checkpoint; actions can change until GSTR-3B.
- An outdated rule said credit notes can never be Pending. Since October 2025 they can be, for one period.
- A fallback sentence showed "Accept cannot be executed" on an Accept case, and "verify with supplier" was shown as an action although it is not an IMS action.

Each was caught by human review (mine, and a peer's), then fixed in the prompt, the rules engine and a new test.

## Coordination
CLAUDE.md aligned the planner and Claude Code; a peer reviewed the live site independently.

## Not done yet
I have **not** validated this with real accountants. The gaps are hypotheses based on public documentation. Validation with 6–8 accountants is step one of the roll-out, before shadow mode and an A/B test.
