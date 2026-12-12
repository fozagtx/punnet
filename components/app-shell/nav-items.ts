import { Coins, LayoutDashboard, ShoppingBasket, Undo2, type LucideIcon } from "lucide-react"

export const APP_NAME = "Punnet"

/** Add a page here once its route works. `short` is for the bar on phones. */
export const navItems: { href: string; label: string; short: string; icon: LucideIcon }[] = [
  { href: "/app", label: "Dashboard", short: "Home", icon: LayoutDashboard },
  { href: "/app/mint", label: "Buy", short: "Buy", icon: ShoppingBasket },
  { href: "/app/redeem", label: "Swap back", short: "Swap back", icon: Undo2 },
  { href: "/app/faucet", label: "Free test money", short: "Test money", icon: Coins },
]
