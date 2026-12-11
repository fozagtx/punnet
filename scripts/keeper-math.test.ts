import { expect, test } from "bun:test"

import { priceGap, targetSqrtPrice } from "./keeper-math"

test("same order keeps the price, other order inverts it", () => {
  const mainnet = 70003632404952128687046015560n
  expect(targetSqrtPrice(mainnet, true)).toBe(mainnet)
  const flipped = targetSqrtPrice(mainnet, false)
  expect((Number(flipped) / 2 ** 96) * (Number(mainnet) / 2 ** 96)).toBeCloseTo(1, 10)
  expect(targetSqrtPrice(flipped, false) - mainnet < 10n).toBe(true)
})

test("gap is measured on price, not on its square root", () => {
  expect(priceGap(100n, 110n)).toBeCloseTo(0.21, 10)
  expect(priceGap(100n, 100n)).toBe(0)
})
