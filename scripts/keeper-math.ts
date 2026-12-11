const Q192 = 1n << 192n

/** Mainnet pools have USDC as token0. Flip the price when the test pool sorts its tokens the other way. */
export function targetSqrtPrice(mainnetSqrtPrice: bigint, usdcFirst: boolean): bigint {
  return usdcFirst ? mainnetSqrtPrice : Q192 / mainnetSqrtPrice
}

/** How far the target price is from the current one, as a fraction: 0.01 means the pool must move up 1%. */
export function priceGap(current: bigint, target: bigint): number {
  return (Number(target) / Number(current)) ** 2 - 1
}
