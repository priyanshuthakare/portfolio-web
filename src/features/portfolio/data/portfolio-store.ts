import "server-only"

import { access, constants, mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"

import { SOURCE_CODE_GITHUB_REPO } from "@/config/site"

import {
  normalizePortfolioContent,
  portfolioContentSchema,
  type PortfolioContent,
} from "../types/portfolio-content"
import { SEED_PORTFOLIO_CONTENT } from "./seed-content"

const PORTFOLIO_JSON_REL_PATH =
  "src/features/portfolio/data/portfolio-content.json"
const PORTFOLIO_JSON_ABS_PATH = join(process.cwd(), PORTFOLIO_JSON_REL_PATH)

export type EditorCapabilities = {
  writableFs: boolean
  githubConfigured: boolean
  repo: string
  branch: string
}

function getGitHubTarget() {
  return {
    token: process.env.GITHUB_API_TOKEN?.trim() || "",
    repo: process.env.EDITOR_GITHUB_REPO?.trim() || SOURCE_CODE_GITHUB_REPO,
    branch: process.env.EDITOR_GITHUB_BRANCH?.trim() || "main",
  }
}

export async function isLocalFilesystemWritable(): Promise<boolean> {
  if (process.env.VERCEL === "1") return false
  try {
    await access(PORTFOLIO_JSON_ABS_PATH, constants.W_OK)
    return true
  } catch {
    try {
      await access(dirname(PORTFOLIO_JSON_ABS_PATH), constants.W_OK)
      return true
    } catch {
      return false
    }
  }
}

export async function getEditorCapabilities(): Promise<EditorCapabilities> {
  const { token, repo, branch } = getGitHubTarget()
  return {
    writableFs: await isLocalFilesystemWritable(),
    githubConfigured: Boolean(token),
    repo,
    branch,
  }
}

export async function readPortfolioContent(): Promise<PortfolioContent> {
  try {
    const raw = await readFile(PORTFOLIO_JSON_ABS_PATH, "utf8")
    const parsed = portfolioContentSchema.parse(JSON.parse(raw))
    return normalizePortfolioContent(parsed)
  } catch {
    return SEED_PORTFOLIO_CONTENT
  }
}

export async function writePortfolioContentLocal(
  content: PortfolioContent
): Promise<{ savedLocally: boolean; error?: string }> {
  const normalized = normalizePortfolioContent(
    portfolioContentSchema.parse(content)
  )
  const serialized = `${JSON.stringify(normalized, null, 2)}\n`
  try {
    await mkdir(dirname(PORTFOLIO_JSON_ABS_PATH), { recursive: true })
    await writeFile(PORTFOLIO_JSON_ABS_PATH, serialized, "utf8")
    return { savedLocally: true }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to write local file"
    return { savedLocally: false, error: message }
  }
}

async function commitFileToGitHub({
  repoPath,
  contentBase64,
  message,
}: {
  repoPath: string
  contentBase64: string
  message: string
}): Promise<{
  committed: boolean
  sha?: string
  commitUrl?: string
  error?: string
}> {
  const { token, repo, branch } = getGitHubTarget()
  if (!token) {
    return {
      committed: false,
      error: "GITHUB_API_TOKEN is not configured on the server.",
    }
  }

  const encodedPath = repoPath
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/")
  const apiUrl = `https://api.github.com/repos/${repo}/contents/${encodedPath}`
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-editor",
    "X-GitHub-Api-Version": "2022-11-28",
  }

  let existingSha: string | undefined
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    headers,
    cache: "no-store",
  })
  if (getRes.ok) {
    const data = (await getRes.json()) as { sha?: string }
    existingSha = data.sha
  } else if (getRes.status !== 404) {
    const text = await getRes.text()
    return {
      committed: false,
      error: `GitHub lookup failed (${getRes.status}): ${text}`,
    }
  }

  const putRes = await fetch(apiUrl, {
    method: "PUT",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      content: contentBase64,
      branch,
      ...(existingSha ? { sha: existingSha } : {}),
    }),
  })

  if (!putRes.ok) {
    const text = await putRes.text()
    return {
      committed: false,
      error: `GitHub commit failed (${putRes.status}): ${text}`,
    }
  }

  const result = (await putRes.json()) as {
    commit?: { sha?: string; html_url?: string }
  }

  return {
    committed: true,
    sha: result.commit?.sha,
    commitUrl: result.commit?.html_url,
  }
}

export async function commitPortfolioContentToGitHub(
  content: PortfolioContent,
  message = "chore(portfolio): update content via editor"
) {
  const normalized = normalizePortfolioContent(
    portfolioContentSchema.parse(content)
  )
  const serialized = `${JSON.stringify(normalized, null, 2)}\n`
  return commitFileToGitHub({
    repoPath: PORTFOLIO_JSON_REL_PATH,
    contentBase64: Buffer.from(serialized, "utf8").toString("base64"),
    message,
  })
}

export async function saveImageAsset({
  filename,
  buffer,
  mode,
}: {
  filename: string
  buffer: Buffer
  mode: "auto" | "local" | "github"
}): Promise<{
  url: string
  savedLocally: boolean
  committedToGitHub: boolean
  commitUrl?: string
  error?: string
}> {
  const repoPath = `public/projects/${filename}`
  const absPath = join(process.cwd(), repoPath)
  const url = `/projects/${filename}`

  let savedLocally = false
  let localError: string | undefined

  if (mode !== "github" || (await isLocalFilesystemWritable())) {
    try {
      await mkdir(dirname(absPath), { recursive: true })
      await writeFile(absPath, buffer)
      savedLocally = true
    } catch (error) {
      localError =
        error instanceof Error ? error.message : "Local image write failed"
    }
  }

  const shouldCommitGitHub =
    mode === "github" || (mode === "auto" && !savedLocally)

  let committedToGitHub = false
  let commitUrl: string | undefined
  let githubError: string | undefined

  if (shouldCommitGitHub) {
    const res = await commitFileToGitHub({
      repoPath,
      contentBase64: buffer.toString("base64"),
      message: `chore(portfolio): upload ${filename} via editor`,
    })
    committedToGitHub = res.committed
    commitUrl = res.commitUrl
    githubError = res.error
  }

  return {
    url,
    savedLocally,
    committedToGitHub,
    commitUrl,
    error:
      !savedLocally && !committedToGitHub
        ? githubError || localError
        : undefined,
  }
}
