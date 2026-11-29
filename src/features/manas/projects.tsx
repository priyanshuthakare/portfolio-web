import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { SEED_PORTFOLIO_CONTENT } from "@/features/portfolio/data/seed-content"
import type {
  PortfolioContent,
  PortfolioProject,
} from "@/features/portfolio/types/portfolio-content"

import { ProjectCard } from "./project-card"

export function Projects({
  section = SEED_PORTFOLIO_CONTENT.projectsSection,
  projects = SEED_PORTFOLIO_CONTENT.projects,
}: {
  section?: PortfolioContent["projectsSection"]
  projects?: PortfolioProject[]
}) {
  if (!section.visible) return null

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="manas-project-section"
    >
      <div className="manas-section-header">
        <h2 id="projects-heading" className="manas-section-title">
          {section.heading}
        </h2>
        <Link href="/projects" className="manas-text-link">
          {section.allProjectsLabel} <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <div className="manas-project-grid">
        {projects.slice(0, section.featuredCount).map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            featured={index === 0}
          />
        ))}
      </div>
    </section>
  )
}
