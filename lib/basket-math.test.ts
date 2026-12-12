import { expect, test } from "bun:test"

import { basketPoolPriceUsd, basketValueUsd, formatAmount, formatUsdc, mintAmounts, parseAmount, redeemAmounts } from "./basket-math"

const units = [1_950_000, 736_000]

test("mint rounds up and redeem rounds down", () => {
  expect(mintAmounts(1n, units)).toEqual([1n, 1n])
  expect(redeemAmounts(1n, units)).toEqual([0n, 0n])
  expect(mintAmounts(2n * 10n ** 18n, units)).toEqual([3_900_000n, 1_472_000n])
})

test("value is raw units times feed price", () => {
  expect(basketValueUsd(units, [100, 200])).toBeCloseTo(0.0195 * 100 + 0.00736 * 200, 10)
})

test("pool price is the same for either token order", () => {
  const q96 = 2 ** 96
  const basketFirst = BigInt(Math.round(Math.sqrt(10 / 1e12) * q96))
  const usdcFirst = BigInt(Math.round(Math.sqrt(1e12 / 10) * q96))
  expect(basketPoolPriceUsd(basketFirst, "0xa", "0xb")).toBeCloseTo(10, 6)
  expect(basketPoolPriceUsd(usdcFirst, "0xb", "0xa")).toBeCloseTo(10, 6)
})

test("typed amounts", () => {
  expect(parseAmount("1.5", 6)).toBe(1_500_000n)
  expect(parseAmount(".5", 6)).toBe(500_000n)
  for (const bad of ["", ".", "0", "-1", "1e5", "abc", "1.1234567"]) expect(parseAmount(bad, 6)).toBeUndefined()
})

test("shown amounts are cut, not rounded up", () => {
  expect(formatAmount(1_999_999n, 6, 2)).toBe("1.99")
  expect(formatAmount(1_234_000_000n, 6)).toBe("1,234")
  expect(formatAmount(1n, 18)).toBe("<0.0001")
  expect(formatAmount(0n, 18)).toBe("0")
  expect(formatUsdc(10_000_000n)).toBe("10.00")
  expect(formatUsdc(1_234_059_999n)).toBe("1,234.05")
  expect(formatUsdc(1n)).toBe("<0.01")
})
