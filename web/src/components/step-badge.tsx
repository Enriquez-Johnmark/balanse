import { Badge } from "@/components/ui/badge"
import { stepLabel } from "@/lib/labels"
import { steps } from "@/lib/tone-ladder"
import { cn } from "@/lib/utils"

const dots: Record<string, string> = {
  heads_up: "bg-tone-courtesy",
  first: "bg-tone-friendly",
  second: "bg-tone-polite",
  third: "bg-tone-firm",
}

/** A reminder's step and its tone, "Second reminder · Polite", with the
 *  step's colour from the tone ladder. */
export function StepBadge({ step }: { step: string }) {
  const tone = steps.find((entry) => entry.step === step)?.tone
  return (
    <Badge variant="outline" className="gap-1.5">
      <span aria-hidden="true" className={cn("size-2 rounded-full", dots[step] ?? "bg-input")} />
      {stepLabel(step)}
      {tone ? <span className="font-normal text-muted-foreground">· {tone}</span> : null}
    </Badge>
  )
}
