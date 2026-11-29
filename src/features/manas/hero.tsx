"use client"

import type { Route } from "next"
import Image from "next/image"
import Link from "next/link"
import { Brush, CalendarDays, Mail, RotateCcw } from "lucide-react"

import { SEED_PORTFOLIO_CONTENT } from "@/features/portfolio/data/seed-content"
import { getSocialIcon } from "@/features/portfolio/data/social-icons"
import type { PortfolioHero } from "@/features/portfolio/types/portfolio-content"

import { GithubHeatmap } from "./github-heatmap"
import { DotGrid } from "./manas-layout"
import { SoundToggle } from "./sound-toggle"
import { useManasTheme } from "./theme-provider"

export function Hero({
  hero = SEED_PORTFOLIO_CONTENT.hero,
}: {
  hero?: PortfolioHero
}) {
  const { cycleTheme, resetTheme, themeId, playBlip } = useManasTheme()

  return (
    <section>
      <DotGrid className="h-6 sm:h-10" />

      {/* Site nav + theme controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
        <nav
          aria-label="Site"
          className="flex flex-wrap items-center gap-x-4 text-sm"
        >
          {hero.navLinks.map((item) =>
            item.href.startsWith("/") ? (
              <Link
                key={item.id}
                href={item.href as Route}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                style={{ color: "var(--manas-muted)" }}
                onMouseEnter={playBlip}
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.id}
                href={item.href}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                style={{ color: "var(--manas-muted)" }}
                onMouseEnter={playBlip}
              >
                {item.label}
              </a>
            )
          )}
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
        {hero.avatar && (
          <Image
            unoptimized
            src={hero.avatar}
            alt=""
            width={95}
            height={95}
            className="size-16 shrink-0 rounded-lg object-cover sm:size-24"
          />
        )}
        <div className="min-w-0">
          <h1
            className="text-[clamp(1.85rem,5.6vw,3.5rem)] leading-none font-semibold"
            style={{ letterSpacing: "-0.02em", color: "var(--manas-text)" }}
          >
            {hero.displayName}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--manas-muted)" }}>
            {hero.role}
          </p>
        </div>
      </div>

      {/* Bio */}
      <p className="mt-6 max-w-[65ch] text-base leading-relaxed sm:text-lg">
        {hero.bio}
      </p>

      {/* CTA buttons */}
      {(hero.bookingUrl || hero.email) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {hero.bookingUrl && (
            <a
              href={hero.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="manas-btn manas-btn-dark"
              onMouseEnter={playBlip}
            >
              <CalendarDays size={16} />
              {hero.bookingLabel || "Book a call"}
            </a>
          )}
          {hero.email && (
            <a
              href={`mailto:${hero.email}`}
              className="manas-btn manas-btn-light"
              onMouseEnter={playBlip}
            >
              <Mail size={16} />
              {hero.emailLabel || "Send an email"}
            </a>
          )}
        </div>
      )}

      {/* Socials */}
      {hero.socials.length > 0 && (
        <div
          aria-label="Social profiles"
          role="group"
          className="mt-4 flex flex-wrap gap-x-5"
        >
          {hero.socials.map((s) => (
            <a
              key={s.id}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="manas-text-link [&_svg]:size-3.5"
              onMouseEnter={playBlip}
            >
              {getSocialIcon(s.platform)}
              {s.label}
            </a>
          ))}
        </div>
      )}

      {/* Contributions heatmap */}
      {hero.showGithubHeatmap && hero.githubUsername && (
        <div className="mt-6">
          <GithubHeatmap username={hero.githubUsername} />
        </div>
      )}
    </section>
  )
}
