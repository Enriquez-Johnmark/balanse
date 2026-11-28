import { EqualIcon } from "lucide-react"

import type { Ladder, Rung } from "@/lib/tone-ladder"
import { cn } from "@/lib/utils"

/** Each step's riser: taller and firmer in colour as the tone steps up.
 *  On a narrow card the ladder stands upright, a small riser per row. */
const risers: Record<string, { height: string; fill: string; hint: string }> = {
  heads_up: { height: "h-2", fill: "bg-tone-courtesy", hint: "bg-tone-courtesy/30" },
  first: { height: "h-3.5", fill: "bg-tone-friendly", hint: "bg-tone-friendly/30" },
  second: { height: "h-5", fill: "bg-tone-polite", hint: "bg-tone-polite/25" },
  third: { height: "h-6.5", fill: "bg-tone-firm", hint: "bg-tone-firm/20" },
}

/** Balanse's signature: a Debtor's reminders as a short ladder from
 *  friendly to firm, the current step marked, ending where reminders stop
 *  when the Debtor replies or pays. */
export function ToneLadder({ ladder }: { ladder: Ladder }) {
  return (
    <div className="@container">
      <ol
        aria-label="Reminder steps, friendly to firm"
        className="grid gap-x-3 gap-y-3 @xl:auto-cols-fr @xl:grid-flow-col"
      >
        {ladder.rungs.map((rung) => (
          <LadderRung key={rung.step} rung={rung} />
        ))}
        <li
          aria-current={ladder.end.isReached ? "step" : undefined}
          className="flex items-start gap-3 @xl:flex-col @xl:gap-0"
        >
          <span className="flex h-6.5 w-6 shrink-0 items-end @xl:w-full">
            <span
              className={cn(
                "flex size-6 items-center justify-center rounded-full border transition-colors duration-200",
                ladder.end.isReached
                  ? "border-transparent bg-apricot text-apricot-foreground ring-2 ring-ring ring-offset-2 ring-offset-card"
                  : "border-dashed border-input text-muted-foreground"
              )}
            >
              <EqualIcon aria-hidden="true" className="size-3.5" />
            </span>
          </span>
          <span className="flex min-w-0 flex-col gap-0.5 border-border @xl:w-full @xl:border-t @xl:pt-2">
            <span className="text-sm leading-snug font-semibold">Stops when they reply or pay</span>
            <span
              className={cn(
                "text-xs leading-snug",
                ladder.end.isReached ? "font-medium text-foreground" : "text-muted-foreground"
              )}
            >
              {ladder.end.note}
            </span>
          </span>
        </li>
      </ol>
    </div>
  )
}

function LadderRung({ rung }: { rung: Rung }) {
  const riser = risers[rung.step] ?? risers.first
  const isCurrent = rung.state === "waiting" || rung.state === "next"
  return (
    <li
      aria-current={isCurrent ? "step" : undefined}
      className="flex items-start gap-3 @xl:flex-col @xl:gap-0"
    >
      {/* The riser's row: upright, the risers stack as a stair; across, they
          stand on one floor line. */}
      <span className="flex h-6.5 w-6 shrink-0 items-end @xl:w-full">
        <span
          className={cn(
            "block w-6 rounded-t-sm transition-colors duration-200 @xl:w-full",
            riser.height,
            rung.state === "sent" || rung.state === "waiting" ? riser.fill : null,
            rung.state === "skipped" || rung.state === "next" ? riser.hint : null,
            rung.state === "later" ? "bg-muted" : null,
            isCurrent ? "ring-2 ring-ring ring-offset-2 ring-offset-card" : null
          )}
        />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5 border-border @xl:w-full @xl:border-t @xl:pt-2">
        <span className="flex flex-wrap items-baseline gap-x-1.5 text-sm leading-snug">
          <span className="font-semibold">{rung.label}</span>
          <span className="text-muted-foreground">{rung.tone}</span>
        </span>
        <span
          className={cn(
            "text-xs leading-snug",
            isCurrent ? "font-medium text-foreground" : "text-muted-foreground"
          )}
        >
          {rung.note}
        </span>
      </span>
    </li>
  )
}
