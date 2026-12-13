#!/usr/bin/env python3
"""
clean-faces.py — কাটআউট ছবির কিনারার সাদা আভা (fringe/halo) মুছে ফেলে।

সমস্যা: ব্যাকগ্রাউন্ড-রিমুভ করা PNG/WebP-র কিনারায় আগের সাদা ব্যাকগ্রাউন্ডের রং থেকে যায়, আর স্বচ্ছ
পিক্সেলের RGB-ও সাদা থাকে। রঙিন বৃত্তের উপর (এবং WebGL বাইলিনিয়ার ফিল্টারে) সেটা চুলের চারপাশে সাদা রেখা হয়ে ফোটে।

সমাধান:
  1. ভেতরের নিরাপদ পিক্সেল থেকে রং বাইরের দিকে ছড়িয়ে দেয় (normalized convolution)
  2. কিনারার ব্যান্ডে অস্বাভাবিক উজ্জ্বল পিক্সেলের রং ভেতরের রঙে বদলে দেয়
  3. পুরো স্বচ্ছ পিক্সেলেও সেই রং বসায় (ফিল্টারিংয়ে সাদা চুঁইয়ে না ঢোকে)
  4. আলফা ~১px ভেতরে টেনে নরম করে

ব্যবহার:  python3 scripts/clean-faces.py public/face/            (জায়গাতেই বদলায়)
           python3 scripts/clean-faces.py in_dir/ out_dir/
"""
import sys, os, glob
import numpy as np, cv2
from PIL import Image

BAND = 9          # কিনারা থেকে কত px ভেতর পর্যন্ত পরিষ্কার
LUMA_T = 5        # ভেতরের রঙের চেয়ে এতটা বেশি উজ্জ্বল হলেই বদলানো শুরু
LUMA_SPAN = 26    # কত দ্রুত পূর্ণ বদল
SHRINK = 0.9      # আলফা কতটা ভেতরে (px)


def clean(rgba: np.ndarray) -> np.ndarray:
    rgb = rgba[..., :3].astype(np.float32)
    a = rgba[..., 3].astype(np.float32) / 255.0
    solid = (a > 0.5).astype(np.uint8)
    inside = cv2.distanceTransform(solid, cv2.DIST_L2, 5)            # ভেতরে কত দূর
    valid = ((inside > BAND) & (a > 0.98)).astype(np.float32)

    # ── ভেতরের রং বাইরে ছড়ানো ──
    fill = np.zeros_like(rgb)
    got = np.zeros(a.shape, bool)
    for sig in (2, 4, 8, 16, 40):
        num = cv2.GaussianBlur(rgb * valid[..., None], (0, 0), sig)
        den = cv2.GaussianBlur(valid, (0, 0), sig)
        ok = (den > 0.04) & ~got
        fill[ok] = num[ok] / den[ok][:, None]
        got |= ok
    fill[~got] = rgb[~got]

    luma = lambda x: x @ np.array([0.299, 0.587, 0.114], np.float32)
    band = (a > 0) & (inside <= BAND)
    w = np.clip((luma(rgb) - luma(fill) - LUMA_T) / LUMA_SPAN, 0, 1) * band
    # কিনারার একদম কাছে (০-২px) আরও জোরে, ভেতরের দিকে ক্রমে কম
    near = np.clip(1.0 - (inside - 1.5) / BAND, 0.35, 1.0)
    w = np.clip(w * near * 1.25, 0, 1)
    out = rgb * (1 - w[..., None]) + fill * w[..., None]
    out[a < 0.02] = fill[a < 0.02]                                   # স্বচ্ছ পিক্সেলে রং-প্যাডিং

    # ── আলফা: ~১px ভেতরে + নরম ──
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    er = cv2.erode(a, k)
    a2 = a * (1 - SHRINK) + er * SHRINK
    a2 = cv2.GaussianBlur(a2, (0, 0), 0.6)
    a2 = np.where(a >= 0.999, np.minimum(1.0, a2 + (inside > 3) * 1.0), a2)   # ভেতর অটুট
    a2 = np.clip(a2, 0, 1)
    return np.dstack([np.clip(out, 0, 255).astype(np.uint8), np.round(a2 * 255).astype(np.uint8)])


def main(src, dst=None):
    dst = dst or src
    os.makedirs(dst, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(src, "*.webp"))):
        name = os.path.basename(f)
        if name.startswith("eyes"):        # চোখের শিট RGB — ছোঁয়া হবে না
            if dst != src:
                Image.open(f).save(os.path.join(dst, name), quality=92, method=6)
            continue
        im = np.array(Image.open(f).convert("RGBA"))
        res = clean(im)
        Image.fromarray(res, "RGBA").save(os.path.join(dst, name), quality=92, method=6)
        print("cleaned", name)


if __name__ == "__main__":
    main(*sys.argv[1:3])
