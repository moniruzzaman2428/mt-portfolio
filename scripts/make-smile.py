#!/usr/bin/env python3
"""
make-smile.py — আলাদা ফ্রেমিংয়ের smile.webp-কে deadpan.webp-এর জ্যামিতিতে বসায়।

কেন দরকার: SoftBodyPortrait সব ফেস একই মেশে ক্রসফেড করে। smile.webp-এর মাথা অন্য সাইজ/পজিশনে
থাকলে হাসির মুহূর্তে মাথা লাফ দেয়, আর নিচের শার্ট ফাঁকা/ফ্যাকাসে হয়।

কী করে:
  1. ECC দিয়ে smile → deadpan অ্যাফাইন অ্যালাইন (চোখ/নাক/ভুরু/কান দিয়ে)
  2. আলো-রং মিলিয়ে (লোকাল গেইন) মুখের নিচের অংশ (গাল-ঠোঁট-থুতনি) deadpan-এর উপর ফিদার-ব্লেন্ড
  → চুল, কান, চোখ, শার্ট সব deadpan-এর; শুধু হাসি smile-এর

ব্যবহার:  python3 scripts/make-smile.py public/face/deadpan.webp smile-original.webp public/face/smile.webp
"""
import sys
import numpy as np, cv2
from PIL import Image

# deadpan-এর পিক্সেল স্পেসে
MOUTH_C = (705, 640)      # ঠোঁটের কেন্দ্র
MOUTH_R = (205, 168)      # ট্রান্সপ্লান্ট ইলিপ্স (rx, ry)
FEATHER = 22.0            # কিনারা কতটা নরম
ECC_BOX = (330, 560, 430, 980)   # y0,y1,x0,x1 — চোখ→নাক (এক্সপ্রেশন-মুক্ত অংশ)
EYE_L, EYE_R = (598.5, 443.0), (808.0, 443.0)   # make-eyes.py-র সাথে এক
CORNERS = ((636, 654), (784, 654))   # ঠোঁটের দুই কোণ (deadpan পিক্সেলে)
LIFT = 9.0       # কোণ কতটা উপরে উঠবে (px) — 0 দিলে শুধু ফটোর হাসি
SPREAD = 4.0     # কোণ কতটা বাইরে ছড়াবে (px)
SIGMA = 40.0


def norm(g, m):
    v = g[m]
    return (g - v.mean()) / (v.std() + 1e-6)


def main(dead_p, smile_p, out_p):
    D = np.array(Image.open(dead_p).convert("RGBA"))
    S = np.array(Image.open(smile_p).convert("RGBA"))
    H, W_ = D.shape[:2]
    gD = cv2.cvtColor(D[..., :3], cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    gS = cv2.cvtColor(S[..., :3], cv2.COLOR_RGB2GRAY).astype(np.float32) / 255

    # ── ১. অ্যালাইন ────────────────────────────────────────────────────────────
    mask = np.zeros(gD.shape, np.uint8)
    y0, y1, x0, x1 = ECC_BOX
    mask[y0:y1, x0:x1] = 255
    nD = cv2.GaussianBlur(norm(gD, mask > 0), (0, 0), 1.2)
    nS = cv2.GaussianBlur(norm(gS, mask > 0), (0, 0), 1.2)
    # শুরুর আন্দাজ: দুই চোখের দূরত্ব মিলিয়ে স্কেল
    k = 1 / 1.0475
    Wm = np.array([[k, 0, 600 - EYE_L[0] * k], [0, k, 472 - EYE_L[1] * k]], np.float32)
    crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 400, 1e-7)
    cc, Wm = cv2.findTransformECC(nD, nS, Wm, cv2.MOTION_AFFINE, crit, mask, 5)
    print("ECC correlation:", round(float(cc), 4))
    A = cv2.warpAffine(S, Wm, (W_, H), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP,
                       borderMode=cv2.BORDER_REFLECT)
    Af = A[..., :3].astype(np.float32)
    Df = D[..., :3].astype(np.float32)

    # ── ২. লোকাল আলো/রং গেইন (ঠোঁট-গোঁফ বাদ দিয়ে ত্বকের নমুনা থেকে) ───────────────
    yy, xx = np.mgrid[:H, :W_]
    ell = lambda rx, ry: (((xx - MOUTH_C[0]) / rx) ** 2 + ((yy - MOUTH_C[1]) / ry) ** 2)
    ring = ((ell(MOUTH_R[0] * 1.35, MOUTH_R[1] * 1.35) < 1) & (yy > 470) & ~((xx > 595) & (xx < 815) & (yy > 560) & (yy < 700))).astype(np.float32)
    ring *= (D[..., 3] > 250)
    sig = 26
    num_d = cv2.GaussianBlur(Df * ring[..., None], (0, 0), sig)
    num_a = cv2.GaussianBlur(Af * ring[..., None], (0, 0), sig)
    den = cv2.GaussianBlur(ring, (0, 0), sig)[..., None] + 1e-4
    gain = (num_d / den) / np.maximum(num_a / den, 1.0)
    gain = np.clip(gain, 0.6, 1.5)
    Ac = np.clip(Af * gain, 0, 255)

    # ── ৩. ফিদার-ব্লেন্ড ────────────────────────────────────────────────────────
    m = (ell(*MOUTH_R) < 1).astype(np.float32)
    m = cv2.GaussianBlur(m, (0, 0), FEATHER)
    m = np.clip((m - 0.12) / 0.76, 0, 1)
    m *= (yy > 478)                               # চোখ কখনো ছোঁবে না
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 6)[..., None]
    out = Df * (1 - m) + Ac * m
    # ── ৪. হাসি একটু স্পষ্ট: ঠোঁটের কোণ উপরে-বাইরে (ছোট লোকাল ওয়ার্প) ──────────────
    if LIFT or SPREAD:
        dx = np.zeros((H, W_), np.float32); dy = np.zeros((H, W_), np.float32)
        for i, (cx, cy) in enumerate(CORNERS):
            g = np.exp(-(((xx - cx) ** 2 + (yy - cy) ** 2) / (2 * SIGMA ** 2))).astype(np.float32)
            dy += LIFT * g                       # remap: নমুনা নিচ থেকে → ছবি উপরে ওঠে
            dx += (SPREAD if i == 0 else -SPREAD) * g
        mapx = (xx + dx).astype(np.float32); mapy = (yy + dy).astype(np.float32)
        out = cv2.remap(out.astype(np.float32), mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    res = np.concatenate([np.clip(out, 0, 255).astype(np.uint8), D[..., 3:4]], axis=2)
    Image.fromarray(res, "RGBA").save(out_p, quality=92, method=6)
    print("wrote", out_p)


if __name__ == "__main__":
    main(*sys.argv[1:4])
