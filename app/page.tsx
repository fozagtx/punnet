import { Check, Hand, Moon, RefreshCw, Scale, ShoppingBasket, Tag, TrendingUp, Undo2, Wallet } from "lucide-react"

import { Wordmark } from "@/components/brand/mark"
import { Bento, BentoCard, Section } from "@/components/landing/bento"
import { BuiltWith } from "@/components/landing/built-with"
import { Closing } from "@/components/landing/closing"
import { Hero } from "@/components/landing/hero"
import { MotionRoot } from "@/components/landing/motion-root"
import { Nav } from "@/components/landing/nav"
import { TokenShow } from "@/components/landing/token-show"
import { SharedTooltipAvatars } from "@/components/ui/shared-tooltip-avatars"
import { ThreeCards, type Card } from "@/components/ui/three-cards"
import { UNITS } from "@/lib/contracts"
import { STOCKS } from "@/lib/stock-list"
import { getStockNews } from "@/lib/stocks-api"
import { getQuotes } from "@/lib/stocks"

const cards: Card[] = [
  {
    name: "Buy", big: "$10", icon: <ShoppingBasket />, featured: true,
    description: "Punnet splits it across the four stocks for you.",
    points: [{ icon: <Check />, label: "One buy, not four" }, { icon: <Scale />, label: "About $2.50 in each stock" }, { icon: <Wallet />, label: "You get one token back" }],
  },
  {
    name: "Hold", big: "4 stocks", icon: <TrendingUp />,
    description: "When they go up, so does your token. When they drop, it drops too.",
    points: [{ icon: <Check />, label: "The mix never changes" }, { icon: <Tag />, label: "No yearly fee" }, { icon: <RefreshCw />, label: "See what it's worth any time" }],
  },
  {
    name: "Leave", big: "Any day", icon: <Undo2 />,
    description: "Sell it for dollars, or swap it for the four stocks.",
    points: [{ icon: <Moon />, label: "Works at night and on weekends" }, { icon: <Tag />, label: "No fee to leave" }, { icon: <Hand />, label: "You don't need our permission" }],
  },
]

export default async function Page() {
  const [quotes, news] = await Promise.all([getQuotes(), getStockNews()])
  const frozen = news?.filter((n) => n.frozen)
  // What one token holds, at live pool prices.
  const inside = quotes && STOCKS.map((s, i) => ({ symbol: s.symbol, name: s.name, units: String(UNITS[i] / 1e8), usd: (quotes.find((q) => q.symbol === s.symbol)!.poolUsd * UNITS[i]) / 1e8 }))
  return (
    <MotionRoot>
      <Nav links={[{ href: "#inside", label: "What you get" }, { href: "#how", label: "How it works" }, { href: "#money", label: "Your money" }]} />
      <main>
        <Hero quotes={quotes} inside={inside} />
        {inside && (
          <Section id="inside" title="One token. Four stocks.">
            <TokenShow stocks={inside} />
          </Section>
        )}
        <Section id="how" title="Buy it, hold it, leave any day">
          <ThreeCards cards={cards} />
        </Section>
        <Section id="money" title="Your stocks stay yours">
          <Bento>
            <BentoCard title="We can't touch them" body="Nobody can take your four stocks out or swap them for something else, including us.">
              <SharedTooltipAvatars items={STOCKS.map((s) => ({ name: s.name, image: `/stocks/${s.symbol}.png` }))} />
            </BentoCard>
            <BentoCard tone="yellow" title="We don't charge a fee" body="You only pay the normal cost of a trade.">
              <p className="font-display text-7xl leading-none font-semibold tracking-tight">$0</p>
            </BentoCard>
            <BentoCard title="The one catch" body="The company behind a stock token can freeze it. If that happens, you can't swap for the stocks until it is unfrozen.">
              {frozen && (
                <p className="w-fit rounded-full bg-main px-4 py-2 font-medium">
                  {frozen.length === 0 ? "None of the four is frozen right now" : `Frozen right now: ${frozen.map((f) => f.name).join(", ")}`}
                </p>
              )}
            </BentoCard>
            <BentoCard title="Built with" className="lg:col-span-3">
              <BuiltWith tools={["Base", "Stocks API", "Privy", "Chainlink", "Uniswap", "Aerodrome", "OpenZeppelin", "viem"]} />
            </BentoCard>
          </Bento>
        </Section>
        <div className="pt-24">
          <Closing title="Try it with play money" body="Punnet is on a test network. Grab free test dollars, buy the four stocks and see how it feels." />
        </div>
      </main>
      <footer className="mx-auto flex w-full max-w-[1312px] flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-8 text-sm text-muted sm:px-6">
        <Wordmark className="text-xl text-ink" />
        <p>Runs on Base Sepolia. Not available to people in the United States. Holding the token gives no shareholder rights.</p>
      </footer>
    </MotionRoot>
  )
}
