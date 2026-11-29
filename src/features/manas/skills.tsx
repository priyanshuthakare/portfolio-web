"use client"

import { SEED_PORTFOLIO_CONTENT } from "@/features/portfolio/data/seed-content"
import { getSkillIcon } from "@/features/portfolio/data/skill-icons"
import type {
  PortfolioContent,
  PortfolioSkill,
} from "@/features/portfolio/types/portfolio-content"

import { SectionDivider } from "./manas-layout"
import { useManasTheme } from "./theme-provider"

export function Skills({
  section = SEED_PORTFOLIO_CONTENT.skillsSection,
  skills = SEED_PORTFOLIO_CONTENT.skills,
}: {
  section?: PortfolioContent["skillsSection"]
  skills?: PortfolioSkill[]
}) {
  const { playBlip } = useManasTheme()

  if (!section.visible) return null

  return (
    <section id="stack" className="mt-12">
      <SectionDivider />
      <h2 className="manas-section-title mt-6 mb-6">{section.heading}</h2>

      <div className="flex flex-wrap gap-2">
        {skills.map((tech) => (
          <a
            key={tech.key}
            href={tech.href}
            target="_blank"
            rel="noopener noreferrer"
            className="manas-pill"
            onMouseEnter={playBlip}
          >
            {getSkillIcon(tech.iconKey ?? tech.key)}
            {tech.title}
          </a>
        ))}
      </div>
    </section>
  )
}
