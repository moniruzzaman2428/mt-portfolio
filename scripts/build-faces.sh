#!/usr/bin/env bash
# প্রজেক্ট রুট থেকে চালাও:  bash scripts/build-faces.sh public/face source/smile-original.webp
# (python3 + numpy + opencv-python + pillow লাগবে)
#
# deadpan.webp থেকে চোখের শিট ও চোখ-বদলানো ফেস বানায়, smile-কে অ্যালাইন করে বসায়,
# তারপর সব ছবির কিনারার সাদা আভা মুছে দেয়।
set -euo pipefail
FACE="${1:-public/face}"
SMILE_SRC="${2:-source/smile-original.webp}"   # তোমার আসল (অ্যালাইন-না-করা) smile ছবি

python3 scripts/make-eyes.py  "$FACE/deadpan.webp" "$FACE/eyes.webp"
python3 scripts/make-faces.py "$FACE/deadpan.webp" "$FACE/"      # sleep drowsy wink-l wink-r think
python3 scripts/make-smile.py "$FACE/deadpan.webp" "$SMILE_SRC" "$FACE/smile.webp"
python3 scripts/clean-faces.py "$FACE/"                          # fringe পরিষ্কার (জায়গাতেই)
python3 scripts/fix-holes.py  "$FACE/"                          # কাটআউটের ফুটো ভরাট
python3 scripts/make-happy.py "$FACE/smile.webp" "$FACE/smile-happy.webp"
TMP="$(mktemp -d)"; python3 scripts/make-faces.py "$FACE/smile.webp" "$TMP/"   # হাসিমুখে চোখ টিপ
cp "$TMP/wink-l.webp" "$FACE/smile-wink-l.webp"; cp "$TMP/wink-r.webp" "$FACE/smile-wink-r.webp"; rm -rf "$TMP"
rm -f "$FACE"/eyes-preview.png
echo "done"
