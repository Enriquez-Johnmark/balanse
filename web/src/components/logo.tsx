import { cn } from "@/lib/utils"

/** Balanse's name beside two level lines: a balance settled. It sits on the
 *  aubergine shell, so the mark is apricot. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-bold tracking-tight", className)}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className="size-7">
        <rect width="32" height="32" rx="9" className="fill-sidebar-primary" />
        <path
          d="M9 12h14M9 20h14"
          fill="none"
          strokeWidth="3.2"
          strokeLinecap="round"
          className="stroke-sidebar"
        />
      </svg>
      Balanse
    </span>
  )
}
