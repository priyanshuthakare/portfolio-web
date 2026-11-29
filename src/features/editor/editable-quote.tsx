"use client"

import { SectionDivider } from "@/features/manas/manas-layout"
import type { PortfolioContent } from "@/features/portfolio/types/portfolio-content"

import { InlineText, InlineTextarea, SectionFrame } from "./inline-fields"

export function EditableQuote({
  quote,
  onChange,
  onMoveUp,
  onMoveDown,
}: {
  quote: PortfolioContent["quote"]
  onChange: (next: PortfolioContent["quote"]) => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}) {
  return (
    <SectionFrame
      label="Closing Quote"
      visible={quote.visible}
      onToggleVisible={() => onChange({ ...quote, visible: !quote.visible })}
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
    >
      <figure className="mt-4">
        <SectionDivider />
        <blockquote className="mt-10 max-w-[38ch] font-serif text-2xl leading-snug text-pretty sm:text-3xl">
          <InlineTextarea
            value={quote.text}
            onChange={(text) => onChange({ ...quote, text })}
            ariaLabel="Closing quote text"
            rows={3}
          />
        </blockquote>
        <figcaption className="mt-4 text-sm text-[var(--manas-muted)]">
          <InlineText
            value={quote.author}
            onChange={(author) => onChange({ ...quote, author })}
            ariaLabel="Quote author"
          />
        </figcaption>
      </figure>
    </SectionFrame>
  )
}
