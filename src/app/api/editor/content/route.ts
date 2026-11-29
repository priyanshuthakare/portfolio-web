import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { z } from "zod"

import { isEditorAuthenticated } from "@/lib/editor-auth"
import {
  commitPortfolioContentToGitHub,
  getEditorCapabilities,
  readPortfolioContent,
  writePortfolioContentLocal,
} from "@/features/portfolio/data/portfolio-store"
import {
  normalizePortfolioContent,
  portfolioContentSchema,
} from "@/features/portfolio/types/portfolio-content"

const savePayloadSchema = z.object({
  content: portfolioContentSchema,
  mode: z.enum(["auto", "local", "github"]).default("auto"),
  commitMessage: z.string().trim().max(200).optional(),
})

export async function GET() {
  if (!(await isEditorAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const [content, capabilities] = await Promise.all([
    readPortfolioContent(),
    getEditorCapabilities(),
  ])

  return NextResponse.json({ content, capabilities })
}

export async function PUT(request: Request) {
  if (!(await isEditorAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const parsed = savePayloadSchema.safeParse(rawBody)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    )
  }

  const normalized = normalizePortfolioContent(parsed.data.content)
  const mode = parsed.data.mode
  const capabilities = await getEditorCapabilities()

  let savedLocally = false
  let localError: string | undefined
  if (
    capabilities.writableFs &&
    (mode === "local" || mode === "auto" || mode === "github")
  ) {
    const localResult = await writePortfolioContentLocal(normalized)
    savedLocally = localResult.savedLocally
    localError = localResult.error
  }

  const shouldCommitGitHub =
    mode === "github" || (mode === "auto" && !savedLocally)

  let committedToGitHub = false
  let commitUrl: string | undefined
  let sha: string | undefined
  let githubError: string | undefined

  if (shouldCommitGitHub) {
    const ghResult = await commitPortfolioContentToGitHub(
      normalized,
      parsed.data.commitMessage || "chore(portfolio): update content via editor"
    )
    committedToGitHub = ghResult.committed
    commitUrl = ghResult.commitUrl
    sha = ghResult.sha
    githubError = ghResult.error
  }

  if (!savedLocally && !committedToGitHub) {
    return NextResponse.json(
      {
        error:
          githubError ||
          localError ||
          "Could not persist portfolio changes. Configure GITHUB_API_TOKEN for production saves.",
      },
      { status: 500 }
    )
  }

  if (savedLocally) {
    revalidatePath("/")
    revalidatePath("/projects")
    revalidatePath("/editor")
    revalidatePath("/about.md")
    revalidatePath("/projects.md")
    revalidatePath("/experience.md")
    revalidatePath("/llms.txt")
    revalidatePath("/llms-full.txt")
    revalidatePath("/og")
    revalidatePath("/vcard")
    for (const project of normalized.projects) {
      revalidatePath(`/projects/${project.id}`)
    }
  }

  return NextResponse.json({
    ok: true,
    content: normalized,
    savedLocally,
    committedToGitHub,
    commitUrl,
    sha,
  })
}
