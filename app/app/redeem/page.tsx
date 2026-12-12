import type { Metadata } from "next"

import { ActionTabs } from "@/components/basket/action-tabs"
import { Notice } from "@/components/basket/notice"

export const metadata: Metadata = { title: "Swap back | Punnet" }

export default function RedeemPage() {
  return (
    <>
      <h1 className="text-5xl font-semibold sm:text-6xl">Swap back</h1>
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,460px)_1fr]">
        <ActionTabs kind="redeem" />
        <section aria-labelledby="know" className="flex flex-col gap-3">
          <h2 id="know" className="text-xl font-semibold tracking-tight">Good to know</h2>
          <Notice title="Open at any hour">Swapping for stocks needs no price, so nights and weekends work too.</Notice>
          <Notice title="A paused stock makes everyone wait">
            If an issuer pauses one of the four stocks, redeeming waits until it is moving again. You can still sell in the pool.
          </Notice>
          <Notice title="No shareholder rights">Holding the basket token, or the stocks inside it, does not make you a shareholder.</Notice>
        </section>
      </div>
    </>
  )
}
