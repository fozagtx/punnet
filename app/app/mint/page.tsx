import type { Metadata } from "next"

import { ActionTabs } from "@/components/basket/action-tabs"
import { BasketValue } from "@/components/basket/basket-value"
import { getQuotes } from "@/lib/stocks"

export const metadata: Metadata = { title: "Buy | Punnet" }

export default async function MintPage() {
  const quotes = await getQuotes()
  return (
    <>
      <h1 className="text-5xl font-semibold sm:text-6xl">Buy</h1>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,460px)_1fr]">
        <ActionTabs kind="mint" />
        <section aria-labelledby="one">
          <h2 id="one" className="mb-3 text-xl font-semibold tracking-tight">One basket</h2>
          <BasketValue quotes={quotes} />
          <p className="mt-4 text-[15px] text-muted">These prices are for information. Buying with USDC and swapping for stocks never use them.</p>
        </section>
      </div>
    </>
  )
}
