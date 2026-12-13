"use client"

/**
 * FacePlushieSoft — rameerez-স্টাইল নরম-শরীর পোর্ট্রেট
 *  • চোখ কার্সরের দিকে তাকায় (গোটা পেজে, ক্যানভাসের বাইরেও) + পলক ফেলে
 *  • ট্যাপ / টান / ঘষা / ছেড়ে দেওয়ায় আলাদা আলাদা এক্সপ্রেশন
 *  • আইডল অ্যাক্ট: yawn, whistle, sleepy, think, curious, wink, suspicious, woozy
 *  • হোভারে স্থির থাকলে চোখ টিপ → হাসি; ঝাঁকালে মাথা ঘোরে; ৩০ সেকেন্ড চুপ থাকলে ঘুমিয়ে পড়ে, নড়লে চমকে জাগে
 *
 * চোখের শিট: public/face/eyes.webp (scripts/make-eyes.py দিয়ে deadpan.webp থেকে বানানো)।
 * চোখ ঘোরে শুধু REST_FACE-এ — বিশ্রামের ফেস = smile (হাসিমুখ)।
 */

import { useCallback, useEffect, useRef, useState } from "react"
import SoftBodyPortrait, { type EyesConfig, type ActsMap } from "./SoftBodyPortrait"
import { FACE_URLS, REST_FACE } from "@/lib/faces"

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
  // ঘুম-ঘুম: আধবোজা → বন্ধ চোখ, মাথা একপাশে ঢলে
  sleepy: {
    frames: [
      { show: "drowsy", fade: 220, hold: 1100, tilt: 0.07 },
      { show: "sleep", fade: 200, hold: 1000, tilt: 0.09 },
      { show: "drowsy", fade: 200, hold: 450, tilt: 0.04 },
    ],
  },
  // ভাবছে: ওপরে তাকায়, তারপর পাশে
  think: {
    frames: [
      { show: "think", fade: 160, hold: 1500, tilt: -0.05 },
      { show: "whistle-1", fade: 140, hold: 700, tilt: 0.03 },
      { show: REST_FACE, fade: 140, hold: 300 },
    ],
  },
  // কৌতূহলী: এপাশ-ওপাশ তাকায়, মাথা হেলায়
  curious: {
    frames: [
      { show: "whistle-1", fade: 140, hold: 900, tilt: -0.06 },
      { show: REST_FACE, fade: 120, hold: 350 },
      { show: "whistle-2", fade: 140, hold: 900, tilt: 0.06 },
    ],
  },
  // চোখ টিপ
  wink: {
    frames: [
      { show: "smile-wink-r", fade: 110, hold: 750, tilt: 0.04 },
      { show: REST_FACE, fade: 110, hold: 250 },
      { show: "smile-wink-l", fade: 110, hold: 700, tilt: -0.04 },
    ],
  },
  // সন্দেহ: ভুরু কুঁচকে তাকায়
  suspicious: {
    frames: [
      { show: "annoyed", fade: 160, hold: 1100, tilt: -0.03 },
      { show: REST_FACE, fade: 140, hold: 450 },
      { show: "annoyed", fade: 140, hold: 600, tilt: 0.03 },
    ],
  },
  // মাথা ঘোরা
  woozy: {
    frames: [
      { show: "dizzy", fade: 180, hold: 900, tilt: 0.05 },
      { show: "dizzy", fade: 120, hold: 700, tilt: -0.05 },
      { show: REST_FACE, fade: 160, hold: 300 },
    ],
    bob: 1,
  },
}

/**
 * চোখের শিট: 7×6 cell, প্রতিটা cell = বাম চোখ | ডান চোখ
 * সারি 0-4 = দৃষ্টির গ্রিড (7 কলাম × 5 সারি), cell 35 = আধবোজা, 36 = বোজা
 * left/right = deadpan.webp-এ চোখের বক্স (UV)
 */
const COLS = 7
const GAZE_ROWS = 5
const looks: Record<number, [number, number]> = {}
for (let r = 0; r < GAZE_ROWS; r++) {
  for (let c = 0; c < COLS; c++) looks[r * COLS + c] = [(c - 3) / 3, (r - 2) / 2]
}

const EYES: EyesConfig = {
  src: "/face/eyes.webp",
  cols: COLS,
  rows: 6,
  left: [0.39357, 0.29429, 0.08, 0.04286],
  right: [0.53286, 0.29429, 0.08, 0.04286],
  looks,
  half: 35,
  shut: 36,
  faces: [REST_FACE],
}

/**
 * বৃত্ত-ফ্রেম ও ক্যানভাস-ব্লিড — PortraitCard এর CSS বৃত্ত এই দুই মান থেকেই frameBox() দিয়ে বের হয়।
 *   radius/cy : শেডারের বৃত্ত (ইমেজ UV, ইমেজ-প্রস্থের ভগ্নাংশ)
 *   bleed     : ক্যানভাস root-এর চেয়ে প্রতি পাশে কতটা বড়; বাড়ালে বৃত্ত বড় দেখায়
 *               (বৃত্তের ব্যাস ≈ 2·radius·(1+2·bleed)/(1+2·PAD) — এখন root-এর ≈ ৮৪%)
 */
export const PORTRAIT_FRAME = { radius: 0.44, cy: 0.56 }
export const PORTRAIT_BLEED = 0.225

const COMBO_WINDOW_MS = 1500
const SLEEP_AFTER_MS = 30000
const WINK_AFTER_MS = 1700
const SMILE_AFTER_MS = 6500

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

interface Props {
  muted?: boolean
  /** true হলে বিশ্রামে বেশি হাসিখুশি মুখ (যেমন "Hire me"-তে হোভার) */
  happy?: boolean
  /** ফেস বদলালে জানায় — স্টিকারের লেখা বদলানোর জন্য */
  onFace?: (face: string) => void
}

export default function FacePlushieSoft({ muted = false, happy = false, onFace }: Props) {
  const [face, setFace] = useState(REST_FACE)
  const [sleeping, setSleeping] = useState(false)
  const sleepingRef = useRef(false)
  const combo = useRef({ count: 0, last: 0 })
  const timers = useRef<number[]>([])
  const hoverTimers = useRef<number[]>([])
  const sleepTimer = useRef<number | null>(null)
  const hoverFace = useRef(false)
  const lockUntil = useRef(0)
  const audioCtx = useRef<AudioContext | null>(null)

  useEffect(() => {
    onFace?.(face)
  }, [face, onFace])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])
  const clearHover = useCallback(() => {
    hoverTimers.current.forEach(clearTimeout)
    hoverTimers.current = []
  }, [])

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])
  const laterHover = useCallback((fn: () => void, ms: number) => {
    hoverTimers.current.push(window.setTimeout(fn, ms))
  }, [])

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

  // ── ঘুম: কিছুক্ষণ কিছু না করলে ঘুমিয়ে পড়ে, নড়লে চমকে জাগে ──
  const wake = useCallback(() => {
    if (!sleepingRef.current) return
    sleepingRef.current = false
    setSleeping(false)
    clearTimers()
    setFace("shock")
    later(() => setFace("drowsy"), 650)
    later(() => setFace(REST_FACE), 1300)
  }, [clearTimers, later])

  const goSleep = useCallback(() => {
    sleepingRef.current = true
    setSleeping(true)
    clearTimers()
    clearHover()
    setFace("drowsy")
    later(() => {
      if (sleepingRef.current) setFace("sleep")
    }, 2200)
  }, [clearHover, clearTimers, later])

  useEffect(() => {
    const arm = () => {
      if (sleepTimer.current) clearTimeout(sleepTimer.current)
      sleepTimer.current = window.setTimeout(goSleep, SLEEP_AFTER_MS)
    }
    const onActivity = () => {
      if (sleepingRef.current) wake()
      arm()
    }
    const evs = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const
    evs.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    arm()
    return () => {
      evs.forEach((e) => window.removeEventListener(e, onActivity))
      if (sleepTimer.current) clearTimeout(sleepTimer.current)
      clearTimers()
      clearHover()
    }
  }, [clearHover, clearTimers, goSleep, wake])

  const onInteract = useCallback(
    (
      kind: "tap" | "pull" | "release" | "act" | "rub" | "hover" | "leave" | "shake",
      amount: number,
      _detail?: string
    ) => {
      if (kind === "act") return
      const now = performance.now()

      // ── হোভার: স্থির থাকলে চোখ টিপ, আরও থাকলে হাসি ──
      if (kind === "hover") {
        if (sleepingRef.current) return
        clearHover()
        laterHover(() => {
          hoverFace.current = true
          setFace(Math.random() < 0.5 ? "smile-wink-l" : "smile-wink-r")
          laterHover(() => {
            setFace(REST_FACE)
            hoverFace.current = false
          }, 750)
        }, WINK_AFTER_MS)
        laterHover(() => {
          hoverFace.current = true
          setFace("smile-happy")
          laterHover(() => {
            setFace(REST_FACE)
            hoverFace.current = false
          }, 1600)
        }, SMILE_AFTER_MS)
        return
      }
      if (kind === "leave") {
        clearHover()
        if (hoverFace.current) {
          hoverFace.current = false
          setFace(REST_FACE)
        }
        return
      }

      // বাকি সব ইন্টারঅ্যাকশনে হোভারের টাইমার বাতিল
      clearHover()
      hoverFace.current = false

      // ঝাঁকালে মাথা ঘোরে
      if (kind === "shake") {
        clearTimers()
        lockUntil.current = now + 2000
        setFace("dizzy")
        squeak(0.7)
        later(() => {
          setFace("deadpan")
          later(() => setFace(REST_FACE), 800)
        }, 1700)
        return
      }
      if (now < lockUntil.current && (kind === "pull" || kind === "release")) return

      clearTimers()

      // ঘষাঘষি → বিরক্ত, তারপর ডেডপ্যান, তারপর স্বাভাবিক
      if (kind === "rub") {
        setFace("annoyed")
        later(() => {
          setFace("deadpan")
          later(() => setFace(REST_FACE), 700)
        }, 1100)
        return
      }

      if (kind === "tap") {
        combo.current.count =
          now - combo.current.last < COMBO_WINDOW_MS ? combo.current.count + 1 : 1
        combo.current.last = now
        const n = combo.current.count
        // 1 ouch → 2 shock → 3-5 annoyed → 6+ dizzy
        setFace(n >= 6 ? "dizzy" : n >= 3 ? "annoyed" : n === 2 ? "shock" : "ouch")
        squeak(n >= 3 ? 0.8 : 1)
        later(() => {
          setFace(n >= 3 ? "deadpan" : REST_FACE)
          later(() => setFace(REST_FACE), 900)
        }, n >= 6 ? 1600 : 700)
        return
      }

      if (kind === "pull") {
        setFace(amount > 0.5 ? "annoyed" : "shock")
        return
      }

      // ছেড়ে দিলে "ouch", বেশি টানলে একটু পরে deadpan হয়ে তারপর স্বাভাবিক
      setFace("ouch")
      squeak(0.85 + amount * 0.7)
      later(() => {
        setFace(amount > 0.6 ? "deadpan" : REST_FACE)
        if (amount > 0.6) later(() => setFace(REST_FACE), 800)
      }, 900)
    },
    [clearHover, clearTimers, later, laterHover, squeak]
  )

  return (
    <SoftBodyPortrait
      faces={FACE_URLS}
      defaultFace={happy && face === REST_FACE ? "smile-happy" : face}
      eyes={EYES}
      acts={ACTS}
      firstAct="yawn"
      muted={muted}
      pauseIdle={sleeping}
      frameKind={1}
      frameRadius={PORTRAIT_FRAME.radius}
      frameCy={PORTRAIT_FRAME.cy}
      bleed={PORTRAIT_BLEED}
      onInteract={onInteract}
      className="absolute inset-0"
    />
  )
}
