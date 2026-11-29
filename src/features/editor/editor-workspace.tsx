"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Check,
  Download,
  ExternalLink,
  Eye,
  GitCommitHorizontal,
  Lock,
  Pencil,
  Plus,
  Redo2,
  Save,
  Undo2,
  Upload,
} from "lucide-react"
import { toast } from "sonner"

import { CustomSection as CustomSectionView } from "@/features/manas/custom-section"
import { Experiences } from "@/features/manas/experiences"
import { Hero } from "@/features/manas/hero"
import { Projects } from "@/features/manas/projects"
import { Quote } from "@/features/manas/quote"
import { Skills } from "@/features/manas/skills"
import type { EditorCapabilities } from "@/features/portfolio/data/portfolio-store"
import {
  normalizePortfolioContent,
  portfolioContentSchema,
  type CustomSection,
  type PortfolioContent,
} from "@/features/portfolio/types/portfolio-content"

import { EditableCustomSection } from "./editable-custom-section"
import { EditableExperiences } from "./editable-experiences"
import { EditableHero } from "./editable-hero"
import { EditableProjects } from "./editable-projects"
import { EditableQuote } from "./editable-quote"
import { EditableSkills } from "./editable-skills"
import { moveArrayItem, slugifyUnique } from "./editor-helpers"

export function EditorWorkspace({
  initialContent,
  capabilities,
}: {
  initialContent: PortfolioContent
  capabilities: EditorCapabilities
}) {
  const router = useRouter()
  const [savedSnapshot, setSavedSnapshot] = useState<PortfolioContent>(() =>
    normalizePortfolioContent(initialContent)
  )
  const [history, setHistory] = useState<PortfolioContent[]>(() => [
    normalizePortfolioContent(initialContent),
  ])
  const [cursor, setCursor] = useState(0)
  const [previewMode, setPreviewMode] = useState(false)
  const [savingMode, setSavingMode] = useState<null | "auto" | "github">(null)
  const [addSectionOpen, setAddSectionOpen] = useState(false)
  const importInputRef = useRef<HTMLInputElement>(null)
  const lastEditTimeRef = useRef<number>(0)

  const draft = history[cursor]
  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(savedSnapshot),
    [draft, savedSnapshot]
  )

  const updateDraft = useCallback(
    (updater: (prev: PortfolioContent) => PortfolioContent) => {
      const now = Date.now()
      const shouldCoalesce = now - lastEditTimeRef.current < 700
      lastEditTimeRef.current = now

      setHistory((prevHistory) => {
        const current = prevHistory[cursor]
        const next = normalizePortfolioContent(updater(current))

        if (shouldCoalesce && cursor > 0) {
          const updated = prevHistory.slice(0, cursor + 1)
          updated[cursor] = next
          return updated
        }

        const sliced = prevHistory.slice(0, cursor + 1)
        const appended = [...sliced, next]
        if (appended.length > 50) {
          appended.shift()
        }
        setCursor(appended.length - 1)
        return appended
      })
    },
    [cursor]
  )

  const undo = useCallback(() => {
    setCursor((c) => Math.max(0, c - 1))
  }, [])

  const redo = useCallback(() => {
    setCursor((c) => Math.min(history.length - 1, c + 1))
  }, [history.length])

  const saveContent = useCallback(
    async (mode: "auto" | "github") => {
      if (savingMode) return

      const validated = portfolioContentSchema.safeParse(draft)
      if (!validated.success) {
        const first = validated.error.issues[0]
        toast.error(
          first
            ? `${first.path.join(".") || "Field"}: ${first.message}`
            : "Please fix validation errors before saving."
        )
        return
      }

      setSavingMode(mode)
      try {
        const res = await fetch("/api/editor/content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: validated.data, mode }),
        })
        const data = (await res.json()) as {
          ok?: boolean
          content?: PortfolioContent
          savedLocally?: boolean
          committedToGitHub?: boolean
          commitUrl?: string
          error?: string
          issues?: { path: string; message: string }[]
        }

        if (!res.ok || !data.ok) {
          const detail = data.issues?.[0]
            ? `${data.issues[0].path}: ${data.issues[0].message}`
            : data.error
          toast.error(detail || "Failed to save changes.")
          return
        }

        const nextSaved = data.content ?? validated.data
        setSavedSnapshot(nextSaved)
        router.refresh()

        if (data.committedToGitHub && data.savedLocally) {
          toast.success("Saved locally and committed to GitHub.", {
            action: data.commitUrl
              ? {
                  label: "View commit",
                  onClick: () => window.open(data.commitUrl, "_blank"),
                }
              : undefined,
          })
        } else if (data.committedToGitHub) {
          toast.success("Committed to GitHub. Vercel will redeploy shortly.", {
            action: data.commitUrl
              ? {
                  label: "View commit",
                  onClick: () => window.open(data.commitUrl, "_blank"),
                }
              : undefined,
          })
        } else {
          toast.success("Saved to portfolio-content.json.")
        }
      } catch {
        toast.error("Network error while saving.")
      } finally {
        setSavingMode(null)
      }
    },
    [draft, router, savingMode]
  )

  useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (isDirty) {
        e.preventDefault()
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [isDirty])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault()
        void saveContent("auto")
        return
      }

      const target = e.target as HTMLElement | null
      const isTextInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)

      if (
        !isTextInput &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "z"
      ) {
        e.preventDefault()
        if (e.shiftKey) {
          redo()
        } else {
          undo()
        }
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [redo, saveContent, undo])

  function addCustomSection(kind: CustomSection["kind"]) {
    const id = slugifyUnique(
      `section-${kind}`,
      [...draft.sectionOrder, ...draft.customSections.map((s) => s.id)],
      "section"
    )
    const nextSection: CustomSection =
      kind === "prose"
        ? {
            id,
            title: "Now",
            kind: "prose",
            visible: true,
            body: "Share what you are currently exploring, building, or writing about.",
            linkLabel: "",
            linkUrl: "",
          }
        : kind === "list"
          ? {
              id,
              title: "Highlights",
              kind: "list",
              visible: true,
              items: [
                {
                  id: "item-1",
                  title: "Highlight Title",
                  subtitle: "Context or organization",
                  badge: "2026",
                  period: "",
                  url: "",
                  description: "Short note describing the outcome.",
                },
              ],
            }
          : {
              id,
              title: "Links & Notes",
              kind: "pills",
              visible: true,
              pills: [
                {
                  id: "pill-1",
                  label: "Example Resource",
                  href: "https://0xpriyanshu.me",
                },
              ],
            }

    updateDraft((prev) => {
      const quoteIndex = prev.sectionOrder.indexOf("quote")
      const nextOrder = [...prev.sectionOrder]
      if (quoteIndex !== -1) {
        nextOrder.splice(quoteIndex, 0, id)
      } else {
        nextOrder.push(id)
      }
      return {
        ...prev,
        customSections: [...prev.customSections, nextSection],
        sectionOrder: nextOrder,
      }
    })
    setAddSectionOpen(false)
    toast.success(`Added ${kind} section`)
  }

  function moveSection(sectionId: string, direction: -1 | 1) {
    updateDraft((prev) => {
      const idx = prev.sectionOrder.indexOf(sectionId)
      if (idx === -1) return prev
      const targetIdx = idx + direction
      if (targetIdx < 0 || targetIdx >= prev.sectionOrder.length) return prev
      return {
        ...prev,
        sectionOrder: moveArrayItem(prev.sectionOrder, idx, targetIdx),
      }
    })
  }

  function deleteCustomSection(id: string) {
    updateDraft((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((s) => s.id !== id),
      sectionOrder: prev.sectionOrder.filter((sid) => sid !== id),
    }))
  }

  function exportJson() {
    const serialized = `${JSON.stringify(draft, null, 2)}\n`
    const blob = new Blob([serialized], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "portfolio-content.json"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  async function handleImportJson(file?: File) {
    if (!file) return
    try {
      const text = await file.text()
      const parsed = portfolioContentSchema.parse(JSON.parse(text))
      updateDraft(() => parsed)
      toast.success("Imported JSON into editor draft. Save to apply.")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Invalid portfolio JSON file."
      )
    }
  }

  async function lockEditor() {
    await fetch("/api/editor/auth", { method: "DELETE" })
    router.refresh()
  }

  const customMap = new Map(draft.customSections.map((s) => [s.id, s]))

  return (
    <div>
      {/* Sticky Top Editor Control Bar */}
      <div
        className="sticky top-0 z-40 -mx-2 mb-2 rounded-b-xl px-3 py-2.5 backdrop-blur-md sm:-mx-4 sm:px-4"
        style={{
          borderBottom: "1px solid var(--manas-border)",
          borderInline: "1px solid var(--manas-border)",
          background: "color-mix(in srgb, var(--manas-bg) 92%, transparent)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded px-2 py-1 font-semibold"
              style={{
                background: "var(--manas-text)",
                color: "var(--manas-bg)",
              }}
            >
              <Pencil size={12} />
              EDITOR
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded px-2 py-1"
              style={{
                border: "1px solid var(--manas-border)",
                color: isDirty ? "var(--manas-text)" : "var(--manas-muted)",
              }}
            >
              <span
                className="size-2 rounded-full"
                style={{
                  background: isDirty ? "#f59e0b" : "#22c55e",
                }}
              />
              {isDirty ? "Unsaved" : "Saved"}
            </span>
            <button
              type="button"
              disabled={cursor === 0}
              onClick={undo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
              className="rounded p-1.5 disabled:opacity-35"
              style={{ border: "1px solid var(--manas-border)" }}
            >
              <Undo2 size={14} />
            </button>
            <button
              type="button"
              disabled={cursor >= history.length - 1}
              onClick={redo}
              title="Redo (Ctrl+Shift+Z)"
              aria-label="Redo"
              className="rounded p-1.5 disabled:opacity-35"
              style={{ border: "1px solid var(--manas-border)" }}
            >
              <Redo2 size={14} />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPreviewMode((v) => !v)}
              className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 hover:opacity-85"
              style={{
                border: "1px solid var(--manas-border)",
                background: previewMode
                  ? "var(--manas-text)"
                  : "var(--manas-bg)",
                color: previewMode ? "var(--manas-bg)" : "var(--manas-text)",
              }}
            >
              <Eye size={13} />
              {previewMode ? "Editing" : "Preview"}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setAddSectionOpen((v) => !v)}
                className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 hover:opacity-85"
                style={{
                  border: "1px solid var(--manas-border)",
                  background: "var(--manas-bg)",
                  color: "var(--manas-text)",
                }}
              >
                <Plus size={13} /> Add Section
              </button>

              {addSectionOpen && (
                <div
                  className="absolute right-0 z-50 mt-1.5 w-52 space-y-1 rounded-lg p-1.5 shadow-xl"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => addCustomSection("prose")}
                    className="block w-full rounded px-2.5 py-1.5 text-left hover:opacity-75"
                  >
                    <div className="font-semibold">Prose Block</div>
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      Paragraphs + optional link
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => addCustomSection("list")}
                    className="block w-full rounded px-2.5 py-1.5 text-left hover:opacity-75"
                  >
                    <div className="font-semibold">List / Cards</div>
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      Awards, talks, notes, etc.
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => addCustomSection("pills")}
                    className="block w-full rounded px-2.5 py-1.5 text-left hover:opacity-75"
                  >
                    <div className="font-semibold">Pills / Links</div>
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      Tag or bookmark chips
                    </div>
                  </button>
                </div>
              )}
            </div>

            {capabilities.writableFs && (
              <button
                type="button"
                disabled={savingMode !== null}
                onClick={() => void saveContent("auto")}
                className="inline-flex items-center gap-1 rounded px-3 py-1.5 font-semibold hover:opacity-85 disabled:opacity-50"
                style={{
                  background: "var(--manas-text)",
                  color: "var(--manas-bg)",
                }}
              >
                {savingMode === "auto" ? (
                  "Saving..."
                ) : isDirty ? (
                  <>
                    <Save size={13} /> Save
                  </>
                ) : (
                  <>
                    <Check size={13} /> Saved
                  </>
                )}
              </button>
            )}

            {capabilities.githubConfigured && (
              <button
                type="button"
                disabled={savingMode !== null}
                onClick={() => void saveContent("github")}
                title={`Commit directly to ${capabilities.repo} (${capabilities.branch})`}
                className="inline-flex items-center gap-1 rounded px-3 py-1.5 font-semibold hover:opacity-85 disabled:opacity-50"
                style={{
                  border: "1px solid var(--manas-text)",
                  background: capabilities.writableFs
                    ? "var(--manas-bg)"
                    : "var(--manas-text)",
                  color: capabilities.writableFs
                    ? "var(--manas-text)"
                    : "var(--manas-bg)",
                }}
              >
                <GitCommitHorizontal size={13} />
                {savingMode === "github"
                  ? "Committing..."
                  : capabilities.writableFs
                    ? "Publish to GitHub"
                    : "Save & Publish"}
              </button>
            )}

            <button
              type="button"
              onClick={exportJson}
              title="Export portfolio-content.json"
              aria-label="Export JSON"
              className="rounded p-1.5 hover:opacity-80"
              style={{ border: "1px solid var(--manas-border)" }}
            >
              <Download size={14} />
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => void handleImportJson(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Import portfolio-content.json"
              aria-label="Import JSON"
              className="rounded p-1.5 hover:opacity-80"
              style={{ border: "1px solid var(--manas-border)" }}
            >
              <Upload size={14} />
            </button>

            <Link
              href="/"
              target="_blank"
              title="Open live portfolio"
              aria-label="Open live portfolio"
              className="rounded p-1.5 hover:opacity-80"
              style={{ border: "1px solid var(--manas-border)" }}
            >
              <ExternalLink size={14} />
            </Link>

            <button
              type="button"
              onClick={() => void lockEditor()}
              title="Lock editor and sign out"
              aria-label="Lock editor"
              className="rounded p-1.5 hover:opacity-80"
              style={{ border: "1px solid var(--manas-border)" }}
            >
              <Lock size={14} />
            </button>
          </div>
        </div>

        {!capabilities.writableFs && !capabilities.githubConfigured && (
          <p
            className="mt-2 rounded px-2.5 py-1 font-mono text-[11px]"
            style={{
              border: "1px dashed var(--manas-rails)",
              color: "var(--manas-muted)",
            }}
          >
            Read-only filesystem detected and GITHUB_API_TOKEN is not set. Add
            GITHUB_API_TOKEN to save directly to {capabilities.repo}, or use
            Export JSON.
          </p>
        )}
      </div>

      {/* Main Page Canvas: Preview or Inline Editable */}
      {previewMode ? (
        <div>
          <Hero hero={draft.hero} />
          {draft.sectionOrder.map((sectionId) => {
            switch (sectionId) {
              case "projects":
                return (
                  <Projects
                    key="projects"
                    section={draft.projectsSection}
                    projects={draft.projects}
                  />
                )
              case "experiences":
                return (
                  <Experiences
                    key="experiences"
                    section={draft.experiencesSection}
                    experiences={draft.experiences}
                  />
                )
              case "skills":
                return (
                  <Skills
                    key="skills"
                    section={draft.skillsSection}
                    skills={draft.skills}
                  />
                )
              case "quote":
                return <Quote key="quote" quote={draft.quote} />
              default: {
                const custom = customMap.get(sectionId)
                return custom ? (
                  <CustomSectionView key={custom.id} section={custom} />
                ) : null
              }
            }
          })}
        </div>
      ) : (
        <div>
          <EditableHero
            hero={draft.hero}
            onChange={(hero) => updateDraft((prev) => ({ ...prev, hero }))}
          />

          {draft.sectionOrder.map((sectionId, idx) => {
            const onMoveUp =
              idx > 0 ? () => moveSection(sectionId, -1) : undefined
            const onMoveDown =
              idx < draft.sectionOrder.length - 1
                ? () => moveSection(sectionId, 1)
                : undefined

            switch (sectionId) {
              case "projects":
                return (
                  <EditableProjects
                    key="projects"
                    section={draft.projectsSection}
                    projects={draft.projects}
                    onChangeSection={(projectsSection) =>
                      updateDraft((prev) => ({ ...prev, projectsSection }))
                    }
                    onChangeProjects={(projects) =>
                      updateDraft((prev) => ({ ...prev, projects }))
                    }
                    onMoveUp={onMoveUp}
                    onMoveDown={onMoveDown}
                  />
                )
              case "experiences":
                return (
                  <EditableExperiences
                    key="experiences"
                    section={draft.experiencesSection}
                    experiences={draft.experiences}
                    onChangeSection={(experiencesSection) =>
                      updateDraft((prev) => ({ ...prev, experiencesSection }))
                    }
                    onChangeExperiences={(experiences) =>
                      updateDraft((prev) => ({ ...prev, experiences }))
                    }
                    onMoveUp={onMoveUp}
                    onMoveDown={onMoveDown}
                  />
                )
              case "skills":
                return (
                  <EditableSkills
                    key="skills"
                    section={draft.skillsSection}
                    skills={draft.skills}
                    onChangeSection={(skillsSection) =>
                      updateDraft((prev) => ({ ...prev, skillsSection }))
                    }
                    onChangeSkills={(skills) =>
                      updateDraft((prev) => ({ ...prev, skills }))
                    }
                    onMoveUp={onMoveUp}
                    onMoveDown={onMoveDown}
                  />
                )
              case "quote":
                return (
                  <EditableQuote
                    key="quote"
                    quote={draft.quote}
                    onChange={(quote) =>
                      updateDraft((prev) => ({ ...prev, quote }))
                    }
                    onMoveUp={onMoveUp}
                    onMoveDown={onMoveDown}
                  />
                )
              default: {
                const custom = customMap.get(sectionId)
                if (!custom) return null
                return (
                  <EditableCustomSection
                    key={custom.id}
                    section={custom}
                    onChange={(nextSection) =>
                      updateDraft((prev) => ({
                        ...prev,
                        customSections: prev.customSections.map((s) =>
                          s.id === custom.id ? nextSection : s
                        ),
                      }))
                    }
                    onDelete={() => deleteCustomSection(custom.id)}
                    onMoveUp={onMoveUp}
                    onMoveDown={onMoveDown}
                  />
                )
              }
            }
          })}
        </div>
      )}
    </div>
  )
}
