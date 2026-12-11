"use client"

import { useSyncExternalStore } from "react"

function everyMinute(notify: () => void) {
  const timer = setInterval(notify, 60_000)
  return () => clearInterval(timer)
}

/** Current time in whole minutes (unix seconds), or undefined on the server. */
export function useNow(): number | undefined {
  return useSyncExternalStore(everyMinute, () => Math.floor(Date.now() / 60_000) * 60, () => undefined)
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

export function duration(seconds: number) {
  const minutes = Math.max(0, Math.floor(seconds / 60))
  if (minutes < 1) return "under a minute"
  if (minutes < 60) return plural(minutes, "minute")
  if (minutes < 48 * 60) return plural(Math.floor(minutes / 60), "hour")
  return plural(Math.floor(minutes / 1440), "day")
}
