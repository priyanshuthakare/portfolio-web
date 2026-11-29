import type { Metadata } from "next"

import { ProjectDetailPage } from "@/features/manas/project-detail"
import { ManasThemeProvider } from "@/features/manas/theme-provider"
import { readPortfolioContent } from "@/features/portfolio/data/portfolio-store"
import { PROJECTS } from "@/features/portfolio/data/projects"

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const content = await readPortfolioContent()
  const project = content.projects.find((p) => p.id === slug)
  if (!project) return { title: "Project not found" }
  return {
    title: project.title,
    description: project.summary,
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const content = await readPortfolioContent()
  const project = content.projects.find((p) => p.id === slug)

  return (
    <ManasThemeProvider>
      <ProjectDetailPage slug={slug} project={project} />
    </ManasThemeProvider>
  )
}
