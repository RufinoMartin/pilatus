# The Second Call

**[Open the proposal →](https://rufinomartin.github.io/pilatus/)**

**When an operator calls a second time about the same issue, what did they need to know that we could have told them earlier?**

A public-source reading of Pilatus Aircraft Ltd after 2025, what its strategy asks of its customer data, and a 90-day proposal for the Customer Journey Data Strategy Manager role. Written as a piece of work for Pilatus managers, not as a study diary: every fact is dated and linked, every inference is labelled, and the worked examples are clearly fictional.

## Where to start

- [The opening](https://rufinomartin.github.io/pilatus/#top) — the question, the promise gap and the reading key.
- [Where Pilatus stands](https://rufinomartin.github.io/pilatus/#status) — 2025 in ten indicators, the mix shift, the EBIT bridge, and why a score can move when nobody does.
- [Closer to the customer](https://rufinomartin.github.io/pilatus/#strategy) — five 2026 moves, from North America to Air Alliance to the digital core.
- [One journey, five moments](https://rufinomartin.github.io/pilatus/#journey) — enquiry to the next aircraft; three different customers.
- [The second call, measured](https://rufinomartin.github.io/pilatus/#measure) — a promise rate, a chase rate, and three ways they mislead.
- [A record built for aircraft](https://rufinomartin.github.io/pilatus/#record) — eight tables; the serial number stays, the operator changes.
- [The value I would add](https://rufinomartin.github.io/pilatus/#value) — four hypotheses and what I would not do first.
- [The first 90 days](https://rufinomartin.github.io/pilatus/#days) — a plan and a decision fork: where should the first pilot go?
- [Limits](https://rufinomartin.github.io/pilatus/#limits) and [sources](https://rufinomartin.github.io/pilatus/#sources).

## Read offline

Download [index.html](./index.html) and open it in a modern browser. Styles, scripts and fonts are embedded; there are no external requests, trackers or cookies. No build, server, account or API key is required to read it.

## What is inside

| Chapter | Exhibits | What you can do |
|---|---|---|
| 01 Where Pilatus stands | 1–4 | Toggle absolute / % change; move the response mix and watch a group score move without anyone changing; read the EBIT bridge. |
| 02 Closer to the customer | — | Select five strategic moves and see what each asks of customer data. |
| 03 One journey, five moments | — | Step through five journey moments and three customer types. |
| 04 The second call, measured | 5–6 | Recalculate the worked example; break it with contacts, case mix and a binomial tail. |
| 05 A record built for aircraft | 7 | Pan, zoom and inspect eight tables; hand an aircraft to a new operator and see what each party may see. |
| 06 The value I would add | 8 | Four falsifiable hypotheses; the role translated into plain work. |
| 07 The first 90 days | 9–11 | Three gates, a decision fork with lit tributaries, and a reminder-versus-model comparison at equal workload. |
| 08 What this cannot say | 12 | Seven assumptions, what a test cannot establish, questions to ask first. |
| 09 Sources and method | — | 14 public sources, the arithmetic checks and the production notes. |

## Evidence rules

Three labels run through the page: **Public record** (dated, linked, checkable), **Inference** (our reading), **Illustrative** (fictional numbers for worked examples). Figures are in Swiss francs as published. No internal Pilatus data, customer data or non-public material was used or sought. If a fact could not be established from the listed sources, the page says “not public” — not “does not exist”.

## Build and check

From the repository root, with Python 3.11+ and Node (for the JavaScript syntax check):

```sh
python3 -B src/build.py            # writes index.html from src/
python3 -B tests/static_check.py   # 14 static checks: balance, ids, citations, no external subresources
node --check src/app.js && node --check src/data.js
```

`src/` holds the editable parts: `shell.html`, `style.css`, `body_a.html`–`body_c.html`, `data.js`, `app.js`, the embedded fonts (`fonts.css`) and the assembler. The private working note that seeded the project is not tracked.

## Independence

An independent proposal by Rufino Martin, Data & AI Labs, 26 December 2026. It is not affiliated with, endorsed by or a publication of Pilatus Aircraft Ltd. Product names and trademarks belong to their owners and are used only to identify the company and its products. Illustrative examples use fictional numbers; none of those figures is Pilatus data.

Rufino Martin · Data & AI Labs
