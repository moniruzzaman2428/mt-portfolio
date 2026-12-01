// -> lib/faces.ts
import type { TargetAndTransition, Transition } from "framer-motion"

/** ছবিগুলো public/face/ ফোল্ডারে থাকবে */
export const FACE_DIR = "/face"

/**
 * false = প্রতিটা এক্সপ্রেশনের নিজের ছবি ব্যবহার হবে (এখন এটাই)।
 * true  = শুধু smile.webp দিয়ে চলবে, বাকিগুলো নাড়াচাড়া দিয়ে দেখানো হবে।
 */
export const SINGLE_PHOTO = false

const MULTI = {
  smile: ["smile.webp"],
  shock: ["shock.webp"],
  ouch: ["ouch.webp"],
  annoyed: ["annoyed.webp"],
  dizzy: ["dizzy.webp"],
  deadpan: ["deadpan.webp"],
  yawn: ["yawn-1.webp", "yawn-2.webp", "yawn-3.webp", "yawn-4.webp"],
  whistle: ["whistle-1.webp", "whistle-2.webp"],
} as const

export type FaceName = keyof typeof MULTI

const SINGLE: Record<FaceName, readonly string[]> = {
  smile: ["smile.webp"],
  shock: ["smile.webp"],
  ouch: ["smile.webp"],
  annoyed: ["smile.webp"],
  dizzy: ["smile.webp"],
  deadpan: ["smile.webp"],
  yawn: ["smile.webp"],
  whistle: ["smile.webp"],
}

export const FACES: Record<FaceName, readonly string[]> = SINGLE_PHOTO ? SINGLE : MULTI

/** ঘুরে ঘুরে দেখানোর গতি (ms) */
export const FRAME_MS = { yawn: 450, whistle: 280 }

type Pose = { animate: TargetAndTransition; transition?: Transition }
const still = { rotate: 0, scale: 1, scaleX: 1, scaleY: 1, x: 0, y: 0, filter: "none" }
const spring: Transition = { type: "spring", stiffness: 260, damping: 14 }

/** শুধু SINGLE_PHOTO = true হলে ব্যবহার হয় */
export const POSES: Record<FaceName, Pose> = {
  smile: { animate: still, transition: spring },
  shock: { animate: { ...still, scale: 1.06, y: -10 }, transition: spring },
  ouch: {
    animate: { ...still, scaleY: [1, 0.93, 1.02, 1], scaleX: [1, 1.04, 0.99, 1], rotate: [0, -2.5, 2, 0], filter: "brightness(1.12)" },
    transition: { duration: 0.45, ease: "easeOut" },
  },
  annoyed: { animate: { ...still, rotate: -3, scale: 0.99, filter: "saturate(0.8) brightness(0.95)" }, transition: spring },
  deadpan: { animate: { ...still, filter: "saturate(0.7) brightness(0.97)" }, transition: { duration: 0.3 } },
  dizzy: {
    animate: { ...still, rotate: [0, 6, -6, 4, -4, 0], x: [0, 10, -10, 6, -6, 0], filter: "saturate(0.85)" },
    transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
  },
  yawn: {
    animate: { ...still, scaleY: [1, 1.03, 1.05, 1.03, 1], y: [0, -8, -14, -8, 0], rotate: [0, -2, -3, -2, 0] },
    transition: { duration: 1.8, ease: "easeInOut" },
  },
  whistle: {
    animate: { ...still, rotate: [-2, 2, -2], y: [0, -4, 0] },
    transition: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
  },
}

/**
 * চোখ কার্সার ফলো করানোর জন্য (ঐচ্ছিক)। না লাগলে null রাখুন,
 * তখন মাথা কার্সারের দিকে হালকা সরবে।
 * sprite = cols × rows গ্রিডের ছবি, প্রতিটা ঘরে চোখ আলাদা দিকে তাকিয়ে আছে।
 * box = মুখের ছবির ভেতরে চোখের জায়গা (% এ)।
 */
export type EyesConfig = {
  src: string
  cols: number
  rows: number
  box: { left: number; top: number; width: number; height: number }
}

export const EYES: EyesConfig | null = null