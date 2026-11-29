import { z } from "zod"

export const CORE_SECTION_IDS = [
  "projects",
  "experiences",
  "skills",
  "quote",
] as const

export type CoreSectionId = (typeof CORE_SECTION_IDS)[number]

const SAFE_URL_PROTOCOLS = ["http:", "https:", "mailto:", "tel:"]

function isSafeHref(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return true
  try {
    const parsed = new URL(trimmed)
    return SAFE_URL_PROTOCOLS.includes(parsed.protocol)
  } catch {
    return false
  }
}

function isSafeImageSrc(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return true
  if (trimmed.startsWith("/")) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

const safeHrefSchema = z
  .string()
  .trim()
  .refine(isSafeHref, "Must be a valid http(s), mailto, tel, /, or # link")

const safeRequiredHrefSchema = z
  .string()
  .trim()
  .min(1, "Link is required")
  .refine(isSafeHref, "Must be a valid http(s), mailto, tel, /, or # link")

const safeOptionalImageSchema = z
  .string()
  .trim()
  .refine(isSafeImageSrc, "Image must be a /path or http(s) URL")

export const navLinkSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1, "Label is required").max(48),
  href: safeRequiredHrefSchema,
})

export const socialPlatformSchema = z.enum([
  "github",
  "linkedin",
  "x",
  "youtube",
  "website",
  "email",
  "custom",
])

export type SocialPlatform = z.infer<typeof socialPlatformSchema>

export const socialLinkSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1, "Label is required").max(48),
  href: safeRequiredHrefSchema,
  platform: socialPlatformSchema.default("custom"),
})

export const heroSchema = z.object({
  navLinks: z.array(navLinkSchema),
  avatar: safeOptionalImageSchema,
  displayName: z.string().trim().min(1, "Display name is required").max(120),
  role: z.string().trim().min(1, "Role is required").max(160),
  bio: z.string().trim().min(1, "Bio is required").max(2000),
  bookingLabel: z.string().trim().max(64).default("Book a call"),
  bookingUrl: safeHrefSchema.default(""),
  emailLabel: z.string().trim().max(64).default("Send an email"),
  email: z.string().trim().max(254).default(""),
  socials: z.array(socialLinkSchema),
  githubUsername: z.string().trim().max(64).default("priyanshuthakare"),
  showGithubHeatmap: z.boolean().default(true),
})

export const projectStatusSchema = z.enum([
  "Live",
  "Beta",
  "Prototype",
  "Open Source",
])

export const portfolioProjectSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "Project slug/id is required")
    .regex(/^[a-z0-9-]+$/, "Project id must be lowercase kebab-case"),
  title: z.string().trim().min(1, "Project title is required").max(120),
  period: z.object({
    start: z.string().trim().min(1, "Start period is required").max(32),
    end: z.string().trim().max(32).optional(),
  }),
  link: safeRequiredHrefSchema,
  image: safeOptionalImageSchema.optional(),
  imagePosition: z.string().trim().max(64).optional(),
  repository: safeHrefSchema.optional(),
  liveUrl: safeHrefSchema.optional(),
  postUrl: safeHrefSchema.optional(),
  summary: z.string().trim().min(1, "Summary is required").max(400),
  status: projectStatusSchema.optional(),
  skills: z.array(z.string().trim().min(1).max(48)),
  description: z.string().trim().max(8000).optional(),
  logo: safeOptionalImageSchema.optional(),
  isExpanded: z.boolean().optional(),
})

export const experienceIconKeySchema = z.enum([
  "code",
  "briefcase",
  "lightbulb",
  "graduation",
])

export type ExperienceIconKey = z.infer<typeof experienceIconKeySchema>

export const portfolioExperiencePositionSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, "Role title is required").max(160),
  employmentPeriod: z.object({
    start: z.string().trim().min(1, "Start date is required").max(32),
    end: z.string().trim().max(32).optional(),
  }),
  employmentType: z.string().trim().max(48).optional(),
  description: z.string().trim().max(4000).optional(),
  iconKey: experienceIconKeySchema.optional(),
  skills: z.array(z.string().trim().min(1).max(48)).optional(),
  isExpanded: z.boolean().optional(),
})

export const portfolioExperienceSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .regex(/^[a-z0-9-]+$/, "Experience id must be lowercase kebab-case"),
  companyName: z.string().trim().min(1, "Company name is required").max(120),
  companyLogo: safeOptionalImageSchema.optional(),
  companyWebsite: safeHrefSchema.optional(),
  positions: z.array(portfolioExperiencePositionSchema).min(1),
  isCurrentEmployer: z.boolean().optional(),
  hidden: z.boolean().optional(),
})

export const portfolioSkillSchema = z.object({
  key: z.string().trim().min(1).max(64),
  title: z.string().trim().min(1, "Skill title is required").max(64),
  href: safeRequiredHrefSchema,
  iconKey: z.string().trim().max(64).optional(),
  categories: z.array(z.string().trim().min(1).max(48)).default(["Tools"]),
})

export const customListItemSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1, "Item title is required").max(160),
  subtitle: z.string().trim().max(160).optional(),
  badge: z.string().trim().max(48).optional(),
  period: z.string().trim().max(48).optional(),
  url: safeHrefSchema.optional(),
  description: z.string().trim().max(2000).optional(),
})

export const customPillItemSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1, "Label is required").max(64),
  href: safeHrefSchema.optional(),
})

export const customSectionSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(1, "Section title is required").max(120),
  kind: z.enum(["prose", "list", "pills"]),
  visible: z.boolean().default(true),
  body: z.string().trim().max(8000).optional(),
  linkLabel: z.string().trim().max(80).optional(),
  linkUrl: safeHrefSchema.optional(),
  items: z.array(customListItemSchema).optional(),
  pills: z.array(customPillItemSchema).optional(),
})

export const portfolioContentSchema = z.object({
  hero: heroSchema,
  projectsSection: z.object({
    heading: z.string().trim().min(1).max(80).default("Selected projects"),
    allProjectsLabel: z.string().trim().min(1).max(48).default("All projects"),
    featuredCount: z.number().int().min(1).max(24).default(3),
    visible: z.boolean().default(true),
  }),
  projects: z.array(portfolioProjectSchema),
  experiencesSection: z.object({
    heading: z.string().trim().min(1).max(80).default("Experiences"),
    visible: z.boolean().default(true),
  }),
  experiences: z.array(portfolioExperienceSchema),
  skillsSection: z.object({
    heading: z.string().trim().min(1).max(80).default("Skills & Technology"),
    visible: z.boolean().default(true),
  }),
  skills: z.array(portfolioSkillSchema),
  quote: z.object({
    text: z.string().trim().min(1, "Quote text is required").max(600),
    author: z.string().trim().min(1, "Quote author is required").max(120),
    visible: z.boolean().default(true),
  }),
  customSections: z.array(customSectionSchema).default([]),
  sectionOrder: z
    .array(z.string().trim().min(1))
    .default(["projects", "experiences", "skills", "quote"]),
})

export type PortfolioNavLink = z.infer<typeof navLinkSchema>
export type PortfolioSocialLink = z.infer<typeof socialLinkSchema>
export type PortfolioHero = z.infer<typeof heroSchema>
export type PortfolioProject = z.infer<typeof portfolioProjectSchema>
export type PortfolioExperiencePosition = z.infer<
  typeof portfolioExperiencePositionSchema
>
export type PortfolioExperience = z.infer<typeof portfolioExperienceSchema>
export type PortfolioSkill = z.infer<typeof portfolioSkillSchema>
export type CustomListItem = z.infer<typeof customListItemSchema>
export type CustomPillItem = z.infer<typeof customPillItemSchema>
export type CustomSection = z.infer<typeof customSectionSchema>
export type PortfolioContent = z.infer<typeof portfolioContentSchema>

export function normalizePortfolioContent(
  raw: PortfolioContent
): PortfolioContent {
  const customIds = raw.customSections.map((s) => s.id)
  const validIds = new Set<string>([...CORE_SECTION_IDS, ...customIds])
  const seen = new Set<string>()
  const normalizedOrder: string[] = []

  for (const id of raw.sectionOrder) {
    if (validIds.has(id) && !seen.has(id)) {
      seen.add(id)
      normalizedOrder.push(id)
    }
  }

  for (const id of [...CORE_SECTION_IDS, ...customIds]) {
    if (!seen.has(id)) {
      seen.add(id)
      // Place newly appended custom sections before quote when quote is last
      const quoteIdx = normalizedOrder.indexOf("quote")
      if (id !== "quote" && quoteIdx !== -1) {
        normalizedOrder.splice(quoteIdx, 0, id)
      } else {
        normalizedOrder.push(id)
      }
    }
  }

  return {
    ...raw,
    sectionOrder: normalizedOrder,
  }
}
