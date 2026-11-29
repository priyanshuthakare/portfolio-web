"use client"

import type { Route } from "next"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import type { CustomSection as CustomSectionType } from "@/features/portfolio/types/portfolio-content"

import { SectionDivider } from "./manas-layout"
import { useManasTheme } from "./theme-provider"

export function CustomSection({ section }: { section: CustomSectionType }) {
  const { playBlip } = useManasTheme()

  if (!section.visible) return null

  const paragraphs = (section.body ?? "").split("\n\n").filter(Boolean)

  return (
    <section id={section.id} className="mt-12">
      <SectionDivider />
      <h2 className="manas-section-title mt-6 mb-6">{section.title}</h2>

      {section.kind === "prose" && (
        <div>
          <div
            className="max-w-[65ch] space-y-4 text-base leading-relaxed sm:text-lg"
            style={{ color: "var(--manas-text)" }}
          >
            {paragraphs.map((p, idx) => (
              <p key={idx} style={{ whiteSpace: "pre-line" }}>
                {p}
              </p>
            ))}
          </div>
          {section.linkLabel && section.linkUrl && (
            <div className="mt-4">
              {section.linkUrl.startsWith("/") ? (
                <Link
                  href={section.linkUrl as Route}
                  className="manas-text-link"
                  onMouseEnter={playBlip}
                >
                  {section.linkLabel} <ArrowUpRight size={15} aria-hidden />
                </Link>
              ) : (
                <a
                  href={section.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="manas-text-link"
                  onMouseEnter={playBlip}
                >
                  {section.linkLabel} <ArrowUpRight size={15} aria-hidden />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {section.kind === "list" && (
        <div className="space-y-4">
          {(section.items ?? []).map((item) => (
            <div
              key={item.id}
              className="rounded-lg p-4"
              style={{
                background:
                  "color-mix(in srgb, var(--manas-border) 45%, transparent)",
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-bold underline-offset-4 hover:underline"
                        style={{ color: "var(--manas-text)" }}
                        onMouseEnter={playBlip}
                      >
                        {item.title}
                        <ArrowUpRight size={14} aria-hidden />
                      </a>
                    ) : (
                      <h3
                        className="text-sm font-bold"
                        style={{ color: "var(--manas-text)" }}
                      >
                        {item.title}
                      </h3>
                    )}
                    {item.badge && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px]"
                        style={{
                          border: "1px solid var(--manas-border)",
                          color: "var(--manas-muted)",
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  {item.subtitle && (
                    <p
                      className="mt-0.5 text-[13px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      {item.subtitle}
                    </p>
                  )}
                </div>
                {item.period && (
                  <span
                    className="shrink-0 text-[13px]"
                    style={{ color: "var(--manas-muted)" }}
                  >
                    {item.period}
                  </span>
                )}
              </div>
              {item.description && (
                <p
                  className="mt-2 text-[15px] leading-relaxed"
                  style={{ color: "var(--manas-text)", whiteSpace: "pre-line" }}
                >
                  {item.description}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {section.kind === "pills" && (
        <div className="flex flex-wrap gap-2">
          {(section.pills ?? []).map((pill) =>
            pill.href ? (
              <a
                key={pill.id}
                href={pill.href}
                target="_blank"
                rel="noopener noreferrer"
                className="manas-pill"
                onMouseEnter={playBlip}
              >
                {pill.label}
              </a>
            ) : (
              <span key={pill.id} className="manas-pill">
                {pill.label}
              </span>
            )
          )}
        </div>
      )}
    </section>
  )
}
