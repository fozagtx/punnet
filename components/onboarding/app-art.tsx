"use client"

import { motion } from "motion/react"

import { Mark } from "@/components/brand/mark"
import { STOCKS } from "@/lib/stock-list"

const SPOTS = [-78, -26, 26, 78]

/** The four stocks drop into the basket, over and over, until the account is ready. */
export function WelcomeArt({ finished }: { finished: boolean }) {
  return (
    <div className="relative flex h-full items-end pb-8">
      {STOCKS.map((s, i) => (
        <motion.img
          key={s.symbol}
          src={`/stocks/${s.symbol}.png`}
          alt=""
          className="absolute top-6 left-1/2 -ml-6 size-12 rounded-2xl shadow-[0_0_0_3px_#fff]"
          initial={{ x: SPOTS[i], y: 0, scale: 1 }}
          animate={finished ? { x: SPOTS[i], y: 0, scale: 1, opacity: 1 } : { x: [SPOTS[i], SPOTS[i], 0], y: [0, -8, 96], scale: [1, 1.1, 0.3], opacity: [1, 1, 0] }}
          transition={finished ? { type: "spring", stiffness: 260, damping: 16, delay: i * 0.06 } : { duration: 1, delay: i * 0.35, repeat: Infinity, repeatDelay: 1.1, ease: "easeIn" }}
        />
      ))}
      <motion.div animate={finished ? { scale: [1, 1.18, 1] } : { rotate: [0, -2, 2, 0] }} transition={finished ? { duration: 0.5 } : { duration: 0.7, repeat: Infinity }}>
        <Mark className="size-28" berries="#FFFFFF" />
      </motion.div>
    </div>
  )
}
