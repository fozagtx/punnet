import type { Metadata } from "next"
import { Funnel_Display, Inter } from "next/font/google"

import { Web3Provider } from "@/components/web3-provider"

import "./globals.css"

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] })
const funnel = Funnel_Display({ variable: "--font-funnel", subsets: ["latin"], weight: "600" })

export const metadata: Metadata = { title: "Punnet: buy multiple stocks with one token", description: "A small index fund in your crypto wallet: put in $10 and it automatically buys about $2.50 each of NVIDIA, Apple, Alphabet and Meta." }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${funnel.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  )
}
