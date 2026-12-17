#!/usr/bin/env python3
"""Embed the switch images into dist/steamemo-switch-card.js.

Users do not need to run this. The built file is already committed.
"""
import base64
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "src" / "steamemo-switch-card.js"
DEST = ROOT / "dist" / "steamemo-switch-card.js"


def build() -> str:
    source = SRC.read_text(encoding="utf-8")
    images = {
        "__IMG_GPS204__": ROOT / "images" / "steamemo_gps204_4.png",
        "__IMG_GS108__": ROOT / "images" / "steamemo_gs108.png",
    }
    for token, path in images.items():
        if token not in source:
            sys.exit(f"missing placeholder {token} in {SRC}")
        encoded = base64.b64encode(path.read_bytes()).decode("ascii")
        source = source.replace(token, encoded)
    if "__IMG_" in source:
        sys.exit("an image placeholder was not replaced")
    return source


def main() -> None:
    output = build()
    check = "--check" in sys.argv
    if check:
        current = DEST.read_text(encoding="utf-8") if DEST.exists() else ""
        if current != output:
            sys.exit("dist/steamemo-switch-card.js is out of date. Run: python3 tools/build.py")
        print("dist/steamemo-switch-card.js is up to date")
        return
    DEST.parent.mkdir(parents=True, exist_ok=True)
    DEST.write_text(output, encoding="utf-8")
    print(f"wrote {DEST} ({DEST.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
