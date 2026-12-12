import type { Metadata } from "next"

import { MarketTable } from "@/components/app-shell/market-table"
import { BasketValue } from "@/components/basket/basket-value"
import { YourBasket } from "@/components/basket/your-basket"
import { WalletCard } from "@/components/wallet/wallet-card"
import { getQuotes } from "@/lib/stocks"

export const metadata: Metadata = { title: "Dashboard | Punnet" }

export default async function Dashboard() {
  const quotes = await getQuotes()
  return (
    <>
      <h1 className="text-5xl font-semibold sm:text-6xl">Your basket</h1>
      <section aria-label="Value of one basket" className="mt-10">
        <BasketValue quotes={quotes} />
      </section>
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[380px_1fr]">
        <section aria-labelledby="holdings">
          <h2 id="holdings" className="mb-3 text-xl font-semibold tracking-tight">Your wallet</h2>
          <WalletCard reason="Connect a wallet to see your basket tokens and the stocks behind them.">
            <YourBasket quotes={quotes} />
          </WalletCard>
        </section>
        <section aria-labelledby="inside">
          <h2 id="inside" className="mb-3 text-xl font-semibold tracking-tight">Stocks in the basket</h2>
          <MarketTable quotes={quotes} />
        </section>
      </div>
    </>
  )
}
