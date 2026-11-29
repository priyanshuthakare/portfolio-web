"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import {
  Brush,
  CalendarDays,
  Camera,
  Check,
  Eye,
  EyeOff,
  Link2,
  Mail,
  Plus,
  RotateCcw,
  Upload,
  X,
} from "lucide-react"
import { toast } from "sonner"

import { GithubHeatmap } from "@/features/manas/github-heatmap"
import { DotGrid } from "@/features/manas/manas-layout"
import { SoundToggle } from "@/features/manas/sound-toggle"
import { useManasTheme } from "@/features/manas/theme-provider"
import {
  getSocialIcon,
  SOCIAL_PLATFORM_OPTIONS,
} from "@/features/portfolio/data/social-icons"
import type {
  PortfolioHero,
  PortfolioNavLink,
  PortfolioSocialLink,
  SocialPlatform,
} from "@/features/portfolio/types/portfolio-content"

import { slugifyUnique, uploadEditorImage } from "./editor-helpers"
import { InlineText, InlineTextarea, SectionFrame } from "./inline-fields"

export function EditableHero({
  hero,
  onChange,
}: {
  hero: PortfolioHero
  onChange: (next: PortfolioHero) => void
}) {
  const { cycleTheme, resetTheme, themeId, playBlip } = useManasTheme()
  const [editingNavId, setEditingNavId] = useState<string | null>(null)
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null)
  const [editingCta, setEditingCta] = useState<"booking" | "email" | null>(null)
  const [editingAvatar, setEditingAvatar] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const avatarFileRef = useRef<HTMLInputElement>(null)

  function updateNavLink(id: string, patch: Partial<PortfolioNavLink>) {
    onChange({
      ...hero,
      navLinks: hero.navLinks.map((n) =>
        n.id === id ? { ...n, ...patch } : n
      ),
    })
  }

  function addNavLink() {
    const id = slugifyUnique(
      "link",
      hero.navLinks.map((n) => n.id),
      "nav"
    )
    onChange({
      ...hero,
      navLinks: [...hero.navLinks, { id, label: "New link", href: "/blog" }],
    })
    setEditingNavId(id)
  }

  function removeNavLink(id: string) {
    onChange({
      ...hero,
      navLinks: hero.navLinks.filter((n) => n.id !== id),
    })
    if (editingNavId === id) setEditingNavId(null)
  }

  function updateSocial(id: string, patch: Partial<PortfolioSocialLink>) {
    onChange({
      ...hero,
      socials: hero.socials.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })
  }

  function addSocial() {
    const id = slugifyUnique(
      "social",
      hero.socials.map((s) => s.id),
      "social"
    )
    onChange({
      ...hero,
      socials: [
        ...hero.socials,
        {
          id,
          label: "Website",
          href: "https://0xpriyanshu.me",
          platform: "website",
        },
      ],
    })
    setEditingSocialId(id)
  }

  function removeSocial(id: string) {
    onChange({
      ...hero,
      socials: hero.socials.filter((s) => s.id !== id),
    })
    if (editingSocialId === id) setEditingSocialId(null)
  }

  async function handleAvatarUpload(file: File | undefined) {
    if (!file) return
    setUploadingAvatar(true)
    try {
      const res = await uploadEditorImage(file, "avatar")
      onChange({ ...hero, avatar: res.url })
      toast.success("Avatar uploaded")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Avatar upload failed."
      )
    } finally {
      setUploadingAvatar(false)
    }
  }

  return (
    <SectionFrame
      label="Hero & Navigation"
      extraControls={
        <button
          type="button"
          onClick={() =>
            onChange({ ...hero, showGithubHeatmap: !hero.showGithubHeatmap })
          }
          className="inline-flex items-center gap-1 rounded px-2 py-1 hover:opacity-80"
          style={{
            border: "1px solid var(--manas-border)",
            background: "var(--manas-bg)",
            color: "var(--manas-text)",
          }}
        >
          {hero.showGithubHeatmap ? <Eye size={12} /> : <EyeOff size={12} />}
          <span>Heatmap</span>
        </button>
      }
    >
      <section>
        <DotGrid className="h-6 sm:h-10" />

        {/* Nav links + theme controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            {hero.navLinks.map((item) => (
              <div
                key={item.id}
                className="relative inline-flex min-h-10 items-center gap-1 rounded-md px-1.5"
                style={{
                  border:
                    editingNavId === item.id
                      ? "1px solid var(--manas-text)"
                      : "1px dashed transparent",
                }}
              >
                <span style={{ color: "var(--manas-muted)" }}>
                  <InlineText
                    value={item.label}
                    onChange={(label) => updateNavLink(item.id, { label })}
                    ariaLabel={`Nav link ${item.label}`}
                  />
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEditingNavId(editingNavId === item.id ? null : item.id)
                  }
                  aria-label={`Edit URL for ${item.label}`}
                  title={`URL: ${item.href}`}
                  className="rounded p-1 opacity-60 hover:opacity-100"
                  style={{ color: "var(--manas-muted)" }}
                >
                  <Link2 size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => removeNavLink(item.id)}
                  aria-label={`Remove ${item.label}`}
                  className="rounded p-1 opacity-60 hover:text-red-600 hover:opacity-100"
                  style={{ color: "var(--manas-muted)" }}
                >
                  <X size={12} />
                </button>

                {editingNavId === item.id && (
                  <div
                    className="absolute top-full left-0 z-30 mt-1 flex items-center gap-1.5 rounded-lg p-2 shadow-md"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                      minWidth: 230,
                    }}
                  >
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) =>
                        updateNavLink(item.id, { href: e.target.value })
                      }
                      placeholder="/blog or #projects"
                      aria-label="Nav link URL"
                      className="flex-1 rounded px-2 py-1 font-mono text-xs outline-none"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                        color: "var(--manas-text)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setEditingNavId(null)}
                      className="rounded p-1"
                      style={{ color: "var(--manas-text)" }}
                      aria-label="Done editing URL"
                    >
                      <Check size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={addNavLink}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-xs hover:opacity-80"
              style={{
                border: "1px dashed var(--manas-rails)",
                color: "var(--manas-muted)",
              }}
            >
              <Plus size={12} /> Add link
            </button>
          </div>

          <div className="flex items-center gap-2">
            <SoundToggle />
            {themeId !== "default" && (
              <button
                type="button"
                onClick={() => {
                  resetTheme()
                  playBlip()
                }}
                className="manas-pill"
                aria-label="Reset theme"
              >
                <RotateCcw size={14} />
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                cycleTheme()
                playBlip()
              }}
              className="manas-btn manas-btn-light !rounded-lg"
              style={{
                width: 44,
                height: 44,
                padding: 0,
                justifyContent: "center",
              }}
              aria-label="Cycle creative theme"
              title="Cycle creative theme"
            >
              <Brush size={18} />
            </button>
          </div>
        </div>

        {/* Avatar + Name + Role */}
        <div className="mt-8 flex items-center gap-4 sm:mt-12 sm:gap-6">
          <div className="relative shrink-0">
            {hero.avatar ? (
              <Image
                unoptimized
                src={hero.avatar}
                alt=""
                width={95}
                height={95}
                className="size-16 rounded-lg object-cover sm:size-24"
              />
            ) : (
              <div
                className="flex size-16 items-center justify-center rounded-lg text-xs sm:size-24"
                style={{
                  border: "1px dashed var(--manas-rails)",
                  color: "var(--manas-muted)",
                }}
              >
                No avatar
              </div>
            )}
            <button
              type="button"
              onClick={() => setEditingAvatar((v) => !v)}
              aria-label="Edit avatar image"
              title="Edit avatar image"
              className="absolute -right-1.5 -bottom-1.5 flex size-7 items-center justify-center rounded-full shadow-sm transition-transform hover:scale-105"
              style={{
                border: "1px solid var(--manas-border)",
                background: "var(--manas-bg)",
                color: "var(--manas-text)",
              }}
            >
              <Camera size={13} />
            </button>

            {editingAvatar && (
              <div
                className="absolute top-full left-0 z-30 mt-2 w-72 space-y-2 rounded-lg p-3 shadow-lg"
                style={{
                  border: "1px solid var(--manas-border)",
                  background: "var(--manas-bg)",
                }}
              >
                <label
                  className="block font-mono text-[11px]"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Avatar URL or path
                </label>
                <input
                  type="text"
                  value={hero.avatar}
                  onChange={(e) =>
                    onChange({ ...hero, avatar: e.target.value })
                  }
                  placeholder="https://... or /projects/..."
                  className="w-full rounded px-2 py-1.5 font-mono text-xs outline-none"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                    color: "var(--manas-text)",
                  }}
                />
                <div className="flex items-center justify-between gap-2">
                  <input
                    ref={avatarFileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    className="hidden"
                    onChange={(e) =>
                      void handleAvatarUpload(e.target.files?.[0])
                    }
                  />
                  <button
                    type="button"
                    onClick={() => avatarFileRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="inline-flex items-center gap-1 rounded px-2.5 py-1 font-mono text-xs hover:opacity-80"
                    style={{
                      border: "1px solid var(--manas-border)",
                      color: "var(--manas-text)",
                    }}
                  >
                    <Upload size={12} />
                    {uploadingAvatar ? "Uploading..." : "Upload"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingAvatar(false)}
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

          <div className="min-w-0 flex-1">
            <h1
              className="text-[clamp(1.85rem,5.6vw,3.5rem)] leading-none font-semibold"
              style={{ letterSpacing: "-0.02em", color: "var(--manas-text)" }}
            >
              <InlineText
                value={hero.displayName}
                onChange={(displayName) => onChange({ ...hero, displayName })}
                ariaLabel="Display name"
              />
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--manas-muted)" }}>
              <InlineText
                value={hero.role}
                onChange={(role) => onChange({ ...hero, role })}
                ariaLabel="Role subtitle"
              />
            </p>
          </div>
        </div>

        {/* Bio */}
        <div className="mt-6 max-w-[65ch] text-base leading-relaxed sm:text-lg">
          <InlineTextarea
            value={hero.bio}
            onChange={(bio) => onChange({ ...hero, bio })}
            ariaLabel="Hero bio"
            rows={4}
          />
        </div>

        {/* CTA buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="relative inline-flex items-center gap-1">
            <div className="manas-btn manas-btn-dark">
              <CalendarDays size={16} />
              <InlineText
                value={hero.bookingLabel}
                onChange={(bookingLabel) => onChange({ ...hero, bookingLabel })}
                ariaLabel="Booking button label"
                allowEmpty
                placeholder="Book a call"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingCta(editingCta === "booking" ? null : "booking")
              }
              title="Edit booking URL"
              aria-label="Edit booking URL"
              className="rounded-md p-2 hover:opacity-80"
              style={{
                border: "1px solid var(--manas-border)",
                color: "var(--manas-muted)",
              }}
            >
              <Link2 size={14} />
            </button>

            {editingCta === "booking" && (
              <div
                className="absolute top-full left-0 z-30 mt-2 w-72 space-y-2 rounded-lg p-3 shadow-lg"
                style={{
                  border: "1px solid var(--manas-border)",
                  background: "var(--manas-bg)",
                }}
              >
                <label
                  className="block font-mono text-[11px]"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Booking URL (leave blank to hide button)
                </label>
                <input
                  type="text"
                  value={hero.bookingUrl}
                  onChange={(e) =>
                    onChange({ ...hero, bookingUrl: e.target.value })
                  }
                  placeholder="https://cal.com/..."
                  className="w-full rounded px-2 py-1.5 font-mono text-xs outline-none"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                    color: "var(--manas-text)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setEditingCta(null)}
                  className="rounded px-2.5 py-1 font-mono text-xs"
                  style={{
                    background: "var(--manas-text)",
                    color: "var(--manas-bg)",
                  }}
                >
                  Done
                </button>
              </div>
            )}
          </div>

          <div className="relative inline-flex items-center gap-1">
            <div className="manas-btn manas-btn-light">
              <Mail size={16} />
              <InlineText
                value={hero.emailLabel}
                onChange={(emailLabel) => onChange({ ...hero, emailLabel })}
                ariaLabel="Email button label"
                allowEmpty
                placeholder="Send an email"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingCta(editingCta === "email" ? null : "email")
              }
              title="Edit contact email"
              aria-label="Edit contact email"
              className="rounded-md p-2 hover:opacity-80"
              style={{
                border: "1px solid var(--manas-border)",
                color: "var(--manas-muted)",
              }}
            >
              <Link2 size={14} />
            </button>

            {editingCta === "email" && (
              <div
                className="absolute top-full left-0 z-30 mt-2 w-72 space-y-2 rounded-lg p-3 shadow-lg"
                style={{
                  border: "1px solid var(--manas-border)",
                  background: "var(--manas-bg)",
                }}
              >
                <label
                  className="block font-mono text-[11px]"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Email address (leave blank to hide button)
                </label>
                <input
                  type="email"
                  value={hero.email}
                  onChange={(e) => onChange({ ...hero, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded px-2 py-1.5 font-mono text-xs outline-none"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                    color: "var(--manas-text)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setEditingCta(null)}
                  className="rounded px-2.5 py-1 font-mono text-xs"
                  style={{
                    background: "var(--manas-text)",
                    color: "var(--manas-bg)",
                  }}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Socials */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {hero.socials.map((s) => (
            <div
              key={s.id}
              className="relative inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-sm font-medium [&_svg]:size-3.5"
              style={{
                border:
                  editingSocialId === s.id
                    ? "1px solid var(--manas-text)"
                    : "1px dashed var(--manas-border)",
                color: "var(--manas-text)",
              }}
            >
              {getSocialIcon(s.platform)}
              <InlineText
                value={s.label}
                onChange={(label) => updateSocial(s.id, { label })}
                ariaLabel={`Social label ${s.label}`}
              />
              <button
                type="button"
                onClick={() =>
                  setEditingSocialId(editingSocialId === s.id ? null : s.id)
                }
                aria-label={`Edit social link ${s.label}`}
                title="Edit URL and icon"
                className="rounded p-1 opacity-60 hover:opacity-100"
                style={{ color: "var(--manas-muted)" }}
              >
                <Link2 size={12} />
              </button>
              <button
                type="button"
                onClick={() => removeSocial(s.id)}
                aria-label={`Remove ${s.label}`}
                className="rounded p-1 opacity-60 hover:text-red-600 hover:opacity-100"
                style={{ color: "var(--manas-muted)" }}
              >
                <X size={12} />
              </button>

              {editingSocialId === s.id && (
                <div
                  className="absolute top-full left-0 z-30 mt-2 w-72 space-y-2.5 rounded-lg p-3 shadow-lg"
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
                      Platform icon
                    </label>
                    <select
                      value={s.platform}
                      onChange={(e) =>
                        updateSocial(s.id, {
                          platform: e.target.value as SocialPlatform,
                        })
                      }
                      className="w-full rounded px-2 py-1 font-mono text-xs outline-none"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                        color: "var(--manas-text)",
                      }}
                    >
                      {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      className="mb-1 block font-mono text-[11px]"
                      style={{ color: "var(--manas-muted)" }}
                    >
                      Profile URL
                    </label>
                    <input
                      type="text"
                      value={s.href}
                      onChange={(e) =>
                        updateSocial(s.id, { href: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full rounded px-2 py-1 font-mono text-xs outline-none"
                      style={{
                        border: "1px solid var(--manas-border)",
                        background: "var(--manas-bg)",
                        color: "var(--manas-text)",
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingSocialId(null)}
                    className="rounded px-2.5 py-1 font-mono text-xs"
                    style={{
                      background: "var(--manas-text)",
                      color: "var(--manas-bg)",
                    }}
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addSocial}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-mono text-xs hover:opacity-80"
            style={{
              border: "1px dashed var(--manas-rails)",
              color: "var(--manas-muted)",
            }}
          >
            <Plus size={12} /> Add social
          </button>
        </div>

        {/* GitHub heatmap */}
        {hero.showGithubHeatmap && (
          <div className="mt-6 space-y-2">
            <div className="flex items-center gap-2 font-mono text-xs">
              <span style={{ color: "var(--manas-muted)" }}>
                GitHub username:
              </span>
              <InlineText
                value={hero.githubUsername}
                onChange={(githubUsername) =>
                  onChange({ ...hero, githubUsername })
                }
                ariaLabel="GitHub username"
              />
            </div>
            {hero.githubUsername && (
              <GithubHeatmap username={hero.githubUsername} />
            )}
          </div>
        )}
      </section>
    </SectionFrame>
  )
}
