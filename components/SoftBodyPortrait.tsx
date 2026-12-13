"use client"

/**
 * SoftBodyPortrait — Rameerez-style WebGL soft-body portrait
 *
 * Features:
 *  - Grid damped-wave soft body (local stretch + ripples)
 *  - Brush grab / hover rub
 *  - Head neck sway
 *  - Optional eye sprite-sheet + cursor gaze + blink
 *  - Multi-frame idle acts (yawn, whistle, …)
 *  - Circular bust clip in the fragment shader
 *  - Performance: rest detection, adaptive steps, visibility pause
 */

import { useEffect, useRef } from "react"

// ─── Tunables ────────────────────────────────────────────────────────────────
const GRID = 48 // 48 is sweet spot; raise to 56–64 on desktop if needed
export const PAD = 0.26
const WOBBLE = 1.7  // কমালে ধীরে ফেরে (আঠালো); বাড়ালে চটপটে
const REACH = 0.062  // কমালে প্রভাব লোকাল থাকে, ঢেউ ছড়ায় না
const DAMPING = 0.95  // ≈১ = দোলা প্রায় নেই, ধীরে গুটিয়ে ফেরে (আঠালো); কমালে জেলির মতো দোলে
const FLESH = 0.9  // বাড়ালে আরও ঘন/চটচটে
const GRAB_RADIUS = 0.085
const MAX_PULL = 0.36
const RUBBER_LIMIT = 0.22  // টানলে সর্বোচ্চ কতটা লম্বা হবে
const RUB = 210  // মাউস ঘোরালে কতটা ঠেলে (কমানো = কম নড়ে)
const RUB_RADIUS = 0.068
const HARDEST = 10
const GRIP = 2000
const MAX_STEPS = 28
const NECK_STIFF = 7  // মাথার হেলান — কম = কম নড়ে
const NECK_DAMP = 6.5  // ≈২√STIFF = দোল ছাড়া মাথা ফেরে
const IDLE_AFTER_MS = 7500
const IDLE_EVERY_MS: [number, number] = [9000, 16000]

/**
 * শেডারের বৃত্ত-ফ্রেম (frameKind=1) root-এর কত % জায়গা নেয় — CSS ব্যাকড্রপ বৃত্ত হুবহু মেলাতে।
 *
 *   ইমেজ UV u → ক্যানভাস c = (u + PAD) / (1 + 2·PAD)
 *   ক্যানভাস c → root   x = −bleed + c · (1 + 2·bleed)
 *
 * একই PAD/bleed/radius/cy দিয়ে ডাকলে CSS বৃত্ত আর শেডারের বৃত্ত পিক্সেলে মিলে যায়।
 */
export function frameBox({
  bleed = 0,
  radius = 0.44,
  cy = 0.56,
}: { bleed?: number; radius?: number; cy?: number } = {}) {
  const k = (1 + 2 * bleed) / (1 + 2 * PAD)
  const yc = -bleed + (cy + PAD) * k
  return {
    left: (0.5 - radius * k) * 100, // root-এর % (বাঁ থেকে)
    top: (yc - radius * k) * 100, // root-এর % (উপর থেকে)
    size: 2 * radius * k * 100, // root-এর % (প্রস্থ = উচ্চতা)
  }
}

// ─── Types ───────────────────────────────────────────────────────────────────
export type FaceMap = Record<string, string>

export type EyesConfig = {
  /** URL of the eye sprite sheet */
  src: string
  /** columns × rows in the sheet */
  cols: number
  rows: number
  /** left & right eye rectangles in image UV space [u, v, w, h] */
  left: [number, number, number, number]
  right: [number, number, number, number]
  /**
   * Cell index → look direction (x right, y down), normalised roughly -1..1.
   * Cell 0 is usually “rest / looking at camera”.
   */
  looks?: Record<number, [number, number]>
  /** cell for fully closed lids (optional) */
  shut?: number
  /** cell for half-shut (optional) */
  half?: number
  /** শুধু এই ফেসগুলোতে চোখ বদলাবে (শিটটা যে ছবি থেকে বানানো) — না দিলে সব ফেসে */
  faces?: string[]
}

export type ActFrame =
  | [face: string, fadeMs: number, holdMs: number]
  | {
      show: string
      fade?: number
      hold?: number
      tilt?: number
      drop?: number
    }

export type Act = {
  frames: ActFrame[]
  bob?: number // 0–1 head rock while playing
}

export type ActsMap = Record<string, Act>

interface Props {
  faces: FaceMap
  defaultFace?: string
  eyes?: EyesConfig | null
  acts?: ActsMap
  /** which act runs first when idle (default: first key) */
  firstAct?: string
  muted?: boolean
  /** true হলে আইডল অ্যাক্ট (yawn ইত্যাদি) বন্ধ — ঘুমের সময় */
  pauseIdle?: boolean
  className?: string
  /** 0 = none, 1 = circle (open top), 2 = square column */
  frameKind?: 0 | 1 | 2
  /** circle/square radius in UV (default ~0.44) */
  frameRadius?: number
  /** circle centre Y in UV (default 0.56) */
  frameCy?: number
  /**
   * ক্যানভাস root-এর চেয়ে প্রতি পাশে এই ভগ্নাংশ বড় (যেমন 0.225 = প্রতি পাশে ২২.৫%)।
   * বৃত্ত বড় রেখেও পুরো ছবির জন্য ফিজিক্স-মার্জিন থাকে। ক্যানভাস pointer-events নেয় না,
   * তাই ইন্টারঅ্যাকশন এলাকা = root-ই; বাইরের অংশ নিচের লিংক/বাটন আটকায় না।
   */
  bleed?: number
  onInteract?: (kind: "tap" | "pull" | "release" | "act" | "rub" | "hover" | "leave" | "shake", amount: number, detail?: string) => void
}

const DEFAULT_ACTS: ActsMap = {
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

export default function SoftBodyPortrait({
  faces,
  defaultFace = "smile",
  eyes = null,
  acts = DEFAULT_ACTS,
  firstAct,
  muted = false,
  pauseIdle = false,
  className = "",
  frameKind = 1,
  frameRadius = 0.44,
  frameCy = 0.56,
  bleed = 0,
  onInteract,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const engine = useRef<EngineHandle | null>(null)
  const onInteractRef = useRef(onInteract)
  onInteractRef.current = onInteract
  const pauseIdleRef = useRef(pauseIdle)
  pauseIdleRef.current = pauseIdle

  useEffect(() => {
    const canvas = canvasRef.current
    const root = rootRef.current
    if (!canvas || !root) return
    let destroyed = false

    createEngine(canvas, root, {
      faces,
      defaultFace,
      eyes,
      acts,
      firstAct,
      muted,
      frameKind,
      frameRadius,
      frameCy,
      onInteract: (k, a, d) => onInteractRef.current?.(k, a, d),
    }).then((eng) => {
      eng.setPauseIdle(pauseIdleRef.current)
      if (destroyed) {
        eng.destroy()
        return
      }
      engine.current = eng
    })

    return () => {
      destroyed = true
      engine.current?.destroy()
      engine.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    engine.current?.setFace(defaultFace)
  }, [defaultFace])

  useEffect(() => {
    engine.current?.setPauseIdle(pauseIdle)
  }, [pauseIdle])

  return (
    <div ref={rootRef} className={`relative h-full w-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="touch-none"
        style={{
          display: "block",
          position: "absolute",
          left: `${-bleed * 100}%`,
          top: `${-bleed * 100}%`,
          width: `${(1 + 2 * bleed) * 100}%`,
          height: `${(1 + 2 * bleed) * 100}%`,
          pointerEvents: "none", // ইভেন্ট root (hit) নেয়
        }}
      />
    </div>
  )
}

// ─── Engine ───────────────────────────────────────────────────────────────────

type EngineHandle = {
  setFace: (name: string) => void
  setPauseIdle: (v: boolean) => void
  destroy: () => void
}

interface EngineOpts {
  faces: FaceMap
  defaultFace: string
  eyes: EyesConfig | null
  acts: ActsMap
  firstAct?: string
  muted: boolean
  frameKind: 0 | 1 | 2
  frameRadius: number
  frameCy: number
  onInteract: (kind: "tap" | "pull" | "release" | "act" | "rub" | "hover" | "leave" | "shake", amount: number, detail?: string) => void
}

async function createEngine(
  canvas: HTMLCanvasElement,
  hit: HTMLElement,
  opts: EngineOpts
): Promise<EngineHandle> {
  // WebGL2 থাকলে NPOT (1400px) ছবিতেও mipmap চলে — ছোট করে দেখালে কিনারা ঝিরঝির করে না
  const ctxOpts: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
  }
  const gl2 = canvas.getContext("webgl2", ctxOpts) as WebGL2RenderingContext | null
  const glCtx: WebGLRenderingContext | null = gl2 ?? canvas.getContext("webgl", ctxOpts)
  if (!glCtx) throw new Error("WebGL not available")
  const gl: WebGLRenderingContext = glCtx

  const G = GRID
  const S = G + 1
  const N = S * S
  const cellsPerImage = () => G / (1 + 2 * PAD)

  const ux = new Float32Array(N)
  const uy = new Float32Array(N)
  const vx = new Float32Array(N)
  const vy = new Float32Array(N)
  const ax = new Float32Array(N)
  const ay = new Float32Array(N)

  const head = { x: 0, y: 0, xV: 0, yV: 0, tilt: 0, tiltV: 0 }

  // ── Physics ──────────────────────────────────────────────────────────────
  function physics() {
    const cells = cellsPerImage()
    const w = 2 * Math.PI * WOBBLE
    const c = REACH * cells * w
    return {
      cells,
      w2: w * w,
      c2: c * c,
      gamma: 2 * DAMPING * w,
      nu: FLESH * c,
      limit: (MAX_PULL * cells) ** 2,
    }
  }

  function accelerate(p: ReturnType<typeof physics>) {
    for (let j = 1; j < G; j++) {
      for (let i = 1; i < G; i++) {
        const k = j * S + i
        const x = ux[k], y = uy[k]
        const hard = p.w2 * Math.min(HARDEST, 1 + (x * x + y * y) / p.limit)
        const lapX = ux[k - 1] + ux[k + 1] + ux[k - S] + ux[k + S] - 4 * x
        const lapY = uy[k - 1] + uy[k + 1] + uy[k - S] + uy[k + S] - 4 * y
        const lapVx = vx[k - 1] + vx[k + 1] + vx[k - S] + vx[k + S] - 4 * vx[k]
        const lapVy = vy[k - 1] + vy[k + 1] + vy[k - S] + vy[k + S] - 4 * vy[k]
        ax[k] = p.c2 * lapX - hard * x - p.gamma * vx[k] + p.nu * lapVx
        ay[k] = p.c2 * lapY - hard * y - p.gamma * vy[k] + p.nu * lapVy
      }
    }
  }

  function brush(
    hx: number, hy: number, hvx: number, hvy: number,
    radius: number, grip: number, dt: number
  ) {
    const r2 = radius * radius
    for (let j = 1; j < G; j++) {
      for (let i = 1; i < G; i++) {
        const k = j * S + i
        const dx = i + ux[k] - hx
        const dy = j + uy[k] - hy
        const d2 = dx * dx + dy * dy
        if (d2 >= r2) continue
        const q = 1 - d2 / r2
        const hold = Math.min(1, q * q * 2.4)
        const blend = 1 - Math.exp(-grip * hold * dt)
        vx[k] += (hvx - vx[k]) * blend
        vy[k] += (hvy - vy[k]) * blend
      }
    }
  }

  function swayStep(dt: number, pullX: number, pullY: number, active: boolean, bob: number) {
    // active = grab OR cursor gaze. bob only when idle act plays.
    const targetX = active ? pullX * 0.06 : bob * Math.sin(performance.now() / 400) * 0.04
    const targetY = active ? pullY * 0.04 : 0
    const targetTilt = (active ? pullX * 0.09 : bob * Math.sin(performance.now() / 380) * 0.06) + actTilt()

    head.xV += (targetX - head.x) * NECK_STIFF * dt - head.xV * NECK_DAMP * dt
    head.yV += (targetY - head.y) * NECK_STIFF * dt - head.yV * NECK_DAMP * dt
    head.tiltV += (targetTilt - head.tilt) * (NECK_STIFF * 0.7) * dt - head.tiltV * NECK_DAMP * dt

    head.x += head.xV * dt
    head.y += head.yV * dt
    head.tilt += head.tiltV * dt
  }

  function step(
    p: ReturnType<typeof physics>, dt: number,
    hx: number, hy: number, hvx: number, hvy: number,
    radius: number, grip: number,
    pullX: number, pullY: number, active: boolean, bob: number
  ) {
    accelerate(p)
    for (let k = 0; k < N; k++) {
      vx[k] += ax[k] * dt
      vy[k] += ay[k] * dt
    }
    if (grip > 0) brush(hx, hy, hvx, hvy, radius, grip, dt)
    swayStep(dt, pullX, pullY, active, bob)
    for (let k = 0; k < N; k++) {
      ux[k] += vx[k] * dt
      uy[k] += vy[k] * dt
    }
  }

  let energy = 0
  function simulate(
    elapsed: number,
    fromX: number, fromY: number, toX: number, toY: number,
    hvx: number, hvy: number, radius: number, grip: number,
    pullX: number, pullY: number, active: boolean, bob: number
  ) {
    const p = physics()
    const K = 8 * p.c2 + HARDEST * p.w2
    const d = p.gamma + 8 * p.nu
    const stable = (0.72 * (Math.sqrt(d * d + 4 * K) - d)) / K
    const reach =
      grip > 0 && radius > 0
        ? Math.ceil(Math.hypot(toX - fromX, toY - fromY) / (radius * 0.55))
        : 0
    const steps = Math.min(MAX_STEPS, Math.max(2, Math.ceil(elapsed / stable), reach))
    const dt = Math.min(elapsed / steps, stable)
    const slowed = elapsed / (steps * dt)

    energy = 0
    for (let s = 1; s <= steps; s++) {
      const f = s / steps
      step(
        p, dt,
        fromX + (toX - fromX) * f, fromY + (toY - fromY) * f,
        hvx * slowed, hvy * slowed, radius, grip,
        pullX, pullY, active, bob
      )
    }
    for (let k = 0; k < N; k++) {
      energy += vx[k] * vx[k] + vy[k] * vy[k] + (ux[k] * ux[k] + uy[k] * uy[k]) * 8
    }
    energy += head.xV * head.xV + head.yV * head.yV + head.tiltV * head.tiltV
  }

  function settle() {
    ux.fill(0); uy.fill(0); vx.fill(0); vy.fill(0)
    head.x = head.y = head.tilt = 0
    head.xV = head.yV = head.tiltV = 0
    energy = 0
  }

  // ── Shaders (clip + eyes + lighting) ─────────────────────────────────────
  const VERT = `
attribute vec2 aHome;
attribute vec2 aDisp;
attribute vec3 aShade;
uniform vec2 uGrid;
uniform float uPad;
uniform vec2 uHead;
uniform float uTilt;
varying vec2 vUv;
varying vec3 vShade;
void main() {
  vec2 home = aHome;
  float cy = uGrid.y * 0.72;
  vec2 rel = home - vec2(uGrid.x * 0.5, cy);
  float c = cos(uTilt), s = sin(uTilt);
  rel = vec2(rel.x * c - rel.y * s, rel.x * s + rel.y * c);
  vec2 p = (vec2(uGrid.x * 0.5, cy) + rel + aDisp + uHead) / uGrid;
  vUv = aHome / uGrid * (1.0 + 2.0 * uPad) - uPad;
  vShade = aShade;
  gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`

  const FRAG = `
precision mediump float;
uniform sampler2D uTex;
uniform sampler2D uEyes;
uniform float uRelief;
uniform float uHasEyes;
uniform vec2 uEyeGrid;
uniform vec4 uEyeL;
uniform vec4 uEyeR;
uniform vec4 uEyeCells;
uniform float uEyeMix;
uniform float uBlink;
uniform vec4 uFrame;

varying vec2 vUv;
varying vec3 vShade;

float frameMask(vec2 uv) {
  float kind = uFrame.w;
  if (kind < 0.5) return 1.0;
  vec2 d = uv - uFrame.xy;
  float aa = 0.004;
  if (kind < 1.5) {
    float inC = 1.0 - smoothstep(uFrame.z - aa, uFrame.z + aa, length(d));
    float col = (1.0 - smoothstep(uFrame.z - aa, uFrame.z + aa, abs(d.x))) * step(d.y, 0.02);
    return max(inC, col);
  }
  return 1.0 - smoothstep(uFrame.z - aa, uFrame.z + aa, abs(d.x));
}

vec4 eyeCell(float cell, float side, vec2 p, vec4 face) {
  if (cell < 0.0) return face;
  float cols = uEyeGrid.x;
  float row = floor((cell + 0.5) / cols);
  vec2 at = vec2(cell - row * cols, row);
  vec2 uv = (at + vec2((side + p.x) * 0.5, p.y)) / uEyeGrid;
  return vec4(texture2D(uEyes, uv).rgb, 1.0) * face.a;
}

void main() {
  float mask = frameMask(vUv);
  if (mask < 0.01) discard;
  if (vUv.x < -0.03 || vUv.x > 1.03 || vUv.y < -0.03 || vUv.y > 1.03) discard;

  // -0.5 bias: mipmap-এ ছবি যেন নরম/ঘোলা না হয়
  vec4 tex = texture2D(uTex, clamp(vUv, 0.0, 1.0), -0.5);
  if (tex.a < 0.008) discard;

  if (uHasEyes > 0.5) {
    vec2 a = (vUv - uEyeL.xy) / uEyeL.zw;
    vec2 b = (vUv - uEyeR.xy) / uEyeR.zw;
    bool left = a.x > 0.0 && a.x < 1.0 && a.y > 0.0 && a.y < 1.0;
    bool right = b.x > 0.0 && b.x < 1.0 && b.y > 0.0 && b.y < 1.0;
    if (left || right) {
      vec2 p = left ? a : b;
      float side = left ? 0.0 : 1.0;
      vec4 eyes = mix(
        eyeCell(uEyeCells.x, side, p, tex),
        eyeCell(uEyeCells.y, side, p, tex),
        uEyeMix
      );
      if (uBlink > 0.001) {
        vec4 shutC = eyeCell(uEyeCells.w, side, p, tex);
        vec4 halfC = uEyeCells.z >= 0.0
          ? eyeCell(uEyeCells.z, side, p, tex)
          : mix(tex, shutC, 0.5);
        eyes = uBlink < 0.5
          ? mix(eyes, halfC, uBlink * 2.0)
          : mix(halfC, shutC, (uBlink - 0.5) * 2.0);
      }
      tex = eyes;
    }
  }

  vec3 n = normalize(vec3(-vShade.x, -vShade.y, 1.0));
  vec3 light = normalize(vec3(-0.35, -0.5, 0.8));
  float diff = 0.72 + 0.34 * max(dot(n, light), 0.0);
  float stretch = vShade.z;
  vec3 rgb = tex.rgb * diff;
  rgb = mix(rgb, rgb * vec3(1.07, 1.04, 1.02) + 0.015, clamp(stretch * 0.45, 0.0, 0.5) * uRelief);
  rgb *= mix(vec3(1.0), vec3(0.9, 0.82, 0.8), clamp(-stretch * 1.05, 0.0, 0.6) * uRelief);

  float alpha = tex.a * mask;
  // টেক্সচার UNPACK_PREMULTIPLY_ALPHA=1 দিয়ে আপলোড, তাই tex.rgb আগেই আলফা-গুণিত।
  // এখানে আবার alpha দিয়ে গুণ করলে কিনারা দুবার গুণ হয়ে গাঢ় রেখা হতো — শুধু mask দিয়ে গুণ করছি।
  gl_FragColor = vec4(rgb * mask, alpha);
}`

  function compile(type: number, src: string) {
    const sh = gl.createShader(type)
    if (!sh) throw new Error("WebGL shader failed")
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(sh) || "shader error")
    }
    return sh
  }

  const prog = gl.createProgram()
  if (!prog) throw new Error("WebGL program failed")
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) || "link error")
  }
  gl.useProgram(prog)

  function uni(name: string): WebGLUniformLocation {
    const loc = gl.getUniformLocation(prog!, name)
    if (!loc) throw new Error("missing uniform " + name)
    return loc
  }
  const U = {
    grid: uni("uGrid"),
    pad: uni("uPad"),
    head: uni("uHead"),
    tilt: uni("uTilt"),
    tex: uni("uTex"),
    eyes: uni("uEyes"),
    relief: uni("uRelief"),
    hasEyes: uni("uHasEyes"),
    eyeGrid: uni("uEyeGrid"),
    eyeL: uni("uEyeL"),
    eyeR: uni("uEyeR"),
    eyeCells: uni("uEyeCells"),
    eyeMix: uni("uEyeMix"),
    blink: uni("uBlink"),
    frame: uni("uFrame"),
  }
  const A = {
    home: gl.getAttribLocation(prog, "aHome"),
    disp: gl.getAttribLocation(prog, "aDisp"),
    shade: gl.getAttribLocation(prog, "aShade"),
  }

  const home = new Float32Array(N * 2)
  for (let j = 0; j < S; j++) {
    for (let i = 0; i < S; i++) {
      const k = j * S + i
      home[k * 2] = i
      home[k * 2 + 1] = j
    }
  }
  const dyn = new Float32Array(N * 5)

  const tris: number[] = []
  for (let j = 0; j < G; j++) {
    for (let i = 0; i < G; i++) {
      const a = j * S + i, b = a + 1, c = a + S, d = c + 1
      tris.push(a, c, b, b, c, d)
    }
  }

  const homeBuf = gl.createBuffer()
  const dynBuf = gl.createBuffer()
  const triBuf = gl.createBuffer()
  if (!homeBuf || !dynBuf || !triBuf) throw new Error("WebGL buffer failed")
  gl.bindBuffer(gl.ARRAY_BUFFER, homeBuf)
  gl.bufferData(gl.ARRAY_BUFFER, home, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf)
  gl.bufferData(gl.ARRAY_BUFFER, dyn.byteLength, gl.DYNAMIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triBuf)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tris), gl.STATIC_DRAW)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  const textures: Record<string, WebGLTexture> = {}
  let currentFace = opts.defaultFace
  let eyeSheet: WebGLTexture | null = null

  function loadTex(url: string, mipmap = true): Promise<WebGLTexture> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => {
        const tex = gl.createTexture()
        if (!tex) { reject(new Error("texture failed")); return }
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        if (gl2 && mipmap) {
          gl.generateMipmap(gl.TEXTURE_2D)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        resolve(tex)
      }
      img.onerror = () => reject(new Error("load " + url))
      img.src = url
    })
  }

  await Promise.all(
    Object.entries(opts.faces).map(async ([name, url]) => {
      try { textures[name] = await loadTex(url) } catch (e) { console.warn(e) }
    })
  )
  // defaultFace ফাইল না থাকলে (যেমন smile.webp) আইডল-যোগ্য নিরপেক্ষ ফেসে ফিরবে
  if (!textures[currentFace]) {
    const keys = Object.keys(textures)
    const fb = ["deadpan", "smile", ...(opts.eyes?.faces ?? [])].find((k) => textures[k])
    currentFace = fb ?? keys[0]
  }
  const restFace = currentFace
  let wantedFace = opts.defaultFace

  if (opts.eyes?.src) {
    try { eyeSheet = await loadTex(opts.eyes.src, false) } catch { eyeSheet = null }
  }

  const eyeState = {
    from: 0,
    to: 0,
    mix: 0,
    blink: 0,
    targetBlink: 0,
    nextBlink: performance.now() + 2000 + Math.random() * 3000,
  }

  function pickLookCell(dx: number, dy: number): number {
    const looks = opts.eyes?.looks
    if (!looks) {
      const cols = opts.eyes?.cols ?? 3
      const rows = opts.eyes?.rows ?? 3
      const cx = Math.round(((dx + 1) / 2) * (cols - 1))
      const cy = Math.round(((dy + 1) / 2) * (rows - 1))
      return Math.max(0, Math.min(cols * rows - 1, cy * cols + cx))
    }
    let best = 0, bestD = Infinity
    for (const [cell, dir] of Object.entries(looks)) {
      const d = (dir[0] - dx) ** 2 + (dir[1] - dy) ** 2
      if (d < bestD) { bestD = d; best = +cell }
    }
    return best
  }

  type RunningAct = {
    name: string
    frames: { show: string; fade: number; hold: number; tilt?: number; drop?: number }[]
    idx: number
    t0: number
    bob: number
  }
  let act: RunningAct | null = null
  let lastInteract = performance.now()
  let nextIdle = lastInteract + IDLE_AFTER_MS
  let lastActName = ""
  let pauseIdleFlag = false
  // ঝাঁকানোর হিসাব
  let shakeDir = 0
  let shakeCount = 0
  let shakeT0 = 0
  let shakeLastX = 0
  let lastShakeEmit = 0

  function parseFrames(raw: ActFrame[]) {
    return raw.map((f) => {
      if (Array.isArray(f)) return { show: f[0], fade: f[1], hold: f[2] }
      return { show: f.show, fade: f.fade ?? 120, hold: f.hold ?? 400, tilt: f.tilt, drop: f.drop }
    })
  }

  function startAct(name: string) {
    const def = opts.acts[name]
    if (!def) return
    act = {
      name,
      frames: parseFrames(def.frames),
      idx: 0,
      t0: performance.now(),
      bob: def.bob ?? 0,
    }
    lastActName = name
    const first = act.frames[0]
    if (textures[first.show]) currentFace = first.show
    opts.onInteract("act", 0, name)
  }

  function tickAct(now: number) {
    if (!act) return 0
    const fr = act.frames[act.idx]
    const elapsed = now - act.t0
    const total = fr.fade + fr.hold
    if (elapsed >= total) {
      act.idx++
      act.t0 = now
      if (act.idx >= act.frames.length) {
        act = null
        currentFace = textures[wantedFace] ? wantedFace : restFace
        scheduleIdle(now)
        return 0
      }
      const next = act.frames[act.idx]
      if (textures[next.show]) currentFace = next.show
    }
    return act.bob
  }

  function actTilt() {
    if (!act) return 0
    return act.frames[act.idx].tilt ?? 0
  }

  function scheduleIdle(now: number) {
    const [lo, hi] = IDLE_EVERY_MS
    nextIdle = now + lo + Math.random() * (hi - lo)
  }

  function maybeIdle(now: number) {
    if (pauseIdleFlag || act || grabbing || now < nextIdle) return
    if (now - lastInteract < IDLE_AFTER_MS) {
      scheduleIdle(now)
      return
    }
    const names = Object.keys(opts.acts).filter((n) => n !== lastActName)
    if (!names.length) return
    let pick = names[Math.floor(Math.random() * names.length)]
    if (opts.firstAct && opts.firstAct in opts.acts && lastActName === "") {
      pick = opts.firstAct
    }
    startAct(pick)
  }

  function shade() {
    for (let j = 1; j < G; j++) {
      for (let i = 1; i < G; i++) {
        const k = j * S + i
        const uxx = (ux[k + 1] - ux[k - 1]) * 0.5
        const uxy = (ux[k + S] - ux[k - S]) * 0.5
        const uyx = (uy[k + 1] - uy[k - 1]) * 0.5
        const uyy = (uy[k + S] - uy[k - S]) * 0.5
        const stretch = (uxx + uyy) * 0.5
        const base = k * 5
        dyn[base] = ux[k]
        dyn[base + 1] = uy[k]
        dyn[base + 2] = uxx * 0.4 + uyx * 0.15
        dyn[base + 3] = uyy * 0.4 + uxy * 0.15
        dyn[base + 4] = stretch
      }
    }
    for (let i = 0; i < S; i++) {
      for (const [from, to] of [[S + i, i], [(G - 1) * S + i, G * S + i]] as const) {
        dyn[to * 5] = ux[from]
        dyn[to * 5 + 1] = uy[from]
        dyn[to * 5 + 2] = dyn[to * 5 + 3] = dyn[to * 5 + 4] = 0
      }
    }
    for (let j = 0; j < S; j++) {
      const L = j * S, R = j * S + G
      dyn[L * 5] = ux[L + 1]; dyn[L * 5 + 1] = uy[L + 1]
      dyn[R * 5] = ux[R - 1]; dyn[R * 5 + 1] = uy[R - 1]
    }
  }

  let grabbing = false
  let moved = false
  let pointer = { x: G / 2, y: G / 2, px: G / 2, py: G / 2 }
  let lastGrid = { x: G / 2, y: G / 2 }
  let grabStart = { x: G / 2, y: G / 2 }
  let lastRub = { x: G / 2, y: G / 2 }
  let pullAmount = 0
  let cursorUV = { x: 0.5, y: 0.45 }
  // চোখের জন্য: গোটা পেজের কার্সর (ক্যানভাসের বাইরেও), -1..1 এ স্যাচুরেটেড
  let gazeTarget = { x: 0, y: 0 }
  let gaze = { x: 0, y: 0 }
  let rubAccum = 0
  let lastRubEmit = 0
  let lastMoveAt = 0
  let lastT = 0
  let needsShade = true
  let running = true
  let visible = true
  let raf = 0

  function toGrid(clientX: number, clientY: number) {
    const r = canvas.getBoundingClientRect()
    const u = (clientX - r.left) / Math.max(r.width, 1)
    const v = (clientY - r.top) / Math.max(r.height, 1)
    cursorUV = { x: u, y: v }
    return { x: u * G, y: v * G }
  }

  const rubberLimit = () => RUBBER_LIMIT * cellsPerImage()

  /**
   * রাবার ব্যান্ড: ছোট টানে হাতের সাথে ১:১ চলে, বেশি টানলে ক্রমশ শক্ত হয়ে
   * সীমায় (rubberLimit) থেমে যায়। তাই বেশি টানলেও ছবি সীমার বেশি লম্বা হয় না।
   */
  function rubber(p: { x: number; y: number }) {
    const dx = p.x - grabStart.x
    const dy = p.y - grabStart.y
    const d = Math.hypot(dx, dy)
    if (d < 1e-6) return { x: p.x, y: p.y }
    const L = rubberLimit()
    const k = L * (1 - Math.exp(-d / L))
    return { x: grabStart.x + (dx / d) * k, y: grabStart.y + (dy / d) * k }
  }

  function wake() {
    lastInteract = performance.now()
    if (act) {
      act = null
      currentFace = textures[wantedFace] ? wantedFace : restFace
    }
    scheduleIdle(lastInteract)
  }

  function onDown(e: PointerEvent) {
    if (e.button !== 0 && e.pointerType === "mouse") return
    try { hit.setPointerCapture(e.pointerId) } catch {}
    const g = toGrid(e.clientX, e.clientY)
    grabbing = true
    moved = false
    shakeLastX = g.x; shakeDir = 0; shakeCount = 0; shakeT0 = performance.now()
    pointer = { x: g.x, y: g.y, px: g.x, py: g.y }
    lastGrid = { ...g }
    grabStart = { ...g }
    lastRub = { ...g }
    pullAmount = 0
    wake()
    // Tap is emitted on pointerup only. Emitting here as well caused
    // every click to count twice in FacePlushieSoft's combo detector.
  }

  function onWindowMove(e: PointerEvent) {
    const r = canvas.getBoundingClientRect()
    if (r.width < 1) return
    // চোখের কেন্দ্র ≈ ক্যানভাসের (0.5, 0.38)
    const ex = r.left + r.width * 0.5
    const ey = r.top + r.height * 0.38
    gazeTarget = {
      x: Math.tanh((e.clientX - ex) / (r.width * 0.42)),
      y: Math.tanh((e.clientY - ey) / (r.height * 0.42)),
    }
    lastMoveAt = performance.now()
    if (!grabbing && e.target === hit) { /* hit-এর onMove আলাদা হ্যান্ডেল করে */ }
  }
  function onLeaveDoc() { gazeTarget = { x: 0, y: 0 } }

  function onMove(e: PointerEvent) {
    const g = toGrid(e.clientX, e.clientY)
    if (!grabbing) {
      lastInteract = performance.now()
      const sp = Math.hypot(g.x - pointer.x, g.y - pointer.y)
      pointer = { x: g.x, y: g.y, px: pointer.x, py: pointer.y }
      // ঘষাঘষি: দ্রুত বারবার ঘোরালে বিরক্ত হবে
      rubAccum = Math.min(60, rubAccum + sp)
      const nowT = performance.now()
      if (rubAccum > 38 && nowT - lastRubEmit > 2600) {
        lastRubEmit = nowT
        rubAccum = 0
        act = null
        opts.onInteract("rub", 1)
      }
      return
    }
    // শুরুর বিন্দু থেকে মোট দূরত্ব দেখে ঠিক করি এটা টান নাকি ক্লিক
    // (আগে প্রতি ইভেন্টের দূরত্ব দেখা হতো, ধীরে টানলে টান ধরা পড়ত না)
    const dist = Math.hypot(g.x - grabStart.x, g.y - grabStart.y)
    if (!moved && dist > 1.8) moved = true
    // ঝাঁকানো: ধরে বারবার দিক বদলালে
    {
      const nowS = performance.now()
      const dxs = g.x - shakeLastX
      shakeLastX = g.x
      if (Math.abs(dxs) > 0.5) {
        const dir = dxs > 0 ? 1 : -1
        if (nowS - shakeT0 > 1100) { shakeT0 = nowS; shakeCount = 0 }
        if (shakeDir !== 0 && dir !== shakeDir) shakeCount++
        shakeDir = dir
        if (shakeCount >= 5 && nowS - lastShakeEmit > 3000) {
          lastShakeEmit = nowS
          shakeCount = 0
          act = null
          opts.onInteract("shake", 1)
        }
      }
    }
    const r = rubber(g)
    pointer = { x: r.x, y: r.y, px: lastRub.x, py: lastRub.y }
    lastRub = r
    lastGrid = { ...g }
    pullAmount = Math.min(1, Math.hypot(r.x - grabStart.x, r.y - grabStart.y) / rubberLimit())
    if (moved) opts.onInteract("pull", pullAmount)
  }

  function onUp() {
    if (!grabbing) return
    grabbing = false
    const amount = pullAmount
    pullAmount = 0
    if (moved) opts.onInteract("release", amount)
    else opts.onInteract("tap", 0)
  }

  window.addEventListener("pointermove", onWindowMove, { passive: true })
  document.documentElement.addEventListener("pointerleave", onLeaveDoc)
  const onEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") opts.onInteract("hover", 0) }
  const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse" && !grabbing) opts.onInteract("leave", 0) }
  hit.addEventListener("pointerenter", onEnter)
  hit.addEventListener("pointerleave", onLeave)
  hit.addEventListener("pointerdown", onDown)
  hit.addEventListener("pointermove", onMove)
  hit.addEventListener("pointerup", onUp)
  hit.addEventListener("pointercancel", onUp)
  hit.style.touchAction = "none"
  hit.style.cursor = "grab"

  const onVis = () => {
    visible = document.visibilityState === "visible"
    if (visible) lastT = 0
  }
  document.addEventListener("visibilitychange", onVis)

  function resize() {
    // getBoundingClientRect প্যারেন্টের CSS scale() ধরে; clientWidth ধরে না।
    // আগে clientWidth নেওয়ায় ছবি কম রেজোলিউশনে এঁকে টেনে বড় করা হতো (ঝাপসা)।
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    const rect = canvas.getBoundingClientRect()
    const w = Math.max(1, Math.min(2048, Math.round(rect.width * dpr)))
    const h = Math.max(1, Math.min(2048, Math.round(rect.height * dpr)))
    if (Math.abs(canvas.width - w) > 2 || Math.abs(canvas.height - h) > 2) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
  }

  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT)
    if (!textures[currentFace]) return

    if (needsShade) {
      shade()
      gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn)
      needsShade = false
    }

    gl.useProgram(prog)
    gl.uniform2f(U.grid, G, G)
    gl.uniform1f(U.pad, PAD)
    gl.uniform2f(U.head, head.x * 0.32, head.y * 0.32)
    gl.uniform1f(U.tilt, head.tilt)
    gl.uniform1f(U.relief, 1)
    gl.uniform4f(U.frame, 0.5, opts.frameCy, opts.frameRadius, opts.frameKind)

    const faceTex = textures[currentFace]
    if (!faceTex) return
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, faceTex)
    gl.uniform1i(U.tex, 0)

    const hasEyes = eyesOn()
    gl.uniform1f(U.hasEyes, hasEyes ? 1 : 0)
    if (hasEyes && opts.eyes && eyeSheet) {
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, eyeSheet)
      gl.uniform1i(U.eyes, 1)
      gl.uniform2f(U.eyeGrid, opts.eyes.cols, opts.eyes.rows)
      gl.uniform4f(U.eyeL, opts.eyes.left[0], opts.eyes.left[1], opts.eyes.left[2], opts.eyes.left[3])
      gl.uniform4f(U.eyeR, opts.eyes.right[0], opts.eyes.right[1], opts.eyes.right[2], opts.eyes.right[3])
      const shut = opts.eyes.shut ?? -1
      const half = opts.eyes.half ?? -1
      gl.uniform4f(U.eyeCells, eyeState.from, eyeState.to, half, shut)
      gl.uniform1f(U.eyeMix, eyeState.mix)
      gl.uniform1f(U.blink, eyeState.blink)
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, homeBuf)
    gl.enableVertexAttribArray(A.home)
    gl.vertexAttribPointer(A.home, 2, gl.FLOAT, false, 0, 0)

    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf)
    gl.enableVertexAttribArray(A.disp)
    gl.vertexAttribPointer(A.disp, 2, gl.FLOAT, false, 20, 0)
    gl.enableVertexAttribArray(A.shade)
    gl.vertexAttribPointer(A.shade, 3, gl.FLOAT, false, 20, 8)

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triBuf)
    gl.drawElements(gl.TRIANGLES, tris.length, gl.UNSIGNED_SHORT, 0)
  }

  function eyesOn() {
    return !!(eyeSheet && opts.eyes && (!opts.eyes.faces || opts.eyes.faces.includes(currentFace)))
  }

  function updateGaze(now: number, dt: number) {
    rubAccum = Math.max(0, rubAccum - dt * 14)
    // স্প্রিং-স্মুদ গেজ: হঠাৎ ঝাঁকুনি নয়, চোখ দ্রুত কিন্তু নরম ভাবে অনুসরণ করে
    const k = Math.min(1, dt * 16)
    gaze.x += (gazeTarget.x - gaze.x) * k
    gaze.y += (gazeTarget.y - gaze.y) * k
    if (!opts.eyes || !eyeSheet) return
    const cell = pickLookCell(gaze.x, gaze.y)
    if (cell !== eyeState.to) {
      eyeState.from = eyeState.to
      eyeState.to = cell
      eyeState.mix = 0
    }
    eyeState.mix = Math.min(1, eyeState.mix + dt * 14)
    if (now > eyeState.nextBlink && eyeState.targetBlink === 0) {
      eyeState.targetBlink = 1
    }
    if (eyeState.targetBlink > 0) {
      eyeState.blink += dt * 9
      if (eyeState.blink >= 1) {
        eyeState.blink = 1
        eyeState.targetBlink = -1
      }
    } else if (eyeState.targetBlink < 0) {
      eyeState.blink -= dt * 11
      if (eyeState.blink <= 0) {
        eyeState.blink = 0
        eyeState.targetBlink = 0
        eyeState.nextBlink = now + 2200 + Math.random() * 4500
      }
    }
  }

  function frame(now: number) {
    if (!running) return
    raf = requestAnimationFrame(frame)
    if (!visible) return

    resize()
    const elapsed = lastT ? Math.min(0.045, (now - lastT) / 1000) : 0.016
    lastT = now

    const bob = tickAct(now)
    maybeIdle(now)
    updateGaze(now, elapsed)

    const cells = cellsPerImage()
    const radius = (grabbing ? GRAB_RADIUS : RUB_RADIUS) * cells
    const grip = grabbing ? GRIP : (act ? 0 : RUB * 0.3)
    const hvx = (pointer.x - pointer.px) / Math.max(elapsed, 0.001)
    const hvy = (pointer.y - pointer.py) / Math.max(elapsed, 0.001)
    // Always lean toward cursor (stronger when no eye sheet) so gaze feels alive
    const lookX = gaze.x
    const lookY = gaze.y
    const pullX = grabbing ? (pointer.x - G * 0.5) / G : lookX * 0.55
    const pullY = grabbing ? (pointer.y - G * 0.45) / G : lookY * 0.35
    const gazeActive = grabbing || (now - lastMoveAt < 1400 && Math.hypot(lookX, lookY) > 0.02)

    const busy = grabbing || act || energy > 0.08 || gazeActive
    if (busy || energy > 0.002) {
      simulate(
        elapsed,
        pointer.px, pointer.py, pointer.x, pointer.y,
        hvx, hvy, radius, grip,
        pullX, pullY, gazeActive, bob
      )
      needsShade = true
    }

    pointer.px = pointer.x
    pointer.py = pointer.y

    draw()
    hit.style.cursor = grabbing ? "grabbing" : "grab"
  }

  scheduleIdle(performance.now())
  raf = requestAnimationFrame(frame)

  return {
    setFace(name: string) {
      wantedFace = name
      if (!act) currentFace = textures[name] ? name : restFace
    },
    setPauseIdle(v: boolean) {
      pauseIdleFlag = v
      if (v) {
        act = null
        currentFace = textures[wantedFace] ? wantedFace : restFace
      }
    },
    destroy() {
      running = false
      cancelAnimationFrame(raf)
      hit.removeEventListener("pointerenter", onEnter)
      hit.removeEventListener("pointerleave", onLeave)
      hit.removeEventListener("pointerdown", onDown)
      hit.removeEventListener("pointermove", onMove)
      hit.removeEventListener("pointerup", onUp)
      hit.removeEventListener("pointercancel", onUp)
      document.removeEventListener("visibilitychange", onVis)
      window.removeEventListener("pointermove", onWindowMove)
      document.documentElement.removeEventListener("pointerleave", onLeaveDoc)
      settle()
      Object.values(textures).forEach((t) => gl.deleteTexture(t))
      if (eyeSheet) gl.deleteTexture(eyeSheet)
      gl.deleteBuffer(homeBuf)
      gl.deleteBuffer(dynBuf)
      gl.deleteBuffer(triBuf)
      gl.deleteProgram(prog)
    },
  }
}