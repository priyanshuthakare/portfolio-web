"use client"

import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Clapperboard, Globe } from "lucide-react"

import { Icons } from "@/components/icons"
import { PROJECTS } from "@/features/portfolio/data/projects"
import type { Project } from "@/features/portfolio/types/projects"

import { DotGrid, ManasLayout, SectionDivider } from "./manas-layout"
import { useManasTheme } from "./theme-provider"

/** Official sites for stack chips. */
const STACK_URLS: Record<string, string> = {
  React: "https://react.dev",
  "Next.js": "https://nextjs.org",
  Next: "https://nextjs.org",
  TypeScript: "https://www.typescriptlang.org",
  JavaScript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  Python: "https://www.python.org",
  "Node.js": "https://nodejs.org",
  PostgreSQL: "https://www.postgresql.org",
  Prisma: "https://www.prisma.io",
  Docker: "https://www.docker.com",
  Redis: "https://redis.io",
  Supabase: "https://supabase.com",
  Vite: "https://vite.dev",
  Capacitor: "https://capacitorjs.com",
  "Socket.IO": "https://socket.io",
  Gemini: "https://gemini.google.com",
  Tailwind: "https://tailwindcss.com",
  "Tailwind CSS": "https://tailwindcss.com",
  Bun: "https://bun.sh",
  Blockchain: "https://ethereum.org",
  AI: "https://openai.com",
  "Full-Stack": "https://react.dev",
}

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.id === slug)
}

export function ProjectDetail({ project }: { project: Project }) {
  const { playBlip } = useManasTheme()
  const paragraphs = (project.description ?? project.summary).split("\n\n")
  const repository =
    project.repository ??
    (project.link.includes("github.com") ? project.link : undefined)
  const liveUrl =
    project.liveUrl ??
    (!project.link.includes("github.com") ? project.link : undefined)

  return (
    <ManasLayout>
      <Link
        href="/projects"
        className="manas-text-link mt-6"
        onMouseEnter={playBlip}
      >
        <ArrowLeft size={16} aria-hidden /> Back to projects
      </Link>
      <h1 className="manas-section-title mt-8">{project.title}</h1>

      {project.status && (
        <p className="mt-4 text-xs" style={{ color: "var(--manas-muted)" }}>
          {project.status}
        </p>
      )}

      {/* Hero frame */}
      {project.image && (
        <div className="manas-project-preview mt-4">
          <Image
            src={project.image}
            alt={`${project.title} preview`}
            fill
            loading="eager"
            sizes="(min-width: 960px) 848px, 90vw"
            className="object-cover"
            style={{ objectPosition: project.imagePosition ?? "center" }}
          />
        </div>
      )}

      {/* Action buttons */}
      {(repository || liveUrl || project.postUrl) && (
        <div className="mt-5 flex flex-wrap gap-3">
          {repository && (
            <a
              href={repository}
              target="_blank"
              rel="noopener noreferrer"
              className="manas-btn manas-btn-light"
              onMouseEnter={playBlip}
            >
              <Icons.github className="size-4" />
              GitHub
            </a>
          )}
          {liveUrl && (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="manas-btn manas-btn-dark"
              onMouseEnter={playBlip}
            >
              <Globe size={16} aria-hidden />
              Open live site
            </a>
          )}
          {project.postUrl && (
            <a
              href={project.postUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="manas-btn manas-btn-light"
              onMouseEnter={playBlip}
            >
              <Clapperboard size={16} />
              Post
            </a>
          )}
        </div>
      )}

      <SectionDivider className="mt-8" />

      {/* Description */}
      <div
        className="mt-6 max-w-[70ch] space-y-4 text-base leading-relaxed"
        style={{ color: "var(--manas-text)" }}
      >
        {paragraphs.map((p, i) => (
          <p key={i} style={{ whiteSpace: "pre-line" }}>
            {p}
          </p>
        ))}
      </div>

      <SectionDivider className="mt-8" />

      {/* Stack */}
      <h2
        className="mt-6 mb-4 text-xl font-semibold"
        style={{ color: "var(--manas-text)" }}
      >
        Skills and tools
      </h2>
      <div className="flex flex-wrap gap-2">
        {project.skills.map((skill) => {
          const href = STACK_URLS[skill]
          const chip = <span className="manas-pill">{skill}</span>
          return href ? (
            <a
              key={skill}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={playBlip}
            >
              {chip}
            </a>
          ) : (
            <span key={skill}>{chip}</span>
          )
        })}
      </div>

      <SectionDivider className="mt-8" />
      <DotGrid className="mt-8 h-[56px] sm:h-[80px]" />
    </ManasLayout>
  )
}

export function ProjectDetailPage({ slug }: { slug: string }) {
  const project = getProject(slug)
  if (!project) notFound()
  return <ProjectDetail project={project} />
}
