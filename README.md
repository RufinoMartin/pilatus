# The Second Call · Pilatus Aircraft

## [Open the interactive case study →](https://rufinomartin.github.io/pilatus/)

**[https://rufinomartin.github.io/pilatus/](https://rufinomartin.github.io/pilatus/)**

Independent research by **Rufino Martin** · Data & AI Labs

**[Who competes with Pilatus? →](https://rufinomartin.github.io/pilatus/competition.html)** · One-page companion: 2025 sales, aircraft deliveries, services and the alternatives buyers consider in the Americas and Europe.

A medical transport operator needs to schedule tomorrow’s crews. You promised an update by 15:00. At 14:50, the parts team still can’t confirm dispatch. **What do you tell the operator?**

This case study proposes a 90-day trial at one service centre. The idea is to give operators time to make decisions, even when a part is still missing. The test is whether they need to chase fewer updates without moving the burden onto advisers or losing cases from the data.

| Time | Start here | What you can do |
| --- | --- | --- |
| 90 seconds | [Read the decision brief](https://rufinomartin.github.io/pilatus/#brief) | See the request, the evidence needed to expand and the reasons to stop. |
| 5 minutes | [Take the 14:50 decision](https://rufinomartin.github.io/pilatus/#case) | Wait, send an update or escalate. Follow the outcome into the records behind the metrics. |
| About 22 minutes | [Explore the full study](https://rufinomartin.github.io/pilatus/#route) | Follow the argument from the public financial results to a service pilot and a two-year roadmap. |

### A short walkthrough

1. In the [operator case](https://rufinomartin.github.io/pilatus/#case), choose **Wait for dispatch confirmation**. Then ask what happens if the operator has to chase twice more.
2. Select **Trace this result to the records**. Three status contacts, two missed promises and one affected case tell different stories about workload and customer experience.
3. Try the [handover test](https://rufinomartin.github.io/pilatus/#handover). The aircraft keeps its serial number. Should the new operator automatically receive an update promised to the previous one?

### Inspect the reasoning

- [Measurement](https://rufinomartin.github.io/pilatus/#measure) · Change the assumptions. See how a perfect on-time rate can hide missing commitments.
- [Data model](https://rufinomartin.github.io/pilatus/#model-explorer) · Inspect 11 tables and 12 relationships, including the original promise and its revisions.
- [Pilot and roadmap](https://rufinomartin.github.io/pilatus/#days) · Decide what to test first, who owns the decision and when to stop.
- [Prediction](https://rufinomartin.github.io/pilatus/#predict) · Compare a model with an oldest-first rule at the same review capacity. Try a scenario where the rule wins.
- [Limits](https://rufinomartin.github.io/pilatus/#limits) and [16 sources](https://rufinomartin.github.io/pilatus/#sources) · Separate published facts, interpretation and fictional examples. [Research notes](./NOTES.md) include the calculations and verification record.

### Run offline or reproduce the build

Download [index.html](./index.html) using **Download raw file** and open it in a modern browser. The page embeds its scripts, styles, graphics and fonts. It needs no server or account and makes no external requests to run. Choices are saved locally where supported. Use **Reset page state** in the footer for a fresh walkthrough.

From the repository root, with Python 3.11+ and Node.js:

```sh
python3 -B src/build.py
python3 -B tests/static_check.py
node --check src/app.js && node --check src/data.js
```

Optional browser checks with [uv](https://docs.astral.sh/uv/) and Playwright:

```sh
uv run --no-project --with playwright python -m playwright install chromium --only-shell
uv run --no-project --with playwright python -B tests/browser_check.py
uv run --no-project --with playwright python -B tests/competition_check.py
```

The editable source is in [`src/`](./src/). The build produces two standalone files: [the case study](./index.html) and [the competition brief](./competition.html). The `gh-pages` branch contains the same HTML files, `.nojekyll` and the public `tests/static_check.py` required to validate the deployment snapshot.

### Independence

This is an independent, open-source research case study by Rufino Martin, based on publicly available information. It is **not affiliated with, commissioned by, endorsed by or published by Pilatus Aircraft Ltd.** The operator, service records and model outcomes are fictional. They do not describe Pilatus customers, internal systems or measured performance. The Pilatus name and logo identify the subject of the study. Trademarks and third-party assets belong to their respective owners and are not offered for reuse under a project licence.
