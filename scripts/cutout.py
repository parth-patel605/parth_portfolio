"""
Produce a transparent-background cutout of the hero portrait.

Runs entirely offline via rembg's `u2net_human_seg` model — the photo never
leaves this machine, and only the alpha channel is generated. Every RGB pixel
of the subject is passed through untouched, so the face/identity is unaltered.

Usage:  python scripts/cutout.py
Input:  public/hero-photo.jpg
Output: public/hero-cutout.png  (RGBA, cropped to the subject)
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageFilter
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "hero-photo.jpg"
OUT = ROOT / "public" / "hero-cutout.png"

# Padding kept around the subject's bounding box, as a fraction of its size.
PAD_X, PAD_TOP, PAD_BOTTOM = 0.04, 0.06, 0.02


def main() -> int:
    if not SRC.exists():
        print(f"ERROR: {SRC} not found", file=sys.stderr)
        return 1

    src = Image.open(SRC).convert("RGB")
    print(f"source        : {src.width}x{src.height}")

    # `u2net_human_seg` is trained on people and holds up far better on hair
    # and shoulder edges than the generic model.
    session = new_session("u2net_human_seg")
    cut = remove(
        src,
        session=session,
        alpha_matting=True,
        alpha_matting_foreground_threshold=250,
        alpha_matting_background_threshold=15,
        alpha_matting_erode_size=8,
        post_process_mask=True,
    ).convert("RGBA")

    # Feather the matte by a sub-pixel amount so the edge doesn't alias against
    # the dark hero background. Alpha only — RGB is never touched.
    r, g, b, a = cut.split()
    a = a.filter(ImageFilter.GaussianBlur(0.6))
    cut = Image.merge("RGBA", (r, g, b, a))

    box = cut.getbbox()
    if box is None:
        print("ERROR: segmentation produced an empty mask", file=sys.stderr)
        return 1

    left, top, right, bottom = box
    w, h = right - left, bottom - top
    left = max(0, int(left - w * PAD_X))
    right = min(cut.width, int(right + w * PAD_X))
    top = max(0, int(top - h * PAD_TOP))
    bottom = min(cut.height, int(bottom + h * PAD_BOTTOM))
    cut = cut.crop((left, top, right, bottom))

    cut.save(OUT, "PNG", optimize=True)

    alpha = cut.getchannel("A")
    opaque = sum(c for v, c in enumerate(alpha.histogram()) if v > 200)
    coverage = opaque / (cut.width * cut.height) * 100
    print(f"cutout        : {cut.width}x{cut.height}  (cropped to subject)")
    print(f"subject covers: {coverage:.1f}% of the frame")
    print(f"written       : {OUT.relative_to(ROOT)}  ({OUT.stat().st_size // 1024} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
