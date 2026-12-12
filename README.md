# GST Exception Resolution Copilot

**From status-based rules to evidence-based resolution.**

A working prototype built for the Associate Product Manager take-home at Masters India. It is an AI resolution layer on top of existing GST reconciliation and IMS automation. All company, supplier and invoice data is fictional.

## The problem

Based on public documentation, IMS action recommendations are driven by reconciliation *status*: "Probable Match" and "Invoice Number Mismatch" both map to a recommended **Reject**. So an invoice that very likely matches, apart from a formatting difference or a typo in its number, gets a Reject recommendation. Rejecting notifies the supplier and can delay ITC. Doing nothing is not neutral either: records with no action are deemed accepted at draft GSTR-2B generation on the 14th.

The Copilot improves the recommendation **before the accountant acts**:

1. **Evidence-based investigation:** rules compare the purchase register, IMS and supplier-reported data, and every evidence line shows its source. The AI explains what happened, the uncertainty and the implications.
2. **Deadline-aware action queue:** ranked by draft GSTR-2B generation, the GSTR-3B due date, Pending rules and potential ITC, with the reasons shown.
3. **Verified resolution:** one consolidated supplier follow-up, accountant approval, and closure only when the next return period confirms it.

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
2. **Action queue:** 40 exceptions out of 500 invoices. Kaveri Packaging ranks first; expand "Why ranked here".
3. **Supplier drill-down:** 12 exceptions grouped by issue, each with an Exception badge and an ITC badge.
4. **Investigation, Typo A** (`INV-2026-0418` vs `INV/26-27/418`): the existing system recommends Reject, the Copilot recommends verifying instead. It shows rules-computed similarity, evidence with sources, the uncertainty, and the deemed-acceptance timing. Click **Verify with supplier**.
   - Also see Typo B (transposed digits, Pending with a remark) and the credit note (Pending not available: it was already Pending in Oct-2026).
5. **Follow-up:** review, edit, then **Approve & send** the consolidated supplier email.
6. **Next period & audit:** **Simulate next return period**. Exceptions resolve only after reconciliation confirms them, the ITC status moves to *Eligibility review* (never straight to Eligible), and the full audit trail is shown.
7. **OKR dashboard:** illustrative pilot metrics and guardrails.

## Project docs

- [Write-up](docs/writeup.md), also served by the app at `/writeup`
- [Slide deck (PDF)](docs/deck.pdf), also served by the app at `/deck.pdf` · [download .pptx](docs/deck.pptx)
- [CLAUDE.md](CLAUDE.md): the locked approach, safety principles and demo scenario
- [PROMPTS.md](PROMPTS.md): the real prompt log, including what review caught and how it was fixed
- [SOURCES.md](SOURCES.md): the public documentation behind every claim

## Structure

- `src/rules/`: deterministic rules (similarity, Pending availability, priority, recommendations) with tests
- `src/ai/`: prompts, the generated outputs, and a test that the outputs match the current prompts
- `src/state/store.ts`: demo state, decisions, audit trail and next-period simulation
- `src/app/`: Next.js App Router screens

Built with Next.js, TypeScript, Tailwind, Zustand, Recharts and Vitest.
