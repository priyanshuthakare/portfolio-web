"use client"

import type { Route } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import type { Project } from "@/features/portfolio/types/projects"

import { useManasTheme } from "./theme-provider"

export function ProjectCard({
  project,
  featured = false,
  heading: Heading = "h3",
}: {
  project: Project
  featured?: boolean
  heading?: "h2" | "h3"
}) {
  const { playBlip } = useManasTheme()
  const detailUrl = `/projects/${project.id}` as Route

  return (
    <article
      className={
        featured ? "manas-project manas-project-featured" : "manas-project"
      }
    >
      {project.image && (
        <div className="manas-project-preview">
          <Image
            unoptimized={project.image.startsWith("http")}
            src={project.image}
            alt={`${project.title} preview`}
            fill
            sizes="(min-width: 900px) 440px, (min-width: 640px) 45vw, 90vw"
            className="object-cover"
            style={{ objectPosition: project.imagePosition ?? "center" }}
          />
        </div>
      )}
      <div className="min-w-0">
        {project.status && (
          <p className="manas-project-status">{project.status}</p>
        )}
        <Heading className="manas-project-title">
          <Link href={detailUrl} onMouseEnter={playBlip}>
            {project.title}
          </Link>
        </Heading>
        <p className="manas-project-summary">{project.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-5">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="manas-text-link"
              aria-label={`Open ${project.title} live site`}
              onMouseEnter={playBlip}
            >
              Open live site <ArrowUpRight size={15} aria-hidden />
            </a>
          )}
          <Link
            href={detailUrl}
            className="manas-text-link"
            aria-label={`${project.title} project details`}
            onMouseEnter={playBlip}
          >
            Project details <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  )
}
