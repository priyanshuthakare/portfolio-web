import type { User } from "@/features/portfolio/types/user"

import { SEED_PORTFOLIO_CONTENT } from "./seed-content"

function encodeBase64(value: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(value, "utf8").toString("base64")
  }
  const bytes = new TextEncoder().encode(value)
  let binary = ""
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary)
}

const hero = SEED_PORTFOLIO_CONTENT.hero

export const USER: User = {
  firstName: hero.displayName.split(" ")[0] || "Priyanshu",
  lastName: hero.displayName.split(" ").slice(1).join(" ") || "Thakare",
  displayName: hero.displayName,
  username: hero.githubUsername || "priyanshuthakare",
  gender: "male",
  pronouns: "he/him",
  bio: "Product-minded full-stack engineer who ships. Built BellWize, a live B2B churn-prevention SaaS, plus a live Android app and AI automation systems running in production for paying clients.",
  flipSentences: [
    hero.role,
    "Shipping production-ready products.",
    "Open for freelance and full-time roles.",
  ],
  address: "Maharashtra, India",
  phoneNumberB64: "KzkxOTY5OTA3NTcxOA==",
  emailB64: encodeBase64(hero.email),
  website: "https://0xpriyanshu.me",
  bookingUrl: hero.bookingUrl,
  jobTitle: hero.role,
  jobs: [
    {
      title: "Founder, AI Automation Engineer",
      company: "Aethel Labs",
      website: "https://0xpriyanshu.me",
      experienceId: "aethel-labs",
    },
    {
      title: "Vice President",
      company: "Entrepreneurship Cell, PRMIT&R",
      website: "https://www.prmitr.in",
      experienceId: "ecell-prmitr",
    },
    {
      title: "AI & Automation Intern",
      company: "Growth Magnet Studio",
      website: "https://growthmagnetstudio.com",
      experienceId: "growth-magnet",
    },
  ],
  about: hero.bio,
  avatar: hero.avatar,
  avatarVariants: {
    lightOff: hero.avatar,
    lightOn: hero.avatar,
    darkOff: hero.avatar,
    darkOn: hero.avatar,
  },
  ogImage: "/og",
  namePronunciationUrl: "",
  timeZone: "Asia/Kolkata",
  keywords: [
    "priyanshu thakare",
    "priyanshuthakare",
    "full stack developer",
    "react developer",
    "nodejs developer",
    "python developer",
    "ai engineer",
    "blockchain developer",
    "pune developer",
  ],
  dateCreated: "2025-01-01",
}
