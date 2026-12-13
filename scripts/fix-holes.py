#!/usr/bin/env python3
"""শার্টের নিচের কাটআউট-ফুটো ভরাট করে।  ব্যবহার: python3 scripts/fix-holes.py public/face/"""
import sys, glob, os
import numpy as np, cv2
from PIL import Image

for f in sorted(glob.glob(os.path.join(sys.argv[1], "*.webp"))):
    if os.path.basename(f).startswith("eyes"):
        continue
    a = np.array(Image.open(f).convert("RGBA"))
    hole = np.zeros(a.shape[:2], np.uint8)
    hole[1290:, 180:1220] = (a[1290:, 180:1220, 3] < 250) * 255
    if not hole.any():
        continue
    mask = cv2.dilate(hole, np.ones((5, 5), np.uint8))
    rgb = cv2.inpaint(a[..., :3].copy(), mask, 5, cv2.INPAINT_NS)
    alpha = a[..., 3].copy()
    alpha[mask > 0] = 255
    Image.fromarray(np.dstack([rgb, alpha])).save(f, quality=95, method=6)
    print("fixed", os.path.basename(f), int((hole > 0).sum()), "px")
