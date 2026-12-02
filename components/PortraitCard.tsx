"use client"

// -> components/PortraitCard.tsx
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { useEffect, useState } from "react"
import FacePlushieSoft from "./FacePlushieSoft"

interface Props {
  tagHref?: string
  tagLabel?: string
  xUrl?: string
  accent?: string
  muted?: boolean
}

function usePaletteAccent(fallback = "#a855f7") {
  const [color, setColor] = useState(fallback)

  useEffect(() => {
    const read = () => {
      const root = document.documentElement
      const body = document.body
      const cs = getComputedStyle(root)
      const csBody = getComputedStyle(body)

      const candidates = [
        cs.getPropertyValue("--accent").trim(),
        cs.getPropertyValue("--mt1").trim(),
        cs.getPropertyValue("--primary").trim(),
        cs.getPropertyValue("--color-primary").trim(),
        cs.getPropertyValue("--theme-accent").trim(),
        cs.getPropertyValue("--brand").trim(),
        csBody.getPropertyValue("--accent").trim(),
        csBody.getPropertyValue("--mt1").trim(),
        csBody.getPropertyValue("--primary").trim(),
      ]

      for (const c of candidates) {
        if (c && c !== "transparent" && c !== "initial") {
          setColor(c)
          return
        }
      }

      const probe =
        document.querySelector(".bg-gradient-mt") ||
        document.querySelector(".text-mt1") ||
        document.querySelector("[data-accent]")
      if (probe) {
        const s = getComputedStyle(probe as Element)
        const bg = s.backgroundColor
        const fg = s.color
        if (fg && fg !== "rgba(0, 0, 0, 0)" && fg !== "transparent") {
          if (probe.classList.contains("text-mt1")) {
            setColor(rgbToHex(fg) || fallback)
            return
          }
        }
        if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
          setColor(rgbToHex(bg) || fallback)
          return
        }
      }
    }

    read()

    const obs = new MutationObserver(read)
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-palette", "data-finish"],
    })
    obs.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-palette"],
    })

    window.addEventListener("storage", read)
    window.addEventListener("palettechange", read)

    return () => {
      obs.disconnect()
      window.removeEventListener("storage", read)
      window.removeEventListener("palettechange", read)
    }
  }, [fallback])

  return color
}

function rgbToHex(rgb: string): string | null {
  const m = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (!m) return null
  const h = (n: string) => Number(n).toString(16).padStart(2, "0")
  return `#${h(m[1])}${h(m[2])}${h(m[3])}`
}

const CIRCLE_PURPLE = "#6d28d9"
const CIRCLE_GLOW = "#7c3aed"

export default function PortraitCard({
  tagHref = "#",
  tagLabel = "Hire me",
  xUrl = "https://x.com",
  accent: accentProp,
  muted = false,
}: Props) {
  const paletteAccent = usePaletteAccent("#a855f7")
  const accent = accentProp ?? paletteAccent

  return (
    <div className="glass relative rounded-[2rem] px-6 pb-8 pt-10">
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
        বৃত্ত আগের মতো (84%)
        ছবি বড় + নিচ বৃত্তের বটমে পিন → মাথা উপরে বেরোয়
      */}
      <div className="relative mx-auto aspect-square w-full max-w-[420px] overflow-visible">
        {/* বেগুনি বৃত্ত — সাইজ অপরিবর্তিত */}
        <div
          aria-hidden
          className="absolute rounded-full"
          style={{
            left: "8%",
            top: "10%",
            width: "84%",
            height: "84%",
            background: `radial-gradient(circle at 42% 32%, ${CIRCLE_GLOW} 0%, ${CIRCLE_PURPLE} 50%, #4c1d95 100%)`,
            boxShadow: `
              0 0 0 1px rgba(0,0,0,0.3),
              0 28px 60px -18px ${CIRCLE_PURPLE}bb
            `,
          }}
        />

        {/*
          অ্যাভাটার:
          - scale বড়
          - origin = বৃত্তের নিচ (≈ 10% + 84% = 94%)
          - মাথা উপরে চলে যায়, কাঁধ/বুক বৃত্তে থাকে
        */}
        <div
          className="absolute inset-0 overflow-visible"
          style={{
            transform: "scale(1.32)",
            transformOrigin: "50% 94%",
          }}
        >
          <FacePlushieSoft muted={muted} />
        </div>

        <motion.a
          href={tagHref}
          initial={{ rotate: 3 }}
          whileHover={{ rotate: 0, scale: 1.04 }}
          className="absolute -right-1 top-[4%] z-10 block"
        >
          <span
            className="relative block rounded-[4px] px-3.5 py-2 text-black transition-colors duration-300"
            style={{
              background: accent,
              border: "3px solid #f5ead8",
              boxShadow: "0 8px 20px rgba(0,0,0,0.4)",
            }}
          >
            <span className="block text-[9px] font-extrabold uppercase tracking-[0.18em]">
              Psst.
            </span>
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
