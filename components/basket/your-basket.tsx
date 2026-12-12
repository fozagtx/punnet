"use client"

import Link from "next/link"

import { Row } from "@/components/basket/action-form"
import { duration, useNow } from "@/components/basket/use-now"
import { buttonVariants } from "@/components/ui/button"
import { basketValueUsd, formatAmount, ONE_BASKET } from "@/lib/basket-math"
import { contracts, UNITS } from "@/lib/contracts"
import type { Quote } from "@/lib/stocks"
import { useBalances, useBasketPoolPrice } from "@/lib/use-basket"

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

/** The connected wallet's basket tokens. Sits inside WalletCard, so a wallet is always connected here. */
export function YourBasket({ quotes }: { quotes: Quote[] | null }) {
  const { data, isError } = useBalances()
  const pool = useBasketPoolPrice()
  const now = useNow()
  if (!contracts) {
    return (
      <>
        <p className="font-medium">No basket tokens yet</p>
        <p className="mt-1 text-[15px] text-muted">The basket contract isn&apos;t on Base Sepolia yet. Buying opens when it is.</p>
      </>
    )
  }
  if (!data) return <p className="text-[15px] text-muted">{isError ? "Your basket balance can't be read right now." : "Reading your balance."}</p>

  const one = quotes && basketValueUsd(UNITS, quotes.map((q) => q.feedUsd))
  const value = one && (Number(data.basket) / Number(ONE_BASKET)) * one
  const feedAge = quotes && now && duration(now - Math.min(...quotes.map((q) => q.feedUpdatedAt)))
  return (
    <>
      <p className="text-sm text-muted">Basket tokens</p>
      <p className="mt-1 font-display text-3xl font-semibold tracking-tight tabular-nums">{formatAmount(data.basket, 18)}</p>
      {data.basket > 0n && !!value && <p className="mt-1 text-[15px] text-muted">{usd.format(value)} at feed prices. Test tokens have no real value.</p>}
      <dl className="mt-4 divide-y divide-border border-y border-border text-[15px]">
        <Row label="One basket, feed value">
          {one ? usd.format(one) : "-"}
          {feedAge && <span className="block text-sm font-normal text-muted">Updated {feedAge} ago</span>}
        </Row>
        <Row label="One basket, test pool price">{pool.price !== undefined ? usd.format(pool.price) : "-"}</Row>
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/app/mint" className={buttonVariants()}>
          Buy
        </Link>
        {data.basket > 0n && (
          <Link href="/app/redeem" className={buttonVariants({ variant: "neutral" })}>
            Swap back
          </Link>
        )}
      </div>
    </>
  )
}
