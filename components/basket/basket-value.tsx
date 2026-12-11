"use client"

import { duration, useNow } from "@/components/basket/use-now"
import { basketValueUsd } from "@/lib/basket-math"
import { contracts, UNITS } from "@/lib/contracts"
import type { Quote } from "@/lib/stocks"
import { useBasketPoolPrice } from "@/lib/use-basket"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function Figure({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="p-6">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1">
        <span className="block font-display text-3xl font-semibold tracking-tight tabular-nums">{value}</span>
        <span className="mt-1 block text-sm text-muted">{note}</span>
      </dd>
    </div>
  )
}

/** What one basket holds, what that is worth, and what the basket's own pool charges for it. */
export function BasketValue({ quotes }: { quotes: Quote[] | null }) {
  const pool = useBasketPoolPrice()
  const now = useNow()
  if (!quotes) return <p className="rounded-2xl border border-border bg-card p-6 text-muted">Prices can&apos;t be read right now. Try again in a minute.</p>

  const feedValue = basketValueUsd(UNITS, quotes.map((q) => q.feedUsd))
  const marketValue = basketValueUsd(UNITS, quotes.map((q) => q.poolUsd))
  const oldestFeed = Math.min(...quotes.map((q) => q.feedUpdatedAt))
  const gap = pool.price !== undefined ? (pool.price / feedValue - 1) * 100 : undefined

  return (
    <div className="rounded-2xl border border-border bg-card">
      <dl className="grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <Figure label="Value at feed prices" value={usd.format(feedValue)} note={now ? `Feeds updated ${duration(now - oldestFeed)} ago` : "From Chainlink"} />
        <Figure label="Value at pool prices" value={usd.format(marketValue)} note="Aerodrome, Base mainnet" />
        <Figure
          label="Basket pool price"
          value={pool.price !== undefined ? usd.format(pool.price) : "-"}
          note={
            !contracts
              ? "Not deployed yet"
              : gap !== undefined
                ? `${gap > 0 ? "+" : ""}${gap.toFixed(2)}% against the feeds, test pool`
                : pool.isError
                  ? "Can't be read right now"
                  : "Loading"
          }
        />
      </dl>
      <div className="border-t border-border p-6">
        <p className="text-sm text-muted">{contracts ? "One basket always holds" : "One basket will hold"}</p>
        <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-[15px] tabular-nums sm:grid-cols-4">
          {quotes.map((q, i) => (
            <li key={q.symbol}>
              <span className="font-medium">{UNITS[i] / 1e8}</span> {q.symbol}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
