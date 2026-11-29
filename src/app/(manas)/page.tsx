import type { Metadata } from "next"

import { ManasPage } from "@/features/manas/manas-page"
import { readPortfolioContent } from "@/features/portfolio/data/portfolio-store"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  title: "Full-Stack Developer & AI Engineer",
  description:
    "Priyanshu Thakare is a full-stack developer and AI engineer building production web products, AI workflows, and blockchain systems.",
}

export default async function HomePage() {
  const content = await readPortfolioContent()
  return <ManasPage content={content} />
}
