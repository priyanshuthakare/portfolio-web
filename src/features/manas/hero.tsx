"use client"

import Image from "next/image"
import Link from "next/link"
import { Brush, CalendarDays, Mail, RotateCcw } from "lucide-react"

import { USER } from "@/features/portfolio/data/user"

import { GithubHeatmap } from "./github-heatmap"
import { DotGrid } from "./manas-layout"
import { SoundToggle } from "./sound-toggle"
import { useManasTheme } from "./theme-provider"

function decodeEmail(): string {
  try {
    return atob(USER.emailB64)
  } catch {
    return ""
  }
}

export function Hero() {
  const { cycleTheme, resetTheme, themeId, playBlip } = useManasTheme()
  const email = decodeEmail()

  const socials = [
    {
      label: "GitHub",
      href: "https://github.com/priyanshuthakare",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      ),
    },
    {
      label: "LinkedIn",
      href: "https://linkedin.com/in/priyaannsshhu",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      label: "X",
      href: "https://x.com/priyaannsshhu",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
  ]

  return (
    <section>
      <DotGrid className="h-6 sm:h-10" />

      {/* Site nav + theme controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
        <nav
          aria-label="Site"
          className="flex flex-wrap items-center gap-x-4 text-sm"
        >
          {(
            [
              { href: "#projects", label: "Projects" },
              { href: "/blog", label: "Blog" },
              { href: "/sponsors", label: "Sponsors" },
              { href: "/testimonials", label: "Testimonials" },
            ] as const
          ).map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
              style={{ color: "var(--manas-muted)" }}
              onMouseEnter={playBlip}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <SoundToggle />
          {themeId !== "default" && (
            <button
              type="button"
              onClick={() => {
                resetTheme()
                playBlip()
              }}
              onMouseEnter={playBlip}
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
            onMouseEnter={playBlip}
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

      {/* Avatar + name + role */}
      <div className="mt-8 flex items-center gap-4 sm:mt-12 sm:gap-6">
        <Image
          unoptimized
          src={USER.avatar}
          alt=""
          width={95}
          height={95}
          className="size-16 shrink-0 rounded-lg object-cover sm:size-24"
        />
        <div className="min-w-0">
          <h1
            className="text-[clamp(1.85rem,5.6vw,3.5rem)] leading-none font-semibold"
            style={{ letterSpacing: "-0.02em", color: "var(--manas-text)" }}
          >
            {USER.displayName}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--manas-muted)" }}>
            {USER.flipSentences[0]}
          </p>
        </div>
      </div>

      {/* Bio */}
      <p className="mt-6 max-w-[65ch] text-base leading-relaxed sm:text-lg">
        {USER.about}
      </p>

      {/* CTA buttons */}
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={USER.bookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="manas-btn manas-btn-dark"
          onMouseEnter={playBlip}
        >
          <CalendarDays size={16} />
          Book a call
        </a>
        <a
          href={`mailto:${email}`}
          className="manas-btn manas-btn-light"
          onMouseEnter={playBlip}
        >
          <Mail size={16} />
          Send an email
        </a>
      </div>

      {/* Socials */}
      <div
        aria-label="Social profiles"
        role="group"
        className="mt-4 flex flex-wrap gap-x-5"
      >
        {socials.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="manas-text-link [&_svg]:size-3.5"
            onMouseEnter={playBlip}
          >
            {s.icon}
            {s.label}
          </a>
        ))}
      </div>

      {/* Contributions heatmap */}
      <div className="mt-6">
        <GithubHeatmap />
      </div>
    </section>
  )
}
