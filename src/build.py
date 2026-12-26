#!/usr/bin/env python3
"""Assemble the single-file edition of The Second Call.

Reads the editable parts in src/ and writes ../index.html.
No third-party packages, no network, no build cache.
"""
from pathlib import Path
import hashlib
import sys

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
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
