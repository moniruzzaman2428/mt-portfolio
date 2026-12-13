#!/usr/bin/env python3
"""smile.webp থেকে বেশি হাসিখুশি ফেস (ভুরু ওঠা + ঠোঁটের কোণ চওড়া)।
ব্যবহার: python3 scripts/make-happy.py public/face/smile.webp public/face/smile-happy.webp"""
import sys
import numpy as np, cv2
from PIL import Image

a = np.array(Image.open(sys.argv[1]).convert("RGBA")).astype(np.float32)
H, W = a.shape[:2]
xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
dx, dy = np.zeros_like(xx), np.zeros_like(yy)

def push(cx, cy, sx, sy, mx, my):
    """(cx,cy)-র আশেপাশের পিক্সেল (mx,my) দিকে সরায়"""
    g = np.exp(-(((xx - cx) / sx) ** 2 + ((yy - cy) / sy) ** 2))
    dx[...] -= mx * g
    dy[...] -= my * g

for cx in (600, 810):              # ভুরু
    push(cx, 400, 75, 26, 0, -11)
push(636, 652, 34, 28, -9, -12)    # বাম কোণ
push(776, 652, 34, 28, 9, -12)     # ডান কোণ
for cx in (590, 820):              # গাল
    push(cx, 575, 70, 55, 0, -6)
out = cv2.remap(a, xx + dx, yy + dy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(sys.argv[2], quality=95, method=6)
