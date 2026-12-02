import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

export function TermsChecklist({
  terms,
  className,
}: {
  terms: string[]
  className?: string
}) {
  return (
    <section
      className={cn(
        "md:rounded-2xl md:border md:bg-card md:p-4 md:shadow-card",
        className
      )}
    >
      <h2 className="mb-3 text-base">Terms &amp; conditions</h2>
      <ul className="space-y-2.5">
        {terms.map((term) => (
          <li key={term} className="flex gap-2 text-sm leading-relaxed">
            <Check
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-success"
            />
            <span>{term}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
