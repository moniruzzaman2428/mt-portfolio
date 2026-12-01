"use client"

import { AnimatePresence, motion } from "framer-motion"
import { Volume2, VolumeX } from "lucide-react"
import { useEffect, useReducer } from "react"
import { setEnabled, sound } from "@/lib/sound"

/** Speaker button: turns click + scroll sounds on/off (remembered). Pulses until sound is unlocked. */
export default function SoundToggle() {
  const [, force] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    sound.listeners.add(force)
    return () => void sound.listeners.delete(force)
  }, [])

  const on = sound.enabled
  const hint = !sound.unlocked && on

  return (
    <button
      onClick={() => setEnabled(!on)}
      aria-label={on ? "Mute sounds" : "Unmute sounds"}
      aria-pressed={on}
      title={on ? "Sound on — click to mute" : "Sound off — click to unmute"}
      className="glass relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full text-white transition hover:border-mt1/60"
    >
      {hint && <span className="animate-ping-soft absolute inset-1 rounded-full border border-mt1/70" />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={on ? "on" : "off"}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="flex"
        >
          {on ? <Volume2 size={17} /> : <VolumeX size={17} className="text-white/50" />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
