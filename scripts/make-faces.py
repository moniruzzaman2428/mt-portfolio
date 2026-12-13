#!/usr/bin/env python3
"""
make-faces.py — deadpan.webp থেকে নতুন এক্সপ্রেশন ছবি বানায় (চোখ বদলে):
    sleep.webp   দুই চোখ বন্ধ
    drowsy.webp  আধবোজা চোখ
    wink-l.webp  বাম চোখ বন্ধ   (ছবির বাঁ দিক)
    wink-r.webp  ডান চোখ বন্ধ
    think.webp   চোখ ওপরে-পাশে (ভাবছে)

ব্যবহার:  python3 scripts/make-faces.py public/face/deadpan.webp public/face/
"""
import sys, importlib.util, os
import numpy as np, cv2
from PIL import Image

spec = importlib.util.spec_from_file_location("me", os.path.join(os.path.dirname(__file__), "make-eyes.py"))
me = importlib.util.module_from_spec(spec); spec.loader.exec_module(me)

def main(src, outdir):
    rgba = Image.open(src).convert("RGBA")
    im = np.array(rgba.convert("RGB"))
    hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(np.float32)
    B = {k: me.build_eye(im, me.aperture_mask(im, hsv, e), e) for k, e in me.EYES.items()}

    def face(states):
        """states: {'L': (sx,sy,closed,line), 'R': (...)}"""
        out = im.astype(np.float32).copy()
        for k, (sx, sy, closed, line) in states.items():
            e = me.EYES[k]
            res = me.render(im, B[k], e, sx, sy, closed, line)
            bx, by = e["box"]
            out[by:by + me.BOX_H, bx:bx + me.BOX_W] = res[by:by + me.BOX_H, bx:bx + me.BOX_W]
        a = np.array(rgba)[..., 3:4]
        arr = np.concatenate([np.clip(out, 0, 255).astype(np.uint8), a], axis=2)
        return Image.fromarray(arr, "RGBA")

    open_ = (0, 0, 0.0, None)
    sets = {
        "sleep":  {"L": (0, 0, 1.0, 0.8), "R": (0, 0, 1.0, 0.8)},
        "drowsy": {"L": (0, 0, 0.5, 0.55), "R": (0, 0, 0.5, 0.55)},
        "wink-l": {"L": (0, 0, 1.0, 0.8), "R": open_},
        "wink-r": {"L": open_, "R": (0, 0, 1.0, 0.8)},
        "think":  {"L": (-10.0, -2.4, 0.0, None), "R": (-10.0, -2.4, 0.0, None)},
    }
    os.makedirs(outdir, exist_ok=True)
    for name, st in sets.items():
        face(st).save(os.path.join(outdir, name + ".webp"), quality=92, method=6)
        print("wrote", name)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
