import { ArrowUpRight } from "lucide-react"

import { contracts, explorer, testTokens } from "@/lib/contracts"

const links = contracts
  ? [
      { label: "Basket token", address: contracts.basket },
      { label: "Buy with USDC", address: contracts.zap },
      { label: "Basket pool", address: contracts.basketPool },
      ...testTokens.map((t) => ({ label: t.name, address: t.address })),
    ]
  : []

/** Plain split between live mainnet data and test stand-ins, with the contracts to check it. */
export function WhatsReal() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="font-medium">Real</h3>
          <ul className="mt-2 space-y-2 text-[15px] text-muted">
            <li>Stock prices, read live from Aerodrome and Chainlink on Base mainnet.</li>
            <li>The basket contract. Buying, swapping back and trading all run on chain.</li>
          </ul>
        </div>
        <div>
          <h3 className="font-medium">Test</h3>
          <ul className="mt-2 space-y-2 text-[15px] text-muted">
            <li>The stocks and USDC here are test tokens with no value.</li>
            <li>The pools are ours, on Uniswap. Aerodrome isn&apos;t on Base Sepolia.</li>
          </ul>
        </div>
      </div>
      <div className="mt-6 border-t border-border pt-4">
        {links.length ? (
          <ul className="grid gap-x-6 sm:grid-cols-2">
            {links.map((l) => (
              <li key={l.address}>
                <a href={explorer("address", l.address)} target="_blank" rel="noreferrer" className="flex min-h-11 items-center justify-between gap-3 text-[15px] hover:underline">
                  {l.label}
                  <span className="flex items-center gap-1 text-sm text-muted tabular-nums">
                    {l.address.slice(0, 6)}…{l.address.slice(-4)}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[15px] text-muted">The contracts aren&apos;t deployed yet. Links appear here when they are.</p>
        )}
      </div>
    </div>
  )
}
