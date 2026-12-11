import { parseAbi, type Address } from "viem"

import basketConfig from "@/deployments/basket.json"
import file from "@/deployments/84532.json"
import { STOCKS } from "@/lib/stock-list"

export type Deployment = {
  /** Test USDC, 6 decimals. */
  usdc: Address
  /** Test stocks and their USDC pools, in the same order as STOCKS. */
  stocks: readonly Address[]
  pools: readonly Address[]
  units: readonly number[]
  basket: Address
  zap: Address
  /** Uniswap V3 basket/USDC pool. */
  basketPool: Address
}

const saved = file as unknown as Deployment & { deployed: boolean }

/** Base Sepolia addresses written by the deploy script. Undefined until the contracts are deployed. */
export const contracts: Deployment | undefined = saved.deployed ? saved : undefined

/** Raw units (8 decimals) of each stock behind one whole basket token, in STOCKS order. Fixed at deployment. */
export const UNITS: readonly number[] = contracts?.units ?? basketConfig.units

/** Uniswap V3 on Base Sepolia. */
export const UNISWAP = {
  router: "0x94cC0AaC535CCDB3C01d6787D6413C739ae12bc4",
  quoter: "0xC5290058841028F1614F3A6F0F5816cAd0df5E27",
  fee: 500,
} as const satisfies { router: Address; quoter: Address; fee: number }

export type Token = { address: Address; symbol: string; name: string; decimals: number; icon?: string }

/** Every test token with a faucet. Empty until deployed. */
export const testTokens: readonly Token[] = contracts
  ? [
      { address: contracts.usdc, symbol: "tUSDC", name: "Test USDC", decimals: 6 },
      ...STOCKS.map((s, i) => ({
        address: contracts.stocks[i],
        symbol: `t${s.symbol}`,
        name: `Test ${s.name}`,
        decimals: 8,
        icon: `/stocks/${s.symbol}.png`,
      })),
    ]
  : []

export const explorer = (kind: "address" | "tx", value: string) => `https://sepolia.basescan.org/${kind}/${value}`

/** Errors that can surface from the stocks while the basket moves them. */
const tokenErrors = [
  "error EnforcedPause()",
  "error ERC20InsufficientBalance(address sender, uint256 balance, uint256 needed)",
  "error ERC20InsufficientAllowance(address spender, uint256 allowance, uint256 needed)",
] as const

export const basketAbi = parseAbi([
  "function mintInKind(uint256 shares, address to)",
  "function redeemInKind(uint256 shares, address to)",
  "function quoteMint(uint256 shares) view returns (uint256[])",
  "function quoteRedeem(uint256 shares) view returns (uint256[])",
  "function totalSupply() view returns (uint256)",
  ...tokenErrors,
])

export const zapAbi = parseAbi([
  "function mintWithUSDC(uint256 shares, uint256 maxUsdcIn, uint256 deadline, address to) returns (uint256 spent)",
  "error Expired()",
  ...tokenErrors,
])

export const tokenAbi = parseAbi([
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function faucet()",
  "function faucetAmount() view returns (uint256)",
  "function nextClaimAt(address) view returns (uint256)",
  "function paused() view returns (bool)",
  "error FaucetCooldown(uint256 availableAt)",
  ...tokenErrors,
])

export const poolAbi = parseAbi([
  "function slot0() view returns (uint160 sqrtPriceX96, int24, uint16, uint16, uint16, uint8, bool)",
])

// The quoter is not marked view on chain, but it only ever runs inside eth_call.
export const quoterAbi = parseAbi([
  "function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) view returns (uint256 amountOut, uint160, uint32, uint256)",
  "function quoteExactOutputSingle((address tokenIn, address tokenOut, uint256 amount, uint24 fee, uint160 sqrtPriceLimitX96)) view returns (uint256 amountIn, uint160, uint32, uint256)",
])

export const routerAbi = parseAbi([
  "function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96)) payable returns (uint256 amountOut)",
  ...tokenErrors,
])
