/** Face asset map — put in lib/faces.ts */

export const FACE_DIR = "/face"

/**
 * বিশ্রামের ফেস: এখানেই চোখ কার্সরের দিকে ঘোরে।
 * smile.webp-এর চোখ deadpan.webp-এর সাথে হুবহু এক, তাই একই eyes.webp চলে।
 */
export const REST_FACE = "smile"

export const FACE_URLS: Record<string, string> = {
  smile: `${FACE_DIR}/smile.webp`,
  deadpan: `${FACE_DIR}/deadpan.webp`,
  "smile-happy": `${FACE_DIR}/smile-happy.webp`,
  "smile-wink-l": `${FACE_DIR}/smile-wink-l.webp`,
  "smile-wink-r": `${FACE_DIR}/smile-wink-r.webp`,
  // scripts/make-faces.py দিয়ে deadpan থেকে বানানো
  sleep: `${FACE_DIR}/sleep.webp`,
  drowsy: `${FACE_DIR}/drowsy.webp`,
  "wink-l": `${FACE_DIR}/wink-l.webp`,
  "wink-r": `${FACE_DIR}/wink-r.webp`,
  think: `${FACE_DIR}/think.webp`,
  shock: `${FACE_DIR}/shock.webp`,
  ouch: `${FACE_DIR}/ouch.webp`,
  annoyed: `${FACE_DIR}/annoyed.webp`,
  dizzy: `${FACE_DIR}/dizzy.webp`,
  "yawn-1": `${FACE_DIR}/yawn-1.webp`,
  "yawn-2": `${FACE_DIR}/yawn-2.webp`,
  "yawn-3": `${FACE_DIR}/yawn-3.webp`,
  "yawn-4": `${FACE_DIR}/yawn-4.webp`,
  "whistle-1": `${FACE_DIR}/whistle-1.webp`,
  "whistle-2": `${FACE_DIR}/whistle-2.webp`,
}

export type FaceName = keyof typeof FACE_URLS
