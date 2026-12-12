import { CalendarDays, Layers, TrendingUp } from "lucide-react"

import { HeroFrame } from "@/components/landing/hero-frame"
import { PanelList, PanelText } from "@/components/ui/staggered-grid"
import { UNITS } from "@/lib/contracts"
import { STOCKS } from "@/lib/stock-list"
import type { Quote } from "@/lib/stocks"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const logo = (symbol: string) => `/stocks/${symbol}.png`
// eslint-disable-next-line @next/next/no-img-element -- local icon
const tile = (symbol: string) => <img key={symbol} src={logo(symbol)} alt="" className="size-16 rounded-2xl" />

const tiles = [
  [tile("NVDAc"), tile("METAc"), tile("AAPLc")],
  [tile("GOOGLc"), tile("AAPLc"), tile("NVDAc")],
  [tile("METAc"), tile("NVDAc"), tile("GOOGLc")],
  [tile("AAPLc"), tile("GOOGLc"), tile("METAc")],
]

export function Hero({ quotes }: { quotes: Quote[] | null }) {
  const price = (symbol: string) => quotes?.find((q) => q.symbol === symbol)?.poolUsd
  return (
    <HeroFrame
      title={["Buy top stocks", "with one token"]}
      lede="Put in $10 and it automatically buys about $2.50 each of NVIDIA, Apple, Alphabet and Meta."
      tiles={tiles}
      panels={[
        {
          title: "Inside one token",
          icon: <Layers />,
          content: (
            <PanelList
              title="Inside one token"
              rows={STOCKS.map((s, i) => {
                const now = price(s.symbol)
                return { image: logo(s.symbol), label: s.name, text: `${UNITS[i] / 1e8} of a share token`, value: now ? usd.format((now * UNITS[i]) / 1e8) : "No price" }
              })}
            />
          ),
        },
        {
          title: "Live prices",
          icon: <TrendingUp />,
          content: <PanelList title="Live prices" rows={STOCKS.map((s) => ({ image: logo(s.symbol), label: s.name, value: price(s.symbol) ? usd.format(price(s.symbol)!) : "No price" }))} />,
        },
        {
          title: "Open all weekend",
          icon: <CalendarDays />,
          content: <PanelText title="Open all weekend">The stock market shuts on Friday. You can still buy and sell Punnet on a Saturday night.</PanelText>,
        },
      ]}
    />
  )
}
