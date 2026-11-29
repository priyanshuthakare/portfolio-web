import { NextResponse } from "next/server"
import { z } from "zod"

import {
  checkLoginRateLimit,
  clearFailedLoginAttempts,
  createEditorSessionToken,
  EDITOR_COOKIE_NAME,
  getSessionCookieOptions,
  isEditorAuthenticated,
  isEditorConfigured,
  isHttpsRequest,
  recordFailedLoginAttempt,
  verifyEditorPassword,
} from "@/lib/editor-auth"

const authBodySchema = z.object({
  password: z.string().min(1, "Password is required"),
})

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown"
  }
  return request.headers.get("x-real-ip")?.trim() || "local"
}

export async function GET() {
  return NextResponse.json({
    configured: isEditorConfigured(),
    authenticated: await isEditorAuthenticated(),
  })
}

export async function POST(request: Request) {
  if (!isEditorConfigured()) {
    return NextResponse.json(
      {
        error:
          "Editor access hash is not configured. Set EDITOR_PASSWORD_HASH in your environment variables.",
      },
      { status: 503 }
    )
  }

  const clientKey = getClientKey(request)
  const limit = checkLoginRateLimit(clientKey)
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Try again in ${limit.retryAfterSeconds}s.`,
      },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 })
  }

  const parsed = authBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Password is required." },
      { status: 400 }
    )
  }

  if (!verifyEditorPassword(parsed.data.password)) {
    recordFailedLoginAttempt(clientKey)
    return NextResponse.json({ error: "Invalid password." }, { status: 401 })
  }

  clearFailedLoginAttempts(clientKey)
  const token = createEditorSessionToken()
  const response = NextResponse.json({ ok: true })
  response.cookies.set(
    EDITOR_COOKIE_NAME,
    token,
    getSessionCookieOptions(request)
  )
  return response
}

export async function DELETE(request: Request) {
  const response = NextResponse.json({ ok: true })
  response.cookies.set(EDITOR_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: 0,
  })
  return response
}
