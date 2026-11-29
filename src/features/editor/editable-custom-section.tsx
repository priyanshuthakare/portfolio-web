"use client"

import { useState } from "react"
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Link2,
  Plus,
  Trash2,
  X,
} from "lucide-react"

import { SectionDivider } from "@/features/manas/manas-layout"
import type {
  CustomListItem,
  CustomPillItem,
  CustomSection,
} from "@/features/portfolio/types/portfolio-content"

import { moveArrayItem, slugifyUnique } from "./editor-helpers"
import { InlineText, InlineTextarea, SectionFrame } from "./inline-fields"

export function EditableCustomSection({
  section,
  onChange,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  section: CustomSection
  onChange: (next: CustomSection) => void
  onDelete: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
}) {
  const [editingPillId, setEditingPillId] = useState<string | null>(null)
  const [editingUrlItemId, setEditingUrlItemId] = useState<string | null>(null)

  const items = section.items ?? []
  const pills = section.pills ?? []

  function addListItem() {
    const id = slugifyUnique(
      "item",
      items.map((i) => i.id),
      "item"
    )
    const nextItem: CustomListItem = {
      id,
      title: "New Item",
      subtitle: "Subtitle or context",
      badge: "",
      period: "",
      url: "",
      description: "Details about this entry.",
    }
    onChange({ ...section, items: [...items, nextItem] })
  }

  function updateListItem(id: string, patch: Partial<CustomListItem>) {
    onChange({
      ...section,
      items: items.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    })
  }

  function addPill() {
    const id = slugifyUnique(
      "pill",
      pills.map((p) => p.id),
      "pill"
    )
    const nextPill: CustomPillItem = {
      id,
      label: "New Tag",
      href: "",
    }
    onChange({ ...section, pills: [...pills, nextPill] })
    setEditingPillId(id)
  }

  function updatePill(id: string, patch: Partial<CustomPillItem>) {
    onChange({
      ...section,
      pills: pills.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    })
  }

  return (
    <SectionFrame
      label={`Custom (${section.kind})`}
      visible={section.visible}
      onToggleVisible={() =>
        onChange({ ...section, visible: !section.visible })
      }
      onMoveUp={onMoveUp}
      onMoveDown={onMoveDown}
      onDelete={onDelete}
      extraControls={
        section.kind === "list" ? (
          <button
            type="button"
            onClick={addListItem}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-semibold hover:opacity-85"
            style={{
              background: "var(--manas-text)",
              color: "var(--manas-bg)",
            }}
          >
            <Plus size={12} /> Add Item
          </button>
        ) : section.kind === "pills" ? (
          <button
            type="button"
            onClick={addPill}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-semibold hover:opacity-85"
            style={{
              background: "var(--manas-text)",
              color: "var(--manas-bg)",
            }}
          >
            <Plus size={12} /> Add Pill
          </button>
        ) : undefined
      }
    >
      <section className="mt-4">
        <SectionDivider />
        <h2 className="manas-section-title mt-6 mb-6">
          <InlineText
            value={section.title}
            onChange={(title) => onChange({ ...section, title })}
            ariaLabel={`Title for ${section.title}`}
          />
        </h2>

        {section.kind === "prose" && (
          <div className="space-y-4">
            <div
              className="max-w-[65ch] text-base leading-relaxed sm:text-lg"
              style={{ color: "var(--manas-text)" }}
            >
              <InlineTextarea
                value={section.body ?? ""}
                onChange={(body) => onChange({ ...section, body })}
                placeholder="Write paragraphs (leave blank line between paragraphs)..."
                ariaLabel={`Body for ${section.title}`}
                rows={4}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span style={{ color: "var(--manas-muted)" }}>
                Optional link:
              </span>
              <input
                type="text"
                value={section.linkLabel ?? ""}
                onChange={(e) =>
                  onChange({ ...section, linkLabel: e.target.value })
                }
                placeholder="Link text (e.g. Read more)"
                className="rounded px-2 py-1 outline-none"
                style={{
                  border: "1px solid var(--manas-border)",
                  background: "var(--manas-bg)",
                  color: "var(--manas-text)",
                }}
              />
              <input
                type="text"
                value={section.linkUrl ?? ""}
                onChange={(e) =>
                  onChange({ ...section, linkUrl: e.target.value })
                }
                placeholder="https://... or /blog"
                className="min-w-48 rounded px-2 py-1 outline-none"
                style={{
                  border: "1px solid var(--manas-border)",
                  background: "var(--manas-bg)",
                  color: "var(--manas-text)",
                }}
              />
            </div>
          </div>
        )}

        {section.kind === "list" && (
          <div className="space-y-4">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="relative rounded-lg p-4"
                style={{
                  border: "1px dashed var(--manas-border)",
                  background:
                    "color-mix(in srgb, var(--manas-border) 45%, transparent)",
                }}
              >
                <div className="mb-2 flex items-center justify-end gap-1 font-mono text-[11px]">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onChange({
                        ...section,
                        items: moveArrayItem(items, idx, idx - 1),
                      })
                    }
                    aria-label="Move item up"
                    className="rounded p-1 disabled:opacity-30"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  >
                    <ArrowUp size={11} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() =>
                      onChange({
                        ...section,
                        items: moveArrayItem(items, idx, idx + 1),
                      })
                    }
                    aria-label="Move item down"
                    className="rounded p-1 disabled:opacity-30"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  >
                    <ArrowDown size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingUrlItemId(
                        editingUrlItemId === item.id ? null : item.id
                      )
                    }
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  >
                    <Link2 size={11} /> URL
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...section,
                        items: items.filter((i) => i.id !== item.id),
                      })
                    }
                    aria-label="Delete item"
                    className="rounded p-1 text-red-600"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                    }}
                  >
                    <Trash2 size={11} />
                  </button>
                </div>

                {editingUrlItemId === item.id && (
                  <div className="mb-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={item.url ?? ""}
                      onChange={(e) =>
                        updateListItem(item.id, { url: e.target.value })
                      }
                      placeholder="Optional https://... link"
                      className="flex-1 rounded px-2 py-1 font-mono text-xs outline-none"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setEditingUrlItemId(null)}
                      className="rounded px-2 py-1 font-mono text-xs"
                      style={{
                        background: "var(--manas-text)",
                        color: "var(--manas-bg)",
                      }}
                    >
                      Done
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-sm font-bold"
                        style={{ color: "var(--manas-text)" }}
                      >
                        <InlineText
                          value={item.title}
                          onChange={(title) =>
                            updateListItem(item.id, { title })
                          }
                          ariaLabel="Item title"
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
                          value={item.badge ?? ""}
                          onChange={(badge) =>
                            updateListItem(item.id, { badge })
                          }
                          allowEmpty
                          placeholder="+ badge"
                          ariaLabel="Item badge"
                        />
                      </span>
                    </div>
                    <div
                      className="text-[13px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      <InlineText
                        value={item.subtitle ?? ""}
                        onChange={(subtitle) =>
                          updateListItem(item.id, { subtitle })
                        }
                        allowEmpty
                        placeholder="+ subtitle"
                        ariaLabel="Item subtitle"
                      />
                    </div>
                  </div>
                  <div
                    className="text-[13px]"
                    style={{ color: "var(--manas-muted)" }}
                  >
                    <InlineText
                      value={item.period ?? ""}
                      onChange={(period) => updateListItem(item.id, { period })}
                      allowEmpty
                      placeholder="+ date"
                      ariaLabel="Item period"
                    />
                  </div>
                </div>

                <div
                  className="mt-2 text-[15px] leading-relaxed"
                  style={{ color: "var(--manas-text)" }}
                >
                  <InlineTextarea
                    value={item.description ?? ""}
                    onChange={(description) =>
                      updateListItem(item.id, { description })
                    }
                    placeholder="Add description..."
                    ariaLabel="Item description"
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {section.kind === "pills" && (
          <div className="flex flex-wrap gap-2">
            {pills.map((pill, idx) => {
              const isEditing = editingPillId === pill.id
              return (
                <div key={pill.id} className="relative">
                  <div
                    className="manas-pill pr-1.5"
                    style={{
                      borderColor: isEditing
                        ? "var(--manas-text)"
                        : "var(--manas-border)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setEditingPillId(isEditing ? null : pill.id)
                      }
                      className="inline-flex items-center gap-1"
                    >
                      {pill.label}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          ...section,
                          pills: pills.filter((p) => p.id !== pill.id),
                        })
                      }
                      aria-label={`Remove ${pill.label}`}
                      className="ml-0.5 rounded p-0.5 opacity-55 hover:text-red-600 hover:opacity-100"
                    >
                      <X size={12} />
                    </button>
                  </div>

                  {isEditing && (
                    <div
                      className="absolute top-full left-0 z-30 mt-2 w-64 space-y-2 rounded-lg p-3 shadow-xl"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                      }}
                    >
                      <input
                        type="text"
                        value={pill.label}
                        onChange={(e) =>
                          updatePill(pill.id, { label: e.target.value })
                        }
                        placeholder="Label"
                        className="w-full rounded px-2 py-1 text-xs outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                        }}
                      />
                      <input
                        type="text"
                        value={pill.href ?? ""}
                        onChange={(e) =>
                          updatePill(pill.id, { href: e.target.value })
                        }
                        placeholder="Optional URL (https://...)"
                        className="w-full rounded px-2 py-1 font-mono text-xs outline-none"
                        style={{
                          border: "1px solid var(--manas-border)",
                          background: "var(--manas-bg)",
                        }}
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              onChange({
                                ...section,
                                pills: moveArrayItem(pills, idx, idx - 1),
                              })
                            }
                            aria-label="Move pill left"
                            className="rounded p-1 disabled:opacity-30"
                            style={{ border: "1px solid var(--manas-border)" }}
                          >
                            <ArrowLeft size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === pills.length - 1}
                            onClick={() =>
                              onChange({
                                ...section,
                                pills: moveArrayItem(pills, idx, idx + 1),
                              })
                            }
                            aria-label="Move pill right"
                            className="rounded p-1 disabled:opacity-30"
                            style={{ border: "1px solid var(--manas-border)" }}
                          >
                            <ArrowRight size={12} />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingPillId(null)}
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
              onClick={addPill}
              className="manas-pill !border-dashed hover:opacity-80"
              style={{ color: "var(--manas-muted)" }}
            >
              <Plus size={14} /> Add Pill
            </button>
          </div>
        )}
      </section>
    </SectionFrame>
  )
}
