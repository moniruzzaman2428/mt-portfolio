"use client"

/**
 * Drop-in replacement for FacePlushie using WebGL soft-body.
 * Supports eyes, idle yawn/whistle, circular clip.
 *
 * চোখ চালু করতে: public/face/eyes.webp বানিয়ে নিচে EYES আনকমেন্ট করো।
 * Sheet না থাকলে মাথা কার্সরের দিকে হেলে gaze করে (ইঞ্জিনে বিল্ট-ইন)।
 */

import { useCallback, useEffect, useRef, useState } from "react"
import SoftBodyPortrait, {
  type EyesConfig,
  type ActsMap,
} from "./SoftBodyPortrait"

const FACE_DIR = "/face"

const FACE_URLS: Record<string, string> = {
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

const ACTS: ActsMap = {
  yawn: {
    frames: [
      ["yawn-1", 140, 220],
      ["yawn-2", 140, 180],
      ["yawn-3", 160, 850],
      ["yawn-2", 150, 120],
      ["yawn-4", 180, 650],
    ],
  },
  whistle: {
    frames: [
      ["whistle-1", 160, 760],
      ["whistle-2", 110, 760],
      ["whistle-1", 110, 700],
      ["whistle-2", 110, 640],
    ],
    bob: 1,
  },
}

/**
 * Eye sprite sheet — শুধু তখনই চালু করো যখন /face/eyes.webp আছে।
 *
 * Sheet ফরম্যাট (রামেজ স্টাইল):
 *   প্রতিটা cell = বাম চোখ | ডান চোখ পাশাপাশি
 *   cell-এর বাইরে resting face (যাতে শুধু চোখ বদলায়)
 *
 * left/right = smile.webp-এ চোখের UV বক্স [u, v, w, h] (0–1)
 */
const EYES: EyesConfig | null = null

// চোখের শিট রেডি হলে এভাবে চালু করো:
// const EYES: EyesConfig = {
//   src: "/face/eyes.webp",
//   cols: 5,
//   rows: 2,
//   left:  [0.38, 0.28, 0.12, 0.08],
//   right: [0.52, 0.28, 0.12, 0.08],
//   looks: {
//     0: [0, 0],
//     1: [-0.7, 0],
//     2: [0.7, 0],
//     3: [0, -0.6],
//     4: [0, 0.5],
//   },
//   shut: 5,
//   half: 6,
// }

const COMBO_WINDOW_MS = 1500

/** mp3 ছাড়াই স্কুইক শব্দ (WebAudio) */
function playSqueak(ctx: AudioContext, pitch = 1) {
  const t = ctx.currentTime
  const osc = ctx.createOscillator()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  const base = (800 + Math.random() * 500) * pitch

  osc.type = "square"
  osc.frequency.setValueAtTime(base, t)
  osc.frequency.exponentialRampToValueAtTime(base * 1.8, t + 0.07)
  osc.frequency.exponentialRampToValueAtTime(base * 1.15, t + 0.17)

  filter.type = "lowpass"
  filter.frequency.value = 3200

  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(0.1, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)

  osc.connect(filter).connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + 0.22)
}

export default function FacePlushieSoft({ muted = false }: { muted?: boolean }) {
  const [face, setFace] = useState("smile")
  const combo = useRef({ count: 0, last: 0 })
  const timers = useRef<number[]>([])
  const audioCtx = useRef<AudioContext | null>(null)

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  useEffect(() => () => clearTimers(), [clearTimers])

  const squeak = useCallback(
    (pitch = 1) => {
      if (muted) return
      try {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        audioCtx.current ??= new AC()
        if (audioCtx.current.state === "suspended") void audioCtx.current.resume()
        playSqueak(audioCtx.current, pitch)
      } catch {
        /* শব্দ না চললেও সমস্যা নেই */
      }
    },
    [muted]
  )

  const onInteract = useCallback(
    (kind: "tap" | "pull" | "release" | "act", amount: number, _detail?: string) => {
      if (kind === "act") return

      clearTimers()
      const now = performance.now()

      if (kind === "tap") {
        combo.current.count =
          now - combo.current.last < COMBO_WINDOW_MS ? combo.current.count + 1 : 1
        combo.current.last = now
        const n = combo.current.count
        setFace(n >= 6 ? "dizzy" : n >= 3 ? "annoyed" : "ouch")
        squeak()
        later(() => {
          setFace(n >= 3 ? "deadpan" : "smile")
          later(() => setFace("smile"), 900)
        }, n >= 6 ? 1600 : 700)
        return
      }

      if (kind === "pull") {
        setFace(amount > 0.5 ? "annoyed" : "shock")
        return
      }

      // ছেড়ে দিলে সবসময় "ouch", বেশি টানলে একটু পরে deadpan হয়ে তারপর smile
      setFace("ouch")
      squeak(0.85 + amount * 0.7)
      later(() => {
        setFace(amount > 0.6 ? "deadpan" : "smile")
        if (amount > 0.6) later(() => setFace("smile"), 800)
      }, 900)
    },
    [clearTimers, later, squeak]
  )

  return (
    <SoftBodyPortrait
      faces={FACE_URLS}
      defaultFace={face}
      eyes={EYES}
      acts={ACTS}
      firstAct="yawn"
      muted={muted}
      frameKind={1}
      frameRadius={0.44}
      frameCy={0.56}
      onInteract={onInteract}
      className="absolute inset-0"
    />
  )
}