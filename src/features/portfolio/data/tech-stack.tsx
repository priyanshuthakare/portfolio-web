import type { TechStack } from "../types/tech-stack"
import { SEED_PORTFOLIO_CONTENT } from "./seed-content"
import { getSkillIcon } from "./skill-icons"

export const TECH_STACK: TechStack[] = SEED_PORTFOLIO_CONTENT.skills.map(
  (skill) => ({
    key: skill.key,
    title: skill.title,
    href: skill.href,
    icon: getSkillIcon(skill.iconKey ?? skill.key),
    categories: skill.categories,
  })
)
