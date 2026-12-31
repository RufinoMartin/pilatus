#!/usr/bin/env python3
"""Build The Second Call and its standalone competition brief.

Reads the editable parts in src/ and writes ../index.html and ../competition.html.
No third-party packages, no network, no build cache.
"""
from pathlib import Path
import hashlib
import sys

from market import extend

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SRC = HERE
BODY_PARTS = ["body_a.html", "body_b.html", "body_c.html"]


def read(name: str) -> str:
    return (SRC / name).read_text(encoding="utf-8")


def main() -> int:
    shell = read("shell.html")
    parts = {
        "/*@@FONTS@@*/": (HERE / "fonts.css").read_text(encoding="utf-8"),
        "/*@@CSS@@*/": read("style.css"),
        "<!--@@BODY@@-->": "\n".join(read(n) for n in BODY_PARTS),
        "/*@@DATA@@*/": read("data.js"),
        "/*@@APP@@*/": read("app.js"),
    }
    out = shell
    for key, value in parts.items():
        if key not in out:
            print(f"missing placeholder: {key}", file=sys.stderr)
            return 1
        out = out.replace(key, value)
    for leftover in ("/*@@", "<!--@@", "@@FONTS@@", "@@CSS@@", "@@APP@@", "@@DATA@@"):
        if leftover in out:
            print(f"unreplaced placeholder marker: {leftover}", file=sys.stderr)
            return 1
    target = ROOT / "index.html"
    target.write_text(out, encoding="utf-8", newline="\n")
    digest = hashlib.sha256(out.encode("utf-8")).hexdigest()
    print(f"wrote {target} ({len(out.encode('utf-8')):,} bytes, sha256 {digest[:16]}…)")
    # Share the embedded fonts and their licence, not the study's JS or data.
    first_style = shell.split('<style>', 1)[1].split('</style>', 1)[0]
    if first_style.count('/*@@FONTS@@*/') != 1 or 'SIL OPEN FONT LICENSE' not in first_style:
        raise ValueError('expected a licensed font block in shell.html')
    brief = read('competition.html')
    if brief.count('/*@@TYPE@@*/') != 1:
        raise ValueError('expected one type placeholder in competition.html')
    fonts = first_style.replace('/*@@FONTS@@*/', parts['/*@@FONTS@@*/'])
    brief = extend(brief).replace('/*@@TYPE@@*/', fonts)
    if '<!--@@' in brief:
        raise ValueError('unresolved competition section')
    (ROOT / 'competition.html').write_text(brief, encoding='utf-8', newline='\n')
    print('wrote competition.html, sha256', hashlib.sha256(brief.encode()).hexdigest())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
