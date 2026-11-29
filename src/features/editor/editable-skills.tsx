"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Plus, Trash2, X } from "lucide-react"

import { SectionDivider } from "@/features/manas/manas-layout"
import {
  getSkillIcon,
  SKILL_ICON_OPTIONS,
} from "@/features/portfolio/data/skill-icons"
import type {
  PortfolioContent,
  PortfolioSkill,
} from "@/features/portfolio/types/portfolio-content"

import { moveArrayItem, slugifyUnique } from "./editor-helpers"
import { InlineText, SectionFrame } from "./inline-fields"

export function EditableSkills({
  section,
  skills,
  onChangeSection,
  onChangeSkills,
  onMoveUp,
  onMoveDown,
}: {
  section: PortfolioContent["skillsSection"]
  skills: PortfolioSkill[]
  onChangeSection: (next: PortfolioContent["skillsSection"]) => void
  onChangeSkills: (next: PortfolioSkill[]) => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}) {
  const [editingKey, setEditingKey] = useState<string | null>(null)

  function updateSkill(key: string, patch: Partial<PortfolioSkill>) {
    onChangeSkills(skills.map((s) => (s.key === key ? { ...s, ...patch } : s)))
  }

  function addSkill() {
    const key = slugifyUnique(
      "new-skill",
      skills.map((s) => s.key),
      "skill"
    )
    const nextSkill: PortfolioSkill = {
      key,
      title: "New Skill",
      href: "https://developer.mozilla.org",
      iconKey: "code",
      categories: ["Tools"],
    }
    onChangeSkills([...skills, nextSkill])
    setEditingKey(key)
  }

  function removeSkill(key: string) {
    onChangeSkills(skills.filter((s) => s.key !== key))
    if (editingKey === key) setEditingKey(null)
  }

  return (
    <SectionFrame
      label="Skills"
      visible={section.visible}
      onToggleVisible={() =>
        onChangeSection({ ...section, visible: !section.visible })
      }
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      extraControls={
        <button
          type="button"
          onClick={addSkill}
          className="inline-flex items-center gap-1 rounded px-2 py-1 font-semibold hover:opacity-85"
          style={{
            background: "var(--manas-text)",
            color: "var(--manas-bg)",
          }}
        >
          <Plus size={12} /> Add Skill
        </button>
      }
    >
      <section className="mt-4">
        <SectionDivider />
        <h2 className="manas-section-title mt-6 mb-6">
          <InlineText
            value={section.heading}
            onChange={(heading) => onChangeSection({ ...section, heading })}
            ariaLabel="Skills section heading"
          />
        </h2>

        <div className="flex flex-wrap gap-2">
          {skills.map((tech, index) => {
            const isEditing = editingKey === tech.key
            return (
              <div key={tech.key} className="relative">
                <div
                  className="manas-pill group/pill cursor-pointer pr-1.5"
                  style={{
                    borderColor: isEditing
                      ? "var(--manas-text)"
                      : "var(--manas-border)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setEditingKey(isEditing ? null : tech.key)}
                    className="inline-flex items-center gap-1.5"
                    aria-label={`Edit skill ${tech.title}`}
                  >
                    {getSkillIcon(tech.iconKey ?? tech.key)}
                    <span>{tech.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSkill(tech.key)}
                    aria-label={`Remove skill ${tech.title}`}
                    className="ml-0.5 rounded p-0.5 opacity-55 hover:text-red-600 hover:opacity-100"
                  >
                    <X size={12} />
                  </button>
                </div>

                {isEditing && (
                  <div
                    className="absolute top-full left-0 z-30 mt-2 w-72 space-y-2.5 rounded-lg p-3 shadow-xl"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  >
                    <div>
                      <label
                        className="mb-1 block font-mono text-[11px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        Skill title
                      </label>
                      <input
                        type="text"
                        value={tech.title}
                        onChange={(e) =>
                          updateSkill(tech.key, { title: e.target.value })
                        }
                        className="w-full rounded px-2 py-1 text-xs outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                          color: "var(--manas-text)",
                        }}
                      />
                    </div>

                    <div>
                      <label
                        className="mb-1 block font-mono text-[11px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        Docs / Website URL
                      </label>
                      <input
                        type="text"
                        value={tech.href}
                        onChange={(e) =>
                          updateSkill(tech.key, { href: e.target.value })
                        }
                        className="w-full rounded px-2 py-1 font-mono text-xs outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                          color: "var(--manas-text)",
                        }}
                      />
                    </div>

                    <div>
                      <label
                        className="mb-1 block font-mono text-[11px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        Categories (comma separated)
                      </label>
                      <input
                        type="text"
                        value={tech.categories.join(", ")}
                        onChange={(e) =>
                          updateSkill(tech.key, {
                            categories: e.target.value
                              .split(",")
                              .map((c) => c.trim())
                              .filter(Boolean),
                          })
                        }
                        className="w-full rounded px-2 py-1 font-mono text-xs outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                          color: "var(--manas-text)",
                        }}
                      />
                    </div>

                    <div>
                      <label
                        className="mb-1 block font-mono text-[11px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        Icon
                      </label>
                      <div className="grid max-h-28 grid-cols-7 gap-1 overflow-y-auto p-1">
                        {SKILL_ICON_OPTIONS.map((iconKey) => {
                          const selected =
                            (tech.iconKey ?? tech.key) === iconKey
                          return (
                            <button
                              key={iconKey}
                              type="button"
                              onClick={() => updateSkill(tech.key, { iconKey })}
                              title={iconKey}
                              aria-label={`Select icon ${iconKey}`}
                              className="flex size-8 items-center justify-center rounded [&_svg]:size-4"
                              style={{
                                border: selected
                                  ? "2px solid var(--manas-text)"
                                  : "1px solid var(--manas-border)",
                                color: "var(--manas-text)",
                              }}
                            >
                              {getSkillIcon(iconKey)}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() =>
                            onChangeSkills(
                              moveArrayItem(skills, index, index - 1)
                            )
                          }
                          aria-label="Move skill left"
                          className="rounded p-1 disabled:opacity-30"
                          style={{ border: "1px solid var(--manas-border)" }}
                        >
                          <ArrowLeft size={12} />
                        </button>
                        <button
                          type="button"
                          disabled={index === skills.length - 1}
                          onClick={() =>
                            onChangeSkills(
                              moveArrayItem(skills, index, index + 1)
                            )
                          }
                          aria-label="Move skill right"
                          className="rounded p-1 disabled:opacity-30"
                          style={{ border: "1px solid var(--manas-border)" }}
                        >
                          <ArrowRight size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSkill(tech.key)}
                          aria-label="Delete skill"
                          className="rounded p-1 text-red-600"
                          style={{ border: "1px solid var(--manas-border)" }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingKey(null)}
                        className="rounded px-2.5 py-1 font-mono text-xs"
                        style={{
                          background: "var(--manas-text)",
                          color: "var(--manas-bg)",
                        }}
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}

          <button
            type="button"
            onClick={addSkill}
            className="manas-pill !border-dashed hover:opacity-80"
            style={{ color: "var(--manas-muted)" }}
          >
            <Plus size={14} /> Add Skill
          </button>
        </div>
      </section>
    </SectionFrame>
  )
}
