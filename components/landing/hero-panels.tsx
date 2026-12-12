"use client"

import { animate, motion } from "motion/react"
import { useEffect, useRef } from "react"

import { Mark } from "@/components/brand/mark"
import { Changing, LiveDot, useBeat } from "@/components/ui/live"
import { UNITS } from "@/lib/contracts"
import { STOCKS } from "@/lib/stock-list"
import type { Quote } from "@/lib/stocks"
import { useLiveQuotes } from "@/lib/use-live-quotes"
import { cn } from "@/lib/utils"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function Counting({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(value)
  useEffect(() => {
    const controls = animate(shown.current, value, { duration: 0.6, onUpdate: (n) => { shown.current = n; if (ref.current) ref.current.textContent = usd.format(n) } })
    return () => controls.stop()
  }, [value])
  return <span ref={ref}>{usd.format(value)}</span>
}

/** Each live price drops its share into the basket, until the four add up to one token. */
export function AddUpPanel({ quotes: initial }: { quotes: Quote[] | null }) {
  const quotes = useLiveQuotes(initial)
  const beat = useBeat(STOCKS.length + 3, 1200)
  const at = Math.min(beat, STOCKS.length)
  const shares = STOCKS.map((s, i) => ((quotes?.find((q) => q.symbol === s.symbol)?.poolUsd ?? 0) * UNITS[i]) / 1e8)
  const total = shares.slice(0, at).reduce((a, b) => a + b, 0)
  const full = at === STOCKS.length
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between"><h3 className="text-3xl font-semibold">Live prices</h3><LiveDot /></div>
      <ul className="mt-4 flex min-h-0 flex-1 flex-col gap-2">
        {STOCKS.map((s, i) => {
          const q = quotes?.find((x) => x.symbol === s.symbol)
          return (
            <li key={s.symbol} className={cn("flex flex-1 items-center gap-3 rounded-2xl px-4 transition-colors duration-300", i < at ? "bg-white" : "bg-white/55")}>
              <span className="relative size-10 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element -- local icon */}
                <img src={`/stocks/${s.symbol}.png`} alt="" className="size-10 rounded-xl" />
                {i === at - 1 && !full && (
                  <motion.img key={beat} src={`/stocks/${s.symbol}.png`} alt="" className="absolute inset-0 z-10 size-10 rounded-xl motion-reduce:hidden" initial={{ opacity: 1, y: 0, scale: 1 }} animate={{ opacity: 0, y: (STOCKS.length - i) * 74, scale: 0.4 }} transition={{ duration: 0.8, ease: "easeIn" }} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{s.name}</span>
                <span className="block text-[13px] text-muted">{q ? <><span className="max-sm:hidden">One share token </span><Changing>{usd.format(q.poolUsd)}</Changing></> : "No price"}</span>
              </span>
              <span className={cn("text-lg font-medium tabular-nums transition-opacity duration-300", i < at ? "opacity-100" : "opacity-0")}>+{usd.format(shares[i])}</span>
            </li>
          )
        })}
      </ul>
      <div className="mt-3 flex items-center gap-4 rounded-2xl bg-white p-3 sm:p-4">
        <motion.div key={at} initial={{ scale: 0.85 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 10 }} className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-main">
          <Mark className="size-10" berries="#FFFFFF" />
        </motion.div>
        <p className="flex-1 text-[15px]">{full ? "That's your one token" : "Adding up your token"}</p>
        <p className="font-display text-3xl font-semibold tabular-nums"><Counting value={total} /></p>
      </div>
    </div>
  )
}

const DAYS = [
  { day: "Fri", line: "Friday, 4pm. The stock market shuts.", open: false },
  { day: "Sat", line: "Saturday night. You can still buy.", open: false },
  { day: "Sun", line: "Sunday, 3am. You can still sell.", open: false },
  { day: "Mon", line: "Monday, 9:30am. The stock market wakes up.", open: true },
]

/** The days go by: the stock market is shut for most of them, Punnet never is. */
export function WeekendPanel() {
  const at = useBeat(DAYS.length, 2200)
  const now = DAYS[at]
  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <h3 className="font-display text-5xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-6xl">Open all weekend</h3>
      <div>
        <p className="mb-4 min-h-14 max-w-sm text-xl leading-snug font-medium">{now.line}</p>
        <div className="relative mb-3 grid h-12 grid-cols-4 items-center rounded-full bg-white/60 text-center font-medium">
          <motion.span className="absolute inset-y-1 left-1 w-[calc(25%-2px)] rounded-full bg-ink" initial={false} animate={{ x: `${at * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 18 }} />
          {DAYS.map((d, i) => <span key={d.day} className={cn("relative transition-colors", i === at && "text-white")}>{d.day}</span>)}
        </div>
        <ul className="grid grid-cols-2 gap-3">
          <li className={cn("rounded-2xl p-5 transition-colors duration-300", now.open ? "bg-white" : "bg-white/55")}>
            <p className="text-sm">Stock market</p>
            <p className={cn("mt-6 font-display text-3xl font-semibold transition-colors sm:text-4xl", !now.open && "text-red")}>{now.open ? "Open" : "Shut"}</p>
          </li>
          <li className="rounded-2xl bg-white p-5">
            <p className="flex items-center justify-between text-sm">Punnet <Mark className="size-6" /></p>
            <motion.p key={at} initial={{ scale: 1.15 }} animate={{ scale: 1 }} style={{ originX: 0 }} className="mt-6 font-display text-3xl font-semibold text-green sm:text-4xl">Open</motion.p>
          </li>
        </ul>
      </div>
    </div>
  )
}
