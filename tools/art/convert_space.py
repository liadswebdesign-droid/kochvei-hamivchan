"""Converts the raw space art (PNGs, kept OUT of the repo) into the app's WebP assets.

    ~/.claude/venv/bin/python -I tools/art/convert_space.py "<raw dir>" app/public

Writes art/space/planet-<id>.webp (480px) and art/stickers/sticker-25..36.webp (256px), trimmed, transparent.
"""
import glob
import os
import sys

import numpy as np
from PIL import Image

RAW, OUT = sys.argv[1], sys.argv[2]


def square(im, pad=0.02):
    a = np.array(im.getchannel("A"))
    ys, xs = np.where(a > 10)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    side = int(max(im.size) * (1 + 2 * pad))
    c = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    c.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
    return c


for f in sorted(glob.glob(os.path.join(RAW, "*.png"))):
    name = os.path.basename(f)[:-4]
    folder, px = ("space", 480) if name.startswith("planet-") else ("stickers", 256)
    path = os.path.join(OUT, "art", folder, name + ".webp")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    square(Image.open(f).convert("RGBA")).resize((px, px), Image.LANCZOS).save(path, "WEBP", quality=84, method=6, alpha_quality=90)
    print(f"{path}: {os.path.getsize(path) // 1024} KB")
