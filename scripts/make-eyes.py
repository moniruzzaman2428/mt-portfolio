#!/usr/bin/env python3
"""
make-eyes.py — একটা ফেস ছবি থেকে "চোখ ঘোরানো" sprite sheet (eyes.webp) বানায়।

ব্যবহার:
    python3 scripts/make-eyes.py public/face/deadpan.webp public/face/eyes.webp

অন্য ছবির (যেমন smile.webp) জন্য নিচের EYES-এ চোখের মণির কেন্দ্র (c) আর
চোখের খোলা অংশের মোটামুটি বহুভুজ (poly, ছবির পিক্সেলে) বদলে নাও।
আউটপুট লেআউট (SoftBodyPortrait-এর EyesConfig-এর সাথে মেলে):
    7 কলাম × 6 সারি, প্রতিটা cell = বাম চোখ | ডান চোখ
    সারি 0-4 = দৃষ্টির গ্রিড (7×5), cell 35 = আধবোজা, cell 36 = বোজা
"""
import sys
import numpy as np, cv2
from PIL import Image

COLS, ROWS = 7, 6
BOX_W, BOX_H = 112, 60          # প্রতিটা চোখের বক্স (ছবির পিক্সেল)
MAX_SX, MAX_SY = 13.0, 2.4      # মণি সর্বোচ্চ কতটা সরবে
R_IRIS = 18.0
LID_LOWER_MIX = 0.22     # বোজা পাতায় নিচের (গাঢ় লালচে) কিনারার প্রভাব — আগে 0.7 ছিল, তাই ধূসর-বাদামি দেখাত
LID_HIGHLIGHT = 0.045   # পাতার মাঝখানের হালকা আভা

# o = poly-র মূল বিন্দু, poly = 8x জুম ছবির পিক্সেলে (o থেকে), c = মণির কেন্দ্র, box = (x0,y0)
EYES = {
    "L": dict(o=(545, 405), c=(598.5, 443), box=(551, 412),
              poly=[(140,330),(210,250),(300,205),(430,185),(560,200),(650,225),(740,290),(830,370),(780,395),(650,395),(540,400),(430,415),(320,400),(230,370)]),
    "R": dict(o=(745, 405), c=(808, 443), box=(746, 412),
              poly=[(130,375),(230,285),(330,230),(500,195),(620,210),(720,270),(790,335),(750,375),(620,392),(500,410),(380,395),(260,385)]),
}


def aperture_mask(im, hsv, e):
    S = hsv[..., 1] / 255.0
    V = hsv[..., 2]
    ox, oy = e["o"]
    poly = np.array([(ox + x / 8, oy + y / 8) for x, y in e["poly"]], np.float32)
    pm = np.zeros(im.shape[:2], np.uint8)
    cv2.fillPoly(pm, [np.round(poly * 16).astype(np.int32)], 255, shift=4)
    yy, xx = np.mgrid[:im.shape[0], :im.shape[1]]
    d = np.hypot(xx - e["c"][0], yy - e["c"][1])
    scl = (S < 0.30) & (V > 135)
    iris = (S > 0.42) & (V > 45) & (V < 215) & (d < 21)
    pup = (V < 70) & (d < 13)
    m = ((scl | iris | pup) & (pm > 0)).astype(np.uint8) * 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cnt = max(cnts, key=cv2.contourArea)
    out = np.zeros_like(m)
    cv2.drawContours(out, [cnt], -1, 255, -1)
    out = cv2.erode(out, np.ones((3, 3), np.uint8))       # পাতার লোম বাঁচাতে ১px ভেতরে
    return out > 0


def build_eye(im, M, e):
    """returns dict of cell images (BOX_H×BOX_W×3 float) keyed by 'plate','iris','alpha','skin'."""
    cx, cy = e["c"]
    H, W = M.shape
    yy, xx = np.mgrid[:H, :W]
    d = np.hypot(xx - cx, yy - cy)
    imf = im.astype(np.float32)

    # ── মণির ডিস্ক: লুকানো অংশ radial প্রোফাইল দিয়ে ভরা ──
    vis = (d <= R_IRIS) & M
    prof = {}
    for r in range(0, int(R_IRIS) + 2):
        ring = vis & (d >= r - 0.5) & (d < r + 0.5)
        prof[r] = imf[ring].mean(axis=0) if ring.sum() > 3 else None
    last = None
    for r in range(0, int(R_IRIS) + 2):
        if prof[r] is None:
            prof[r] = last
        else:
            last = prof[r]
    for r in range(int(R_IRIS) + 1, -1, -1):
        if prof[r] is None:
            prof[r] = prof[r + 1]
    iris = imf.copy()
    hidden = (d <= R_IRIS + 1) & ~M
    ri = np.clip(np.round(d).astype(int), 0, int(R_IRIS) + 1)
    for r in range(int(R_IRIS) + 2):
        sel = hidden & (ri == r)
        iris[sel] = prof[r]
    # ছোট ঝাপসা করে hidden/visible সংযোগ মসৃণ
    blur = cv2.GaussianBlur(iris, (0, 0), 0.8)
    iris[hidden] = blur[hidden]
    alpha = np.clip((R_IRIS + 0.8 - d) / 1.6, 0, 1).astype(np.float32)

    # ── স্ক্লেরা প্লেট: প্রতি সারিতে বাম-ডান রং ইন্টারপোলেট করে মণি মুছে ফেলা ──
    plate = imf.copy()
    hole = (d <= R_IRIS + 2.5) & M
    rows = np.where(hole.any(axis=1))[0]
    for y in rows:
        xs = np.where(hole[y])[0]
        xl, xr = xs.min(), xs.max()
        left_px = [imf[y, x] for x in range(max(0, xl - 5), xl) if M[y, x] and not hole[y, x]]
        right_px = [imf[y, x] for x in range(xr + 1, min(W, xr + 6)) if M[y, x] and not hole[y, x]]
        lc = np.mean(left_px, axis=0) if left_px else None
        rc = np.mean(right_px, axis=0) if right_px else None
        if lc is None and rc is None:
            continue
        if lc is None: lc = rc
        if rc is None: rc = lc
        for x in xs:
            t = (x - xl) / max(1, xr - xl)
            plate[y, x] = lc * (1 - t) + rc * t
    # ক্ষত মসৃণ করা
    pb = cv2.GaussianBlur(plate, (0, 0), 1.0)
    hh = cv2.dilate(hole.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    plate[hh] = pb[hh]

    # ── উপরের পাতার ছায়ার জন্য top(x)/bot(x) ──
    top = np.full(W, np.nan); bot = np.full(W, np.nan)
    for x in range(W):
        ys = np.where(M[:, x])[0]
        if len(ys):
            top[x], bot[x] = ys.min(), ys.max()

    # top/bot মসৃণ করা (বোজা চোখের কিনারা দাঁতকাটা না হতে)
    xs_ok = np.where(~np.isnan(top))[0]
    xv = np.arange(W, dtype=np.float64)
    def smooth(a):
        c = np.polyfit(xs_ok, a[xs_ok], 4)
        f = np.polyval(c, xv)
        f[:xs_ok.min()] = np.nan; f[xs_ok.max() + 1:] = np.nan
        return f
    top_s = smooth(top); bot_s = smooth(bot)
    # শেষ প্রান্তে পাতা মিলে যায়: ভরাট এলাকা ছোট করতে
    top, bot = top_s, bot_s

    # ── পাতা-বোজা ত্বকের রং: প্রতি কলামে উপরের ও নিচের পাতার ত্বক থেকে নমুনা ──
    up = np.zeros((W, 3), np.float32); lo = np.zeros((W, 3), np.float32)
    for x in range(W):
        if np.isnan(top[x]):
            up[x] = lo[x] = np.nan; continue
        t, b = int(top[x]), int(bot[x])
        ub = imf[max(0, t - 19):max(1, t - 9), x]
        lb = imf[min(H - 1, b + 3):min(H, b + 8), x]
        up[x] = np.median(ub, axis=0) if len(ub) else np.nan
        lo[x] = np.median(lb, axis=0) if len(lb) else np.nan
    def fillnan(a):
        idx = np.where(~np.isnan(a[:, 0]))[0]
        for ch in range(3):
            a[:, ch] = np.interp(np.arange(W), idx, a[idx, ch])
        return a
    up = fillnan(up); lo = fillnan(lo)
    for a in (up, lo):
        for ch in range(3):
            a[:, ch] = cv2.GaussianBlur(a[:, ch].reshape(1, -1), (0, 0), 9).ravel()
    skin = None  # render() গ্রেডিয়েন্ট বানাবে
    B_up, B_lo = up, lo

    return dict(plate=plate, iris=iris, alpha=alpha, up=B_up, lo=B_lo, top=top, bot=bot, M=M)


def render(im, B, e, sx, sy, closed=0.0, line_strength=None):
    """closed: 0 খোলা, 0.5 আধবোজা, 1 বোজা"""
    M = B["M"]; cx, cy = e["c"]
    H, W = M.shape
    out = B["plate"].copy()
    # মণি পেস্ট (সাব-পিক্সেল সরানো)
    Mat = np.float32([[1, 0, sx], [0, 1, sy]])
    iris = cv2.warpAffine(B["iris"], Mat, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    al = cv2.warpAffine(B["alpha"], Mat, (W, H), flags=cv2.INTER_LINEAR)
    # পাতার ছায়া: উপরের কিনারার কাছে মণি গাঢ়
    top = B["top"]
    yy, xx = np.mgrid[:H, :W]
    topmap = np.where(np.isnan(top), 0, top)[xx]
    shadow = 1.0 - 0.38 * np.exp(-np.clip(yy - topmap, 0, None) / 3.2)
    iris = iris * shadow[..., None]
    soft = cv2.GaussianBlur(M.astype(np.float32), (0, 0), 0.7)
    a = (al * soft)[..., None]
    out = out * (1 - a) + iris * a

    if closed > 0:
        top = B["top"]; bot = B["bot"]
        frac = 0.5 if closed < 0.75 else 1.0
        cut = top + (bot - top) * frac if frac < 1.0 else bot - 0.4
        SS = 4
        # মসৃণ পাতা-মাস্ক: উপরের কিনারা ২px বাইরে (সাদা রিম ঢাকতে), নিচে cut
        lid_ss = np.zeros((H * SS, W * SS), np.uint8)
        xs = [x for x in range(W) if not np.isnan(cut[x])]
        up_pts = [(x * SS + SS // 2, (top[x] - 2.6) * SS) for x in xs]
        dn_pts = [(x * SS + SS // 2, (cut[x] + 0.6) * SS) for x in reversed(xs)]
        poly = np.array(up_pts + dn_pts, np.float32)
        cv2.fillPoly(lid_ss, [np.round(poly).astype(np.int32)], 255)
        lid = cv2.resize(lid_ss, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
        lid = cv2.GaussianBlur(lid, (0, 0), 0.6)
        topmap2 = np.where(np.isnan(top), 0, top)[xx]
        cutmap = np.where(np.isnan(cut), 1, cut)[xx]
        t = np.clip((yy - topmap2) / np.maximum(cutmap - topmap2, 1.0), 0, 1)[..., None]
        base = B["up"][xx] * (1 - t * LID_LOWER_MIX) + B["lo"][xx] * (t * LID_LOWER_MIX)
        # মাঝখানে হালকা উজ্জ্বলতা: বোজা পাতা উত্তল দেখায়
        mid = np.exp(-(((t[..., 0] - 0.42) / 0.38) ** 2))[..., None]
        base = base * (1 + LID_HIGHLIGHT * mid)
        # পাতার ছায়া: নিচের কিনারার কাছে একটু গাঢ়
        base = base * (1 - 0.035 * np.clip(t, 0, 1) ** 2)
        out = out * (1 - lid[..., None]) + base * lid[..., None]
        # লোমের রেখা: সুপারস্যাম্পল করা অ্যান্টিঅ্যালিয়াসড বক্ররেখা
        strength = line_strength if line_strength is not None else (0.6 if frac >= 1.0 else 0.45)
        ln = np.zeros((H * SS, W * SS), np.uint8)
        pts = np.array([(x * SS + SS // 2, (cut[x] + 0.3) * SS) for x in xs], np.float32)
        cv2.polylines(ln, [np.round(pts).astype(np.int32)], False, 255, thickness=int(1.5 * SS), lineType=cv2.LINE_AA)
        ln = cv2.resize(ln, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
        ln = cv2.GaussianBlur(ln, (0, 0), 0.5)
        col = np.array([82, 52, 42], np.float32)
        a2 = (ln * strength)[..., None]
        out = out * (1 - a2) + col * a2
    return np.clip(out, 0, 255)


def main(src, dst):
    im = np.array(Image.open(src).convert("RGB"))
    hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(np.float32)
    built = {}
    for k, e in EYES.items():
        M = aperture_mask(im, hsv, e)
        built[k] = build_eye(im, M, e)

    sheet = np.zeros((ROWS * BOX_H, COLS * BOX_W * 2, 3), np.uint8)

    def put(cell, side, arr_full, e):
        r, c = divmod(cell, COLS)
        bx, by = e["box"]
        crop = arr_full[by:by + BOX_H, bx:bx + BOX_W]
        x0 = (c * 2 + side) * BOX_W
        sheet[r * BOX_H:(r + 1) * BOX_H, x0:x0 + BOX_W] = np.clip(crop, 0, 255).astype(np.uint8)

    for cell in range(COLS * ROWS):
        r, c = divmod(cell, COLS)
        if r < 5:
            dx = (c - 3) / 3.0; dy = (r - 2) / 2.0
            sx, sy, closed = dx * MAX_SX, dy * MAX_SY, 0.0
        elif cell == 35:
            sx = sy = 0.0; closed = 0.5
        elif cell == 36:
            sx = sy = 0.0; closed = 1.0
        else:
            sx = sy = 0.0; closed = 0.0
        for side, k in enumerate(("L", "R")):
            e = EYES[k]
            full = im.astype(np.float32).copy()
            B = built[k]
            res = render(im, B, e, sx, sy, closed)
            # সম্পূর্ণ ছবির উপর বসিয়ে বক্স কেটে নেওয়া (বক্সের বাইরের ত্বক অবিকল)
            put(cell, side, np.where(np.dstack([B["M"]] * 3) | (closed > 0), res, full) if False else res, e)

    Image.fromarray(sheet).save(dst, quality=92, method=6)
    Image.fromarray(sheet).save(dst.rsplit(".", 1)[0] + "-preview.png")
    cfg = {k: [EYES[k]["box"][0] / im.shape[1], EYES[k]["box"][1] / im.shape[0], BOX_W / im.shape[1], BOX_H / im.shape[0]] for k in EYES}
    print("sheet", sheet.shape, "left uv", [round(v, 5) for v in cfg["L"]], "right uv", [round(v, 5) for v in cfg["R"]])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
