"use client"

import { useState } from "react"
import { formatUnits } from "viem"
import { useAccount, useReadContract } from "wagmi"
import { baseSepolia } from "wagmi/chains"

import { ActionForm, Row } from "@/components/basket/action-form"
import { NotEnough } from "@/components/basket/faucet-link"
import { formatAmount, parseAmount, takeSlippage } from "@/lib/basket-math"
import { quoterAbi, routerAbi, UNISWAP, type Deployment } from "@/lib/contracts"
import { useBalances } from "@/lib/use-basket"
import { useTransaction } from "@/lib/use-transaction"

/** Buy or sell basket tokens in their own test pool. Nothing is minted or redeemed. */
export function SwapForm({ contracts, side }: { contracts: Deployment; side: "buy" | "sell" }) {
  const buying = side === "buy"
  const basket = { address: contracts.basket, symbol: "PUNNET", decimals: 18, places: 4 }
  const usdc = { address: contracts.usdc, symbol: "tUSDC", decimals: 6, places: 2 }
  const [from, to] = buying ? [usdc, basket] : [basket, usdc]

  const [text, setText] = useState(buying ? "10" : "")
  const { address } = useAccount()
  const balances = useBalances()
  const { state, run, busy } = useTransaction()
  const amountIn = parseAmount(text, from.decimals)
  const held = buying ? balances.data?.usdc : balances.data?.basket

  const quote = useReadContract({
    chainId: baseSepolia.id,
    address: UNISWAP.quoter,
    abi: quoterAbi,
    functionName: "quoteExactInputSingle",
    args: [{ tokenIn: from.address, tokenOut: to.address, amountIn: amountIn ?? 0n, fee: UNISWAP.fee, sqrtPriceLimitX96: 0n }],
    query: { enabled: !!amountIn, refetchInterval: 15_000, retry: 1 },
  })
  const out = amountIn ? quote.data?.[0] : undefined
  const least = out && takeSlippage(out)

  const problem = !amountIn
    ? "Enter an amount."
    : quote.isError
      ? "No price for that amount. Try a different one."
      : !least || held === undefined
        ? balances.isError
          ? "Your balance can't be read right now."
          : "Getting a price."
        : held < amountIn
          ? buying
            ? <NotEnough what="test USDC" />
            : "That is more than you have."
          : undefined

  return (
    <ActionForm
      label={buying ? "USDC to spend" : "Baskets to sell"}
      unit={from.symbol}
      text={text}
      onText={setText}
      onMax={held ? () => setText(formatUnits(held, from.decimals)) : undefined}
      available={held !== undefined ? formatAmount(held, from.decimals, from.places) : undefined}
      problem={problem}
      action={buying ? "Buy from the pool" : "Sell to the pool"}
      busy={busy}
      state={state}
      done={buying ? "Bought. The basket tokens are in your wallet." : "Sold. The test USDC is in your wallet."}
      onSubmit={() =>
        run({
          label: buying ? "Buy" : "Sell",
          spender: UNISWAP.router,
          approvals: [{ token: from.address, symbol: from.symbol, amount: amountIn! }],
          call: () => ({
            address: UNISWAP.router,
            abi: routerAbi,
            functionName: "exactInputSingle",
            args: [{ tokenIn: from.address, tokenOut: to.address, fee: UNISWAP.fee, recipient: address!, amountIn: amountIn!, amountOutMinimum: least!, sqrtPriceLimitX96: 0n }],
          }),
        })
      }
    >
      <Row label="You get about">{out ? `${formatAmount(out, to.decimals, to.places)} ${to.symbol}` : "-"}</Row>
      <Row label="You get at least">{least ? `${formatAmount(least, to.decimals, to.places)} ${to.symbol}` : "-"}</Row>
    </ActionForm>
  )
}
