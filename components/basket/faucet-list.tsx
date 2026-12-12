"use client"

import { useAccount, useReadContracts } from "wagmi"
import { baseSepolia } from "wagmi/chains"

import { ActionGate } from "@/components/basket/action-gate"
import { TxStatus } from "@/components/basket/action-form"
import { duration, useNow } from "@/components/basket/use-now"
import { Button } from "@/components/ui/button"
import { formatAmount } from "@/lib/basket-math"
import { testTokens, tokenAbi, type Token } from "@/lib/contracts"
import { useTransaction } from "@/lib/use-transaction"

function FaucetRow({ token }: { token: Token }) {
  const { address } = useAccount()
  const now = useNow()
  const { state, run, busy } = useTransaction()
  const contract = { chainId: baseSepolia.id, address: token.address, abi: tokenAbi } as const
  const reads = useReadContracts({
    allowFailure: false,
    contracts: [
      { ...contract, functionName: "faucetAmount" },
      { ...contract, functionName: "nextClaimAt", args: [address!] },
      { ...contract, functionName: "balanceOf", args: [address!] },
    ],
    query: { enabled: !!address },
  })
  const [amount, nextClaimAt, balance] = reads.data ?? []
  const waitFor = nextClaimAt !== undefined && now !== undefined ? Number(nextClaimAt) - now : 0

  return (
    <li className="p-5">
      <div className="flex items-center gap-4">
        {token.icon ? (
          // eslint-disable-next-line @next/next/no-img-element -- local icon
          <img src={token.icon} alt="" className="size-10 rounded-xl" />
        ) : (
          <span className="flex size-10 items-center justify-center rounded-xl bg-tile font-display font-semibold" aria-hidden="true">
            $
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium">{token.name}</p>
          <p className="text-sm text-muted tabular-nums">
            {balance !== undefined ? `You have ${formatAmount(balance, token.decimals, token.decimals === 6 ? 2 : 4)} ${token.symbol}` : reads.isError ? "Can't be read right now" : "Loading"}
          </p>
        </div>
        <Button
          variant="neutral"
          disabled={busy || amount === undefined || waitFor > 0}
          onClick={() => run({ label: `Get ${token.symbol}`, call: () => ({ address: token.address, abi: tokenAbi, functionName: "faucet" }) })}
        >
          {waitFor > 0 ? `In ${duration(waitFor)}` : amount !== undefined ? `Get ${formatAmount(amount, token.decimals)}` : "Get"}
          <span className="sr-only"> {token.symbol}</span>
        </Button>
      </div>
      {state.status !== "idle" && (
        <div className="mt-3">
          <TxStatus state={state} done="Sent to your wallet." />
        </div>
      )}
    </li>
  )
}

export function FaucetList() {
  return (
    <ActionGate reason="Connect a wallet to get test tokens.">
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {testTokens.map((t) => (
          <FaucetRow key={t.address} token={t} />
        ))}
      </ul>
    </ActionGate>
  )
}
