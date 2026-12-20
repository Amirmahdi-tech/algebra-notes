"""Prepare the selected page images locally. No recognition or network calls."""
import hashlib
import json
import sys
from pathlib import Path

import pymupdf


def prepare(job):
    made = 0
    with pymupdf.open(Path("Resources") / job["file"]) as source:
        if source.page_count != job["pageCount"]:
            raise ValueError("Unexpected page count")
        for page in job["pages"]:
            rotate = int(page.get("rotate", 0))
            if rotate not in (0, 90, 180, 270):
                raise ValueError(f"Invalid rotate {rotate} for pdfPage {page['pdfPage']}")
            sheet = source[page["pdfPage"] - 1]
            if rotate == 0 and sheet.rect.width > sheet.rect.height:
                print(
                    f"Warning: pdfPage {page['pdfPage']} is landscape with rotate=0; "
                    "check orientation and set rotate if scanned sideways."
                )
            target = Path(page["image"])
            stamp = target.with_suffix(".json")
            if target.exists() and stamp.exists():
                try:
                    old = json.loads(stamp.read_text(encoding="utf-8"))
                except (ValueError, UnicodeError):
                    old = {}
                if (isinstance(old, dict) and old.get("inputKey") == page["inputKey"]
                        and old.get("rotate", 0) == rotate
                        and old.get("sha256") == hashlib.sha256(target.read_bytes()).hexdigest()):
                    continue
            scale = 2600 / max(sheet.rect.width, sheet.rect.height)
            matrix = pymupdf.Matrix(scale, scale).prerotate(rotate) if rotate else pymupdf.Matrix(scale, scale)
            image = sheet.get_pixmap(matrix=matrix, alpha=False)
            data = image.tobytes("png")
            target.write_bytes(data)
            stamp.write_text(json.dumps({
                "inputKey": page["inputKey"], "rotate": rotate, "sha256": hashlib.sha256(data).hexdigest()
            }), encoding="utf-8")
            made += 1
    print(f"Rendered {made} page(s). Reused {len(job['pages']) - made}.")


if __name__ == "__main__":
    prepare(json.load(sys.stdin.buffer))
