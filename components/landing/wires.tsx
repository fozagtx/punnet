"use client"

import { motion } from "motion/react"

import { cn } from "@/lib/utils"

const ENDS = [12.5, 37.5, 62.5, 87.5]
const STEPS = Array.from({ length: 17 }, (_, i) => i / 16)

/** A point on the curve from the token (middle of one side) to one stock on the other side, in percent. */
function point(end: number, t: number) {
  const u = 1 - t
  return { along: 150 * u * u * t + 150 * u * t * t + 100 * t ** 3, across: 50 * (u ** 3 + 3 * u * u * t) + end * (3 * u * t * t + t ** 3) }
}

/** Four wires between one token and its stocks. Dots run out to the stocks, or back in to the token. */
export function Wires({ down = false, flow, live, className }: { down?: boolean; flow: "out" | "in"; live: boolean[]; className?: string }) {
  return (
    <div className={cn("relative", className)} aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        {ENDS.map((end, i) => (
          <path
            key={end}
            d={down ? `M50,0 C50,50 ${end},50 ${end},100` : `M0,50 C50,50 50,${end} 100,${end}`}
            fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke"
            className={cn("transition-opacity duration-300", live[i] ? "opacity-100" : "opacity-20")}
          />
        ))}
      </svg>
      {ENDS.map((end, i) => {
        if (!live[i]) return null
        const points = (flow === "out" ? STEPS : STEPS.toReversed()).map((t) => point(end, t))
        const along = points.map((p) => `${p.along}%`)
        const across = points.map((p) => `${p.across}%`)
        return [0, 0.75].map((delay) => (
          <motion.span
            key={`${flow}-${end}-${delay}`}
            className="absolute -mt-2 -ml-2 size-4 rounded-full border-[3px] border-ink bg-white motion-reduce:hidden"
            initial={{ opacity: 0 }}
            animate={{ left: down ? across : along, top: down ? along : across, opacity: [0, ...Array(15).fill(1), 0] }}
            transition={{ duration: 1.5, ease: "linear", repeat: Infinity, delay: delay + i * 0.08 }}
          />
        ))
      })}
    </div>
  )
}
