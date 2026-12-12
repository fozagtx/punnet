"use client"

import { ActionGate } from "@/components/basket/action-gate"
import { MintInKind, MintWithUsdc } from "@/components/basket/mint-forms"
import { RedeemForm } from "@/components/basket/redeem-form"
import { SwapForm } from "@/components/basket/swap-form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { contracts, type Deployment } from "@/lib/contracts"

type Tab = { value: string; label: string; about: string; form: React.ComponentType<{ contracts: Deployment }> }

const mintTabs: Tab[] = [
  { value: "usdc", label: "With USDC", about: "The exact stocks are bought for you and turned into basket tokens, in one transaction.", form: MintWithUsdc },
  { value: "stocks", label: "With stocks", about: "Put in the four stocks yourself. This uses no pool and no price.", form: MintInKind },
  { value: "buy", label: "From the pool", about: "Buy basket tokens that already exist. The pool sets the price.", form: ({ contracts }) => <SwapForm contracts={contracts} side="buy" /> },
]

const redeemTabs: Tab[] = [
  { value: "stocks", label: "For stocks", about: "Hand basket tokens back and receive the stocks inside.", form: RedeemForm },
  { value: "sell", label: "For dollars", about: "Sell basket tokens to the pool for test USDC. The pool sets the price.", form: ({ contracts }) => <SwapForm contracts={contracts} side="sell" /> },
]

export function ActionTabs({ kind }: { kind: "mint" | "redeem" }) {
  const tabs = kind === "mint" ? mintTabs : redeemTabs
  return (
    <ActionGate reason={kind === "mint" ? "Sign in to buy a basket token." : "Sign in to swap your basket tokens back."}>
      {contracts && (
        <Tabs defaultValue={tabs[0].value}>
          <TabsList className="w-full">
            {tabs.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="h-full flex-1">
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((t) => (
            <TabsContent key={t.value} value={t.value}>
              <p className="my-4 text-[15px] text-muted">{t.about}</p>
              <t.form contracts={contracts!} />
            </TabsContent>
          ))}
        </Tabs>
      )}
    </ActionGate>
  )
}
