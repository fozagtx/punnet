"use client"

import { Pause, Play } from "lucide-react"
import { animate, motion } from "motion/react"
import { useEffect, useRef, useState } from "react"

import { Mark } from "@/components/brand/mark"
import { Wires } from "@/components/landing/wires"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** One stock inside a token: how many share tokens, and what they are worth right now. */
export type Inside = { symbol: string; name: string; units: string; usd: number }

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const JUMP = 1.1
const STEP_MS = 4500

const STEPS = [
  { tab: "Buy", line: "You pay once. The money is split across all four stocks." },
  { tab: "Watch", line: "Tap a stock to see it go up 10%. Your token goes up with it." },
  { tab: "Swap back", line: "Hand back the token and the four stocks land in your wallet." },
]

/** A dollar amount that counts to its new value. */
function Dollars({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(value)
  useEffect(() => {
    const controls = animate(shown.current, value, {
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.7,
      onUpdate: (n) => {
        shown.current = n
        if (ref.current) ref.current.textContent = money.format(n)
      },
    })
    return () => controls.stop()
  }, [value])
  return <span ref={ref} className={cn("tabular-nums", className)}>{money.format(value)}</span>
}

/** One token wired to its four stocks: buy it, watch a stock move it, swap it back. */
export function TokenShow({ stocks }: { stocks: Inside[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [jumped, setJumped] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const observer = new IntersectionObserver(([entry]) => setPlaying(entry.isIntersecting), { threshold: 0.4 })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (step === 2) setJumped((jumped + 1) % stocks.length)
      setStep((step + 1) % 3)
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, step, jumped, stocks.length])

  const values = stocks.map((s, i) => s.usd * (step === 1 && i === jumped ? JUMP : 1))
  const total = values.reduce((a, b) => a + b, 0)
  const before = stocks.reduce((a, s) => a + s.usd, 0)
  const live = stocks.map((_, i) => step !== 1 || i === jumped)
  const flow = step === 1 ? "in" : "out"
  const pick = (i: number) => {
    setPlaying(false)
    setJumped(i)
    setStep(1)
  }

  return (
    <div ref={ref} className="rounded-[28px] bg-main p-5 sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5 sm:gap-2">
          {STEPS.map((s, i) => (
            <button
              key={s.tab}
              type="button"
              aria-pressed={step === i}
              onClick={() => { setPlaying(false); setStep(i) }}
              className={cn("min-h-11 cursor-pointer rounded-full px-4 text-[15px] whitespace-nowrap sm:px-5 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2", step === i ? "bg-ink text-white" : "bg-white/60 hover:bg-white")}
            >
              {s.tab}
            </button>
          ))}
        </div>
        <Button variant="neutral" size="icon-lg" className="border-transparent" aria-label={playing ? "Pause the animation" : "Play the animation"} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause /> : <Play />}
        </Button>
      </div>
      <p className="mt-6 min-h-[6.25rem] max-w-xl sm:min-h-[4.5rem] font-display text-2xl leading-snug font-semibold text-balance">{STEPS[step].line}</p>

      <div className="mt-4 grid items-center lg:grid-cols-[320px_1fr_minmax(0,460px)]">
        <motion.div
          animate={{ scale: step === 2 ? 0.94 : 1, rotate: step === 2 ? -3 : 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 16 }}
          className="mx-auto flex w-full max-w-[320px] flex-col justify-between gap-8 rounded-[28px] bg-white p-6 lg:aspect-[5/6]"
        >
          <div className="flex items-center justify-between">
            <Mark className="size-14" />
            <span className="rounded-full bg-tile px-3 py-1.5 text-sm font-medium">{step === 2 ? "Handed back" : "1 token"}</span>
          </div>
          <div>
            <p className="text-muted">{step === 0 ? "You pay about" : step === 1 ? "Now worth" : "Swapped for stocks worth"}</p>
            <Dollars value={total} className="font-display text-6xl leading-tight font-semibold tracking-tight" />
            <p className={cn("text-[15px] font-medium text-green transition-opacity", step === 1 ? "opacity-100" : "opacity-0")} aria-hidden={step !== 1}>
              Up {money.format(total - before)} because {stocks[jumped].name} rose 10%
            </p>
          </div>
        </motion.div>

        <Wires flow={flow} live={live} className="hidden h-full min-w-24 lg:block" />
        <Wires down flow={flow} live={live} className="h-20 lg:hidden" />

        <ul className="grid grid-cols-4 gap-2 lg:h-[420px] lg:grid-cols-1 lg:gap-3">
          {stocks.map((s, i) => {
            const up = step === 1 && i === jumped
            return (
              <li key={s.symbol} className="min-w-0">
                <button
                  type="button"
                  onClick={() => pick(i)}
                  aria-label={`Show what happens if ${s.name} goes up 10%`}
                  className={cn("flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl bg-white px-1 py-3 text-center transition-[box-shadow,transform] duration-300 outline-none hover:shadow-[0_0_0_3px_#111110] focus-visible:shadow-[0_0_0_3px_#111110] lg:flex-row lg:justify-start lg:gap-4 lg:px-5 lg:text-left", up && "shadow-[0_0_0_3px_#111110]")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- local icon */}
                  <img src={`/stocks/${s.symbol}.png`} alt="" className="size-10 rounded-xl lg:size-12" />
                  <span className="min-w-0 lg:flex-1">
                    <span className="block text-[13px] font-medium sm:text-base">{s.name}</span>
                    <span className="hidden text-sm text-muted lg:block">{step === 2 ? `${s.units} share tokens, in your wallet` : `${s.units} share tokens`}</span>
                  </span>
                  <span className="text-right">
                    <Dollars value={values[i]} className="block text-[15px] font-semibold sm:text-xl" />
                    <span className={cn("block text-xs font-medium text-green sm:text-sm", !up && "max-lg:invisible lg:hidden")}>Up 10%</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="mt-6 text-sm">Values use live prices. The 10% rise is an example, not a prediction. Stocks can also fall.</p>
    </div>
  )
}

/** The small version for the hero panel: token on top, wires down to the four stocks. */
export function TokenMap({ stocks }: { stocks: Inside[] }) {
  return (
    <div className="flex h-full flex-col">
      <h3 className="text-3xl font-semibold">Inside one token</h3>
      <div className="mt-5 flex items-center gap-4 rounded-3xl bg-white p-4 sm:p-5">
        <Mark className="size-12 sm:size-14" />
        <div>
          <p className="text-muted">1 Punnet token</p>
          <p className="font-display text-4xl leading-none font-semibold tracking-tight tabular-nums sm:text-5xl">{money.format(stocks.reduce((a, s) => a + s.usd, 0))}</p>
        </div>
      </div>
      <Wires down flow="out" live={[true, true, true, true]} className="min-h-12 flex-1" />
      <ul className="grid grid-cols-4 gap-2">
        {stocks.map((s) => (
          <li key={s.symbol} className="flex flex-col items-center gap-2 rounded-2xl bg-white px-1 py-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- local icon */}
            <img src={`/stocks/${s.symbol}.png`} alt="" className="size-10 rounded-xl sm:size-12" />
            <span className="text-[13px] font-medium sm:text-[15px]">{s.name}</span>
            <span className="text-lg font-semibold tabular-nums">{money.format(s.usd)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
