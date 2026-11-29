"use client"

import { useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import {
  companyInitials,
  parseExperienceBullets,
} from "@/features/manas/experiences"
import { EXPERIENCE_ICON_OPTIONS } from "@/features/portfolio/data/experience-icons"
import type {
  ExperienceIconKey,
  PortfolioContent,
  PortfolioExperience,
} from "@/features/portfolio/types/portfolio-content"

import { moveArrayItem, slugifyUnique } from "./editor-helpers"
import { InlineText, InlineTextarea, SectionFrame } from "./inline-fields"

function serializeBullets(bullets: string[]): string {
  return bullets.map((b) => `- ${b}`).join("\n")
}

export function EditableExperiences({
  section,
  experiences,
  onChangeSection,
  onChangeExperiences,
  onMoveUp,
  onMoveDown,
}: {
  section: PortfolioContent["experiencesSection"]
  experiences: PortfolioExperience[]
  onChangeSection: (next: PortfolioContent["experiencesSection"]) => void
  onChangeExperiences: (next: PortfolioExperience[]) => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}) {
  const [open, setOpen] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(experiences.map((e) => [e.id, true]))
  )
  const [showHidden, setShowHidden] = useState(true)
  const [editingMetaId, setEditingMetaId] = useState<string | null>(null)

  const displayed = showHidden
    ? experiences
    : experiences.filter((e) => !e.hidden)

  function updateExperience(id: string, patch: Partial<PortfolioExperience>) {
    onChangeExperiences(
      experiences.map((e) => (e.id === id ? { ...e, ...patch } : e))
    )
  }

  function updatePrimaryPosition(
    id: string,
    patch: Partial<PortfolioExperience["positions"][0]>
  ) {
    onChangeExperiences(
      experiences.map((e) => {
        if (e.id !== id) return e
        const [first, ...rest] = e.positions
        if (!first) return e
        return { ...e, positions: [{ ...first, ...patch }, ...rest] }
      })
    )
  }

  function addExperience() {
    const id = slugifyUnique(
      "new-role",
      experiences.map((e) => e.id),
      "experience"
    )
    const now = new Date()
    const start = `${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()}`
    const nextExp: PortfolioExperience = {
      id,
      companyName: "New Company",
      positions: [
        {
          id: "1",
          title: "Role / Title",
          employmentPeriod: { start },
          employmentType: "Full-time",
          iconKey: "code",
          description: "- Describe key impact and shipped systems.",
          skills: ["TypeScript"],
        },
      ],
    }
    onChangeExperiences([nextExp, ...experiences])
    setOpen((prev) => ({ ...prev, [id]: true }))
    toast.success("Added new experience entry.")
  }

  function removeExperience(id: string) {
    onChangeExperiences(experiences.filter((e) => e.id !== id))
    if (editingMetaId === id) setEditingMetaId(null)
  }

  return (
    <SectionFrame
      label="Experiences"
      visible={section.visible}
      onToggleVisible={() =>
        onChangeSection({ ...section, visible: !section.visible })
      }
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      extraControls={
        <>
          <button
            type="button"
            onClick={() => setShowHidden((v) => !v)}
            className="rounded px-2 py-1 hover:opacity-80"
            style={{
              border: "1px solid var(--manas-border)",
              background: "var(--manas-bg)",
              color: "var(--manas-text)",
            }}
          >
            {showHidden ? "Showing hidden" : "Only active"}
          </button>
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-semibold hover:opacity-85"
            style={{
              background: "var(--manas-text)",
              color: "var(--manas-bg)",
            }}
          >
            <Plus size={12} /> Add Experience
          </button>
        </>
      }
    >
      <section className="mt-4">
        <div className="manas-hdivider" />
        <h2 className="manas-section-title mt-6 mb-6">
          <InlineText
            value={section.heading}
            onChange={(heading) => onChangeSection({ ...section, heading })}
            ariaLabel="Experiences section heading"
          />
        </h2>

        <div className="space-y-4">
          {displayed.map((exp) => {
            const index = experiences.findIndex((e) => e.id === exp.id)
            const pos = exp.positions[0]
            if (!pos) return null
            const isOpen = !!open[exp.id]
            const bullets = parseExperienceBullets(pos.description)

            return (
              <div
                key={exp.id}
                className={cn(
                  "relative rounded-lg p-4",
                  exp.hidden && "opacity-55"
                )}
                style={{
                  border: "1px dashed var(--manas-border)",
                  background:
                    "color-mix(in srgb, var(--manas-border) 45%, transparent)",
                }}
              >
                {/* Card actions bar */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span style={{ color: "var(--manas-muted)" }}>
                    {exp.hidden ? "Hidden from homepage" : `#${index + 1}`}
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateExperience(exp.id, { hidden: !exp.hidden })
                      }
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                        color: "var(--manas-text)",
                      }}
                    >
                      {exp.hidden ? <EyeOff size={11} /> : <Eye size={11} />}
                      {exp.hidden ? "Hidden" : "Shown"}
                    </button>
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() =>
                        onChangeExperiences(
                          moveArrayItem(experiences, index, index - 1)
                        )
                      }
                      aria-label={`Move ${exp.companyName} up`}
                      className="rounded p-1 disabled:opacity-30"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                        color: "var(--manas-text)",
                      }}
                    >
                      <ArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      disabled={index === experiences.length - 1}
                      onClick={() =>
                        onChangeExperiences(
                          moveArrayItem(experiences, index, index + 1)
                        )
                      }
                      aria-label={`Move ${exp.companyName} down`}
                      className="rounded p-1 disabled:opacity-30"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                        color: "var(--manas-text)",
                      }}
                    >
                      <ArrowDown size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingMetaId(
                          editingMetaId === exp.id ? null : exp.id
                        )
                      }
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                        color: "var(--manas-text)",
                      }}
                    >
                      <SlidersHorizontal size={11} /> Meta
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      aria-label={`Delete ${exp.companyName}`}
                      className="rounded p-1 text-red-600"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                      }}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>

                {/* Extra meta popover */}
                {editingMetaId === exp.id && (
                  <div
                    className="mb-3 grid grid-cols-1 gap-2 rounded-lg p-3 font-mono text-xs sm:grid-cols-3"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  >
                    <div>
                      <label
                        className="mb-1 block text-[11px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        Company Website
                      </label>
                      <input
                        type="text"
                        value={exp.companyWebsite ?? ""}
                        onChange={(e) =>
                          updateExperience(exp.id, {
                            companyWebsite: e.target.value || undefined,
                          })
                        }
                        placeholder="https://..."
                        className="w-full rounded px-2 py-1 outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                        }}
                      />
                    </div>
                    <div>
                      <label
                        className="mb-1 block text-[11px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        Role Icon
                      </label>
                      <select
                        value={pos.iconKey ?? "code"}
                        onChange={(e) =>
                          updatePrimaryPosition(exp.id, {
                            iconKey: e.target.value as ExperienceIconKey,
                          })
                        }
                        className="w-full rounded px-2 py-1 outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                        }}
                      >
                        {EXPERIENCE_ICON_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        className="mb-1 block text-[11px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        Skills (comma separated)
                      </label>
                      <input
                        type="text"
                        value={(pos.skills ?? []).join(", ")}
                        onChange={(e) =>
                          updatePrimaryPosition(exp.id, {
                            skills: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full rounded px-2 py-1 outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Main experience header row */}
                <div className="flex w-full items-start gap-3 text-left">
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

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-sm font-bold"
                        style={{ color: "var(--manas-text)" }}
                      >
                        <InlineText
                          value={exp.companyName}
                          onChange={(companyName) =>
                            updateExperience(exp.id, { companyName })
                          }
                          ariaLabel={`Company name ${exp.companyName}`}
                        />
                      </span>

                      <span
                        className="rounded-full px-2 py-0.5 text-[11px]"
                        style={{
                          border: "1px solid var(--manas-border)",
                          color: "var(--manas-muted)",
                        }}
                      >
                        <InlineText
                          value={pos.employmentType ?? ""}
                          onChange={(employmentType) =>
                            updatePrimaryPosition(exp.id, {
                              employmentType: employmentType || undefined,
                            })
                          }
                          allowEmpty
                          placeholder="+ type"
                          ariaLabel={`Employment type for ${exp.companyName}`}
                        />
                      </span>
                    </div>

                    <div
                      className="mt-0.5 text-[13px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      <InlineText
                        value={pos.title}
                        onChange={(title) =>
                          updatePrimaryPosition(exp.id, { title })
                        }
                        ariaLabel={`Position title at ${exp.companyName}`}
                      />
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div
                      className="flex items-center justify-end gap-1 font-mono text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      <input
                        type="text"
                        value={pos.employmentPeriod.start}
                        onChange={(e) =>
                          updatePrimaryPosition(exp.id, {
                            employmentPeriod: {
                              ...pos.employmentPeriod,
                              start: e.target.value,
                            },
                          })
                        }
                        aria-label={`Start date for ${exp.companyName}`}
                        className="w-16 rounded px-1 py-0.5 text-center outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                        }}
                      />
                      <span>-</span>
                      <input
                        type="text"
                        value={pos.employmentPeriod.end ?? ""}
                        onChange={(e) =>
                          updatePrimaryPosition(exp.id, {
                            employmentPeriod: {
                              ...pos.employmentPeriod,
                              end: e.target.value || undefined,
                            },
                          })
                        }
                        placeholder="Present"
                        aria-label={`End date for ${exp.companyName}`}
                        className="w-16 rounded px-1 py-0.5 text-center outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setOpen((p) => ({ ...p, [exp.id]: !p[exp.id] }))
                      }
                      aria-expanded={isOpen}
                      aria-label={
                        isOpen ? "Collapse details" : "Expand details"
                      }
                      className="mt-1 ml-auto inline-flex items-center gap-1 text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      <span>{bullets.length} bullets</span>
                      <ChevronDown
                        size={14}
                        className={cn(
                          "transition-transform",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>
                  </div>
                </div>

                {/* Editable bullets */}
                {isOpen && (
                  <div className="mt-3 ml-[52px] space-y-2">
                    <ul
                      className="list-disc space-y-1.5 pl-4 text-[15px]"
                      style={{ color: "var(--manas-text)" }}
                    >
                      {bullets.map((bullet, bIdx) => (
                        <li key={bIdx} className="group/bullet relative pr-6">
                          <InlineTextarea
                            value={bullet}
                            onChange={(nextText) => {
                              const nextBullets = bullets.map((item, i) =>
                                i === bIdx ? nextText : item
                              )
                              updatePrimaryPosition(exp.id, {
                                description: serializeBullets(nextBullets),
                              })
                            }}
                            ariaLabel={`Bullet ${bIdx + 1} for ${exp.companyName}`}
                            rows={1}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const nextBullets = bullets.filter(
                                (_, i) => i !== bIdx
                              )
                              updatePrimaryPosition(exp.id, {
                                description: serializeBullets(nextBullets),
                              })
                            }}
                            aria-label="Remove bullet"
                            className="absolute top-1 right-0 rounded p-0.5 opacity-60 hover:text-red-600 hover:opacity-100"
                            style={{ color: "var(--manas-muted)" }}
                          >
                            <X size={13} />
                          </button>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => {
                        const nextBullets = [
                          ...bullets,
                          "New achievement or responsibility.",
                        ]
                        updatePrimaryPosition(exp.id, {
                          description: serializeBullets(nextBullets),
                        })
                      }}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-xs hover:opacity-80"
                      style={{
                        border: "1px dashed var(--manas-rails)",
                        color: "var(--manas-muted)",
                      }}
                    >
                      <Plus size={12} /> Add bullet
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </SectionFrame>
  )
}
