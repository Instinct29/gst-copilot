# GST Exception Resolution Copilot

**From status-based rules to evidence-based resolution.**

**Live demo:** https://gst-copilot-tau.vercel.app · [Start demo](https://gst-copilot-tau.vercel.app/queue) · [Slide deck (PDF)](docs/deck.pdf) · [Write-up](docs/writeup.md) · [User reviews](https://gst-copilot-tau.vercel.app/reviews) · [Prompt log](PROMPTS.md) · [GitHub repo](https://github.com/Instinct29/gst-copilot)

**User reviews:** reviewed on 13 Dec 2026 by 4 professionals (a CA, an audit consultant, a Big 4 manager and a product manager). The [/reviews](https://gst-copilot-tau.vercel.app/reviews) page has their quotes, my session notes, what changed and the roadmap.

A working prototype built around a GST compliance problem I studied in fintech companies. It is an AI resolution layer on top of existing GST reconciliation and IMS automation, for an enterprise AP / GST team handling many suppliers across several GSTINs. GST compliance platforms already have Force Match, tolerances and auto-accept rules; the Copilot makes the review queue that remains evidence-based and deadline-aware instead of one invoice at a time. All company, supplier and invoice data is fictional.

## The problem

Based on public documentation, IMS action recommendations are driven by reconciliation *status*: "Probable Match" and "Invoice Number Mismatch" both map to a recommended **Reject**. So an invoice that very likely matches, apart from a formatting difference or a typo in its number, gets a Reject recommendation. Rejecting notifies the supplier and can delay ITC. Doing nothing is not neutral either: records in the draft GSTR-2B with no action are deemed accepted when it is generated. A supplier's records reach the draft GSTR-2B only if the supplier files GSTR-1 by the cut-off; otherwise they move to the next period.

The Copilot improves the recommendation **before the accountant acts**:

1. **Evidence-based investigation:** rules compare the purchase register, IMS, supplier-saved data and the invoice copy (Invoice OCR, simulated), field by field, and every evidence line shows its source. The AI reasons from that evidence: what happened, the uncertainty, and the ITC effect of each IMS option.
2. **Deadline-aware action queue:** ranked by draft GSTR-2B generation, the GSTR-3B due date, Pending rules and potential ITC, with the reasons shown.
3. **Verified resolution:** a fix in our own books where the evidence supports it, a consolidated supplier follow-up only where the supplier must act, accountant approval, and closure only when the next return period confirms it.

Safety: deterministic rules establish the facts, the LLM only explains and drafts, and the accountant approves every action. The AI never decides ITC eligibility and never says two invoices are "the same". Exception status and ITC status are kept separate.

## Run locally

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # rules engine + prompt/output tests (Vitest)
npm run build      # production build
```

The AI outputs are pre-generated in `src/ai/generated/outputs.json` (generated in a Claude Code session and cached for demo reliability), so no API key is needed. `npm run generate:ai` can regenerate them through the Claude API if `ANTHROPIC_API_KEY` is set in your environment.

The demo clock is fixed: today 12 Dec 2026, period Nov-2026, draft GSTR-2B generation 14 Dec, GSTR-3B due 20 Dec.

## Demo flow (about 3 minutes)

1. **About** (`/`): the problem and the public status-based recommendation table. Click **Start demo**.
2. **Action queue:** 40 exceptions out of 500 invoices. Kaveri Packaging is "Priority: High (rank 1)"; expand "Why ranked here" for the rules-based priority points.
3. **Supplier drill-down:** 12 exceptions grouped by issue, each with an Exception badge and an ITC badge.
4. **Investigation, Typo A** (`INV-2026-0418` vs `INV/26-27/418`): a 4-step summary (Problem → Evidence → Recommended action → What happens) opens the page. The existing system recommends Reject. The invoice copy (OCR, simulated, previewed with matching fields highlighted) shows `INV/26-27/418` with an IRN, so the supplier's number is the legal one and our ERP reformatted ours. The Copilot recommends **Accept in IMS + fix our purchase register (Force Match)**, with no request to the supplier, and shows the ITC effect of each option (Accept keeps ₹18,000 in Nov ITC; Pending defers it; Reject removes it from 2B until the supplier re-reports). Click **Accept in IMS + fix our register**.
   - Also see Typo B (transposed digits, no invoice copy: Pending with a remark asking which number is correct) and the credit note (Pending not available: it was already Pending in Oct-2026).
5. **Follow-up:** review, edit, then **Approve & simulate sending** the consolidated supplier email (late invoices, Typo B, credit note; Typo A is not in it).
6. **Next period & audit:** **Simulate next return period**. Exceptions resolve only after reconciliation confirms them, the ITC status moves to *Eligibility review* (never straight to Eligible), and the full audit trail is shown.
7. **OKR dashboard:** illustrative pilot targets. North Star: % of IMS exceptions decided before draft GSTR-2B with evidence attached. Value metric: ITC delayed by avoidable Pending/Reject (should fall).

## Project docs

- [Write-up](docs/writeup.md), also served by the app at `/writeup`
- [Slide deck (PDF)](docs/deck.pdf), also served by the app at `/deck.pdf` · [download .pptx](docs/deck.pptx)
- [CLAUDE.md](CLAUDE.md): the locked approach, safety principles and demo scenario
- [PROMPTS.md](PROMPTS.md): the real prompt log, including what review caught and how it was fixed
- [SOURCES.md](SOURCES.md): the public documentation behind every claim

## Structure

- `src/rules/`: deterministic rules (field-by-field checks, Pending availability, priority, recommendations, who needs a supplier follow-up) with tests
- `src/ai/`: prompts, the generated outputs, and a test that the outputs match the current prompts
- `src/state/store.ts`: demo state, decisions, audit trail and next-period simulation
- `src/app/`: Next.js App Router screens

Built with Next.js, TypeScript, Tailwind, Zustand, Recharts and Vitest.
