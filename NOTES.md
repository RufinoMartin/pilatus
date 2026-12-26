# Notes — The Second Call

Working notes for the Pilatus customer-journey proposal. Public sources only; the private working note that seeded the brief is not reproduced here.

## What this is

A single-page, self-contained, interactive proposal for the Customer Journey Data Strategy Manager role at Pilatus Aircraft Ltd. It has to do three jobs at once:

1. teach the author the company and the role, without reading like a tutorial;
2. show the study — dated facts, checked arithmetic, named limits;
3. state a view: where Pilatus stands, what its strategy asks of customer data, and the value a customer-journey data function could add first.

The voice is addressed to Pilatus managers. It is independent and says so on the page, in the footer and in chapter 09.

## Source log (retrieved 26 December 2026)

| # | Source | What it establishes |
|---|---|---|
| 01 | Annual Report 2025 (PDF, published 3 Mar 2026) | Group results 2024/25, sales by business unit and region, employees, management and board, R&D, 2025 highlights, US strategy, PC-7 MKX contracts, S/4HANA and ISMS |
| 02 | Media release, “Financial 2025…” (3 Mar 2026) | Group figures, 147 aircraft, +352 FTE, three PC-7 MKX customers |
| 03 | Media release, Air Alliance acquisition (1 Apr 2026) | ~120 staff retained, scope (sales, MRO, flight school, AOC), Unicair excluded, quotes |
| 04 | Media release, Broomfield groundbreaking (17 Apr 2026) | US$50m facility, 50+ jobs, ~400 employees, US sites, consolidation 1 Jan 2026 |
| 05 | Media release, Life Flight Network (10 Mar 2026) | 12 PC-12 PROs, deliveries from 2027 |
| 06 | Media release, RFDS PC-12 PRO (4 Mar 2026) | First aeromedical PC-12 PRO, serial 3010, 30+ year relationship |
| 07 | Media release, PC-12 PRO simulator (15 Apr 2026) | EASA/FAA-certified training device |
| 08 | PRODYNA case study (11 Jun 2024) | MyPilatus 2.0, PC-24 OD app, internal chatbot prototype, Digital Aircraft Services / digital twin ambition, design system |
| 09 | “The Pilatus Brand” page | Brand posture: The Pilatus Class, timeless design, handcrafted precision, ownership experience |
| 10 | Media release, Indonesia PC-21 Next Level (3 Dec 2026) | 12 aircraft, deliveries 2029, twelfth PC-21 user |
| 11 | Job posting, Customer Journey Data Strategy Manager (Stans, posted 2–3 Dec 2026) | Six responsibilities; education, 5–10 years, leadership, language and stakeholder requirements |
| 12 | Media release, Indonesia PC-24 (30 Mar 2026) | 12 PC-24s, contract with PT E-System Solutions Indonesia, support package |
| 13 | Customer story, Western Aircraft (27 Oct 2026) | 300th PC-12 delivery, 30 years as authorised centre |
| 14 | Media release, PC-12 PRO launch (14 Mar 2025) | Launch date and Autoland / Smart Glide / Electronic Stability features |

## Numbers checked in this build

- Sales: 1,672 − 1,633 = 39; 39 ÷ 1,633 = **+2.4%**
- EBIT: 170 − 243 = −73; −73 ÷ 243 = **−30.0%**; margin 14.9% → 10.2% (**−4.7 pp**)
- EBIT before R&D 326 → 272 = −54; R&D 83 → 102 = +19; 54 + 19 = **−73** (matches EBIT)
- Mix: Government 373 → 491 (+118, +31.6%); Business 1,260 → 1,181 (−79, −6.3%); +118 − 79 = **+39** = group growth; share 22.8% → 29.4% (**+6.5 pp**)
- Regions: Americas 46.0% → 46.4%; Europe 29.6% → 34.2% (+89 CHFm); Asia 14.0% → 11.4% (−39); Australia 8.4% → 5.9% (−38); Africa 2.0% → 2.1% (+2); sums = 1,672
- Aircraft: 82 + 50 + 14 + 1 = 147; 2024 like-for-like 151 owned (+2 leased) = 153
- PC-7 MKX: 8 + 23 + 18 = **49** under contract
- Worked example: 48/60 = **80%**; 10/40 = **25%**; 6/40 = **15%** (−10 pp); 12 × 8 − 60 = **+36 min**
- Binomial tail: P(X ≤ 6 | n = 40, p = 0.25) = **9.6%** ≈ 1 in 10
- Mix effect: 0.72 × 80 + 0.28 × 88 = **82.2**; at 34.5% → **82.8**; at 45% → **83.6**
- Break-it: contacts per 100 cases 25 × 1.2 = 30 → 15 × 2.4 = 36; case-mix overall 15%/35% at 50% → 25%, at 20% → 19%
- Reminder vs model (illustrative): 40 cases, 10 misses; model flags 10 → 6 hits, 4 false alarms; oldest-first flags 10 → 2 hits, 8 false alarms

The arithmetic was reproduced in Python before writing the exhibits; the page itself computes the interactive values in the browser.

## Assumptions on which the proposal depends

1. Status chasing is a common inbound reason in civil service (basis: service-journey logic; delays in the public record).
2. A civil service centre can record promises in an existing system (SAP S/4HANA and MyPilatus exist; the case system is not public).
3. One promise definition can be shared across regions (that is the proposal).
4. Portal task completion can be observed (PRODYNA describes MyPilatus around daily routines).
5. Aircraft data and a digital twin are usable inputs (ambition described; operating reality not public).
6. Air Alliance can share customer data with Stans under clear boundaries (Unicair remains independent; integration is new).
7. Service interactions outnumber aircraft purchases (inference from long ownership cycles).

Each has a test in chapter 08 of the page.

## What the public record does not say

- Which CRM, case management and analytics platform Pilatus uses today.
- Any service-contact, response-time or satisfaction figures.
- Whether aircraft data reaches CRM, which aircraft transmit, how often, and which uses operators permit.
- How the Air Alliance / Unicair data boundary will be governed.
- How the US entity harmonised its systems, and in what order.
- Internal review of the role’s team size, reporting line and hiring authority.

## Design principles carried over from the Data & AI Labs series

- **Decide / Learn surface**, one idea per section, question-led opening; the visual carries the thesis (the promise gap).
- **Glacier-family visual language**, adapted: night navy, snow, beacon red, mint, ice, gold; fine grid; mono labels; restrained rounded controls; original ridge-and-beacon mark (no Pilatus logo or imagery).
- **Embedded fonts** (Unbounded, Manrope, JetBrains Mono — SIL OFL); self-contained single HTML; CSP forbids network calls; no trackers.
- **Three evidence labels** — Public record / Inference / Illustrative — on every exhibit and beside claims.
- **Interactive exhibits with a fair alternative**: selectable move/stage/entity lists, a worked calculator, a handover demo, a decision fork, a model-vs-reminder comparison.
- **Break it**: every measure has a way to mislead it (contacts vs cases, case mix, binomial luck; the model that flags everything).
- **What a test cannot establish** and **what we still do not know** close the argument.
- **State preservation**: selections persist in localStorage; visible reset; all controls keyboard-reachable with visible focus; 44 px+ targets on phones; reduced motion respected.
- **Mobile**: the schema is pan/zoom; the decision fork recomposes vertically; the cover chart enlarges its labels and moves the legend below.

## Verification record

- `python3 -B src/build.py` → `index.html` 348,899 bytes, sha256 `c931d55345e689f7…`
- `python3 -B tests/static_check.py` → 14/14 PASS (tag balance, no placeholders, CSP, 3 embedded fonts, no external subresources, 14 sources, 9 chapters, unique ids, citation anchors, button types, key figures, private doc hash unchanged)
- `node --check src/app.js`, `node --check src/data.js` → clean
- Browser (1440×900 and ~515 px narrow emulation): no console errors, no horizontal overflow; exercised scoreboard toggle, moves, stages, calculator + clamping + reset, break-it tabs, model selection by mouse and keyboard, handover, zoom/fit, decision fork (paths drawn, 6 lit for option A / 5 for option C), AI panel toggle, contents dialog, reset page state.
- Screenshots reviewed for hero, scoreboard, mix, EBIT bridge, mix effect, strategy explorer, journey explorer, calculator, break-it, model at 100 %, handover, value ledger, decision fork (desktop and narrow), AI panel, limits, sources, narrow top.

## If the work continues

- Ask IT which CRM / case / reporting platform exists, then replace the generic data model with a mapping to it.
- Test the promise-rate definition on one real case from each region (Stans, Broomfield, Air Alliance, Australia).
- Take the decision fork to a service lead and see which option they would sponsor; change the default if the evidence points elsewhere.
- If a real pilot runs, add a read-only results page with real numbers (never mixed with the illustrative ones).
