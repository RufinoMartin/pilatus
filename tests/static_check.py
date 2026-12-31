#!/usr/bin/env python3
"""Static checks for the built single-file edition. Read-only, standard library only."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "index.html"
DOCX = ROOT / "Case Study_ Strategic Resilience, Financial Governance, and Market Adaptation at Pilatus Aircraft.docx"
DOCX_SHA256 = "beee1032ce3ec9e5"  # prefix recorded before any work started

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
SVG_SELF = {"path", "circle", "rect", "line", "polyline", "polygon", "ellipse", "stop", "use"}


class Balance(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.problems = []
        self.ids = []
        self.buttons = 0

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if "id" in d:
            self.ids.append(d["id"])
        if tag == "button":
            self.buttons += 1
        if tag in VOID:
            return
        if tag in SVG_SELF and (self.get_starttag_text() or "").rstrip().endswith("/>"):
            return
        self.stack.append((tag, self.getpos()))

    def handle_startendtag(self, tag, attrs):
        d = dict(attrs)
        if "id" in d:
            self.ids.append(d["id"])

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.problems.append(f"stray </{tag}> at {self.getpos()}")
            return
        top, pos = self.stack.pop()
        if top != tag:
            self.problems.append(f"expected </{top}> (opened {pos}) but found </{tag}> at {self.getpos()}")


def main() -> int:
    html = PAGE.read_text(encoding="utf-8")
    checks = []
    ok = True

    def check(name, cond, detail=""):
        nonlocal ok
        checks.append((name, bool(cond), detail))
        if not cond:
            ok = False

    parser = Balance()
    parser.feed(html)
    check("tag balance", not parser.problems and not parser.stack, "; ".join(parser.problems[:5]) or f"open: {parser.stack[:3]}")

    check("no build placeholders", "@@FONTS@@" not in html and "@@CSS@@" not in html and "@@APP@@" not in html and "@@DATA@@" not in html and "<!--@@" not in html)
    check("CSP meta present", "Content-Security-Policy" in html and "connect-src 'none'" in html)
    check("embedded fonts", html.count("@font-face") == 3 and "data:font/woff2;base64," in html)

    # external subresources must be absent; ordinary <a href> links are fine
    bad = []
    for m in re.finditer(r"<(link|script|img|iframe|source|video|audio)\b[^>]*>", html, re.I):
        if re.search(r'(src|href)\s*=\s*["\']https?:', m.group(0), re.I):
            bad.append(m.group(0)[:80])
    for m in re.finditer(r"url\(\s*['\"]?https?:", html, re.I):
        bad.append(m.group(0)[:60])
    check("no external subresources", not bad, "; ".join(bad[:3]))
    check("no @import", "@import" not in html)

    # structure
    ids = set(parser.ids)
    for need in ["top", "status", "strategy", "journey", "measure", "record", "value", "days", "limits", "sources",
                 "ex-scoreboard", "ex-mix", "ex-bridge", "ex-simpson", "ex-calc", "ex-break", "model-explorer",
                 "ex-value", "ex-days", "ex-fork", "ex-ai", "ex-assume", "brief", "case", "trace", "roadmap", "governance", "predict", "src-01", "src-14", "src-15", "src-16", "drawer", "toc"]:
        if need not in ids:
            check(f"id #{need}", False)
    check("all required ids present", all(n in ids for n in ["top", "status", "strategy", "journey", "measure", "record", "value", "days", "limits", "sources", "ex-calc", "model-explorer", "ex-fork", "ex-ai", "src-14"]))
    check("source items = 16", html.count('class="srcItem"') == 16, str(html.count('class="srcItem"')))
    check("chapters = 11", len(re.findall(r'<section class="chapter"', html)) == 11, str(len(re.findall(r'<section class="chapter"', html))))
    check("no duplicate ids", len(parser.ids) == len(set(parser.ids)), str([i for i in set(parser.ids) if parser.ids.count(i) > 1][:5]))

    # every in-page citation resolves to a source anchor
    refs = set(re.findall(r'href="#src-(\d+)"', html))
    missing = [r for r in refs if f"src-{r}" not in ids]
    check("in-page citations resolve", not missing, str(missing))

    # all buttons inside forms (dialog close) carry no type; others should be type=button
    suspects = []
    for m in re.finditer(r"<button(?![^>]*\btype=)([^>]*)>", html):
        suspects.append(m.group(0)[:70])
    # the dialog close button is intentionally a submit button inside form method=dialog
    suspects = [s for s in suspects if "closeX" not in s]
    check("non-submit buttons declare type", not suspects, "; ".join(suspects[:3]))

    # numbers cited in prose vs source
    for snippet in ["1,672", "1,869", "2,958", "3,678", "147", "10.2", "102", "49"]:
        if snippet not in html:
            check(f"figure {snippet} present", False)
    check("key figures present", all(x in html for x in ["1,672", "1,869", "2,958", "3,678", "102"]))

    # The publishing branch carries the same checks and HTML as the source tree.
    brief = (ROOT / "competition.html").read_text(encoding="utf-8")
    report = Balance()
    report.feed(brief)
    check("competition tag balance", not report.problems and not report.stack)
    check("competition standalone", "@@TYPE@@" not in brief and "@font-face" in brief
          and "default-src 'none'" in brief and "<script" not in brief)
    for key, values in [("region", [776, 572, 190, 99, 35]), ("sales", [1181, 491]),
                        ("delivered", [82, 50, 14, 1])]:
        numbers = [int(n) for n in re.findall(rf'data-{key}="(\d+)"', brief)]
        check(f"competition {key}", numbers == values)

    if DOCX.exists():
        digest = hashlib.sha256(DOCX.read_bytes()).hexdigest()
        check("private source doc unchanged (sha256 prefix)", digest.startswith(DOCX_SHA256), digest[:16])
    else:
        print("NOTE  private source doc not present (it is ignored by Git) — hash check skipped")

    # ---- report ----
    fails = [c for c in checks if not c[1]]
    for name, passed, detail in checks:
        print(("PASS " if passed else "FAIL ") + name + ((" — " + detail) if (detail and not passed) else ""))
    print(f"\n{len(checks) - len(fails)}/{len(checks)} checks passed")
    print("index.html sha256:", hashlib.sha256(html.encode()).hexdigest())
    print("index.html bytes:", len(html.encode()))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
