"use client"

import Link from "next/link"

import { MarketTable } from "@/components/app-shell/market-table"
import { HeroFrame, StockSticker, type StickerDef } from "@/components/landing/stickers"
import { buttonVariants } from "@/components/ui/button"
import type { Quote } from "@/lib/stocks"

const stickers: StickerDef[] = [
  { x: 11, y: 27, depth: 24, rotate: -8, desktopOnly: true, node: <StockSticker symbol="NVDAc" size="size-28" /> },
  { x: 15, y: 73, depth: 30, rotate: 7, desktopOnly: true, node: <StockSticker symbol="AAPLc" /> },
  { x: 86, y: 25, depth: 26, rotate: 8, desktopOnly: true, node: <StockSticker symbol="GOOGLc" /> },
  { x: 89, y: 72, depth: 32, rotate: -7, desktopOnly: true, node: <StockSticker symbol="METAc" size="size-28" /> },
]

export function Hero({ quotes }: { quotes: Quote[] | null }) {
  return (
    <HeroFrame title={["Buy multiple stocks", "with one token"]} lede="Put in $10 and it automatically buys about $2.50 each of NVIDIA, Apple, Alphabet and Meta." stickers={stickers} stage={<MarketTable quotes={quotes} />}>
      <Link href="/app" className={buttonVariants({ size: "lg" })}>
        Open dashboard
      </Link>
    </HeroFrame>
  )
}
