import { cn } from "@/lib/utils"

/** Punnet's mark: four berries in a little fruit basket, one per stock. */
export function Mark({ className, color, berries }: { className?: string; color?: string; berries?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={cn("inline-block", className)} aria-hidden="true">
      <circle cx="30" cy="36" r="15" fill={berries ?? color ?? "#FFC81E"} />
      <circle cx="70" cy="36" r="15" fill={berries ?? color ?? "#FFC81E"} />
      <circle cx="50" cy="24" r="15" fill={berries ?? color ?? "#FFC81E"} />
      <circle cx="50" cy="43" r="15" fill={berries ?? color ?? "#FFC81E"} />
      <path d="M10 48h80l-9 38a8 8 0 0 1-8 6H27a8 8 0 0 1-8-6z" fill={color ?? "#111110"} />
      <path d="M33 60l3 20M50 60v20M67 60l-3 20" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[0.22em] font-display font-semibold tracking-tight", className)}>
      <Mark className="size-[1.05em]" />
      Punnet
    </span>
  )
}
