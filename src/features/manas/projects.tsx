import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { PROJECTS } from "@/features/portfolio/data/projects"

import { ProjectCard } from "./project-card"

export function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="manas-project-section"
    >
      <div className="manas-section-header">
        <h2 id="projects-heading" className="manas-section-title">
          Selected projects
        </h2>
        <Link href="/projects" className="manas-text-link">
          All projects <ArrowRight size={16} aria-hidden />
        </Link>
      </div>
      <div className="manas-project-grid">
        {PROJECTS.slice(0, 3).map((project, index) => (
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
