"use client"

// -> components/PortraitCard.tsx
import { motion } from "framer-motion"
import { useState } from "react"
import { ArrowRight } from "lucide-react"
import FacePlushieSoft from "./FacePlushieSoft"

interface Props {
  tagHref?: string
  tagLabel?: string
  xUrl?: string
  /** দিলে থিমের বদলে এই রঙ ব্যবহার হবে (যেকোনো CSS কালার) */
  accent?: string
  muted?: boolean
}

/*
  ── টিউনিং (সব মান কন্টেইনারের % এ) ───────────────────────────
  বৃত্ত:  বাঁ থেকে 10%, উপর থেকে 16%, সাইজ 80%
  ছবি:   AVATAR_SCALE বাড়ালে ছবি বড় হবে (কাঁধ বৃত্তের দুই পাশ ছুঁয়ে কাটা পড়বে)
         AVATAR_ORIGIN_Y বাড়ালে ছবি নিচের দিকে নামবে, কমালে উপরে উঠবে
  মাথা:  HEAD_SPLIT — এই লাইনের উপরের অংশ বৃত্তের বাইরেও দেখা যাবে,
         নিচের অংশ (কাঁধ/বডি) বৃত্তে কাটা পড়বে
*/
const CIRCLE = { left: 10, top: 16, size: 80 }
const AVATAR_SCALE = 1.3
const AVATAR_ORIGIN_Y = 40
const HEAD_SPLIT = 50
// মাথা উপরে বেরোলে যেন না কাটে — ছবির মাস্ক এলাকা কন্টেইনারের উপরে এতটা (%) বাড়ানো
const HEADROOM = 40

/** খোঁচা দিলে স্টিকারের ছোট লেখা বদলায় (rameerez-স্টাইল) */
const MOODS: Record<string, string> = {
  ouch: "Ow!",
  shock: "Hey!",
  annoyed: "Stop it.",
  dizzy: "Whoa…",
  drowsy: "Zzz…",
  sleep: "Zzz…",
}

export default function PortraitCard({
  tagHref = "#",
  tagLabel = "Hire me",
  xUrl = "https://x.com",
  accent,
  muted = false,
}: Props) {
  const [face, setFace] = useState("")
  const [happy, setHappy] = useState(false)
  const cx = CIRCLE.left + CIRCLE.size / 2
  const cy = CIRCLE.top + CIRCLE.size / 2
  const r = CIRCLE.size / 2

  // ছবির মাস্ক = (বৃত্ত) ∪ (HEAD_SPLIT এর উপরের পুরো আয়তক্ষেত্র)
  // মাস্কের বক্স কন্টেইনারের চেয়ে HEADROOM% উঁচু, তাই সব মান H দিয়ে রূপান্তর করা
  const H = 100 + HEADROOM
  const avatarMask = [
    `radial-gradient(ellipse ${r}% ${(r * 100) / H}% at ${cx}% ${((HEADROOM + cy) * 100) / H}%, #000 98.5%, transparent 100%)`,
    `linear-gradient(#000, #000)`,
  ].join(", ")
  const avatarMaskSize = `100% 100%, 100% ${((HEADROOM + HEAD_SPLIT) * 100) / H}%`
  const avatarMaskPos = `0 0, 0 0`

  return (
    <div className="glass relative rounded-[2rem] px-4 pb-8 pt-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "6px 6px",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, #000 35%, transparent 80%)",
          maskImage: "radial-gradient(ellipse at 50% 45%, #000 35%, transparent 80%)",
        }}
      />

      <span className="absolute left-4 top-4 h-2.5 w-2.5 rounded-full bg-white/10" />
      <span className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full bg-white/10" />

      {/*
        text-mt1 = প্রজেক্টের থিম কালার। নিচের সব রঙ currentColor থেকে আসে,
        তাই থিম বদলালে বৃত্ত আর ব্যাজ নিজে থেকেই বদলায়।
      */}
      <div
        className="relative mx-auto aspect-square w-full max-w-[460px] overflow-visible text-mt1"
        style={accent ? { color: accent } : undefined}
      >
        {/* থিম রঙের বৃত্ত */}
        <div
          aria-hidden
          className="absolute rounded-full transition-[background,box-shadow] duration-500"
          style={{
            left: `${CIRCLE.left}%`,
            top: `${CIRCLE.top}%`,
            width: `${CIRCLE.size}%`,
            height: `${CIRCLE.size}%`,
            background: `radial-gradient(circle at 42% 32%,
              color-mix(in srgb, currentColor 75%, white) 0%,
              currentColor 55%,
              color-mix(in srgb, currentColor 70%, black) 100%)`,
            boxShadow: `
              0 0 0 1px rgba(0,0,0,0.25),
              0 28px 60px -18px color-mix(in srgb, currentColor 70%, transparent)
            `,
          }}
        />

        {/* ছবি: বডি বৃত্তে কাটা, মাথা বৃত্তের উপরে বেরিয়ে আসে */}
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            top: `${-HEADROOM}%`,
            WebkitMaskImage: avatarMask,
            maskImage: avatarMask,
            WebkitMaskSize: avatarMaskSize,
            maskSize: avatarMaskSize,
            WebkitMaskPosition: avatarMaskPos,
            maskPosition: avatarMaskPos,
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
          }}
        >
          <div
            className="absolute inset-x-0 bottom-0"
            style={{
              height: `${10000 / H}%`,
              transform: `scale(${AVATAR_SCALE})`,
              transformOrigin: `50% ${AVATAR_ORIGIN_Y}%`,
            }}
          >
            <FacePlushieSoft muted={muted} happy={happy} onFace={setFace} />
          </div>
        </div>

        <motion.a
          href={tagHref}
          onHoverStart={() => setHappy(true)}
          onHoverEnd={() => setHappy(false)}
          initial={{ rotate: 3 }}
          whileHover={{ rotate: 0, scale: 1.04 }}
          className="absolute -right-2 top-[3%] z-10 block"
        >
          <span
            className="relative block rounded-[4px] px-3.5 py-2 transition-colors duration-300"
            style={{
              background: "currentColor",
              border: "3px solid #f5ead8",
              boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
            }}
          >
            <span className="block text-[9px] font-extrabold uppercase tracking-[0.18em] text-black">
              {MOODS[face] ?? "Psst."}
            </span>
            <span className="flex items-center gap-1.5 text-[17px] font-extrabold leading-tight tracking-tight text-black">
              {tagLabel} <ArrowRight size={16} strokeWidth={3} />
            </span>
            <span
              className="absolute -bottom-[14px] left-3 h-0 w-0 border-l-[12px] border-t-[12px] border-l-transparent"
              style={{ borderTopColor: "#f5ead8" }}
            />
            <span
              className="absolute -bottom-[8px] left-[14px] h-0 w-0 border-l-[8px] border-t-[8px] border-l-transparent"
              style={{ borderTopColor: "currentColor" }}
            />
          </span>
        </motion.a>
      </div>

      <a
        href={xUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mx-auto mt-6 flex w-fit items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50 transition hover:text-white"
      >
        <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        Follow me on X
      </a>
    </div>
  )
}