"use client"

import { ArrowUpRight, LoaderCircle } from "lucide-react"
import { useId } from "react"

import { Cheer } from "@/components/fx/cheer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { explorer } from "@/lib/contracts"
import type { TxState } from "@/lib/use-transaction"

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium tabular-nums">{children}</dd>
    </div>
  )
}

export function TxLink({ hash }: { hash: string }) {
  return (
    <a href={explorer("tx", hash)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 font-medium underline decoration-outline underline-offset-4 hover:decoration-ink">
      View transaction
      <ArrowUpRight className="size-4" aria-hidden="true" />
    </a>
  )
}

/** What the wallet and chain are doing now, read out by screen readers as it changes. */
export function TxStatus({ state, done }: { state: TxState; done: string }) {
  return (
    <div aria-live="polite" className="text-[15px] empty:hidden">
      {state.status === "checking" && <p className="text-muted">Checking.</p>}
      {(state.status === "signing" || state.status === "pending") && (
        <p className="flex items-center gap-2">
          <LoaderCircle className="size-4 flex-none animate-spin motion-reduce:animate-none" aria-hidden="true" />
          <span>
            {state.steps > 1 && `Step ${state.step} of ${state.steps}: `}
            {state.label}. {state.status === "signing" ? "Confirm in your wallet." : "Waiting for Base Sepolia."}
          </span>
        </p>
      )}
      {state.status === "done" && (
        <div>
          <Cheer />
          <p className="font-medium text-green">{done}</p>
          <TxLink hash={state.hash} />
        </div>
      )}
      {state.status === "failed" && (
        <div>
          <p className="text-red">{state.message}</p>
          {state.hash && <TxLink hash={state.hash} />}
        </div>
      )}
    </div>
  )
}

type Props = {
  label: string
  unit: string
  text: string
  onText: (text: string) => void
  /** Fills the field with the whole balance. */
  onMax?: () => void
  available?: string
  /** Why the button can't be pressed yet. */
  problem?: React.ReactNode
  action: string
  onSubmit: () => void
  busy: boolean
  state: TxState
  done: string
  children?: React.ReactNode
}

/** One amount, what it leads to, one button. Shared by every mint, redeem and trade form. */
export function ActionForm({ label, unit, text, onText, onMax, available, problem, action, onSubmit, busy, state, done, children }: Props) {
  const id = useId()
  return (
    <form
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault()
        if (!problem && !busy) onSubmit()
      }}
    >
      <div>
        <div className="mb-2 flex min-h-6 items-center justify-between gap-3">
          <Label htmlFor={id}>{label}</Label>
          {available !== undefined && <span className="text-sm text-muted tabular-nums">You have {available}</span>}
        </div>
        <div className="relative">
          <Input
            id={id}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={text}
            disabled={busy}
            onChange={(e) => onText(e.target.value.replace(",", "."))}
            className="h-14 pr-36 font-display text-2xl tabular-nums"
          />
          <span className="absolute inset-y-0 right-3 flex items-center gap-2 text-sm text-muted">
            {onMax && (
              <Button type="button" variant="neutral" size="sm" onClick={onMax} disabled={busy}>
                Max
              </Button>
            )}
            {unit}
          </span>
        </div>
      </div>
      {children && <dl className="divide-y divide-border text-[15px]">{children}</dl>}
      <div className="flex flex-col gap-3">
        <Button type="submit" size="lg" disabled={!!problem || busy}>
          {action}
        </Button>
        {problem && !busy && <p className="text-[15px] text-muted">{problem}</p>}
        <TxStatus state={state} done={done} />
      </div>
    </form>
  )
}
