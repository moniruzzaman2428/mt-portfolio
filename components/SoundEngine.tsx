"use client"

import { useEffect } from "react"
import { initSound } from "@/lib/sound"

/** Invisible. Starts the click + scroll ("earth") sound system. */
export default function SoundEngine() {
  useEffect(() => initSound(), [])
  return null
}
