import { Experiences } from "./experiences"
import { Hero } from "./hero"
import { ManasLayout } from "./manas-layout"
import { Projects } from "./projects"
import { Quote } from "./quote"
import { Skills } from "./skills"
import { ManasThemeProvider } from "./theme-provider"

/** Full manasr.dev-style portfolio page. No footer — ends with the quote. */
export function ManasPage() {
  return (
    <ManasThemeProvider>
      <ManasLayout>
        <Hero />
        <Projects />
        <Experiences />
        <Skills />
        <Quote />
      </ManasLayout>
    </ManasThemeProvider>
  )
}
