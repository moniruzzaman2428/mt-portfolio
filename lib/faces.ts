/** Face asset map + idle acts — put in lib/faces.ts or keep next to components */

export const FACE_DIR = "/face"

export const FACE_URLS: Record<string, string> = {
  smile: `${FACE_DIR}/smile.webp`,
  shock: `${FACE_DIR}/shock.webp`,
  ouch: `${FACE_DIR}/ouch.webp`,
  annoyed: `${FACE_DIR}/annoyed.webp`,
  dizzy: `${FACE_DIR}/dizzy.webp`,
  deadpan: `${FACE_DIR}/deadpan.webp`,
  "yawn-1": `${FACE_DIR}/yawn-1.webp`,
  "yawn-2": `${FACE_DIR}/yawn-2.webp`,
  "yawn-3": `${FACE_DIR}/yawn-3.webp`,
  "yawn-4": `${FACE_DIR}/yawn-4.webp`,
  "whistle-1": `${FACE_DIR}/whistle-1.webp`,
  "whistle-2": `${FACE_DIR}/whistle-2.webp`,
}

export type FaceName = keyof typeof FACE_URLS
