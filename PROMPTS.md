# Prompt log (for slides 2–3 and the write-up)

> **Note:** Prompts are lightly edited for readability (typos, casing, filler removed) and grouped by phase. Meaning is unchanged; verbatim originals are in the git history.

**How the prompts were written (slide 2 workflow):** Claude (chat) was used for discovery and to draft CLAUDE.md, the screen spec and the build prompts. Review prompts were drafted with Claude (chat) from Manthan's own review of the outputs and the live site, then checked and sent by Manthan to Claude Code. Outcomes are what actually happened, including what was not done. Numbers are chronological, so a phase can skip numbers.

## Discovery & research

Claude (chat) mapped Masters India's product, docs and competitors, and found the status-based IMS gap (Probable Match / Mismatch → Reject) that the whole prototype is built on. A peer corrected early domain mistakes.

### 1 · Claude (chat)

> Let's scrape their websites and LinkedIn…

**Outcome:** Mapped Masters India's product, docs and competitors; shortlisted 4 ideas

### 2 · Claude (chat)

> (JD uploaded) Get what you can from it and tell me.

**Outcome:** Pulled the hidden test: AI-speed product lifecycle

### 3 · Claude (chat), second research pass

> Before building more: do we need more R&D? Do the R&D at the best level before we finalise the approach.

**Outcome:** Found the status-based IMS rule gap (Mismatch → Reject) in Masters India's own docs

### 4 · Peer review of AI output

> Friend's feedback, rounds 1–4 (review notes, not a single prompt).

**Outcome:** Corrected "14th is the deadline" → it's a checkpoint; added Exception vs ITC status, evidence provenance, better KPIs

## Spec

Claude Code confirmed the locked approach in 10 lines and proposed a 6-screen spec (components, data, actions) before any code was written.

### 5 · Claude Code

> 1. Read CLAUDE.md and PROMPTS.md fully.
> 2. Summarise the locked approach and the demo scenario in 10 lines so I can confirm you understood it.
> 3. Don't write any code yet. Next we'll agree on the screens.

**Outcome:** 10-line summary of approach, pillars, safety rules, demo scenario, KPIs; confirmed shared understanding before building

### 6 · Claude Code

> 1. Log the previous prompt and this one in PROMPTS.md, Phase 2.
> 2. Propose the screen spec for the prototype, based on this flow:
>    1. Action queue home with a KPI strip and "why ranked" reasons.
>    2. Supplier drill-down: 12 invoices grouped by issue, with dual status badges.
>    3. Investigation card for the typo invoice: the existing Reject recommendation vs the Copilot assessment, evidence lines with source tags, uncertainty, implications and accountant actions.
>    4. Consolidated supplier follow-up draft with Approve / Edit.
>    5. "Simulate next return period": verified resolution plus an audit-trail timeline, where ITC status goes to Eligibility review, not Eligible.
>    6. OKR dashboard.
> 3. For each screen, list the components, the data shown and the user actions.
> 4. Also propose the tech stack and folder structure. Don't write code yet.

**Outcome:** 6-screen spec (components / data / actions), tech stack and folder structure proposed for review

## Build

Claude Code built the Next.js prototype, rules engine, tests and in-session AI outputs, then the Masters India-inspired theme and the mobile menu. Build prompts were drafted with Claude (chat), as shown on slide 2.

### 7 · Claude Code

> Spec approved, with these changes:
> 1. Make the two typo invoices different. Typo A: a format difference (INV/26-27/418 vs INV-2026-0418), high similarity, recommendation "don't execute Reject, verify". Typo B: transposed digits (0418 vs 0481), medium similarity, recommendation "keep under review, ask supplier to confirm".
> 2. AI outputs must be genuinely generated: write a script that runs prompts.ts against Claude once and saves the JSON. Log this in PROMPTS.md.
> 3. Hard-code the demo date as 12 Dec 2026, period Nov-2026, GSTR-3B due 20 Dec.
> 4. Add an About page as the landing/submission page: the problem, links to the deck, write-up, repo and PROMPTS.md, and a Start demo button.
> 5. Credit note: an explicit recommendation that Pending isn't available, so review against records, then Accept or Reject before GSTR-3B.
> 6. Switch the stack to Next.js (App Router) + TypeScript + Tailwind instead of Vite, deployed on Vercel. Keep everything else: React components, Recharts, lucide-react, Zustand for demo state, the rules engine in pure TypeScript with Vitest tests, pre-generated AI JSON. Mark the interactive screens as client components. Label MatchScore "Rules-computed similarity".

**Outcome:** Built the Next.js prototype: rules engine + tests, 7 screens, About page, and `scripts/generate-ai.ts`, which runs the prompts in `src/ai/prompts.ts` against Claude and saves `src/ai/generated/outputs.json`

### 8 · Claude Code

> Updated CLAUDE.md and added SOURCES.md; read both. Two fixes:
> 1. Credit notes CAN be kept Pending for one tax period since Oct 2025. Ours was already Pending in Oct-2026, so Pending is blocked for Nov-2026 and the Copilot should give that reason. pendingAllowed should check prior Pending history, not just the document type. Update the tests.
> 2. Typo A existing status = "Probable Match", Typo B = "Invoice Number Mismatch", both recommended Reject, as in Masters India's table.
> 3. Put the SOURCES.md links on the About page.
> 4. No API key; I don't want to spend on this. Run the prompts in src/ai/prompts.ts yourself in this session and save the outputs to src/ai/generated/outputs.json in the same format. Set the source to "Generated in a Claude Code session (cached for demo reliability)". Keep the exact prompts in the file.
> 5. Follow the safety rules in CLAUDE.md strictly. Log this in PROMPTS.md.

**Outcome:** `pendingAllowed(inv, period)` now checks `pendingHistory`. The credit note (24 Oct 2026, Pending in Oct-2026) is blocked for Nov-2026 with the stated reason. Typo A is now Probable Match → Reject; Typo B stays Invoice Number Mismatch → Reject. Tests went from 17 to 21, all passing. AI outputs were generated in-session (see the table below). **Not done:** SOURCES.md was not found on disk and CLAUDE.md was unchanged, so the About page has no source links yet.

### 9 · Claude Code

> SOURCES.md and the updated CLAUDE.md are now in the repo root. Read both.
> 1. Put the SOURCES.md links on the About page: the Masters India IMS doc next to the recommendation table, and a short Sources section at the bottom.
> 2. Check that CLAUDE.md line 47 matches the one-period Pending rule in the code.
> 3. Log this in PROMPTS.md.

**Outcome:** Found both files in `gst-copilot/`. The About page now links the Masters India IMS Invoice Actions doc under the table, with a note that recommendations aren't auto-applied, and has a 7-link Sources section at the bottom. CLAUDE.md line 47 matches `pendingAllowed` (type + prior Pending history, one period). Differences flagged: the code also limits amendments, the "declare ITC reduction" step on Accept isn't shown in the UI, and the Typo B digits in CLAUDE.md are 0418/0481 while the code uses 0672/0627.

### 10 · Claude Code

> 1. Keep Typo B as 0672 vs 0627.
> 2. Update CLAUDE.md to match the code: the Typo B digits; the one-period Pending rule also applies to amendments; ITC reduction on Accept is a note only (no amount field).
> 3. Move PROMPTS.md into gst-copilot/ so it's in the repo, and point the About page link to it.
> 4. Delete the old Z:\JobHunt\MastersIndia\CLAUDE.md so there's only one version.
> 5. Log this in PROMPTS.md.

**Outcome:** Updated CLAUDE.md lines 47, 58 and 59 to match the code. Moved PROMPTS.md into `gst-copilot/`. The About page link points to `/PROMPTS.md`, which a static route serves from the repo file at build time; it can be switched to the GitHub URL once the repo exists. Deleted the old root CLAUDE.md, so `gst-copilot/` is now the single source.

### 13 · Claude Code + built-in browser

> Next, UI polish, in two parts:
> 1. Theme: open mastersindia.co and their docs site, pull their colour palette (primary, accent, background, text) and font style, and apply them as our design tokens in Tailwind, so the prototype feels like a feature inside their product. Don't use their logo or claim it's their product; keep a small label "Prototype for Masters India APM assignment · not affiliated · fictional data".
> 2. Polish:
>    1. A proper header (product name, period, rules version, a small demo-mode pill) and a footer (prototype note, links to repo, PROMPTS.md, sources).
>    2. Consistent spacing and type scale, cleaner cards and tables, consistent badge colours (exception vs ITC status clearly different), hover/focus states.
>    3. A clear "you are here" step indicator for the demo flow (Queue → Supplier → Investigate → Follow-up → Next period).
>    4. Make the hero investigation card the visual highlight.
>    5. Check it looks fine on a laptop screen and doesn't break on mobile.
> 3. Keep all text, logic and tests as they are: styling only. Run tests and build, check in the browser, then commit and push. Log in PROMPTS.md.

**Outcome:** Sampled computed styles from mastersindia.co (Poppins; blues #1890FF/#0C75FF; heading #1D2B36; body #556575; orange #FFA653) and docs.mastersindia.co (Inter; #F6F7FA background; #E0EEFF tint). Set them as Tailwind v4 `@theme` tokens (brand-50…900, accent, ink, muted, surface, line, font-display/sans) with the sources noted in `globals.css`. No logo or brand assets. The affiliation label is in the header, the About page and the footer. Buttons use the deeper #0C75FF and darker shades for white-text contrast. New header (product name, period, rules version, demo-mode pill), shared footer (note, repo, PROMPTS.md, Sources anchor) and a 5-step "you are here" indicator. Badges: exception = square chip with a dot; ITC = dashed violet pill with an icon. Global focus-visible ring, hover states, table header/row styling, and a gradient brand-bordered hero Copilot card. Tables scroll inside their cards on mobile. Checked at 1366×768 and 375px (no page-level horizontal overflow; no console errors). 36 tests pass, logic untouched. Known gap: on mobile the sidebar is hidden, so the OKR dashboard is only reachable by URL.

### 14 · Claude Code

> Yes, add it. (Reply to: "Add a mobile menu so the dashboard is reachable on phones?")

**Outcome:** Added a menu button to the header on small screens. It opens all nav items (including OKR dashboard and About) plus Reset demo, has `aria-expanded`/`aria-controls`, and closes on navigation. Checked at 375px: the dashboard opens from the menu, the menu closes, and nothing overflows. 36 tests pass. This closes the gap noted in prompt 13.

## Domain review rounds

Each round found GST logic or UX problems that the automated tests had missed; each fix went into the prompts, the rules engine and a new test (p1.1 → p1.4). The review prompts were drafted with Claude (chat), then checked and sent by Manthan.

### 11 · Manthan's review of the AI outputs

*Drafted with Claude (chat) · checked and sent by Manthan · run in Claude Code*

> Reviewed the AI outputs. One GST correctness issue: in IMS, records with no action are deemed accepted at GSTR-2B generation on the 14th, so "verify / keep under review" is not the same as "stays open". Fix the system-prompt rules in prompts.ts and the facts passed in:
> 1. Typo A: state that with no action it will be deemed accepted in the draft 2B on 14 Dec, and that the action can still be changed before GSTR-3B (20 Dec) with a 2B recompute.
> 2. Typo B: recommend explicitly marking Pending with a remark asking the supplier to confirm the number (Pending is allowed for normal invoices; remarks are visible to the supplier). Update the rules engine's suggested action to match.
> 3. Credit note: mention deemed acceptance if no action, and call ₹3,600 "potential ITC reduction if accepted", not exposure.
> 4. Wording: "may delay ₹18,000 of potential ITC"; call the 14th "draft GSTR-2B generation".
> 5. Email point 2: add "if the reported number is incorrect, please amend it in your GSTR-1/IFF", and label the supplier "(example data)".
> 6. Regenerate the outputs, bump promptVersion to p1.1, update the tests, and log this in PROMPTS.md, including what the review caught.

**Outcome:** **System prompt** gained rules on deemed acceptance (never "stays open"), the "draft GSTR-2B generation" name, "may delay ₹X of potential ITC", "potential ITC reduction if accepted" for credit notes, and Pending only when allowed, with the remark visible to the supplier. **Facts** gained an `imsRules` block (draft 2B date, no-action outcome, change-until-3B with recompute, pendingAllowed/reason/history, remarks visible) and `potentialItcReductionIfAccepted` for the credit note. **Rules engine**: Typo B is now `pending_with_remark`, only when `pendingAllowed`. The deemed-acceptance note was added to Typo A, the credit note and the IMS record. Credit notes no longer count as queue exposure. **UI**: the "checkpoint" wording is gone, Typo B's button reads "Mark Pending with remark to supplier", and the credit-note header shows "potential ITC reduction if accepted". **Tests**: 25 rules tests plus a new `src/ai/prompts.test.ts`, 32 in total, all passing. The new tests check that saved outputs exactly match the current prompts and contain no banned phrases. Outputs regenerated as run 2 below.

### 12 · Manthan's review of the live site

*Drafted with Claude (chat) · checked and sent by Manthan · run in Claude Code*

> Reviewed the live site. A few fixes:
> 1. Kaveri's Nov GSTR-1 isn't filed yet. For Typo A and B, add that the supplier can still correct the number before filing, and that any IMS action taken now resets if the supplier changes the record. Email point 2 should ask them to correct it before filing their Nov GSTR-1 (amend in GSTR-1/IFF only if already filed). Update prompts to p1.2, regenerate outputs, update tests.
> 2. The filing-status source tag should say "proves: filing status only", not "proves: supplier filed", on both lines.
> 3. Add a footer on investigation pages: rules version, prompt version, model, cached.
> 4. Dashboard: label every tile "pilot target (illustrative)" with "baseline: measured in pilot", so nothing looks like real results. Rename the chart title to match what it actually plots.
> 5. Credit note ITC badge → "ITC impact review". On the About page, the ClearTax source label should say "draft GSTR-2B on the 14th", not "deadline".
> 6. Commit, push, log in PROMPTS.md.

**Outcome:** **p1.2**: a system rule and `supplierFiling` facts for Typo A/B (Nov GSTR-1 not filed, supplier can correct before filing, IMS action resets on change). The email ask is now "correct it before filing your Nov-2026 GSTR-1 (amend in GSTR-1/IFF only if already filed)", and the schema allows a 4th implication only when supplierFiling is present. The rules engine detail says the same. Filing-status lines now read "proves: filing status only" (and the investigation evidence line). Investigation pages have a footer with rules version, prompt version, model and "cached". Dashboard tiles show the target value labelled "Pilot target (illustrative)" and "Baseline: measured in pilot". Months are now "Month 1–6", and the chart titles say "Illustrative target trajectory: …". The credit note ITC status is "ITC impact review". The ClearTax source label is fixed. 36 tests pass. Outputs regenerated as run 3.

### 15 · Manthan's check of the live demo

*Drafted with Claude (chat) · checked and sent by Manthan · run in Claude Code + built-in browser*

> Checked the live demo; mostly great. Fixes:
> 1. Demo state is lost on refresh / direct link (opening /simulate after approving shows "approve first" again). Persist the Zustand store in sessionStorage. On Simulate, if the follow-up isn't approved, show two options: go approve it, or "run with auto-approve (demo)".
> 2. Investigation Copilot card: keep the headline, cut the body to 2 short lines. The details are already in implications.
> 3. Dashboard human-override tile: show "alert if > 20%" as the target, with the drift explanation in small text.
> 4. Simulate table: don't cut off the ITC column on narrower screens.
> 5. Commit, push, log in PROMPTS.md.

**Outcome:** (1) Zustand `persist` with sessionStorage (rehydrated after mount to avoid hydration mismatches; closing the tab starts fresh). Simulate offers "Go approve it →" or "Run with auto-approve (demo)". The auto path is logged in the audit trail as a System auto-approval with the note that the accountant approves every follow-up in production. (2) New rules-computed `summary` field (≤170 chars, two lines) on each recommendation; the card shows it, and the full detail stays in the tooltip and implications. New test (37 total). (3) Override tile target is "Alert if > 20%", with the drift explanation in small text. (4) Simulate stacks the exception and ITC badges in one column, and the audit trail moves beside the table only at xl. Checked in the browser: decision and simulated state survive a reload; no table clipping at 1024px.

### 16 · Review round

*Drafted with Claude (chat) · checked and sent by Manthan · run in Claude Code + built-in browser*

> Another review round, all valid. Fixes:
> 1. Typo A: primary action = mark Pending with a remark asking the supplier to correct the number before filing Nov GSTR-1. Typo B stays Pending with a remark asking which number is correct. Both should say Pending keeps the ITC out of this month's 2B, but if the supplier corrects before filing, the action resets and the corrected record can be accepted before GSTR-3B (20 Dec). Keep "verify" as context, not as the action.
> 2. INV-2026-0436: remove "accept can't be executed". Accept is the available primary action, Reject the alternative; add that accepting in IMS isn't final ITC eligibility.
> 3. Where GSTR-1 isn't filed, use "supplier-saved (visible in IMS, GSTR-1 not yet filed)" instead of "supplier-reported".
> 4. Follow-up button → "Approve & simulate sending", with the note "Demo only: no real email is sent and no GST portal action is performed". Same note on Simulate.
> 5. Header: add "Demo assumption: monthly GST filer".
> 6. Similarity: label the % as "rules-based score, not a probability".
> 7. If not already done: persist demo state in sessionStorage, Simulate offers auto-approve if the follow-up isn't approved, shorten the Copilot card body to 2 lines, dashboard override tile "alert if > 20%".
> 8. Update prompts to p1.3 and regenerate outputs if the AI text changes. Tests, build, browser check, commit, push, log in PROMPTS.md.

**Outcome:** (1) Typo A's primary action is now Pending with a remark; "verify with the supplier" stays in the reasoning, not the button. Typo B's remark asks which number is correct. Both details say Pending keeps the ITC out of this month's GSTR-2B and that a correction before filing resets the action and can be accepted before GSTR-3B (20 Dec 2026). (2) INV-2026-0436: the bug came from the fallback implications text ("existing recommendation cannot be executed") applied to an Accept case. Now Accept is primary, Reject is shown as the alternative, and "accepting in IMS is not final ITC eligibility" is stated. (3) New `gstr1FiledPeriods` on the supplier plus `supplierRecordSource()`. Nov documents are tagged "Supplier-saved (visible in IMS, GSTR-1 not yet filed)", and the Oct credit note stays "supplier-reported". (4)–(6) Done as worded. (7) Already done in prompt 15; the card summary was shortened further so it fits two lines at laptop width. Saved demo state is now version 2 with a migrate step, so older saved decisions (the removed "verify" action) reset cleanly. Prompts **p1.3** and outputs regenerated (AI run 4). 45 tests pass. Browser-checked: Typo A, INV-2026-0436, follow-up, simulate, and 375px with no overflow.

### 20 · Independent product evaluation, then review

*Drafted with Claude (chat) · checked and sent by Manthan · run in Claude Code*

> Context: before this, Manthan asked Claude Code for an independent "ruthless" Principal-PM evaluation of the submission (11 sections, delivered in chat only; no repo change). Its main finding: Typo A's round-16 advice was backwards. Then:
> 1. Typo A logic is wrong. The supplier's number INV/26-27/418 is the legal one; ours was reformatted by our ERP. Add a simulated evidence line "Invoice copy (OCR, simulated): shows INV/26-27/418, IRN present" (source tag: Invoice OCR). The recommended action becomes "Accept in IMS + fix our purchase register (Force Match)". Show the ITC effect of each option: Accept keeps ₹18,000 in Nov ITC; Pending/Reject moves it to Dec. No request to the supplier for Typo A.
> 2. Typo B stays Pending with a remark (no invoice copy available; swapped digits could be a different invoice).
> 3. The supplier hasn't filed Nov GSTR-1: make the deemed-acceptance text conditional ("goes into Nov draft 2B only if the supplier files by the cut-off; otherwise it moves to next period"). Apply in the queue, supplier page and investigation pages.
> 4. Remove the similarity % everywhere; keep the field-by-field checks.
> 5. AI role: the investigation prompt should reason from the invoice-copy evidence, not just restate rules. Update prompts to p1.4, regenerate outputs, update the follow-up email (no Typo A item; Typo B asks which number is right).
> 6. Dashboard: North Star = "% of IMS exceptions decided before draft GSTR-2B with evidence attached"; value metric = "ITC delayed by avoidable Pending/Reject (₹, should fall)". Remove "₹5L recovered".
> 7. Positioning: on the About page, say Masters India already has Force Match, tolerances and auto-accept rules; the Copilot makes that review queue evidence-based and deadline-aware instead of one invoice at a time. The supplier email is part of the loop, not a headline feature.
> 8. Update docs/writeup.md to match (Typo A Accept + register fix backed by the invoice copy, the AI reading evidence, Force Match positioning, conditional 2B timing, the new North Star). Keep it 300–500 words, keep the "not validated with real accountants yet" line, and add the round-16 mistake to "What failed".
> 9. Update tests, README and About page wording to match. Run tests, build, browser check, commit, push. Log in PROMPTS.md (note that this review caught a domain error from round 16).
> 
> Followed by: "Are you talking about these fixes?"

**Outcome:** Confirmed these were the evaluation's fixes, and suggested additions: correct ITC wording (Pending defers; Reject is out of 2B until re-reported, not "moves to Dec"); the register fix happens in the customer's ERP, so it is recorded as "register fix recommended", not performed by the tool; say "by the cut-off" without asserting a date; a test that nothing asks the supplier to change Typo A's number; an enterprise AP/GST persona with multiple GSTINs; draft deck text for slides 1, 4 and 5.

### 21 · Claude Code + built-in browser

> Go ahead and start doing whatever you suggested.

**Outcome:** **This review caught a domain error I introduced in round 16 (prompt 16):** Typo A was "Pending, ask the supplier to correct the number", but the supplier's INV/26-27/418 is the legal number and our ERP reformatted ours. **Rules v1.4**: Typo A carries a simulated invoice copy (new `Invoice OCR` source); when the copy confirms the supplier's number the code is `accept_fix_register`: "Accept in IMS and fix our purchase register (Force Match). No request to the supplier." Without an invoice copy it falls back to Pending with a remark (tested). New `itcEffects` per option (Accept: ₹18,000 counts in Nov ITC if the supplier files by the cut-off; Pending: deferred to a later period; Reject: out of GSTR-2B until re-reported), shown as a card on Typo A/B. Typo B stays Pending with a remark, now citing "no invoice copy is available". Where the supplier hasn't filed Nov GSTR-1, deemed acceptance is conditional ("goes into the Nov-2026 draft GSTR-2B only if the supplier files by the cut-off; otherwise it moves to the next period") in the recommendations, the queue KPI, the priority reasons and a supplier-page notice. The similarity % is gone (field checks remain; IRN check now reads the invoice copy). Accept + register fix is a new decision; the audit says "purchase register fix recommended (Force Match in our books)", and next period closes it when reconciliation confirms the corrected register. The follow-up email and Simulate cover only documents that need the supplier (`needsSupplier`), so Typo A is out of the email. Demo state version 3. **Prompts p1.4** ("Reason from evidence, do not restate the rules"; never ask the supplier to change a number the invoice copy confirms; Reject never "moves ITC to next month"); facts gain `invoiceCopy`, `itcEffects` and the conditional 2B timing; outputs regenerated (run 5). **Dashboard**: North Star "% of IMS exceptions decided before draft GSTR-2B with evidence attached", value metric "ITC delayed by avoidable Pending/Reject (₹, should fall)"; "₹5L recovered" removed; charts plot those. **About/README**: enterprise AP/GST team with several GSTINs; Masters India already has Force Match, tolerances and auto-accept rules, and the Copilot makes the remaining review queue evidence-based and deadline-aware; supplier email is part of the loop. **Write-up** rewritten to 482 words with the round-16 mistake in "What failed" and the "not validated" line kept. **Deck**: suggested text for slides 1, 2, 4, 5 in `docs/deck-slide-updates.md` (deck itself not re-exported). 48 tests pass, build OK. Browser-checked Typo A/B, supplier, queue, follow-up (no Typo A item), simulate (Typo A resolves via register fix), dashboard, About; fixed a 375px overflow on investigation pages (field-checks table and long source tag).

### 22 · Review round

*Drafted with Claude (chat) · checked and sent by Manthan · run in Claude Code + built-in browser*

> Two UI fixes and a prompt-log cleanup:
> 1. About page: the status-based recommendation table card has too much empty height. Make the card fit its content.
> 2. /PROMPTS.md page: the table container is too narrow and scrolls horizontally. Use the full content width (a wider max-width for this page), let the prompt column wrap instead of scrolling, and keep it readable on mobile.
> 3. PROMPTS.md cleanup, keeping it honest:
>    1. Add a note at the top that prompts are lightly edited for readability, grouped by phase, meaning unchanged, verbatim originals in the git history.
>    2. Group entries into phases (Discovery & research · Spec · Build · Domain review rounds · Deck & write-up), each with a 1–2 line summary.
>    3. Lightly edit each prompt for readability (spelling, casing, filler, numbered instructions). Don't change what was asked, don't merge prompts, don't invent prompts.
>    4. Make sure the log shows that review prompts were drafted with Claude chat and checked and sent by me (the workflow on slide 2).
>    5. Keep the "AI generation runs" table and the full "What failed / was corrected" section unchanged.
> 4. Make the Copilot card summary on the investigation page fit in full (currently cut off at "Accept, then Force…").
> 5. New deck files are at "Z:\JobHunt\MastersIndia\GST Exception Resolution Copilot.pdf" and "….pptx". Replace docs/deck.pdf and docs/deck.pptx, and delete docs/deck-slide-updates.md since it's done.
> 6. Run tests, build, browser check (/, /PROMPTS.md, investigation page, at laptop and mobile width), commit, push. Log this prompt too.

**Outcome:** Card summary unclamped, so the Typo A summary shows in full. About: the status-table card uses `self-start`, so it fits its content instead of stretching to the left column's height. /PROMPTS.md now renders in a wide mode (max-w-7xl): tables wrap their text instead of scrolling, and below 640px each table row stacks into a card. This log was restructured into the five phases with summaries; each prompt was lightly edited into numbered instructions, with the meaning unchanged and the verbatim originals in git history (commit 1c3bb50 and earlier). Entries became sections instead of table rows, because numbered instructions can't go inside a markdown table cell. The tool line shows that review prompts were drafted with Claude (chat), then checked and sent by Manthan. The AI generation runs table and the What failed section are unchanged (copied byte for byte). On phones, stacked table cells show their column name (a small rehype step copies each header onto its cells). CLAUDE.md's logging rule now allows light edits for readability, but still forbids merging or inventing prompts. The deck was replaced with the new PDF/PPTX (slide 2 says "21 logged prompts"; this entry makes it 22), and docs/deck-slide-updates.md was deleted. 48 tests pass, build OK. Browser-checked at 1366px and 375px: the About table card ends at its content; /PROMPTS.md has no page or table horizontal scroll, seven phase/section headings and numbered prompts; the Typo A summary shows in full; no page overflow.

## Deck & write-up

Added the deck and write-up to the repo, served them as proper pages in the app, and replaced the deck as new versions came in.

### 17 · Claude Code + built-in browser

> I downloaded the deck. The files are at "Z:\JobHunt\MastersIndia\GST Exception Resolution Copilot".
> 1. Copy them into the repo as docs/deck.pptx and docs/deck.pdf.
> 2. In src/data/links.ts, set the deck link to the PDF (served from the app so it opens in the browser) and add a small "download .pptx" link next to it.
> 3. Add both links to the README.
> 4. Check the About page shows the deck link (no more "coming soon"), then commit and push. Log this in PROMPTS.md.

**Outcome:** The path was two files (`.pdf` and `.pptx`), not a folder. Copied them to `docs/deck.pdf` and `docs/deck.pptx` (6 slides each, matching the About label). Added static routes `/deck.pdf` (served inline as application/pdf) and `/deck.pptx` (served as a download), so docs/ stays the single copy. `LINKS.deck` = "/deck.pdf" and new `LINKS.deckPptx`. The About deck card opens the PDF in a new tab with a "download .pptx" link beside it. The README links both. Browser-checked: both routes return 200 with the full file size, and the deck card no longer shows "coming soon" (the Write-up card still does: no link yet). 45 tests pass, build OK.

### 18 · Claude Code + built-in browser

> Added writeup.md at "Z:\JobHunt\MastersIndia\writeup.md".
> 1. Copy it into the repo as docs/writeup.md.
> 2. Serve it from the app like PROMPTS.md (e.g. /writeup) and set the write-up link in src/data/links.ts to it.
> 3. Also replace docs/deck.pdf and docs/deck.pptx with the re-downloaded versions at <paths>.
> 4. Add the write-up link to the README.
> 5. Check the About page has no "coming soon" left, then commit and push. Log in PROMPTS.md.

**Outcome:** Copied the write-up to `docs/writeup.md`. Added a static `/writeup` route (plain text so it opens in the browser, read at build time) and set `LINKS.writeup` = "/writeup". The README links it. Browser-checked: About shows no "coming soon", and `/writeup` returns 200 with the full 3,081 bytes. **Deck not replaced:** the message gave the placeholder "<paths>" instead of real paths, and the deck files in Z:\JobHunt\MastersIndia are byte-identical (MD5) to docs/, so there was nothing new to copy. Waiting for the actual paths. 45 tests pass, build OK.

### 19 · Claude Code + built-in browser

> I re-downloaded the latest deck: "Z:\JobHunt\MastersIndia\GST Exception Resolution Copilot.pdf" and "…Copilot.pptx".
> 1. Replace docs/deck.pdf and docs/deck.pptx with them (slide 2 should now say "16 logged prompts" and "Caught 4 GST errors tests missed").
> 2. /writeup and /PROMPTS.md show raw markdown on a black background. Render both as proper pages: same header/footer and theme as the About page, light background, readable width (~720px), real headings, bullets, tables and quotes.
> 3. On /PROMPTS.md, make the wide tables scroll inside their box instead of breaking the page.
> 4. Add a "Download PDF" button on /writeup using print-to-PDF, with a clean print stylesheet (no nav, no footer).
> 5. Check both pages in the browser, then commit and push. Log in PROMPTS.md.

**Outcome:** Replaced the deck (new MD5s). Slides are images, and slide 2's description contains both "16 logged prompts" and "Caught 4 GST errors tests missed". Replaced the plain-text routes with static pages rendered by `react-markdown` + `remark-gfm` in a shared `MarkdownDoc`: the About-style header with the affiliation label, the shared footer, a light surface background, a 720px column, and styled headings, lists, links, quotes and code. Tables sit in their own scroll box (min 640px), so PROMPTS.md never widens the page. /writeup has a "Download PDF" button (`window.print()`). The print stylesheet hides the header, footer and button and removes card chrome; PROMPTS.md links to its GitHub source. Browser-checked at 1366px and 375px: headings and bullets render (no raw #), all 3 PROMPTS.md tables scroll in their box, no page overflow, and the print rules are present. 45 tests pass, build OK.

## User feedback round

Four professionals (a CA, an audit consultant, a Big 4 manager and a product manager) reviewed the live prototype on 13 Dec 2026. Their feedback became a /reviews page, a first screen with every deliverable, and fixes to priority, the investigation screen, evidence and pilot measures.

### 23 · Claude Code

> We have to add the real people reviews now. Do you know about it?

**Outcome:** Confirmed the assignment asks to validate with real users, and that the write-up still said "not validated with real accountants". No reviews were in the project, so nothing was written: under the no-fake-research rule, quotes and findings had to come from Manthan. Listed what was needed per reviewer (role, how they saw it, their words, any GST correction) and where it would go.

### 24 · User feedback round

*Drafted with Claude (chat) · checked and sent by Manthan · run in Claude Code + built-in browser*

> Real user feedback came in (4 reviewers). Changes:
> 1. Homepage (/) top section, on the first screen with no scrolling:
>    1. Under the title and pitch, a row of buttons for the assignment deliverables: Start demo (primary) · Slide deck (PDF) · Write-up · User reviews · Prompt log · GitHub repo. Same style, wrapping nicely on mobile.
>    2. A highlighted badge, "Reviewed by 4 professionals: CA, audit, Big 4 manager, product manager →", linking to /reviews.
>    3. Below that, 1–2 short highlight quotes (one line each, with name and role) and a "Read all reviews →" link.
>    4. Keep the rest of the About page as it is.
> 2. New /reviews page, same header, footer and theme. For each reviewer: name, role (firm only where I say), how they saw it (WhatsApp on mobile / Google Meet), what they said (as a quote), what they liked, and what they'd change (labelled "findings from the session (my notes)", not as quotes). Then "What we changed after feedback" and "Roadmap from feedback" (assign to a team member; filters by GSTIN, business unit, supplier and due date; overdue and awaiting-supplier views; enterprise-scale testing). Note at the bottom: "Feedback collected 13 Dec 2026 on a prototype with fictional data; quotes shared with permission." No email addresses. Use exactly this content: *[the full "User Feedback & Product Validation" notes for the four reviewers, with overall learnings and what to improve next; reproduced on /reviews and in `src/data/reviews.ts`, without the email address]*
> 3. Queue: show priority as "Priority: High (rank 1)" etc.; move the numeric score into "why ranked" only, labelled "rules-based priority points, not a percentage".
> 4. Investigation page: add a compact 4-step summary at the top: Problem → Evidence → Recommended action → What happens if you take it (ITC effect). Keep the details below.
> 5. Typo A: add a simulated invoice-copy preview (supplier, GSTIN, number, date, value, tax, IRN) with the fields that match our register highlighted, and each evidence line linking to its source.
> 6. Dashboard: add "median review time per exception (measured in pilot)", "recommendations accepted / overridden" and "exceptions resolved with evidence".
> 7. Write-up: replace the "not validated with real users yet" line with a short summary of the 4 reviews and what changed; link /reviews; keep it under 500 words.
> 8. README: add the deliverable links and /reviews at the top.
> 9. PROMPTS.md: log this as a user-feedback round.
> 10. Run tests, build, browser check (homepage first screen at laptop and mobile width, /reviews, investigation), commit, push.

**Outcome:** The review content lives in `src/data/reviews.ts` (no email address; "Ludhinia" corrected to Ludhiana). **Homepage:** under the title, a green badge links to /reviews, a row of six deliverable buttons (two columns on phones) and two one-line quotes that are exact excerpts (CA Anika; Jyoti Tripathi) with "Read all reviews →"; the rest of the About page is unchanged. **/reviews:** shared document header (now with a Reviews link) and footer; per reviewer the name, role, firm where given, LinkedIn, channel, how they saw it, their words as a quote, what they liked, and "What she'd/he'd change · findings from the session (my notes)" as a list; Jyoti's "no GST-practice correction" line; overall learnings; what to improve next; "What we changed after feedback", split honestly into *changed in this round* (priority labels, 4-step summary, invoice-copy preview and source links, pilot measures) and *already in the build when this round started* (no similarity %, one recommendation per invoice, the demo-mode AI label); the roadmap; the requested note. **Queue:** a Priority column with "Priority: High (rank 1)" / Medium / Low (High ≥ 60 points, Medium ≥ 35); the points appear only in "Why ranked here", labelled "Rules-based priority points, not a percentage", with a total. **Investigation:** a 4-step summary (Problem → Evidence → Recommended action → What happens if you take it, the ITC effect of the recommended option) on every investigation page; each evidence line links to a new "Source records (simulated)" card or the invoice copy. **Typo A:** a rendered invoice-copy preview (supplier, buyer, GSTIN, number, date, value, CGST/SGST, total, fictional IRN), 5 of 6 fields highlighted as matching the register and the number showing what the register has. The IRN is display-only, so the AI prompt facts and cached outputs are unchanged. **Dashboard:** a "Pilot measurement" card with median review time per exception, recommendations accepted / overridden, and exceptions resolved with evidence, each "Measured in pilot · no result or target yet". **Write-up:** "Not done yet" replaced by "What real users said" (4 reviewers, what they valued and asked for, what changed, link to /reviews, "early feedback, not proof"); counts now 24 prompts and 50 tests; 495 words. **README:** live link, deliverable links and a /reviews line at the top; demo-flow steps mention the priority label and the 4-step summary. 50 tests pass (2 new for priority levels), build OK. Browser-checked: the homepage first screen fits at 1366×768 and at 375×812 (the last item ends at 695px), /reviews at both widths, Typo A/B, the credit note, the IMS checkpoint, the queue and the dashboard. Every evidence link has a target, and nothing scrolls sideways at 375px.

## AI generation runs (scripts/generate-ai.ts)
| Run | Date | Model | Prompts | Output file | Notes |
|---|---|---|---|---|---|
| 1 | 12 Dec 2026 | claude-opus-5-5 (Claude Code session, no API call) | All 4 from `buildPrompts()` (typoA, typoB, creditNote, followUp), prompt version p1.0 | `src/ai/generated/outputs.json` (written by `scripts/save-session-outputs.ts`, exact prompts embedded) | Source: "Generated in a Claude Code session (cached for demo reliability)". A scripted check found none of the banned phrases ("same invoice", "ITC lost", eligibility claims) in the outputs. Only facts from the FACTS blocks were used. `scripts/generate-ai.ts` (API route) has not been run. |
| 2 | 12 Dec 2026 | claude-opus-5-5 (Claude Code session, no API call) | All 4, prompt version **p1.1** | `src/ai/generated/outputs.json` (replaces run 1) | Regenerated after Manthan's review (prompt 11). Changes: Typo A now states deemed acceptance on 14 Dec and the change-until-GSTR-3B recompute window; Typo B recommends Pending with a remark visible to the supplier; the credit note mentions deemed acceptance and uses "potential ITC reduction if accepted"; the email asks for a GSTR-1/IFF amendment and labels the supplier "(example data)". `prompts.test.ts` checks the embedded prompts match `buildPrompts()` exactly and that the banned phrases ("stays open", "checkpoint", "ITC exposure", "same invoice", "ITC lost", "ITC eligible") are absent. |
| 3 | 12 Dec 2026 | claude-opus-5-5 (Claude Code session, no API call) | All 4, prompt version **p1.2** | `src/ai/generated/outputs.json` (replaces run 2) | Typo A/B each gain the implication that the supplier's Nov-2026 GSTR-1 isn't filed yet, so they can still correct the number before filing and any IMS action taken now resets if they change the record. Email point 2 now asks for a correction before filing Nov GSTR-1 (amend only if already filed). Tests check the outputs mention "before filing" and "resets". |
| 4 | 12 Dec 2026 | claude-opus-5-5 (Claude Code session, no API call) | All 4, prompt version **p1.3** | `src/ai/generated/outputs.json` (replaces run 3) | Typo A recommendation changes from "verify" to Pending with a remark to correct before filing. Typo A/B implications add that Pending keeps the ITC out of this month's GSTR-2B and that a corrected record can be accepted before GSTR-3B. "The supplier reported" becomes "supplier-saved (visible in IMS, GSTR-1 not yet filed)". Email point 2 says "your saved record". The credit note is unchanged in content (its Oct GSTR-1 is filed). Tests check the new wording. |
| 5 | 13 Dec 2026 | claude-opus-5-5 (Claude Code session, no API call) | All 4, prompt version **p1.4** | `src/ai/generated/outputs.json` (replaces run 4) | Typo A now reasons from the invoice copy (OCR, simulated): Accept in IMS and fix our register by Force Match, no request to the supplier, with the ITC effect of each option. Typo B cites the missing invoice copy. GSTR-2B timing is conditional on the supplier filing by the cut-off. The email drops Typo A and asks which Typo B number is correct. The credit note is unchanged. Tests check that no output asks the supplier to correct Typo A's number. |

## What failed / was corrected (for the write-up)
- Early idea "AI drafts supplier emails": already exists at Masters India and competitors → dropped as a headline.
- Queue logic used "days to the 14th" as a deadline → corrected to GSTR-3B date + 14th checkpoint + Section 16(4).
- Typo example let AI imply "same invoice" → changed to rules-computed candidate match + stated uncertainty.
- **Human review caught a GST error in AI output (prompt 11):** the p1.0 outputs said "verify" or "keep under review" meant the record "stays open". In IMS, a record with no action is deemed accepted at draft GSTR-2B generation on the 14th. The safety scan only checked banned phrases, so it couldn't catch a domain-logic mistake. Fixed at the source: the rule went into the system prompt, the facts (`imsRules`) and the rules engine, and Typo B became an explicit Pending with a remark. "Exposure" was also wrong for a credit note and became "potential ITC reduction if accepted". Lesson: the accountant/domain review step is needed, not optional, and every fix becomes a test.
- **Second review round, on the live site (prompt 12):** Manthan caught that the Nov GSTR-1 not being filed changes the advice. The supplier can still fix the number before filing, any IMS action taken now resets if the record changes, and asking for a GSTR-1/IFF "amendment" was wrong for a return that isn't filed. Also caught overclaiming: the filing-status tag said "proves: supplier filed" on a line that says *not filed*, and the dashboard showed numbers that looked like results. All fixed and covered by tests.
- **Third review, an independent product evaluation (prompts 20–21), caught my own round-16 error:** I had made Typo A "Pending, ask the supplier to correct the number". The supplier's number was the legal one; our ERP had reformatted ours, so the fix belonged in our register (Force Match) and the right IMS action was Accept. The same review caught deemed acceptance stated as certain when the supplier hadn't filed. Lesson: a domain fix can itself be wrong; the AI must reason from the document evidence, and each correction needs a test that pins the intent (here: nothing asks the supplier to change Typo A's number).
