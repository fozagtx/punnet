"use client"

import { useState } from "react"
import { useAccount, useReadContracts } from "wagmi"
import { baseSepolia } from "wagmi/chains"

import { ActionForm, Row } from "@/components/basket/action-form"
import { NotEnough } from "@/components/basket/faucet-link"
import { addSlippage, formatAmount, formatUsdc, mintAmounts, parseAmount } from "@/lib/basket-math"
import { basketAbi, quoterAbi, testTokens, UNISWAP, UNITS, zapAbi, type Deployment } from "@/lib/contracts"
import { useBalances } from "@/lib/use-basket"
import { useTransaction } from "@/lib/use-transaction"

const DEADLINE_SECONDS = 20 * 60

export function MintWithUsdc({ contracts }: { contracts: Deployment }) {
  const [text, setText] = useState("1")
  const { address } = useAccount()
  const balances = useBalances()
  const { state, run, busy } = useTransaction()
  const shares = parseAmount(text, 18)

  const quotes = useReadContracts({
    allowFailure: false,
    contracts: mintAmounts(shares ?? 0n, UNITS).map(
      (amount, i) =>
        ({
          chainId: baseSepolia.id,
          address: UNISWAP.quoter,
          abi: quoterAbi,
          functionName: "quoteExactOutputSingle",
          args: [{ tokenIn: contracts.usdc, tokenOut: contracts.stocks[i], amount, fee: UNISWAP.fee, sqrtPriceLimitX96: 0n }],
        }) as const,
    ),
    query: { enabled: !!shares, refetchInterval: 15_000, retry: 1 },
  })
  const cost = shares && quotes.data ? quotes.data.reduce((sum, q) => sum + q[0], 0n) : undefined
  const max = cost && addSlippage(cost)

  const problem = !shares
    ? "Enter how many baskets you want."
    : quotes.isError
      ? "No price right now. The amount may be too big, or a stock may be paused."
      : !max || !balances.data
        ? balances.isError
          ? "Your balance can't be read right now."
          : "Getting a price."
        : balances.data.usdc < max
          ? <NotEnough what="test USDC" />
          : undefined

  return (
    <ActionForm
      label="Baskets to mint"
      unit="PUNNET"
      text={text}
      onText={setText}
      available={balances.data && `${formatUsdc(balances.data.usdc)} tUSDC`}
      problem={problem}
      action="Buy with USDC"
      busy={busy}
      state={state}
      done="Done. The basket tokens are in your wallet."
      onSubmit={() =>
        run({
          label: "Buy",
          spender: contracts.zap,
          approvals: [{ token: contracts.usdc, symbol: "tUSDC", amount: max! }],
          call: () => ({
            address: contracts.zap,
            abi: zapAbi,
            functionName: "mintWithUSDC",
            args: [shares!, max!, BigInt(Math.floor(Date.now() / 1000) + DEADLINE_SECONDS), address!],
          }),
        })
      }
    >
      <Row label="Cost now">{cost ? `${formatUsdc(cost)} tUSDC` : "-"}</Row>
      <Row label="Most you can pay">{max ? `${formatUsdc(max)} tUSDC` : "-"}</Row>
      <p className="pt-3 text-sm text-muted">The stocks are bought from the test pools. USDC that isn&apos;t spent comes straight back.</p>
    </ActionForm>
  )
}

export function MintInKind({ contracts }: { contracts: Deployment }) {
  const [text, setText] = useState("1")
  const { address } = useAccount()
  const balances = useBalances()
  const { state, run, busy } = useTransaction()
  const shares = parseAmount(text, 18)
  const amounts = shares ? mintAmounts(shares, UNITS) : undefined
  const stocks = testTokens.slice(1)
  const missing = amounts && balances.data && stocks.find((_, i) => balances.data!.stocks[i] < amounts[i])

  const problem = !shares
    ? "Enter how many baskets you want."
    : !balances.data
      ? balances.isError
        ? "Your balances can't be read right now."
        : "Reading your balances."
      : missing
        ? <NotEnough what={missing.symbol} />
        : undefined

  return (
    <ActionForm
      label="Baskets to mint"
      unit="PUNNET"
      text={text}
      onText={setText}
      problem={problem}
      action="Swap your stocks for a token"
      busy={busy}
      state={state}
      done="Done. The basket tokens are in your wallet."
      onSubmit={() =>
        run({
          label: "Buy",
          spender: contracts.basket,
          approvals: stocks.map((s, i) => ({ token: s.address, symbol: s.symbol, amount: amounts![i] })),
          call: () => ({ address: contracts.basket, abi: basketAbi, functionName: "mintInKind", args: [shares!, address!] }),
        })
      }
    >
      {stocks.map((s, i) => (
        <Row key={s.address} label={s.symbol}>
          {amounts ? formatAmount(amounts[i], 8, 8) : "-"}
          <span className="block text-sm font-normal text-muted">
            You have {balances.data ? formatAmount(balances.data.stocks[i], 8) : "-"}
          </span>
        </Row>
      ))}
    </ActionForm>
  )
}
