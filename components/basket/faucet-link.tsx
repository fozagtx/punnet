import Link from "next/link"

export function NotEnough({ what }: { what: string }) {
  return (
    <>
      You don&apos;t have enough {what}.{" "}
      <Link href="/app/faucet" className="font-medium text-ink underline underline-offset-4">
        Get test tokens
      </Link>
    </>
  )
}
