import type { ReactElement } from "react"
import {
  BriefcaseBusinessIcon,
  CodeXmlIcon,
  GraduationCapIcon,
  LightbulbIcon,
} from "lucide-react"

import type { ExperienceIconKey } from "../types/portfolio-content"

export const EXPERIENCE_ICON_MAP: Record<ExperienceIconKey, ReactElement> = {
  code: <CodeXmlIcon />,
  briefcase: <BriefcaseBusinessIcon />,
  lightbulb: <LightbulbIcon />,
  graduation: <GraduationCapIcon />,
}

export const EXPERIENCE_ICON_OPTIONS: {
  key: ExperienceIconKey
  label: string
}[] = [
  { key: "code", label: "Code" },
  { key: "briefcase", label: "Briefcase" },
  { key: "lightbulb", label: "Leadership" },
  { key: "graduation", label: "Education" },
]

export function getExperienceIcon(iconKey?: ExperienceIconKey): ReactElement {
  if (iconKey && EXPERIENCE_ICON_MAP[iconKey]) {
    return EXPERIENCE_ICON_MAP[iconKey]
  }
  return EXPERIENCE_ICON_MAP.code
}
