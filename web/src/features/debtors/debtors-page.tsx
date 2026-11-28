import { ArrowRightIcon, FileUpIcon, UserPlusIcon } from "lucide-react"
import { Link } from "react-router"

import type { DebtorRow } from "@/api/generated/DebtorRow"
import { DebtorStateBadge } from "@/components/debtor-state-badge"
import { PageHeader } from "@/components/page-header"
import { QueryError } from "@/components/query-error"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDebtors } from "@/features/debtors/queries"
import { formatDate, formatDay } from "@/lib/dates"
import { messageStatusLabel, nextStep } from "@/lib/labels"

export function DebtorsPage() {
  const debtors = useDebtors()
  return (
    <>
      <PageHeader
        title="Debtors"
        description="Clients who owe you, and where their reminders stand."
      >
        <Button variant="outline" render={<Link to="/debtors/import" />} nativeButton={false}>
          <FileUpIcon data-icon="inline-start" />
          Import a spreadsheet
        </Button>
        <Button render={<Link to="/debtors/new" />} nativeButton={false}>
          <UserPlusIcon data-icon="inline-start" />
          Add a Debtor
        </Button>
      </PageHeader>
      {debtors.isPending ? <Skeleton className="h-64" /> : null}
      {debtors.isError ? <QueryError error={debtors.error} /> : null}
      {debtors.data ? <DebtorList debtors={debtors.data} /> : null}
    </>
  )
}

/** States in which the Owner has nothing to do but wait; their next step
 *  is shown quieter than one that asks for the Owner. */
const waiting = new Set(["active", "promised"])

/** What each Debtor owes is counted, never summed (H2); the order is the
 *  API's (H1): those needing action first. */
function DebtorList({ debtors }: { debtors: DebtorRow[] }) {
  if (debtors.length === 0) {
    return (
      <Empty className="border bg-card">
        <EmptyHeader>
          <EmptyTitle>No Debtors yet</EmptyTitle>
          <EmptyDescription>
            Add a client who owes you, then the invoices they haven't paid.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button render={<Link to="/debtors/new" />} nativeButton={false}>
            Add a Debtor
          </Button>
        </EmptyContent>
      </Empty>
    )
  }
  return (
    <Card className="py-0">
      <CardContent className="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Debtor</TableHead>
              <TableHead className="hidden sm:table-cell">Open invoices</TableHead>
              <TableHead className="hidden md:table-cell">Oldest due</TableHead>
              <TableHead className="hidden sm:table-cell">Reminders</TableHead>
              <TableHead className="hidden lg:table-cell">Last message</TableHead>
              <TableHead>Next step</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {debtors.map((debtor) => (
              <TableRow key={debtor.id}>
                <TableCell className="whitespace-normal">
                  <Link
                    to={`/debtors/${debtor.id}`}
                    className="text-[0.9375rem] font-semibold decoration-primary/40 hover:underline"
                  >
                    {debtor.business_name}
                  </Link>
                  <div className="text-xs text-muted-foreground">{debtor.contact_name}</div>
                  {/* On a phone the reminders' state sits under the name. */}
                  <div className="mt-1.5 sm:hidden">
                    <DebtorStateBadge state={debtor.state} />
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{debtor.open_debts}</TableCell>
                <TableCell className="hidden md:table-cell">
                  {debtor.oldest_due ? formatDate(debtor.oldest_due) : "—"}
                </TableCell>
                <TableCell className="hidden whitespace-normal sm:table-cell">
                  <DebtorStateBadge state={debtor.state} />
                  {debtor.promised_until ? (
                    <div className="mt-1 text-xs text-muted-foreground">
                      until {formatDate(debtor.promised_until)}
                    </div>
                  ) : null}
                  {debtor.soft_bounce_at ? (
                    <div className="mt-1 text-xs text-warning">
                      Email bounced for now, {formatDay(debtor.soft_bounce_at)}
                    </div>
                  ) : null}
                </TableCell>
                <TableCell className="hidden whitespace-normal lg:table-cell">
                  {debtor.last_message_status && debtor.last_message_at ? (
                    <>
                      {messageStatusLabel(debtor.last_message_status)}
                      <div className="text-xs text-muted-foreground">
                        {formatDay(debtor.last_message_at)}
                      </div>
                    </>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell className="whitespace-normal">
                  {debtor.drafts_waiting > 0 ? (
                    <Link
                      to="/drafts"
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                    >
                      {nextStep(debtor)}
                      <ArrowRightIcon aria-hidden="true" className="size-3.5" />
                    </Link>
                  ) : (
                    <span className={waiting.has(debtor.state) ? "text-muted-foreground" : ""}>
                      {nextStep(debtor)}
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
