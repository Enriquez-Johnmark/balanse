import type { ReactNode } from "react"

import { Logo } from "@/components/logo"

/** A centred column under the logo, on the aubergine shell: the login pages. */
export function CenteredLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 bg-sidebar px-4 py-10 text-sidebar-foreground">
      <Logo className="text-xl" />
      <div className="w-full max-w-sm">{children}</div>
    </div>
  )
}
