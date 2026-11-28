/** A message's text exactly as it will be sent, line breaks kept. */
export function MessageText({ subject, body }: { subject: string; body: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border bg-background px-4 py-3.5">
      <p className="font-semibold">{subject}</p>
      <p className="max-w-[70ch] text-[0.9375rem] leading-relaxed break-words whitespace-pre-wrap">
        {body}
      </p>
    </div>
  )
}
