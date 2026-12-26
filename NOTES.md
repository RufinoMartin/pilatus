# The Second Call · Research notes

[Open the interactive study](https://rufinomartin.github.io/pilatus/) · [Return to the overview](./README.md)

## Research question

Can a service centre reduce the need for operators to chase an update without hiding missed commitments or adding more work than it saves? The proposed test starts at one civil service centre. A late part and a late message have different causes; this proposal addresses the message.

This independent study uses public information about Pilatus Aircraft Ltd. The service events, data model, ownership rules and prediction results are examples, not descriptions of internal practice.

## Source log (retrieved 26 December 2026)

| # | Source | What it establishes |
|---|---|---|
| 01 | Annual Report 2025 (PDF, published 3 Mar 2026) | Group results 2024/25, sales by business unit and region, employees, management and board, R&D, 2025 highlights, US strategy, PC-7 MKX contracts, S/4HANA and ISMS |
| 02 | Media release, “Financial 2025…” (3 Mar 2026) | Group figures, 147 aircraft, +352 FTE, three PC-7 MKX customers |
| 03 | Media release, conditional Air Alliance acquisition announcement (1 Apr 2026) | Planned retention of ~120 staff, scope (sales, MRO, flight school, AOC), Unicair excluded, quotes |
| 04 | Media release, Broomfield groundbreaking (17 Apr 2026) | US$50m facility, 50+ jobs, ~400 employees, US sites, consolidation 1 Jan 2026 |
| 05 | Media release, Life Flight Network (10 Mar 2026) | 12 PC-12 PROs, deliveries from 2027 |
| 06 | Media release, RFDS PC-12 PRO (4 Mar 2026) | First aeromedical PC-12 PRO, serial 3010, 30+ year relationship |
| 07 | Media release, PC-12 PRO simulator (15 Apr 2026) | EASA/FAA-certified training device |
| 08 | PRODYNA case study (11 Jun 2024) | MyPilatus 2.0, PC-24 OD app, internal chatbot prototype, Digital Aircraft Services / digital twin ambition, design system |
| 09 | “The Pilatus Brand” page | Brand posture: The Pilatus Class, timeless design, handcrafted precision, ownership experience |
| 10 | Media release, Indonesia PC-21 Next Level (3 Dec 2026) | 12 aircraft, deliveries 2029, twelfth PC-21 user |
| 11 | Historical vacancy, Customer Journey Data Strategy Manager (Stans, Dec 2026) | Context for the six responsibilities. The link now redirects to a listings page; it cannot verify the original wording today. |
| 12 | Media release, Indonesia PC-24 (30 Mar 2026) | 12 PC-24s, contract with PT E-System Solutions Indonesia, support package |
| 13 | Customer story, Western Aircraft (27 Oct 2026) | 300th PC-12 delivery, 30 years as authorised centre |
| 14 | Media release, PC-12 PRO launch (14 Mar 2025) | Launch date and Autoland / Smart Glide / Electronic Stability features |
| 15 | Pilatus, Customer support | Authorised service centres, parts, warranty, service history and MyPilatus |
| 16 | Air Alliance, Group membership | Confirms membership, not the date of closing. See the conditional announcement in 03. |

## How to reproduce the examples

The [14:50 case](https://rufinomartin.github.io/pilatus/#case) and the [cohort calculator](https://rufinomartin.github.io/pilatus/#measure) are separate examples. The case illustrates which rows count. It is not a sample from which to estimate an effect.

| C-27 through 16:00, Zurich time | On time / due | Distinct cases chased | Status contacts |
| --- | ---: | ---: | ---: |
| Wait | 0/1 | 1 | 1 |
| Wait, then add the two further enquiries | 0/2 | 1 | 3 |
| Send an update at 14:55 | 1/1 | 0 | 0 |
| Escalate internally without updating the operator by 15:00 | 0/1 | 0 | 0 |

Count each commitment against its original deadline, even when an internal target changes. Exclude the opening request and internal notes from status contacts. The later handover tests permission to contact a recipient, not a fourth outcome for the original deadline.

## Financial figures and worked examples

- Sales: 1,672 − 1,633 = 39; 39 ÷ 1,633 = **+2.4%**
- EBIT: 170 − 243 = −73; −73 ÷ 243 = **−30.0%**; margin 14.9% → 10.2% (**−4.7 pp**)
- EBIT before R&D 326 → 272 = −54; R&D 83 → 102 = +19; −54 − 19 = **−73** (matches EBIT)
- Mix: Government 373 → 491 (+118, +31.6%); Business 1,260 → 1,181 (−79, −6.3%); +118 − 79 = **+39** = group growth; share 22.8% → 29.4% (**+6.5 pp**)
- Regions: Americas 46.0% → 46.4%; Europe 29.6% → 34.2% (+89 CHFm); Asia 14.0% → 11.4% (−39); Australia 8.4% → 5.9% (−38); Africa 2.0% → 2.1% (+2); sums = 1,672
- Aircraft: 82 + 50 + 14 + 1 = 147; 2024 like-for-like 151 owned (+2 leased) = 153
- PC-7 MKX: 8 + 23 + 18 = **49** under contract
- Worked example: 48/60 = **80%**; 10/40 = **25%**; 6/40 = **15%** (−10 pp); 12 × 8 − 60 = **+36 min**. The 12 avoided calls are a separate assumption, not inferred from the change in cases.
- Binomial tail: P(X ≤ 6 | n = 40, p = 0.25) = **9.6%** when the baseline probability is known. With a sampled baseline of 10/40 against 6/40, the one-sided Fisher exact test gives **20.1%**. Neither result establishes causality.
- Omission test: omit all 12 missed promises and 48/60 becomes 48/48. Coverage falls to **80%** against an independent list of 60 commitments.
- Mix effect: 0.72 × 80 + 0.28 × 88 = **82.2**; at 34.5% → **82.8**; at 45% → **83.6**
- Break-it: contacts per 100 cases 25 × 1.2 = 30 → 15 × 2.4 = 36; case-mix overall 15%/35% at 50% → 25%, at 20% → 19%
- Reminder vs model (illustrative): 40 cases, 10 misses; at a review budget of 10, oldest-first finds 2. The model finds 6 in the signal scenario, 0 when the rule wins and 2 after drift. These are rankings, not prevented misses.

The arithmetic was reproduced in Python before writing the exhibits; the page itself computes the interactive values in the browser.

## Assumptions on which the proposal depends

1. Status chasing is a common inbound reason in civil service (basis: service-journey logic; delays in the public record).
2. A civil service centre can record promises in an existing system (SAP S/4HANA and MyPilatus exist; the case system is not public).
3. One promise definition can be shared across regions (that is the proposal).
4. Portal task completion can be observed (PRODYNA describes MyPilatus around daily routines).
5. Aircraft data and a digital twin are usable inputs (ambition described; operating reality not public).
6. Air Alliance can share customer data with Stans under clear boundaries (Unicair remains independent; integration is new).
7. Service interactions outnumber aircraft purchases (inference from long ownership cycles).

Each has a proposed test in [chapter 10](https://rufinomartin.github.io/pilatus/#limits).

## What the public record does not say

- Which CRM, case management and analytics platform Pilatus uses today.
- Any service-contact, response-time or satisfaction figures.
- Whether aircraft data reaches CRM, which aircraft transmit, how often, and which uses operators permit.
- How the Air Alliance / Unicair data boundary will be governed.
- How the US entity harmonised its systems, and in what order.
- Internal review of the role’s team size, reporting line and hiring authority.

## Implementation and verification

- The self-contained edition has 11 chapters, 12 numbered exhibits and 16 source entries. The evidence labels distinguish public statements, inferences and illustrative figures.
- The service diagram has 11 tables and 12 selectable relationships. Its handover control illustrates a policy decision, not a production authorisation check.
- The aircraft is an original illustration. The Pilatus wordmark identifies the subject. The embedded Unbounded, Manrope and JetBrains Mono fonts include their copyright notices and SIL Open Font License 1.1 in `src/shell.html` and the compiled page.
- The [build and test commands](./README.md#run-offline-or-reproduce-the-build) require no internal data. A public checkout runs 13 static checks; the optional local document check is skipped. The browser suite runs eight tests covering the three decisions, repeat contacts, navigation, the decision fork, the model, measurement, prediction and layout at 11 widths from 320 to 1440 CSS pixels.
- Release `index.html`: 393,689 bytes, SHA-256 `34943285d2896303ec790334795291ddffd89919d1b6120f0eb54bed62e525b7`. Compare the built file and the `gh-pages` copy byte for byte.

## Before a real pilot

1. Have a service lead check the interpretation of a status enquiry and an eligible promise against a small authorised sample.
2. Have the data owner confirm the actual systems, permissible uses, historical roles and handover procedure before connecting records.
3. Agree on the stop criteria and the comparison group before measuring a change. Keep any operational records outside this public repository.
