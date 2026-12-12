"use client"

import { Undo2 } from "lucide-react"
import { motion } from "motion/react"

import { Mark } from "@/components/brand/mark"
import { Wires } from "@/components/landing/wires"
import { Coins } from "@/components/onboarding/coins"
import { STOCKS } from "@/lib/stock-list"

export const LAST_STEP = { href: "/app/faucet", label: "Get my free test money" }

// eslint-disable-next-line @next/next/no-img-element -- local icon
const logo = (symbol: string) => <img src={`/stocks/${symbol}.png`} alt="" className="size-12 max-w-none rounded-2xl shadow-[0_0_0_3px_#fff]" />

/** The four logos circle the basket and stay upright. */
function Orbit() {
  return (
    <div className="relative flex size-56 items-center justify-center">
      <motion.div className="absolute inset-0" animate={{ rotate: 360 }} transition={{ duration: 16, repeat: Infinity, ease: "linear" }}>
        {STOCKS.map((s, i) => (
          <motion.div key={s.symbol} className="absolute" style={{ left: `${[50, 100, 50, 0][i]}%`, top: `${[0, 50, 100, 50][i]}%`, x: "-50%", y: "-50%" }} animate={{ rotate: -360 }} transition={{ duration: 16, repeat: Infinity, ease: "linear" }}>
            {logo(s.symbol)}
          </motion.div>
        ))}
      </motion.div>
      <Mark className="size-28" berries="#FFFFFF" />
    </div>
  )
}

function Split({ flow }: { flow: "out" | "in" }) {
  return (
    <div className="flex w-full max-w-[280px] flex-col items-stretch">
      <div className="mx-auto flex items-center gap-3 rounded-2xl bg-white px-5 py-3 font-display text-3xl font-semibold">
        {flow === "out" ? <Mark className="size-9" /> : <Undo2 className="size-8" />}
        $10
      </div>
      <Wires down flow={flow} live={[true, true, true, true]} className="h-24" />
      <div className="grid grid-cols-4 justify-items-center">{STOCKS.map((s) => <div key={s.symbol}>{logo(s.symbol)}</div>)}</div>
    </div>
  )
}

export const slides: { title: string; body: string; art: React.ReactNode }[] = [
  { title: "You're about to own four top stocks", body: "NVIDIA, Apple, Alphabet and Meta, all yours in one token. Try it with play money first.", art: <Orbit /> },
  { title: "Grab your free test money", body: "Press one button and test dollars land in your wallet. It's play money, so you have nothing to lose.", art: <Coins><Mark className="size-28" berries="#FFFFFF" /></Coins> },
  { title: "Make your first buy", body: "Pay about $10 and you hold around $2.50 of each stock. One buy, and you're done.", art: <Split flow="out" /> },
  { title: "Leave whenever you like", body: "Sell your token, or take the four stocks out. You can do it at 3am on a Sunday, and you don't need to ask anyone.", art: <Split flow="in" /> },
]
