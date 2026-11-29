import type { Experience } from "../types/experiences"
import { getExperienceIcon } from "./experience-icons"
import { SEED_PORTFOLIO_CONTENT } from "./seed-content"

export const EXPERIENCES: Experience[] = SEED_PORTFOLIO_CONTENT.experiences.map(
  (exp) => ({
    id: exp.id,
    companyName: exp.companyName,
    companyLogo: exp.companyLogo,
    companyWebsite: exp.companyWebsite,
    isCurrentEmployer: exp.isCurrentEmployer,
    companyIcon:
      exp.id === "education" ? getExperienceIcon("graduation") : undefined,
    positions: exp.positions.map((pos) => ({
      id: pos.id,
      title: pos.title,
      employmentPeriod: pos.employmentPeriod,
      employmentType: pos.employmentType,
      description: pos.description,
      skills: pos.skills,
      isExpanded: pos.isExpanded,
      icon: getExperienceIcon(pos.iconKey),
    })),
  })
)
