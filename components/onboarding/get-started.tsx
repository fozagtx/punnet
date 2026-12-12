"use client"

import { Mark } from "@/components/brand/mark"
import { Checklist } from "@/components/onboarding/checklist"
import { YouDidIt } from "@/components/onboarding/you-did-it"
import { useBalances } from "@/lib/use-basket"

/** True once the first read of the wallet's balances has come back. */
export const useAccountLoaded = () => !!useBalances().data

export function GetStarted() {
  const { data } = useBalances()
  if (!data) return null
  const bought = data.basket > 0n
  if (bought) {
    return <YouDidIt art={<Mark className="size-28" berries="#FFFFFF" />} title="You own four top stocks" text="NVIDIA, Apple, Alphabet and Meta are in your wallet, inside one token. You bought them all in one go." href="/app/redeem" cta="See how to swap back" />
  }
  return (
    <Checklist
      steps={[
        { title: "Sign in", text: "You have your own wallet.", done: true },
        { title: "Get free test money", text: "Claim test dollars. It takes one click.", done: data.usdc > 0n, href: "/app/faucet", cta: "Get test money" },
        { title: "Buy your first token", text: "Own four stocks in one buy.", done: false, href: "/app/mint", cta: "Buy a token" },
      ]}
    />
  )
}
