"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { SEED_PORTFOLIO_CONTENT } from "@/features/portfolio/data/seed-content"
import type {
  PortfolioContent,
  PortfolioExperience,
} from "@/features/portfolio/types/portfolio-content"

import { SectionDivider } from "./manas-layout"
import { useManasTheme } from "./theme-provider"

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
]

export function formatExperienceDate(raw: string): string {
  const m = raw.match(/^(\d{2})\.(\d{4})$/)
  if (m) {
    const month = MONTH_NAMES[parseInt(m[1], 10) - 1] ?? m[1]
    return `${month}, ${m[2]}`
  }
  return raw
}

export function formatExperiencePeriod(start: string, end?: string): string {
  return `${formatExperienceDate(start)} - ${end ? formatExperienceDate(end) : "Present"}`
}

export function companyInitials(name: string): string {
  return name
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
}

export function parseExperienceBullets(description?: string): string[] {
  if (!description) return []
  return description
    .split("\n")
    .map((l) => l.replace(/^-\s*/, "").trim())
    .filter(Boolean)
}

export function Experiences({
  section = SEED_PORTFOLIO_CONTENT.experiencesSection,
  experiences = SEED_PORTFOLIO_CONTENT.experiences,
}: {
  section?: PortfolioContent["experiencesSection"]
  experiences?: PortfolioExperience[]
}) {
  const { playBlip } = useManasTheme()
  const [open, setOpen] = useState<Record<string, boolean>>({})

  if (!section.visible) return null

  const entries = experiences.filter((e) => !e.hidden)

  return (
    <section id="experience" className="mt-12">
      <SectionDivider />
      <h2 className="manas-section-title mt-6 mb-6">{section.heading}</h2>

      <div className="space-y-4">
        {entries.map((exp) => {
          const pos = exp.positions[0]
          if (!pos) return null
          const isOpen = !!open[exp.id]
          return (
            <div
              key={exp.id}
              className="rounded-lg p-4"
              style={{
                background:
                  "color-mix(in srgb, var(--manas-border) 45%, transparent)",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setOpen((p) => ({ ...p, [exp.id]: !p[exp.id] }))
                  playBlip()
                }}
                onMouseEnter={playBlip}
                className="flex w-full items-start gap-3 text-left"
                aria-expanded={isOpen}
              >
                <span
                  className="flex shrink-0 items-center justify-center rounded-md text-sm font-bold"
                  style={{
                    width: 40,
                    height: 40,
                    border: "1px solid var(--manas-border)",
                    color: "var(--manas-muted)",
                    background: "var(--manas-bg)",
                  }}
                >
                  {companyInitials(exp.companyName)}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-sm font-bold"
                      style={{ color: "var(--manas-text)" }}
                    >
                      {exp.companyName}
                    </span>
                    {pos.employmentType && (
                      <span
                        className="hidden rounded-full px-2 py-0.5 text-[11px] sm:inline-block"
                        style={{
                          border: "1px solid var(--manas-border)",
                          color: "var(--manas-muted)",
                        }}
                      >
                        {pos.employmentType}
                      </span>
                    )}
                  </span>
                  <span
                    className="mt-0.5 block text-[13px]"
                    style={{ color: "var(--manas-muted)" }}
                  >
                    {pos.title}
                  </span>
                </span>

                <span className="max-w-[8.75rem] shrink-0 text-right">
                  <span
                    className="block text-[13px]"
                    style={{ color: "var(--manas-muted)" }}
                  >
                    {formatExperiencePeriod(
                      pos.employmentPeriod.start,
                      pos.employmentPeriod.end
                    )}
                  </span>
                  <ChevronDown
                    size={16}
                    className={cn(
                      "mt-1 ml-auto transition-transform",
                      isOpen && "rotate-180"
                    )}
                    style={{ color: "var(--manas-muted)" }}
                  />
                </span>
              </button>

              {isOpen && (
                <ul
                  className="mt-3 ml-[52px] list-disc space-y-1.5 pl-4 text-[15px]"
                  style={{ color: "var(--manas-text)" }}
                >
                  {parseExperienceBullets(pos.description).map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
