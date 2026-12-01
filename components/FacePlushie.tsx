"use client"

// -> components/FacePlushie.tsx
import { useCallback, useEffect, useRef, useState } from "react"
import { animate, motion, useAnimationControls, useMotionValue, useReducedMotion, useSpring } from "framer-motion"
import { EYES, FACES, FACE_DIR, FRAME_MS, POSES, SINGLE_PHOTO, type FaceName } from "@/lib/faces"

const IDLE_MS = 8000
const COMBO_WINDOW_MS = 1500

// ---- রাবার টানার টিউনিং ----
const DRAG_THRESHOLD = 8      // এর কম নড়লে সেটা সাধারণ ক্লিক
const STRETCH_K = 170         // বড় = টানতে বেশি দূরত্ব লাগবে
const STRETCH_MAX = 0.8       // সর্বোচ্চ কতটা লম্বা হবে (0–1)
const STRETCH_ALONG = 0.9     // টানার দিকে লম্বা হওয়ার পরিমাণ
const STRETCH_SQUEEZE = 0.28  // উল্টো দিকে সরু হওয়ার পরিমাণ
const STRETCH_SHIFT = 60      // টানার দিকে সরে যাওয়া (px)
const STRAIN_AT = 0.55        // এর বেশি টানলে মুখে কষ্টের ভাব আসবে

const imgSrc = (name: FaceName, frame: number) => {
  const list = FACES[name]
  return `${FACE_DIR}/${list[frame] ?? list[0]}`
}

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

export default function FacePlushie({ muted = false }: { muted?: boolean }) {
  const reduce = useReducedMotion()
  const [face, setFace] = useState<FaceName>("smile")
  const [frame, setFrame] = useState(0)
  const [gaze, setGaze] = useState({ col: 0, row: 0 })

  const controls = useAnimationControls()
  const rootRef = useRef<HTMLButtonElement>(null)
  const timers = useRef<number[]>([])
  const combo = useRef({ count: 0, last: 0 })
  const idleToggle = useRef(false)
  const audioCtx = useRef<AudioContext | null>(null)
  const stretchRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ active: false, moved: false, sx: 0, sy: 0, dx: 0, dy: 0 })
  const bounce = useRef<ReturnType<typeof animate> | null>(null)
  const strained = useRef(false)

  // চোখের sprite না থাকলে মাথা হালকা কার্সারের দিকে সরবে
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const px = useSpring(mx, { stiffness: 120, damping: 18 })
  const py = useSpring(my, { stiffness: 120, damping: 18 })

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const scheduleIdle = useCallback(() => {
    clearTimers()
    later(() => {
      idleToggle.current = !idleToggle.current
      if (idleToggle.current) {
        setFace("yawn") // শেষ হলে নিজেই smile এ ফেরে
      } else {
        setFace("whistle")
        later(() => {
          setFace("smile")
          scheduleIdle()
        }, 3000)
      }
    }, IDLE_MS)
  }, [clearTimers, later])

  // সব ছবি আগে থেকে লোড
  useEffect(() => {
    ;(Object.keys(FACES) as FaceName[]).forEach((n) =>
      FACES[n].forEach((_, i) => {
        const img = new Image()
        img.src = imgSrc(n, i)
      })
    )
    if (EYES) new Image().src = EYES.src
  }, [])

  useEffect(() => {
    scheduleIdle()
    return () => {
      clearTimers()
      bounce.current?.stop()
    }
  }, [scheduleIdle, clearTimers])

  // একাধিক ফ্রেমের অ্যানিমেশন (yawn, whistle)
  useEffect(() => {
    setFrame(0)
    const list = FACES[face]

    if (list.length < 2) {
      if (face === "yawn") {
        const id = window.setTimeout(() => {
          setFace("smile")
          scheduleIdle()
        }, 1800)
        return () => clearTimeout(id)
      }
      return
    }

    let i = 0
    const id = window.setInterval(() => {
      i++
      if (i >= list.length) {
        if (face === "yawn") {
          clearInterval(id)
          setFace("smile")
          scheduleIdle()
          return
        }
        i = 0
      }
      setFrame(i)
    }, face === "yawn" ? FRAME_MS.yawn : FRAME_MS.whistle)
    return () => clearInterval(id)
  }, [face, scheduleIdle])

  // কার্সার ট্র্যাকিং
  useEffect(() => {
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = rootRef.current?.getBoundingClientRect()
        if (!r) return
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 420))
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.4)) / 420))
        if (EYES) {
          const col = Math.round(((dx + 1) / 2) * (EYES.cols - 1))
          const row = Math.round(((dy + 1) / 2) * (EYES.rows - 1))
          setGaze((g) => (g.col === col && g.row === row ? g : { col, row }))
        } else if (!reduce) {
          mx.set(dx * 6)
          my.set(dy * 4)
        }
      })
    }
    window.addEventListener("pointermove", onMove)
    return () => {
      window.removeEventListener("pointermove", onMove)
      cancelAnimationFrame(raf)
    }
  }, [mx, my, reduce])

  function squeak(pitch = 1) {
    if (muted) return
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      audioCtx.current ??= new AC()
      if (audioCtx.current.state === "suspended") void audioCtx.current.resume()
      playSqueak(audioCtx.current, pitch)
    } catch {
      /* শব্দ না চললেও সমস্যা নেই */
    }
  }

  function poke() {
    clearTimers()
    const now = performance.now()
    combo.current.count = now - combo.current.last < COMBO_WINDOW_MS ? combo.current.count + 1 : 1
    combo.current.last = now
    const n = combo.current.count

    setFace(n >= 6 ? "dizzy" : n >= 3 ? "annoyed" : "ouch")
    squeak()

    if (!reduce) {
      controls.start({
        scaleX: [1, 1.08, 0.97, 1.02, 1],
        scaleY: [1, 0.9, 1.03, 0.99, 1],
        transition: { duration: 0.45, ease: "easeOut" },
      })
    }

    later(
      () => {
        setFace(n >= 3 ? "deadpan" : "smile")
        later(() => {
          setFace("smile")
          scheduleIdle()
        }, 900)
      },
      n >= 6 ? 1600 : 700
    )
  }

  /** টানার দিক আর দূরত্ব অনুযায়ী রাবারের মতো লম্বা করে */
  function applyStretch(dx: number, dy: number) {
    const el = stretchRef.current
    if (!el) return
    const d = Math.hypot(dx, dy)
    if (d < 0.5) {
      el.style.transform = "none"
      return
    }
    const r = STRETCH_MAX * (1 - Math.exp(-d / STRETCH_K)) // যত টানবে তত শক্ত হবে
    const ang = Math.atan2(dy, dx)
    const sa = 1 + r * STRETCH_ALONG
    const sp = 1 - r * STRETCH_SQUEEZE
    const t = r * STRETCH_SHIFT
    el.style.transform =
      `translate(${Math.cos(ang) * t}px, ${Math.sin(ang) * t}px) ` +
      `rotate(${ang}rad) scale(${sa}, ${sp}) rotate(${-ang}rad)`
  }

  function stretchAmount(dx: number, dy: number) {
    return STRETCH_MAX * (1 - Math.exp(-Math.hypot(dx, dy) / STRETCH_K))
  }

  function onDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
    bounce.current?.stop()
    clearTimers()
    drag.current = { active: true, moved: false, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0 }
    strained.current = false
  }

  function onMove(e: React.PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    if (!d.active || reduce) return
    d.dx = e.clientX - d.sx
    d.dy = e.clientY - d.sy
    if (!d.moved) {
      if (Math.hypot(d.dx, d.dy) < DRAG_THRESHOLD) return
      d.moved = true
      setFace("shock")
    }
    applyStretch(d.dx, d.dy)
    // বেশি টানলে মুখে কষ্টের ভাব
    const hard = stretchAmount(d.dx, d.dy) / STRETCH_MAX > STRAIN_AT
    if (hard !== strained.current) {
      strained.current = hard
      setFace(hard ? "annoyed" : "shock")
    }
  }

  function onUp() {
    const d = drag.current
    if (!d.active) return
    d.active = false

    // সামান্য নড়লে বা টানা না হলে সাধারণ পোক
    if (!d.moved) {
      poke()
      return
    }

    const amount = stretchAmount(d.dx, d.dy) / STRETCH_MAX // 0..1
    const { dx, dy } = d

    // ছেড়ে দিলে স্প্রিংয়ের মতো লাফিয়ে ফেরে (একটু ওভারশুট করে)
    bounce.current?.stop()
    bounce.current = animate(1, 0, {
      type: "spring",
      stiffness: 230,
      damping: 6.5,
      onUpdate: (p) => applyStretch(dx * p, dy * p),
      onComplete: () => applyStretch(0, 0),
    })

    setFace("ouch")
    squeak(0.85 + amount * 0.7)

    later(() => {
      setFace(amount > 0.6 ? "deadpan" : "smile")
      later(() => {
        setFace("smile")
        scheduleIdle()
      }, 900)
    }, 900)
  }

  function onEnter(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || face !== "smile") return
    clearTimers()
    setFace("shock")
    later(() => {
      setFace("smile")
      scheduleIdle()
    }, 600)
  }

  const pose = SINGLE_PHOTO && !reduce ? POSES[face] : undefined

  return (
    <motion.button
      ref={rootRef}
      type="button"
      aria-label="Poke the portrait"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerEnter={onEnter}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          poke()
        }
      }}
      animate={controls}
      style={{ transformOrigin: "50% 90%", touchAction: "pan-y" }}
      className="absolute inset-0 cursor-grab select-none active:cursor-grabbing rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-white/60"
    >
      <div className="absolute inset-0" style={{ clipPath: "url(#portraitClip)" }}>
        <div ref={stretchRef} className="absolute inset-0" style={{ transformOrigin: "50% 85%", willChange: "transform" }}>
        <motion.div
          className="absolute inset-0"
          style={{ transformOrigin: "50% 85%" }}
          animate={pose?.animate}
          transition={pose?.transition}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <motion.img
            src={imgSrc(face, frame)}
            alt="Portrait"
            draggable={false}
            decoding="async"
            onError={() => {
              if (face !== "smile") setFace("smile")
            }}
            style={EYES ? undefined : { x: px, y: py }}
            className="pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom"
          />
        </motion.div>

        {EYES && face === "smile" && (
          <div
            aria-hidden
            className="pointer-events-none absolute"
            style={{
              left: `${EYES.box.left}%`,
              top: `${EYES.box.top}%`,
              width: `${EYES.box.width}%`,
              height: `${EYES.box.height}%`,
              backgroundImage: `url(${EYES.src})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${EYES.cols * 100}% ${EYES.rows * 100}%`,
              backgroundPosition: `${EYES.cols > 1 ? (gaze.col / (EYES.cols - 1)) * 100 : 0}% ${
                EYES.rows > 1 ? (gaze.row / (EYES.rows - 1)) * 100 : 0
              }%`,
            }}
          />
        )}
        </div>
      </div>
    </motion.button>
  )
}