# Project: GST Exception Resolution Copilot

Context for Claude Code. Read this fully before doing anything.

## Who / why
- Owner: Manthan Gour (Full-stack / AI engineer, 4y8m experience).
- Purpose: a GST compliance problem I studied in fintech companies (GST software / GSP space).
- The JD stresses using AI tools (ChatGPT, Claude, Lovable) to go from problem to working product in **hours, not weeks**. HOW we build is part of what is judged.

## The assignment (verbatim requirements)
Design an AI-enabled feature for a Tax Product that slashes ideation-to-MVP to hours. Show how you'd discover the right problem, design the UX, and validate with real users.

Deliverables:
1. **Slide deck (max 6 slides)**
   - Slide 1: Problem statement & user need
   - Slides 2–3: Example AI prompts + tool choices used to generate personas, flows, copy, or code
   - Slide 4: Sketch/screenshot of prototype (Figma link or code repo)
   - Slide 5: Proposed OKRs & dashboard mock-up
   - Slide 6: Roll-out plan & feedback loop (continuous AI-driven A/B tests)
2. **Prototype link or repo** — simple React demo that "works", built in a few hours
3. **Write-up (300–500 words)** — what worked, what failed, how AI cut cycles; cite specific prompts, integrations, team coordination
- Submission: ONE link to the completed assignment.

## Locked approach (do not change without asking Manthan)
**Name:** GST Exception Resolution Copilot
**One-liner:** From status-based rules to evidence-based resolution.

**The gap (from a leading GST software provider's PUBLIC docs):** their IMS recommendation table is status-based:
| Reconciliation status | Recommended IMS action |
|---|---|
| Match / Accepted / Force Match | Accept |
| Mismatch / Invoice Number or Date Mismatch | Reject |
| Rejected / Probable Match | Reject |
| Not Present in Purchase | Pending |
So an invoice that is very likely the same transaction with an invoice-number typo gets a *recommended* Reject. Rejecting may delay/disrupt ITC and notifies the supplier. We improve the recommendation **before the accountant executes it**. (It is a recommendation, not an automatic rejection. Say "based on public documentation"; frame gaps as hypotheses to validate.)

**Three pillars + one cross-cutting requirement:**
1. **Evidence-based investigation** — purchase register, IMS status/history, GSTR-2B, amendments/credit notes, supplier filing signals. Output: What happened → Evidence → Uncertainty → Recommended action.
2. **Intelligent action queue** — prioritised by: time to the relevant GSTR-3B filing; the 14th (draft GSTR-2B generation checkpoint, no-action records deemed accepted); Section 16(4) outer limit (30 Nov after the FY or annual return, whichever earlier); whether Pending is allowed for that document type; potential ITC exposure + actionability; supplier signals (supporting input only).
3. **Verified resolution** — consolidated supplier follow-up (via existing email system), accountant approval, track response, close only when next IMS/2B/reconciliation confirms.
- **Auditability everywhere** — evidence, rules version, AI recommendation, accountant decision, communication, final outcome.

**Safety principles (must show in product + deck):**
- Deterministic rules establish facts; the LLM explains and drafts; the accountant approves every financial/compliance action.
- AI NEVER decides ITC eligibility. Say "potential ITC exposure", never "ITC lost".
- AI never says two invoices are "the same". Rules compute a candidate match (GSTIN, date, taxable value, tax breakup, invoice-number similarity, PO/GRN/IRN where available) → AI says "Potential match — high evidence similarity" + states the uncertainty.
- Never suggest Pending blindly. CORRECTED RULE (verified 12 Dec 2026): since the October 2025 period, a credit note CAN be kept Pending for ONE tax period; a credit note already held Pending for a period cannot be held again and must be Accepted or Rejected. The prototype applies the same one-period limit to amendments (`src/rules/pendingAllowed.ts`). Rules check document type + prior Pending history first. On accepting a credit note the recipient can declare the ITC reduction amount; in the prototype this is a note only ("Accepting may require a corresponding ITC reduction; that is an accountant decision"), with no amount field.
- Two separate statuses per invoice: **Exception status** (Open, Investigated, Awaiting supplier, Matched, Resolved) and **ITC status** (Eligibility review, Eligible, Claimed, Reversed, Not eligible). Matching ≠ eligibility.
- Evidence provenance: every evidence line shows its source. Distinguish three facts: (a) supplier filed the return, (b) the specific invoice appears in supplier-reported data, (c) the invoice matched recipient records. A GSTIN-level filing-status API proves (a) only.
- Data like PO/GRN is "where available".

**Demo scenario (one deep story, not many features):**
- Company: 500 purchase invoices this period → 40 exceptions.
- Drill-down: one supplier with 12 exception invoices:
  - 8 reporting/timing issues (supplier hasn't reported yet / filed late)
  - 2 invoice-number typos → existing recommendation Reject → Copilot: "don't execute Reject; verify" (HERO MOMENT, e.g. ₹18,000 potential ITC)
  - 1 awaiting IMS action near the 14th checkpoint
  - 1 credit note needing review: it was already kept Pending in the Oct-2026 period, so Pending is no longer available for Nov-2026 → must Accept or Reject before GSTR-3B (ITC reduction on Accept is shown as a note only)
  - The two typos cover BOTH rows of the provider's table: Typo A existing status "Probable Match" → Reject (format difference INV/26-27/418 vs INV-2026-0418, high similarity); Typo B existing status "Invoice Number Mismatch" → Reject (transposed digits INV-2026-0672 in our register vs INV-2026-0627 supplier-reported, medium similarity; 0418/0481 was not used because it would give Typo B the same number as Typo A).
  - Typo A (from p1.4 / rules v1.4): the invoice copy (Invoice OCR, simulated) shows INV/26-27/418 with an IRN, so the supplier's number is the legal one and our ERP reformatted ours → Accept in IMS + fix our purchase register (Force Match); no request to the supplier. Typo B: no invoice copy → Pending with a remark asking which number is correct. Where the supplier has not filed GSTR-1 for the period, a record reaches the draft GSTR-2B only if filed by the cut-off; otherwise next period.
- Hero flow (6 steps): existing system recommends Reject → Copilot investigates → shows evidence + uncertainty → explains financial/compliance implications → accountant reviews & approves next action → correction tracked and verified next cycle.

**KPIs / OKRs:**
- North Star: % of IMS exceptions decided before draft GSTR-2B with evidence attached. Value metric: ITC delayed by avoidable Pending/Reject (₹, should fall).
- Guardrails: false acceptance rate; human override rate.
- Efficiency: time to resolution; % IMS records actioned before the 14th.
- Recommendation precision measured via accountant review + sampled audits (acceptance rate alone ≠ accuracy).

**Pitch line:** "GST compliance platforms already automate matching, IMS recommendations and vendor communication. Rather than duplicate that, I propose an AI resolution layer that turns status-based recommendations into evidence-based decisions, and follows every exception until it's verifiably resolved."

**Ideas considered and parked:** GSTR-1/e-invoice/e-way bill explainer (future expansion, could reuse the same engine); GST notice reply drafter (existing GST software has notice management); HSN classification (competitors already do AI HSN).

## Competitive context (public info)
- Existing GST software (reference provider): 8 reconciliation types, IMS auto-fetch + rule-based recommendations, supplier mail templates, two-way vendor communication, vendor APIs (GSTIN verification, Track Return, vendor rating), AI/ML invoice OCR. So we pitch "a GenAI reasoning and workflow layer on top of existing automation", not "bringing AI".
- ClearTax: AI vendor scorecards/risk, automated vendor comms, IMS Pro. GST Copilot: AI WhatsApp reminders. Cygnet: AI/ML 2B reconciliation, AI HSN. Thomson Reuters ONESOURCE: AI IMS reconciliation.

## Differentiation (verified 12 Dec 2026, see SOURCES.md)
- NOT our differentiator: fuzzy matching of format differences (Sovos, ClearTax already do it) or automated vendor emails with audit trails (ClearTax already does it).
- OUR differentiator: what happens after a near-match is found. The provider's public table still recommends Reject for Probable Match and Invoice Number Mismatch; we give an evidence-based recommendation with stated uncertainty, a deadline-aware queue, and closure only after next-cycle verification, with Exception status separate from ITC status.
- The provider's recommendations are not auto-applied (user acts, then uploads) — always say "recommended Reject".
- All claims and links live in SOURCES.md. Use them for the About page, deck footers and write-up.

## Build plan
1. Agree the screens with Manthan (DISCUSS FIRST — do not start coding until he says go).
2. Prototype: React (Next.js or Vite) + TypeScript + Tailwind, realistic mock data, real rules engine in code, AI outputs pre-generated (optional live Claude call behind an env key). Deploy on Vercel.
3. OKR dashboard mock-up (can be a screen in the prototype).
4. 6-slide deck.
5. 300–500 word write-up from real prompts in PROMPTS.md.
6. One submission page linking deck, live demo, repo, write-up.

## Working rules
- Log every meaningful prompt Manthan gives you (and the outcome) in PROMPTS.md — they are needed for slides 2–3 and the write-up. Prompts may be lightly edited for readability (spelling, casing, filler, numbered steps) without changing meaning; verbatim originals stay in git history. Never merge or invent prompts.
- Honesty: no fake customer quotes or fake user research. Validation is proposed in the rollout plan.
- Keep it simple and demo-reliable: the demo must never break in front of an interviewer.
