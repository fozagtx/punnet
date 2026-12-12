"use client"

import { Notice } from "@/components/basket/notice"
import { Button } from "@/components/ui/button"
import { WalletGate } from "@/components/wallet/wallet-gate"
import { contracts } from "@/lib/contracts"
import { usePausedStocks } from "@/lib/use-basket"
import { confirmNotUsPerson, useNotUsPerson } from "@/lib/residency"

/** Everything that must be true before a wallet action: deployed, not a US person, connected, right network. */
export function ActionGate({ reason, children }: { reason: string; children: React.ReactNode }) {
  const notUsPerson = useNotUsPerson()
  const paused = usePausedStocks()

  if (!contracts) {
    return <Notice title="Not deployed yet">The contracts aren&apos;t on Base Sepolia yet. This page opens when they are.</Notice>
  }
  if (!notUsPerson) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6">
        <p className="font-medium">Before you use your wallet</p>
        <p className="mt-1 max-w-md text-[15px] text-muted">
          Punnet is not for US persons. That means US citizens, US residents, and anyone in the United States.
        </p>
        <Button className="mt-5" onClick={confirmNotUsPerson}>
          I am not a US person
        </Button>
      </div>
    )
  }
  return (
    <WalletGate reason={reason}>
      <div>
        {paused.length > 0 && (
          <Notice title={`${paused.join(", ")} ${paused.length > 1 ? "are" : "is"} paused`} className="mb-4">
            Buying and swapping back wait until every stock in the basket can move again. Your tokens stay yours.
          </Notice>
        )}
        {children}
      </div>
    </WalletGate>
  )
}
