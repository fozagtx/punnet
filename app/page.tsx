import { Wordmark } from "@/components/brand/mark"
import { Closing } from "@/components/landing/closing"
import { Example } from "@/components/landing/example"
import { Hero } from "@/components/landing/hero"
import { MotionRoot } from "@/components/landing/motion-root"
import { Nav } from "@/components/landing/nav"
import { getQuotes } from "@/lib/stocks"

const steps = [
  { title: "Put in $10", body: "Punnet splits it across the four stocks for you. One buy, not four." },
  { title: "Watch it move", body: "When the stocks go up, so does your token. When they drop, it drops too." },
  { title: "Leave any time", body: "Sell it for dollars or swap it for the four stocks, even on a Sunday." },
]

const example = [
  { label: "NVIDIA", text: "Up 10%", value: "$2.75" },
  { label: "Apple", text: "No change", value: "$2.50" },
  { label: "Alphabet", text: "No change", value: "$2.50" },
  { label: "Meta", text: "No change", value: "$2.50" },
]

const money = [
  { title: "We can't touch them", body: "Your four stocks are locked behind your token. Nobody can take them out or swap them for something else, including us." },
  { title: "We don't charge a fee", body: "No yearly fee and no fee to leave. You only pay the normal cost of a trade." },
  { title: "The one catch", body: "The company behind a stock token can freeze it. If that happens, you can't swap for the stocks until it is unfrozen." },
]

export default async function Page() {
  const quotes = await getQuotes()
  return (
    <MotionRoot>
      <Nav links={[{ href: "#how", label: "How it works" }, { href: "#money", label: "Your money" }]} />
      <main>
        <Hero quotes={quotes} />
        <section id="how" className="mx-auto w-full max-w-[1312px] scroll-mt-8 px-4 py-24 sm:px-6">
          <h2 className="text-5xl font-semibold sm:text-6xl">Four stocks. One buy.</h2>
          <dl className="mt-12 grid border-t border-ink md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.title} className="py-8 max-md:border-b max-md:border-border md:pr-10">
                <dt className="font-display text-3xl font-semibold tracking-tight">{s.title}</dt>
                <dd className="mt-3 max-w-sm text-[17px] text-muted">{s.body}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Example
          title="One stock jumps. Your token moves with it."
          body="You don't have to guess which of the four wins. You already hold all of them."
          rows={example}
          total={{ text: "Your $10 is now", value: "$10.25" }}
          note="An example to show the sums, not a prediction. Stocks can also fall."
        />
        <section id="money" className="mx-auto grid w-full max-w-[1312px] scroll-mt-8 gap-12 px-4 pb-24 sm:px-6 lg:grid-cols-2">
          <h2 className="text-5xl font-semibold sm:text-6xl">Your stocks stay yours</h2>
          <dl className="divide-y divide-border border-y border-border">
            {money.map((p) => (
              <div key={p.title} className="py-6">
                <dt className="text-[17px] font-medium">{p.title}</dt>
                <dd className="mt-1 text-[17px] text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Closing title="Try it with play money" body="Punnet is on a test network. Grab free test dollars, buy the four stocks and see how it feels." />
      </main>
      <footer className="mx-auto flex w-full max-w-[1312px] flex-wrap items-center justify-between gap-4 border-t border-border px-4 py-8 text-sm text-muted sm:px-6">
        <Wordmark className="text-xl text-ink" />
        <p>Runs on Base Sepolia. Not available to people in the United States. Holding the token gives no shareholder rights.</p>
      </footer>
    </MotionRoot>
  )
}
