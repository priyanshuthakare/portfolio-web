import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight } from "lucide-react"

import { ManasLayout } from "@/features/manas/manas-layout"
import { ProjectCard } from "@/features/manas/project-card"
import { ManasThemeProvider } from "@/features/manas/theme-provider"
import { readPortfolioContent } from "@/features/portfolio/data/portfolio-store"

export const metadata: Metadata = {
  title: "Projects",
  description: "All projects by Priyanshu Thakare.",
}

export default async function ProjectsPage() {
  const content = await readPortfolioContent()
  const githubHref = content.hero.githubUsername
    ? `https://github.com/${content.hero.githubUsername}`
    : "https://github.com/priyanshuthakare"

  return (
    <ManasThemeProvider>
      <ManasLayout>
        <Link href="/#projects" className="manas-text-link mt-6">
          <ArrowLeft size={16} aria-hidden /> Back to portfolio
        </Link>
        <div className="manas-section-header mt-8">
          <h1 className="manas-section-title">Projects</h1>
          <a
            href={githubHref}
            target="_blank"
            rel="noopener noreferrer"
            className="manas-text-link"
          >
            More on GitHub <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
        <div className="manas-project-grid">
          {content.projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              heading="h2"
              featured={index === 0}
            />
          ))}
        </div>
      </ManasLayout>
    </ManasThemeProvider>
  )
}
