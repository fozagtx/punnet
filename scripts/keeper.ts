/**
 * Keeps the four Base Sepolia test pools at the live Aerodrome prices from Base mainnet.
 * One pass per run. A swap stops exactly at the target price, so running it twice does nothing the second time.
 *
 *   bun scripts/keeper.ts            check and swap
 *   bun scripts/keeper.ts --dry-run  check only, needs no key
 */
import { createPublicClient, createWalletClient, http, maxUint256, parseAbi, type Address, type Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { base, baseSepolia } from "viem/chains"

import { poolAbi, routerAbi, tokenAbi, UNISWAP } from "../lib/contracts"
import { STOCKS } from "../lib/stock-list"
import { priceGap, targetSqrtPrice } from "./keeper-math"

const MIN_MOVE = 0.001 // skip gaps under 0.1%, about what the 0.05% fee and noise are worth
const MAX_USD = 10_000 // most test dollars sold in one swap

const dryRun = process.argv.includes("--dry-run")
const file = process.env.DEPLOYMENT_FILE ?? "84532.json"
const deployment = (await Bun.file(new URL(`../deployments/${file}`, import.meta.url)).json()) as {
  deployed: boolean
  usdc: Address
  stocks: Address[]
  pools: Address[]
}
if (!deployment.deployed) {
  console.error(`deployments/${file} has no contracts yet. Deploy first.`)
  process.exit(1)
}

const mainnet = createPublicClient({ chain: base, transport: http(process.env.BASE_RPC_URL) })
const sepoliaTransport = http(process.env.BASE_SEPOLIA_RPC_URL)
const sepolia = createPublicClient({ chain: baseSepolia, transport: sepoliaTransport })
// Aerodrome's slot0 has one field fewer than Uniswap's.
const aerodromeAbi = parseAbi(["function slot0() view returns (uint160, int24, uint16, uint16, uint16, bool)"])

const key = process.env.KEEPER_PRIVATE_KEY as Hex | undefined
if (!dryRun && !key) {
  console.error("KEEPER_PRIVATE_KEY is not set. Use --dry-run to only check prices.")
  process.exit(1)
}
const account = !dryRun && key ? privateKeyToAccount(key) : undefined
const wallet = account && createWalletClient({ account, chain: baseSepolia, transport: sepoliaTransport })
if (account && (await sepolia.getChainId()) !== baseSepolia.id) throw new Error("BASE_SEPOLIA_RPC_URL is not Base Sepolia")

async function send(request: Parameters<NonNullable<typeof wallet>["writeContract"]>[0]) {
  const hash = await wallet!.writeContract(request)
  const receipt = await sepolia.waitForTransactionReceipt({ hash })
  if (receipt.status !== "success") throw new Error(`Transaction reverted: ${hash}`)
  return hash
}

const [mainnetSlots, testSlots] = await Promise.all([
  mainnet.multicall({ allowFailure: false, contracts: STOCKS.map((s) => ({ address: s.pool, abi: aerodromeAbi, functionName: "slot0" }) as const) }),
  sepolia.multicall({ allowFailure: false, contracts: deployment.pools.map((address) => ({ address, abi: poolAbi, functionName: "slot0" }) as const) }),
])

let failed = false
for (const [i, stock] of STOCKS.entries()) {
  const usdcFirst = deployment.usdc.toLowerCase() < deployment.stocks[i].toLowerCase()
  const current = testSlots[i][0]
  const target = targetSqrtPrice(mainnetSlots[i][0], usdcFirst)
  const gap = priceGap(current, target)
  if (Math.abs(gap) < MIN_MOVE) {
    console.log(`${stock.symbol}: ${(gap * 100).toFixed(3)}% away, skipped`)
    continue
  }
  if (!account) {
    console.log(`${stock.symbol}: ${(gap * 100).toFixed(3)}% away, would swap`)
    continue
  }

  try {
    // Selling token0 pushes the pool price down, selling token1 pushes it up.
    const sellToken0 = target < current
    const sellUsdc = sellToken0 === usdcFirst
    const [tokenIn, tokenOut] = sellUsdc ? [deployment.usdc, deployment.stocks[i]] : [deployment.stocks[i], deployment.usdc]
    const ratio = Number(mainnetSlots[i][0]) / 2 ** 96 // sqrt(raw stock per raw USDC)
    const cap = sellUsdc ? BigInt(MAX_USD) * 1_000_000n : BigInt(Math.floor(MAX_USD * 1e6 * ratio * ratio))

    const [balance, allowance] = await Promise.all([
      sepolia.readContract({ address: tokenIn, abi: tokenAbi, functionName: "balanceOf", args: [account.address] }),
      sepolia.readContract({ address: tokenIn, abi: tokenAbi, functionName: "allowance", args: [account.address, UNISWAP.router] }),
    ])
    const amountIn = balance < cap ? balance : cap
    if (amountIn === 0n) throw new Error(`the keeper has no ${sellUsdc ? "test USDC" : `test ${stock.symbol}`} left`)
    if (allowance < amountIn) {
      await send({ account, chain: baseSepolia, address: tokenIn, abi: tokenAbi, functionName: "approve", args: [UNISWAP.router, maxUint256] })
    }
    // The price limit makes the router take only what is needed to reach the target.
    const hash = await send({
      account,
      chain: baseSepolia,
      address: UNISWAP.router,
      abi: routerAbi,
      functionName: "exactInputSingle",
      args: [{ tokenIn, tokenOut, fee: UNISWAP.fee, recipient: account.address, amountIn, amountOutMinimum: 0n, sqrtPriceLimitX96: target }],
    })
    const [after] = await sepolia.readContract({ address: deployment.pools[i], abi: poolAbi, functionName: "slot0" })
    console.log(`${stock.symbol}: was ${(gap * 100).toFixed(3)}% away, now ${(priceGap(after, target) * 100).toFixed(3)}% (${hash})`)
  } catch (error) {
    failed = true
    console.error(`${stock.symbol}: failed, ${error instanceof Error ? error.message.split("\n")[0] : error}`)
  }
}
process.exit(failed ? 1 : 0)
