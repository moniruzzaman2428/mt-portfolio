"use client"

// -> components/PortraitCard.tsx
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import FacePlushie from "./FacePlushie"

interface Props {
  tagHref?: string
  tagLabel?: string
  xUrl?: string
  /** কমলা বৃত্ত আর ট্যাগের রং */
  accent?: string
  /** true হলে স্কুইক শব্দ বন্ধ */
  muted?: boolean
}

export default function PortraitCard({
  tagHref = "#",
  tagLabel = "Buy my template",
  xUrl = "https://x.com",
  accent = "#ff5a00",
  muted = false,
}: Props) {
  return (
    // `glass` = সাইটের বাকি কার্ডের মতোই স্বচ্ছ ব্যাকগ্রাউন্ড, তাই সাইটের ব্যাকগ্রাউন্ডের সাথে মিশে যায়
    <div className="glass relative rounded-[2rem] px-6 pb-8 pt-10">
      {/* খুব হালকা ডট প্যাটার্ন, কিনারায় মিলিয়ে যায় */}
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

      {/* মাথার উপরটা খোলা, নিচটা বৃত্তে কাটা */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <clipPath id="portraitClip" clipPathUnits="objectBoundingBox">
            <rect x="-0.5" y="-0.5" width="2" height="0.85" />
            <circle cx="0.5" cy="0.56" r="0.44" />
          </clipPath>
        </defs>
      </svg>

      <span className="absolute left-4 top-4 h-2.5 w-2.5 rounded-full bg-white/10" />
      <span className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full bg-white/10" />

      <div className="relative mx-auto aspect-square w-full max-w-[420px]">
        <div
          className="absolute rounded-full"
          style={{
            left: "6%",
            top: "12%",
            width: "88%",
            height: "88%",
            background: accent,
            boxShadow: `0 0 0 1px rgba(0,0,0,0.25), 0 30px 70px -20px ${accent}66`,
          }}
        />

        <FacePlushie muted={muted} />

        <motion.a
          href={tagHref}
          initial={{ rotate: 3 }}
          whileHover={{ rotate: 0, scale: 1.04 }}
          className="absolute -right-2 top-[3%] z-10 block"
        >
          <span
            className="relative block rounded-[4px] px-3.5 py-2 text-black"
            style={{ background: accent, border: "3px solid #f5ead8", boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}
          >
            <span className="block text-[9px] font-extrabold uppercase tracking-[0.18em]">Psst.</span>
            <span className="flex items-center gap-1.5 text-[17px] font-extrabold leading-tight tracking-tight">
              {tagLabel} <ArrowRight size={16} strokeWidth={3} />
            </span>
            <span
              className="absolute -bottom-[14px] left-3 h-0 w-0 border-l-[12px] border-t-[12px] border-l-transparent"
              style={{ borderTopColor: "#f5ead8" }}
            />
            <span
              className="absolute -bottom-[8px] left-[14px] h-0 w-0 border-l-[8px] border-t-[8px] border-l-transparent"
              style={{ borderTopColor: accent }}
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