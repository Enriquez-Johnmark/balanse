import { describe, expect, it } from "vitest"

import type { ReminderRow } from "@/api/generated/ReminderRow"
import { toneLadder } from "@/lib/tone-ladder"

function reminder(step: string, status: string, sentAt: string | null = null): ReminderRow {
  return {
    id: `${step}-${status}-${sentAt ?? ""}`,
    step,
    subject: "",
    status,
    drafted_at: "2026-11-02T07:00:00+08:00",
    sent_at: sentAt,
  }
}

const open = [{ status: "open" }]

describe("toneLadder", () => {
  it("climbs friendly, polite, firm, and marks the first step next when nothing is drafted", () => {
    const ladder = toneLadder({ state: "active", reminders: [], debts: open })
    expect(ladder.rungs.map((rung) => [rung.label, rung.tone, rung.state])).toEqual([
      ["First reminder", "Friendly", "next"],
      ["Second reminder", "Polite", "later"],
      ["Third reminder", "Firm but polite", "later"],
    ])
    expect(ladder.end.isReached).toBe(false)
  })

  it("marks a Draft waiting for approval as the current step", () => {
    const ladder = toneLadder({
      state: "active",
      reminders: [reminder("second", "draft"), reminder("first", "sent", "2026-11-02T10:00:00Z")],
      debts: open,
    })
    expect(ladder.rungs.map((rung) => rung.state)).toEqual(["sent", "waiting", "later"])
    expect(ladder.rungs[0].note).toBe("Sent Mon 2 Nov 2026")
    expect(ladder.rungs[1].note).toBe("Waiting for your approval")
  })

  it("shows the heads-up only when one was drafted, and a skipped step in its own words", () => {
    const ladder = toneLadder({
      state: "active",
      reminders: [
        reminder("first", "expired"),
        reminder("heads_up", "sent", "2026-10-28T02:00:00Z"),
      ],
      debts: open,
    })
    expect(ladder.rungs.map((rung) => [rung.step, rung.state])).toEqual([
      ["heads_up", "sent"],
      ["first", "skipped"],
      ["second", "next"],
      ["third", "later"],
    ])
    expect(ladder.rungs[1].note).toBe("Expired unapproved")
  })

  it("reads only the newest round of reminders", () => {
    const ladder = toneLadder({
      state: "active",
      reminders: [
        reminder("first", "draft"),
        reminder("third", "sent", "2026-10-20T02:00:00Z"),
        reminder("second", "sent", "2026-10-13T02:00:00Z"),
        reminder("first", "sent", "2026-10-06T02:00:00Z"),
      ],
      debts: open,
    })
    expect(ladder.rungs.map((rung) => rung.state)).toEqual(["waiting", "later", "later"])
  })

  it("stops at the end when they reply, with no next step", () => {
    const ladder = toneLadder({
      state: "paused",
      reminders: [reminder("first", "sent", "2026-11-02T02:00:00Z")],
      debts: open,
    })
    expect(ladder.rungs.map((rung) => rung.state)).toEqual(["sent", "later", "later"])
    expect(ladder.end).toEqual({ isReached: true, note: "Paused: they replied" })
  })

  it("ends when nothing is owed any more", () => {
    const ladder = toneLadder({
      state: "active",
      reminders: [],
      debts: [{ status: "paid" }],
    })
    expect(ladder.rungs.every((rung) => rung.state === "later")).toBe(true)
    expect(ladder.end).toEqual({ isReached: true, note: "No open invoices" })
  })
})
