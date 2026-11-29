import { SEED_PORTFOLIO_CONTENT } from "@/features/portfolio/data/seed-content"
import type { PortfolioContent } from "@/features/portfolio/types/portfolio-content"

import { SectionDivider } from "./manas-layout"

export function Quote({
  quote = SEED_PORTFOLIO_CONTENT.quote,
}: {
  quote?: PortfolioContent["quote"]
}) {
  if (!quote.visible) return null

  return (
    <figure className="mt-12">
      <SectionDivider />
      <blockquote className="mt-10 max-w-[38ch] font-serif text-2xl leading-snug text-pretty sm:text-3xl">
        &ldquo;{quote.text}&rdquo;
      </blockquote>
      <figcaption className="mt-4 text-sm text-[var(--manas-muted)]">
        {quote.author}
      </figcaption>
    </figure>
  )
}
