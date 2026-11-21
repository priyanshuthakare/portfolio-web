import { SectionDivider } from "./manas-layout"

export function Quote() {
  return (
    <figure className="mt-12">
      <SectionDivider />
      <blockquote className="mt-10 max-w-[38ch] font-serif text-2xl leading-snug text-pretty sm:text-3xl">
        “The first principle is that you must not fool yourself &mdash; and you
        are the easiest person to fool”
      </blockquote>
      <figcaption className="mt-4 text-sm text-[var(--manas-muted)]">
        Richard Feynman
      </figcaption>
    </figure>
  )
}
