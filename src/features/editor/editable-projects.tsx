"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"

import type {
  PortfolioContent,
  PortfolioProject,
} from "@/features/portfolio/types/portfolio-content"

import {
  moveArrayItem,
  slugifyUnique,
  uploadEditorImage,
} from "./editor-helpers"
import { InlineText, InlineTextarea, SectionFrame } from "./inline-fields"

const PROJECT_STATUSES: Array<PortfolioProject["status"] | ""> = [
  "Live",
  "Beta",
  "Prototype",
  "Open Source",
  "",
]

export function EditableProjects({
  section,
  projects,
  onChangeSection,
  onChangeProjects,
  onMoveUp,
  onMoveDown,
}: {
  section: PortfolioContent["projectsSection"]
  projects: PortfolioProject[]
  onChangeSection: (next: PortfolioContent["projectsSection"]) => void
  onChangeProjects: (next: PortfolioProject[]) => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}) {
  const [showAllInEditor, setShowAllInEditor] = useState(true)
  const [drawerProjectId, setDrawerProjectId] = useState<string | null>(null)
  const [imageEditorId, setImageEditorId] = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [newSkillInput, setNewSkillInput] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const visibleProjects = showAllInEditor
    ? projects
    : projects.slice(0, section.featuredCount)

  const drawerProject = projects.find((p) => p.id === drawerProjectId) ?? null

  function updateProject(id: string, patch: Partial<PortfolioProject>) {
    onChangeProjects(
      projects.map((p) => (p.id === id ? { ...p, ...patch } : p))
    )
  }

  function addProject() {
    const id = slugifyUnique(
      "new-project",
      projects.map((p) => p.id),
      "project"
    )
    const now = new Date()
    const start = `${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()}`
    const nextProject: PortfolioProject = {
      id,
      title: "New Project",
      period: { start },
      link: "https://github.com/priyanshuthakare",
      liveUrl: "",
      repository: "https://github.com/priyanshuthakare",
      summary: "One-line pitch describing what it does and why it matters.",
      status: "Live",
      skills: ["TypeScript", "Next.js"],
      description:
        "Architecture overview and what problem this project solves.\n\nKey metrics, technical trade-offs, and deployment notes.",
    }
    onChangeProjects([nextProject, ...projects])
    setShowAllInEditor(true)
    setDrawerProjectId(id)
    toast.success(
      "Added new project at #1 (featured). Edit details right here."
    )
  }

  function removeProject(id: string) {
    onChangeProjects(projects.filter((p) => p.id !== id))
    if (drawerProjectId === id) setDrawerProjectId(null)
  }

  async function handleImageUpload(project: PortfolioProject, file?: File) {
    if (!file) return
    setUploadingId(project.id)
    try {
      const res = await uploadEditorImage(file, project.id)
      updateProject(project.id, { image: res.url })
      toast.success("Project image uploaded")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Image upload failed."
      )
    } finally {
      setUploadingId(null)
    }
  }

  function addDrawerSkill(project: PortfolioProject) {
    const clean = newSkillInput.trim()
    if (!clean) return
    if (!project.skills.includes(clean)) {
      updateProject(project.id, { skills: [...project.skills, clean] })
    }
    setNewSkillInput("")
  }

  function renameProjectId(project: PortfolioProject, nextRawId: string) {
    const cleaned = nextRawId
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "")
    if (!cleaned) return
    const collision = projects.some(
      (p) => p.id === cleaned && p.id !== project.id
    )
    if (collision) {
      toast.error("Another project already uses that slug.")
      return
    }
    updateProject(project.id, { id: cleaned })
    setDrawerProjectId(cleaned)
  }

  return (
    <SectionFrame
      label="Projects"
      visible={section.visible}
      onToggleVisible={() =>
        onChangeSection({ ...section, visible: !section.visible })
      }
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      extraControls={
        <>
          <label
            className="inline-flex items-center gap-1 rounded px-2 py-1"
            style={{
              border: "1px solid var(--manas-border)",
              background: "var(--manas-bg)",
              color: "var(--manas-text)",
            }}
          >
            <span>Home count:</span>
            <input
              type="number"
              min={1}
              max={24}
              value={section.featuredCount}
              onChange={(e) =>
                onChangeSection({
                  ...section,
                  featuredCount: Math.max(
                    1,
                    Math.min(24, Number(e.target.value) || 1)
                  ),
                })
              }
              className="w-10 bg-transparent text-center outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => setShowAllInEditor((v) => !v)}
            className="rounded px-2 py-1 hover:opacity-80"
            style={{
              border: "1px solid var(--manas-border)",
              background: "var(--manas-bg)",
              color: "var(--manas-text)",
            }}
          >
            {showAllInEditor
              ? `Showing all (${projects.length})`
              : `Showing top ${section.featuredCount}`}
          </button>
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-semibold hover:opacity-85"
            style={{
              background: "var(--manas-text)",
              color: "var(--manas-bg)",
            }}
          >
            <Plus size={12} /> Add Project
          </button>
        </>
      }
    >
      <section
        id="projects"
        aria-labelledby="projects-heading"
        className="manas-project-section !mt-4"
      >
        <div className="manas-section-header">
          <h2 id="projects-heading" className="manas-section-title">
            <InlineText
              value={section.heading}
              onChange={(heading) => onChangeSection({ ...section, heading })}
              ariaLabel="Projects section heading"
            />
          </h2>
          <div className="manas-text-link">
            <InlineText
              value={section.allProjectsLabel}
              onChange={(allProjectsLabel) =>
                onChangeSection({ ...section, allProjectsLabel })
              }
              ariaLabel="All projects link label"
            />
            <ArrowRight size={16} aria-hidden />
          </div>
        </div>

        <div className="manas-project-grid">
          {visibleProjects.map((project, index) => {
            const featured = index === 0
            const inHomeSlice = index < section.featuredCount

            return (
              <article
                key={project.id}
                className={
                  featured
                    ? "manas-project manas-project-featured relative -m-2 rounded-xl p-2"
                    : "manas-project relative -m-2 rounded-xl p-2"
                }
                style={{
                  border: "1px dashed var(--manas-border)",
                }}
              >
                {/* Card image area */}
                <div className="relative">
                  {project.image ? (
                    <div className="manas-project-preview">
                      <Image
                        unoptimized={project.image.startsWith("http")}
                        src={project.image}
                        alt={`${project.title} preview`}
                        fill
                        sizes="(min-width: 900px) 440px, (min-width: 640px) 45vw, 90vw"
                        className="object-cover"
                        style={{
                          objectPosition: project.imagePosition ?? "center",
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      className="manas-project-preview flex items-center justify-center font-mono text-xs"
                      style={{
                        border: "1px dashed var(--manas-rails)",
                        color: "var(--manas-muted)",
                      }}
                    >
                      No preview image
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setImageEditorId(
                        imageEditorId === project.id ? null : project.id
                      )
                    }
                    className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-mono text-[11px] shadow-sm backdrop-blur-sm hover:opacity-90"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background:
                        "color-mix(in srgb, var(--manas-bg) 90%, transparent)",
                      color: "var(--manas-text)",
                    }}
                  >
                    <ImagePlus size={12} />
                    Image
                  </button>

                  {imageEditorId === project.id && (
                    <div
                      className="absolute right-2 bottom-11 z-30 w-72 space-y-2 rounded-lg p-3 shadow-lg"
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
                          Image path or URL
                        </label>
                        <input
                          type="text"
                          value={project.image ?? ""}
                          onChange={(e) =>
                            updateProject(project.id, { image: e.target.value })
                          }
                          placeholder="/projects/demo.png or https://..."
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
                          Crop position (e.g. center, center 46%, top)
                        </label>
                        <input
                          type="text"
                          value={project.imagePosition ?? ""}
                          onChange={(e) =>
                            updateProject(project.id, {
                              imagePosition: e.target.value || undefined,
                            })
                          }
                          placeholder="center"
                          className="w-full rounded px-2 py-1 font-mono text-xs outline-none"
                          style={{
                            border: "1px solid var(--manas-border)",
                            background: "var(--manas-bg)",
                            color: "var(--manas-text)",
                          }}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                          className="hidden"
                          onChange={(e) =>
                            void handleImageUpload(project, e.target.files?.[0])
                          }
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingId === project.id}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-xs"
                          style={{
                            border: "1px solid var(--manas-border)",
                            color: "var(--manas-text)",
                          }}
                        >
                          <Upload size={12} />
                          {uploadingId === project.id
                            ? "Uploading..."
                            : "Upload file"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageEditorId(null)}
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

                {/* Card content */}
                <div className="min-w-0">
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 sm:mt-0">
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status for ${project.title}`}
                        value={project.status ?? ""}
                        onChange={(e) => {
                          const val = e.target.value as
                            | PortfolioProject["status"]
                            | ""
                          updateProject(project.id, {
                            status: val || undefined,
                          })
                        }}
                        className="rounded px-1.5 py-0.5 font-mono text-xs outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                          color: "var(--manas-muted)",
                        }}
                      >
                        {PROJECT_STATUSES.map((status) => (
                          <option key={status || "none"} value={status}>
                            {status || "No status"}
                          </option>
                        ))}
                      </select>

                      <span
                        className="font-mono text-[10px]"
                        style={{ color: "var(--manas-muted)" }}
                      >
                        {index === 0
                          ? "#1 Featured"
                          : inHomeSlice
                            ? `#${index + 1} Home`
                            : `#${index + 1} /projects only`}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() =>
                          onChangeProjects(
                            moveArrayItem(projects, index, index - 1)
                          )
                        }
                        title="Move earlier (up/left)"
                        aria-label={`Move ${project.title} earlier`}
                        className="rounded p-1 disabled:opacity-30"
                        style={{
                          border: "1px solid var(--manas-border)",
                          color: "var(--manas-text)",
                        }}
                      >
                        <ArrowLeft size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={index === projects.length - 1}
                        onClick={() =>
                          onChangeProjects(
                            moveArrayItem(projects, index, index + 1)
                          )
                        }
                        title="Move later (down/right)"
                        aria-label={`Move ${project.title} later`}
                        className="rounded p-1 disabled:opacity-30"
                        style={{
                          border: "1px solid var(--manas-border)",
                          color: "var(--manas-text)",
                        }}
                      >
                        <ArrowRight size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDrawerProjectId(project.id)}
                        title="Edit full details, links, skills, description"
                        aria-label={`Edit details for ${project.title}`}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-[11px]"
                        style={{
                          border: "1px solid var(--manas-border)",
                          color: "var(--manas-text)",
                        }}
                      >
                        <SlidersHorizontal size={12} />
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProject(project.id)}
                        title="Remove project"
                        aria-label={`Remove ${project.title}`}
                        className="rounded p-1 text-red-600"
                        style={{ border: "1px solid var(--manas-border)" }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>

                  <h3 className="manas-project-title mt-2">
                    <InlineText
                      value={project.title}
                      onChange={(title) => updateProject(project.id, { title })}
                      ariaLabel={`Project title ${project.title}`}
                    />
                  </h3>

                  <div className="manas-project-summary">
                    <InlineTextarea
                      value={project.summary}
                      onChange={(summary) =>
                        updateProject(project.id, { summary })
                      }
                      ariaLabel={`Project summary for ${project.title}`}
                      rows={2}
                    />
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Slide-over detail drawer for links, period, skills, full prose */}
      {drawerProject && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
          onClick={() => setDrawerProjectId(null)}
        >
          <div
            className="h-full w-full max-w-lg overflow-y-auto p-6 shadow-2xl"
            style={{
              borderLeft: "1px solid var(--manas-border)",
              background: "var(--manas-bg)",
              color: "var(--manas-text)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between gap-4 border-b pb-4"
              style={{ borderColor: "var(--manas-border)" }}
            >
              <div>
                <p
                  className="font-mono text-[11px] uppercase"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Project detail page (/projects/{drawerProject.id})
                </p>
                <h3 className="text-lg font-semibold">{drawerProject.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerProjectId(null)}
                aria-label="Close project details drawer"
                className="rounded-md p-2"
                style={{ border: "1px solid var(--manas-border)" }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    className="mb-1 block font-mono text-[11px]"
                    style={{ color: "var(--manas-muted)" }}
                  >
                    Slug / ID
                  </label>
                  <input
                    type="text"
                    defaultValue={drawerProject.id}
                    key={drawerProject.id}
                    onBlur={(e) =>
                      renameProjectId(drawerProject, e.target.value)
                    }
                    className="w-full rounded px-2.5 py-1.5 font-mono text-xs outline-none"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      className="mb-1 block font-mono text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      Start (MM.YYYY)
                    </label>
                    <input
                      type="text"
                      value={drawerProject.period.start}
                      onChange={(e) =>
                        updateProject(drawerProject.id, {
                          period: {
                            ...drawerProject.period,
                            start: e.target.value,
                          },
                        })
                      }
                      className="w-full rounded px-2 py-1.5 font-mono text-xs outline-none"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                      }}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-1 block font-mono text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      End (optional)
                    </label>
                    <input
                      type="text"
                      value={drawerProject.period.end ?? ""}
                      onChange={(e) =>
                        updateProject(drawerProject.id, {
                          period: {
                            ...drawerProject.period,
                            end: e.target.value || undefined,
                          },
                        })
                      }
                      placeholder="Present"
                      className="w-full rounded px-2 py-1.5 font-mono text-xs outline-none"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                      }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  className="mb-1 block font-mono text-[11px]"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Primary link (used in llms.txt &amp; fallback)
                </label>
                <input
                  type="text"
                  value={drawerProject.link}
                  onChange={(e) =>
                    updateProject(drawerProject.id, { link: e.target.value })
                  }
                  className="w-full rounded px-2.5 py-1.5 font-mono text-xs outline-none"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                  }}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    className="mb-1 block font-mono text-[11px]"
                    style={{ color: "var(--manas-muted)" }}
                  >
                    Live site URL
                  </label>
                  <input
                    type="text"
                    value={drawerProject.liveUrl ?? ""}
                    onChange={(e) =>
                      updateProject(drawerProject.id, {
                        liveUrl: e.target.value || undefined,
                      })
                    }
                    placeholder="https://..."
                    className="w-full rounded px-2.5 py-1.5 font-mono text-xs outline-none"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  />
                </div>
                <div>
                  <label
                    className="mb-1 block font-mono text-[11px]"
                    style={{ color: "var(--manas-muted)" }}
                  >
                    GitHub Repository URL
                  </label>
                  <input
                    type="text"
                    value={drawerProject.repository ?? ""}
                    onChange={(e) =>
                      updateProject(drawerProject.id, {
                        repository: e.target.value || undefined,
                      })
                    }
                    placeholder="https://github.com/..."
                    className="w-full rounded px-2.5 py-1.5 font-mono text-xs outline-none"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  />
                </div>
              </div>

              <div>
                <label
                  className="mb-1 block font-mono text-[11px]"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Write-up / Post URL (optional)
                </label>
                <input
                  type="text"
                  value={drawerProject.postUrl ?? ""}
                  onChange={(e) =>
                    updateProject(drawerProject.id, {
                      postUrl: e.target.value || undefined,
                    })
                  }
                  placeholder="https://..."
                  className="w-full rounded px-2.5 py-1.5 font-mono text-xs outline-none"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                  }}
                />
              </div>

              <div>
                <label
                  className="mb-1 block font-mono text-[11px]"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Skills / Stack tags
                </label>
                <div className="flex flex-wrap gap-1.5 pb-2">
                  {drawerProject.skills.map((skill) => (
                    <span
                      key={skill}
                      className="manas-pill inline-flex items-center gap-1 !py-1 !text-xs"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() =>
                          updateProject(drawerProject.id, {
                            skills: drawerProject.skills.filter(
                              (s) => s !== skill
                            ),
                          })
                        }
                        aria-label={`Remove ${skill}`}
                        className="hover:text-red-600"
                      >
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkillInput}
                    onChange={(e) => setNewSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        addDrawerSkill(drawerProject)
                      }
                    }}
                    placeholder="Add skill tag and press Enter"
                    className="flex-1 rounded px-2.5 py-1.5 font-mono text-xs outline-none"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => addDrawerSkill(drawerProject)}
                    className="rounded px-3 py-1.5 font-mono text-xs"
                    style={{
                      border: "1px solid var(--manas-border)",
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label
                  className="mb-1 block font-mono text-[11px]"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Full case-study description (blank line separates paragraphs)
                </label>
                <textarea
                  rows={8}
                  value={drawerProject.description ?? ""}
                  onChange={(e) =>
                    updateProject(drawerProject.id, {
                      description: e.target.value,
                    })
                  }
                  className="w-full rounded p-2.5 text-sm leading-relaxed outline-none"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                  }}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => removeProject(drawerProject.id)}
                  className="inline-flex items-center gap-1 rounded px-3 py-1.5 font-mono text-xs text-red-600"
                  style={{ border: "1px solid var(--manas-border)" }}
                >
                  <Trash2 size={12} /> Delete project
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerProjectId(null)}
                  className="manas-btn manas-btn-dark !min-h-9 !px-4 !text-xs"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </SectionFrame>
  )
}
