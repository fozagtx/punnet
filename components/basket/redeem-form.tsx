"use client"

import { useState } from "react"
import { formatUnits } from "viem"
import { useAccount } from "wagmi"

import { ActionForm, Row } from "@/components/basket/action-form"
import { formatAmount, parseAmount, redeemAmounts } from "@/lib/basket-math"
import { basketAbi, testTokens, UNITS, type Deployment } from "@/lib/contracts"
import { useBalances } from "@/lib/use-basket"
import { useTransaction } from "@/lib/use-transaction"

export function RedeemForm({ contracts }: { contracts: Deployment }) {
  const [text, setText] = useState("")
  const { address } = useAccount()
  const balances = useBalances()
  const { state, run, busy } = useTransaction()
  const shares = parseAmount(text, 18)
  const amounts = shares ? redeemAmounts(shares, UNITS) : undefined
  const held = balances.data?.basket

  const problem =
    held === undefined
      ? balances.isError
        ? "Your balance can't be read right now."
        : "Reading your balance."
      : held === 0n
        ? "You have no basket tokens to redeem."
        : !shares
          ? "Enter how many baskets to redeem."
          : held < shares
            ? "That is more than you have."
            : undefined

  return (
    <ActionForm
      label="Baskets to redeem"
      unit="PUNNET"
      text={text}
      onText={setText}
      onMax={held ? () => setText(formatUnits(held, 18)) : undefined}
      available={held !== undefined ? formatAmount(held, 18) : undefined}
      problem={problem}
      action="Redeem for stocks"
      busy={busy}
      state={state}
      done="Redeemed. The stocks are in your wallet."
      onSubmit={() =>
        run({
          label: "Redeem",
          call: () => ({ address: contracts.basket, abi: basketAbi, functionName: "redeemInKind", args: [shares!, address!] }),
        })
      }
    >
      {testTokens.slice(1).map((s, i) => (
        <Row key={s.address} label={`You get ${s.symbol}`}>
          {amounts ? formatAmount(amounts[i], 8, 8) : "-"}
        </Row>
      ))}
    </ActionForm>
  )
}
