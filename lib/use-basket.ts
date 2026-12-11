"use client"

import { useAccount, useReadContract, useReadContracts } from "wagmi"
import { baseSepolia } from "wagmi/chains"

import { basketPoolPriceUsd } from "@/lib/basket-math"
import { contracts, poolAbi, testTokens, tokenAbi } from "@/lib/contracts"

const chainId = baseSepolia.id

/** Connected wallet's balances on Base Sepolia. `stocks` follows STOCKS order. Undefined until read. */
export function useBalances() {
  const { address } = useAccount()
  const tokens = contracts ? [contracts.basket, contracts.usdc, ...contracts.stocks] : []
  const query = useReadContracts({
    allowFailure: false,
    contracts: tokens.map((token) => ({ chainId, address: token, abi: tokenAbi, functionName: "balanceOf", args: [address!] }) as const),
    query: { enabled: !!contracts && !!address },
  })
  const data = query.data && { basket: query.data[0], usdc: query.data[1], stocks: query.data.slice(2) }
  return { data, isLoading: query.isLoading, isError: query.isError }
}

/** What the Base Sepolia basket/USDC pool charges for one basket, in dollars. Undefined until read. */
export function useBasketPoolPrice() {
  const query = useReadContract({
    chainId,
    address: contracts?.basketPool,
    abi: poolAbi,
    functionName: "slot0",
    query: { enabled: !!contracts, refetchInterval: 30_000 },
  })
  const price = contracts && query.data ? basketPoolPriceUsd(query.data[0], contracts.basket, contracts.usdc) : undefined
  return { price, isLoading: query.isLoading, isError: query.isError }
}

/** Names of any stocks in the basket that are paused right now. */
export function usePausedStocks(): string[] {
  const stocks = testTokens.slice(1)
  const query = useReadContracts({
    allowFailure: false,
    contracts: stocks.map((s) => ({ chainId, address: s.address, abi: tokenAbi, functionName: "paused" }) as const),
    query: { enabled: stocks.length > 0, refetchInterval: 60_000 },
  })
  return stocks.filter((_, i) => query.data?.[i]).map((s) => s.name)
}
