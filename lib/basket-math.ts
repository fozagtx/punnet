import { formatUnits, parseUnits } from "viem"

export const ONE_BASKET = 10n ** 18n

/** Stock amounts for a mint. Rounds up, exactly like the contract. */
export function mintAmounts(shares: bigint, units: readonly number[]): bigint[] {
  return units.map((u) => (shares * BigInt(u) + ONE_BASKET - 1n) / ONE_BASKET)
}

/** Stock amounts from a redeem. Rounds down, exactly like the contract. */
export function redeemAmounts(shares: bigint, units: readonly number[]): bigint[] {
  return units.map((u) => (shares * BigInt(u)) / ONE_BASKET)
}

/** Dollar value of one basket. The feeds already include the stock multiplier, so it must not be applied again. */
export function basketValueUsd(units: readonly number[], prices: readonly number[]): number {
  return units.reduce((sum, u, i) => sum + (u / 1e8) * prices[i], 0)
}

/** USDC per basket from a Uniswap V3 basket/USDC pool, whichever token sorts first. */
export function basketPoolPriceUsd(sqrtPriceX96: bigint, basket: string, usdc: string): number {
  const ratio = (Number(sqrtPriceX96) / 2 ** 96) ** 2
  return basket.toLowerCase() < usdc.toLowerCase() ? ratio * 1e12 : 1e12 / ratio
}

/** A typed amount as a bigint, or undefined while it isn't a positive number the token can represent. */
export function parseAmount(text: string, decimals: number): bigint | undefined {
  if (!new RegExp(`^(\\d{1,15}(\\.\\d{0,${decimals}})?|\\.\\d{1,${decimals}})$`).test(text)) return undefined
  const value = parseUnits(text, decimals)
  return value > 0n ? value : undefined
}

/** Cut, never rounded up, so nobody is shown more than they have. */
export function formatAmount(value: bigint, decimals: number, places = 4): string {
  const [whole, fraction = ""] = formatUnits(value, decimals).split(".")
  const cut = fraction.slice(0, places).replace(/0+$/, "")
  if (value > 0n && whole === "0" && !cut) return `<0.${"0".repeat(places - 1)}1`
  return BigInt(whole).toLocaleString("en-US") + (cut && `.${cut}`)
}

/** USDC (6 decimals) with cents always shown, cut to the cent. */
export function formatUsdc(value: bigint): string {
  if (value > 0n && value < 10_000n) return "<0.01"
  return `${(value / 1_000_000n).toLocaleString("en-US")}.${((value / 10_000n) % 100n).toString().padStart(2, "0")}`
}

export const addSlippage = (amount: bigint) => (amount * 101n) / 100n
export const takeSlippage = (amount: bigint) => (amount * 99n) / 100n
