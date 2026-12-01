import { ctl } from "./skillCtl"

/**
 * Sound system (Web Audio API)
 *  – click.mp3 : plays on every click / tap
 *  – earth.mp3 : ambient "earth" loop whose volume + pitch follow the scroll speed
 *
 * Browsers only allow audio after a user gesture, so everything is created on the
 * first click / key press / tap (see unlock()). Scrolling alone cannot unlock audio.
 */
const KEY = "mt-sound"
const CLICK_URL = "/sounds/click.mp3"
const EARTH_URL = "/sounds/earth.mp3"

const CLICK_VOLUME = 0.75
const EARTH_MAX_VOLUME = 0.55 // loudest the earth sound gets (at fast scrolling)
const FULL_SPEED = 2600 // scroll speed (px/s) that counts as "fast"

type Ctx = AudioContext
let ctx: Ctx | null = null
let master: GainNode | null = null
let earthGain: GainNode | null = null
let earthSrc: AudioBufferSourceNode | null = null
let clickBuf: AudioBuffer | null = null
let earthBuf: AudioBuffer | null = null
let started = false
let attached = false

export const sound = {
  enabled: true,
  unlocked: false,
  listeners: new Set<() => void>(),
  emit() { sound.listeners.forEach((f) => f()) },
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

const decode = async (url: string) => {
  const res = await fetch(url)
  const data = await res.arrayBuffer()
  return ctx!.decodeAudioData(data)
}

const startEarth = () => {
  if (!ctx || !earthBuf || !earthGain || earthSrc) return
  const src = ctx.createBufferSource()
  src.buffer = earthBuf
  src.loop = true
  src.connect(earthGain)
  src.start(0, Math.random() * earthBuf.duration) // different spot each visit
  earthSrc = src
}

/** Create the audio graph (must run inside a user gesture). */
async function unlock() {
  if (started) return
  started = true
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = sound.enabled ? 1 : 0
    master.connect(ctx.destination)
    earthGain = ctx.createGain()
    earthGain.gain.value = 0
    earthGain.connect(master)
    await ctx.resume()
    sound.unlocked = true
    sound.emit()
    const [c, e] = await Promise.allSettled([decode(CLICK_URL), decode(EARTH_URL)])
    if (c.status === "fulfilled") clickBuf = c.value
    if (e.status === "fulfilled") earthBuf = e.value
    startEarth()
  } catch {
    started = false
  }
}

export function playClick() {
  if (!ctx || !master || !clickBuf || !sound.enabled || ctx.state !== "running") return
  const src = ctx.createBufferSource()
  src.buffer = clickBuf
  src.playbackRate.value = 0.96 + Math.random() * 0.1 // tiny variation so it never feels robotic
  const g = ctx.createGain()
  g.gain.value = CLICK_VOLUME
  src.connect(g).connect(master)
  src.start()
}

export function setEnabled(on: boolean) {
  sound.enabled = on
  try { localStorage.setItem(KEY, on ? "1" : "0") } catch {}
  if (ctx && master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.04)
  sound.emit()
  if (on) void unlock()
}

/* ───────────── scroll → earth sound ───────────── */
let lastY = 0
let lastT = 0
let speed = 0
let lastEvt = 0
let level = 0
let loopOn = false

const onScroll = () => {
  const now = performance.now()
  const y = window.scrollY
  const dt = Math.max(now - lastT, 8)
  const inst = (Math.abs(y - lastY) / dt) * 1000
  speed = speed * 0.55 + inst * 0.45
  lastY = y
  lastT = now
  lastEvt = now
  if (!loopOn) { loopOn = true; requestAnimationFrame(loop) }
}

function loop() {
  if (!ctx || !earthGain) { loopOn = false; return }
  const now = performance.now()
  if (now - lastEvt > 120) speed *= 0.86 // scrolling stopped → fade out
  const s = clamp(speed / FULL_SPEED, 0, 1)
  const target = sound.enabled && !document.hidden ? Math.pow(s, 0.8) * EARTH_MAX_VOLUME : 0
  level += (target - level) * 0.14
  earthGain.gain.setTargetAtTime(level, ctx.currentTime, 0.05)
  if (earthSrc) earthSrc.playbackRate.value = 0.9 + 0.22 * s // faster scroll → slightly higher pitch
  if (level > 0.0015 || speed > 1) requestAnimationFrame(loop)
  else { earthGain.gain.value = 0; loopOn = false }
}

/* ───────────── global listeners ───────────── */

const onClick = (e: MouseEvent) => {
  if (ctx && ctx.state === "suspended") void ctx.resume() // re-arm if the browser paused audio
  const t = e.target
  if (t instanceof Element && t.closest("[data-skill-stage]") && ctl.moved >= 6) return // finished a drag, not a click
  playClick()
}
const onFirstGesture = () => {
  void unlock()
}
const onVisibility = () => {
  if (!ctx) return
  if (document.hidden) void ctx.suspend()
  else void ctx.resume()
}

export function initSound() {
  if (attached) return () => {}
  attached = true
  try { sound.enabled = localStorage.getItem(KEY) !== "0" } catch {}
  lastY = window.scrollY
  lastT = performance.now()
  sound.emit()

  // only real activation gestures (a touch-scroll is not one)
  const gestures: (keyof WindowEventMap)[] = ["click", "pointerup", "keydown"]
  gestures.forEach((g) => window.addEventListener(g, onFirstGesture, { passive: true }))
  document.addEventListener("click", onClick)
  window.addEventListener("scroll", onScroll, { passive: true })
  document.addEventListener("visibilitychange", onVisibility)

  return () => {
    attached = false
    gestures.forEach((g) => window.removeEventListener(g, onFirstGesture))
    document.removeEventListener("click", onClick)
    window.removeEventListener("scroll", onScroll)
    document.removeEventListener("visibilitychange", onVisibility)
  }
}

