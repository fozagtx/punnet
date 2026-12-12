import type { Metadata } from "next"

import { FaucetList } from "@/components/basket/faucet-list"
import { WhatsReal } from "@/components/basket/whats-real"
import { GetStarted } from "@/components/onboarding/get-started"

export const metadata: Metadata = { title: "Free test money | Punnet" }

export default function FaucetPage() {
  return (
    <>
      <h1 className="text-5xl font-semibold sm:text-6xl">Free test money</h1>
      <p className="mt-4 max-w-xl text-[17px] text-muted">Free, worth nothing, one claim of each per day. {process.env.NEXT_PUBLIC_PRIVY_SPONSOR_GAS !== "true" && " You also need a little Base Sepolia ETH for gas."}</p>
      <GetStarted />
      <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,460px)_1fr]">
        <FaucetList />
        <section aria-labelledby="real">
          <h2 id="real" className="mb-3 text-xl font-semibold tracking-tight">What&apos;s real, what&apos;s test</h2>
          <WhatsReal />
        </section>
      </div>
    </>
  )
}
