import { Badge } from "@/components/ui/badge"
import { debtorStateLabel } from "@/lib/labels"

/** Each state's colour: apricot for promised and positive, ochre for what
 *  needs the Owner, red for what stopped reminders against their wish. The
 *  words always say it too. */
const variants: Record<string, "secondary" | "success" | "warning" | "destructive" | "outline"> = {
  active: "secondary",
  promised: "success",
  payment_claimed: "success",
  paused: "warning",
  needs_call: "warning",
  disputed: "destructive",
  bounced: "destructive",
  opted_out: "outline",
}

/** Where a Debtor's reminders stand, as a badge. */
export function DebtorStateBadge({ state }: { state: string }) {
  return <Badge variant={variants[state] ?? "outline"}>{debtorStateLabel(state)}</Badge>
}
