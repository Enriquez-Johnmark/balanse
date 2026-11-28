// The reminder steps as a ladder from friendly to firm (spec: "Tone steps
// up from friendly to polite to firm-but-polite"). Only for showing: the
// API decides when a step is drafted, sent, skipped or stopped; this reads
// what it sent back and never works out a date.

import type { ReminderRow } from "@/api/generated/ReminderRow"
import { formatDay } from "@/lib/dates"
import { debtorStateLabel, messageStatusLabel, stepLabel } from "@/lib/labels"

/** The steps in order, with their tone and their place on the schedule. */
export const steps = [
  { step: "heads_up", tone: "Courtesy", when: "3 days before due" },
  { step: "first", tone: "Friendly", when: "The day after due" },
  { step: "second", tone: "Polite", when: "7 days after due" },
  { step: "third", tone: "Firm but polite", when: "14 days after due" },
] as const

/** sent: done. waiting: drafted, approved or being sent. skipped: expired,
 *  discarded or blocked. next: the step the schedule drafts next. later:
 *  not reached. */
export type RungState = "sent" | "waiting" | "skipped" | "next" | "later"

export type Rung = {
  step: string
  label: string
  tone: string
  state: RungState
  /** What happened to this step, or when it comes. */
  note: string
}

export type Ladder = {
  rungs: Rung[]
  /** "Stops when they reply or pay", and whether reminders have stopped. */
  end: { isReached: boolean; note: string }
}

const rank = new Map<string, number>(steps.map((entry, index) => [entry.step, index]))
const waiting = new Set(["draft", "approved", "sending", "failed"])
const sent = new Set(["sent", "by_hand"])

/** The newest round of reminders, newest first: a step that ranks above
 *  the one after it belongs to an earlier round. */
function newestRound(reminders: ReminderRow[]) {
  const round: ReminderRow[] = []
  for (const reminder of reminders) {
    const place = rank.get(reminder.step)
    if (place === undefined) continue
    const newer = round.at(-1)
    const newerPlace = newer ? (rank.get(newer.step) ?? 0) : Infinity
    if (place > newerPlace) break
    // The same step again is an older try at it.
    if (place < newerPlace) round.push(reminder)
  }
  return round
}

function rungState(reminder: ReminderRow | undefined): RungState {
  if (!reminder) return "later"
  if (sent.has(reminder.status)) return "sent"
  if (waiting.has(reminder.status)) return "waiting"
  return "skipped"
}

function rungNote(reminder: ReminderRow | undefined, when: string) {
  if (!reminder) return when
  if (reminder.status === "sent" && reminder.sent_at) return `Sent ${formatDay(reminder.sent_at)}`
  if (reminder.status === "by_hand" && reminder.sent_at)
    return `Sent by you ${formatDay(reminder.sent_at)}`
  return messageStatusLabel(reminder.status)
}

export function toneLadder(debtor: {
  state: string
  reminders: ReminderRow[]
  debts: { status: string }[]
}): Ladder {
  const round = newestRound(debtor.reminders)
  const byStep = new Map(round.map((reminder) => [reminder.step, reminder]))
  const rungs: Rung[] = steps
    // The heads-up is off unless the Owner turns it on; show it once used.
    .filter((entry) => entry.step !== "heads_up" || byStep.has("heads_up"))
    .map((entry) => {
      const reminder = byStep.get(entry.step)
      return {
        step: entry.step,
        label: stepLabel(entry.step),
        tone: entry.tone,
        state: rungState(reminder),
        note: rungNote(reminder, entry.when),
      }
    })

  const isOwed = debtor.debts.some((debt) => debt.status === "open")
  if (debtor.state !== "active") {
    return { rungs, end: { isReached: true, note: debtorStateLabel(debtor.state) } }
  }
  if (!isOwed) return { rungs, end: { isReached: true, note: "No open invoices" } }

  // While nothing waits for the Owner, the first step not yet reached is next.
  if (!rungs.some((rung) => rung.state === "waiting")) {
    const lastDone = rungs.findLastIndex((rung) => rung.state !== "later")
    const next = rungs[lastDone + 1]
    if (next) {
      next.state = "next"
      next.note = `Next: ${next.note.toLowerCase()}`
    }
  }
  return { rungs, end: { isReached: false, note: "After the third, it's your call" } }
}
