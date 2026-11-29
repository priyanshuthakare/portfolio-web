import { NextResponse } from "next/server"

import { isEditorAuthenticated } from "@/lib/editor-auth"
import { saveImageAsset } from "@/features/portfolio/data/portfolio-store"

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
}

const MAX_BYTES = 4 * 1024 * 1024

function sanitizeSlug(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/(^-|-$)/g, "")
  return cleaned || `asset-${Date.now()}`
}

export async function POST(request: Request) {
  if (!(await isEditorAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data." },
      { status: 400 }
    )
  }

  const file = formData.get("file")
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Image file is required." },
      { status: 400 }
    )
  }

  const ext = ALLOWED_MIME_TYPES[file.type]
  if (!ext) {
    return NextResponse.json(
      { error: "Unsupported image format. Use PNG, JPG, WEBP, GIF, or SVG." },
      { status: 400 }
    )
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Image must be 4 MB or smaller." },
      { status: 400 }
    )
  }

  const slugHint = String(formData.get("slug") || file.name || "project")
  const modeRaw = String(formData.get("mode") || "auto")
  const mode = modeRaw === "local" || modeRaw === "github" ? modeRaw : "auto"

  const filename = `${sanitizeSlug(slugHint)}-${Date.now().toString(36)}.${ext}`
  const buffer = Buffer.from(await file.arrayBuffer())

  const result = await saveImageAsset({ filename, buffer, mode })
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    url: result.url,
    savedLocally: result.savedLocally,
    committedToGitHub: result.committedToGitHub,
    commitUrl: result.commitUrl,
  })
}
