import { SEED_PORTFOLIO_CONTENT } from "@/features/portfolio/data/seed-content"
import {
  normalizePortfolioContent,
  type PortfolioContent,
} from "@/features/portfolio/types/portfolio-content"

import { CustomSection } from "./custom-section"
import { Experiences } from "./experiences"
import { Hero } from "./hero"
import { ManasLayout } from "./manas-layout"
import { Projects } from "./projects"
import { Quote } from "./quote"
import { Skills } from "./skills"
import { ManasThemeProvider } from "./theme-provider"

/** Full manasr.dev-style portfolio page. No footer — ends with the quote/sections. */
export function ManasPage({
  content = SEED_PORTFOLIO_CONTENT,
}: {
  content?: PortfolioContent
}) {
  const normalized = normalizePortfolioContent(content)
  const customMap = new Map(normalized.customSections.map((s) => [s.id, s]))

  return (
    <ManasThemeProvider>
      <ManasLayout>
        <Hero hero={normalized.hero} />
        {normalized.sectionOrder.map((sectionId) => {
          switch (sectionId) {
            case "projects":
              return (
                <Projects
                  key="projects"
                  section={normalized.projectsSection}
                  projects={normalized.projects}
                />
              )
            case "experiences":
              return (
                <Experiences
                  key="experiences"
                  section={normalized.experiencesSection}
                  experiences={normalized.experiences}
                />
              )
            case "skills":
              return (
                <Skills
                  key="skills"
                  section={normalized.skillsSection}
                  skills={normalized.skills}
                />
              )
            case "quote":
              return <Quote key="quote" quote={normalized.quote} />
            default: {
              const custom = customMap.get(sectionId)
              return custom ? (
                <CustomSection key={custom.id} section={custom} />
              ) : null
            }
          }
        })}
      </ManasLayout>
    </ManasThemeProvider>
  )
}
