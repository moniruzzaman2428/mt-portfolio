"use client"

// -> components/HeroSection.tsx
import { useState } from "react"
import PortraitCard from "./PortraitCard"

interface Props {
  firstName?: string
  intro?: string
  paragraphs?: string[]
  tagLabel?: string
  tagHref?: string
  xUrl?: string
  onSubscribe?: (email: string) => Promise<void> | void
}

export default function HeroSection({
  firstName = "Javi",
  intro = "I love making cool stuff.",
  paragraphs = [
    "My superpower is deploying autistic focus into things and obsessing over them until they're great.",
    "Most of that focus has gone to startups over the past 12 years.",
  ],
  tagLabel = "Buy my template",
  tagHref = "#",
  xUrl = "https://x.com",
  onSubscribe,
}: Props) {
  const [email, setEmail] = useState("")
  const [done, setDone] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    await onSubscribe?.(email)
    setDone(true)
  }

  return (
    <section id="hero" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md lg:order-2">
        <PortraitCard tagLabel={tagLabel} tagHref={tagHref} xUrl={xUrl} />
      </div>

      <div className="lg:order-1">
        <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
          Hola! My name is{" "}
          <span className="inline-block bg-[#ff5a00] px-1.5 text-black">{firstName}</span>
        </h1>

        <p className="mt-8 text-lg text-white">{intro}</p>
        {paragraphs.map((p) => (
          <p key={p} className="mt-4 max-w-prose leading-relaxed text-white/65">
            {p}
          </p>
        ))}

        {done ? (
          <p className="mt-8 text-sm text-white/70">Thanks! Check your inbox to confirm.</p>
        ) : (
          <form onSubmit={submit} className="mt-8 flex max-w-md gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-[#ff5a00]"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#ff5a00] px-5 py-3 text-sm font-bold text-black transition hover:brightness-110"
            >
              Subscribe
            </button>
          </form>
        )}
      </div>
    </section>
  )
}