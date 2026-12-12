import { Wordmark } from "@/components/brand/mark"
import { Hero } from "@/components/landing/hero"
import { MotionRoot } from "@/components/landing/motion-root"
import { Nav } from "@/components/landing/nav"
import { getQuotes } from "@/lib/stocks"

const steps = [
  { title: "Buy", body: "Put in $10. It buys about $2.50 of each stock, and you get one token." },
  { title: "Hold or sell", body: "If the four stocks go up, so does your token. Sell it any time, even on Sunday." },
  { title: "Take the stocks", body: "Trade the token in and receive the four stocks inside it." },
]

const promises = [
  { title: "No owner", body: "Nobody can change what is inside, take a fee, or pause redemptions." },
  { title: "No price signer", body: "Minting and redeeming count stocks, so they don't depend on a price feed." },
  { title: "One limit to know", body: "If an issuer pauses a stock, redeeming waits until that stock can move again." },
]

export default async function Page() {
  const quotes = await getQuotes()
  return (
    <MotionRoot>
      <Nav links={[{ href: "#how", label: "How it works" }, { href: "#promises", label: "Who controls it" }]} />
      <main>
        <Hero quotes={quotes} />
        <section id="how" className="mx-auto w-full max-w-[1312px] scroll-mt-8 px-4 py-24 sm:px-6">
          <h2 className="text-5xl font-semibold sm:text-6xl">How it works</h2>
          <dl className="mt-12 grid border-t border-ink md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.title} className="py-8 max-md:border-b max-md:border-border md:pr-10">
                <dt className="font-display text-3xl font-semibold tracking-tight">{s.title}</dt>
                <dd className="mt-3 max-w-sm text-[17px] text-muted">{s.body}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section id="promises" className="mx-auto grid w-full max-w-[1312px] scroll-mt-8 gap-12 px-4 pb-24 sm:px-6 lg:grid-cols-2">
          <h2 className="text-5xl font-semibold sm:text-6xl">No one holds the keys</h2>
          <dl className="divide-y divide-border border-y border-border">
            {promises.map((p) => (
              <div key={p.title} className="py-6">
                <dt className="text-[17px] font-medium">{p.title}</dt>
                <dd className="mt-1 text-[17px] text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <footer className="mx-auto flex w-full max-w-[1312px] flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-8 text-sm text-muted sm:px-6">
        <Wordmark className="text-xl text-ink" />
        <p>Runs on Base Sepolia. Not available to people in the United States. Holding the token gives no shareholder rights.</p>
      </footer>
    </MotionRoot>
  )
}
