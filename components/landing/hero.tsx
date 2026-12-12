import { CalendarDays, Layers, TrendingUp } from "lucide-react"

import { HeroFrame } from "@/components/landing/hero-frame"
import { AddUpPanel, WeekendPanel } from "@/components/landing/hero-panels"
import { TokenMap, type Inside } from "@/components/landing/token-show"
import { PanelText } from "@/components/ui/staggered-grid"
import type { Quote } from "@/lib/stocks"

const logo = (symbol: string) => `/stocks/${symbol}.png`
// eslint-disable-next-line @next/next/no-img-element -- local icon
const tile = (symbol: string) => <img key={symbol} src={logo(symbol)} alt="" className="size-16 rounded-2xl" />

const tiles = [
  [tile("NVDAc"), tile("METAc"), tile("AAPLc")],
  [tile("GOOGLc"), tile("AAPLc"), tile("NVDAc")],
  [tile("METAc"), tile("NVDAc"), tile("GOOGLc")],
  [tile("AAPLc"), tile("GOOGLc"), tile("METAc")],
]

export function Hero({ quotes, inside }: { quotes: Quote[] | null; inside: Inside[] | null }) {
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
            inside ? <TokenMap stocks={inside} /> : <PanelText title="Inside one token">NVIDIA, Apple, Alphabet and Meta. Prices can&apos;t be read right now.</PanelText>
          ),
        },
        { title: "Live prices", icon: <TrendingUp />, content: <AddUpPanel quotes={quotes} /> },
        { title: "Open all weekend", icon: <CalendarDays />, content: <WeekendPanel /> },
      ]}
    />
  )
}
