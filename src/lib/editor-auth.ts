import "server-only"

import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto"
import { cookies } from "next/headers"

export const EDITOR_COOKIE_NAME = "pt_editor_session"
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const RATE_LIMIT_MAX_ATTEMPTS = 10

type AttemptRecord = {
  count: number
  resetAt: number
}

const failedAttempts = new Map<string, AttemptRecord>()

function getExpectedHashHex(): string | null {
  const raw = process.env.EDITOR_PASSWORD_HASH?.trim().toLowerCase()
  if (!raw || !/^[a-f0-9]{64}$/.test(raw)) {
    return null
  }
  return raw
}

function getSessionSigningKey(): Buffer | null {
  const customSecret = process.env.EDITOR_SESSION_SECRET?.trim()
  if (customSecret && customSecret.length >= 16) {
    return createHash("sha256").update(customSecret, "utf8").digest()
  }
  const hashHex = getExpectedHashHex()
  if (!hashHex) return null
  return createHmac("sha256", "pt-editor-session-v1").update(hashHex).digest()
}

export function isEditorConfigured(): boolean {
  return getExpectedHashHex() !== null
}

export function verifyEditorPassword(password: string): boolean {
  const expectedHex = getExpectedHashHex()
  if (!expectedHex || !password) return false

  const computed = createHash("sha256").update(password, "utf8").digest()
  const expected = Buffer.from(expectedHex, "hex")
  if (computed.length !== expected.length) return false

  return timingSafeEqual(computed, expected)
}

export function createEditorSessionToken(): string {
  const key = getSessionSigningKey()
  if (!key) {
    throw new Error("Editor authentication is not configured.")
  }

  const now = Date.now()
  const payload = {
    iat: now,
    exp: now + SESSION_TTL_MS,
    nonce: randomBytes(12).toString("hex"),
  }
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  )
  const signature = createHmac("sha256", key).update(payloadB64).digest("hex")
  return `${payloadB64}.${signature}`
}

export function verifyEditorSessionToken(token: string | undefined): boolean {
  if (!token) return false
  const key = getSessionSigningKey()
  if (!key) return false

  const parts = token.split(".")
  if (parts.length !== 2) return false
  const [payloadB64, sigHex] = parts
  if (!payloadB64 || !/^[a-f0-9]{64}$/i.test(sigHex)) return false

  const expectedSigHex = createHmac("sha256", key)
    .update(payloadB64)
    .digest("hex")
  const actualBuf = Buffer.from(sigHex.toLowerCase(), "hex")
  const expectedBuf = Buffer.from(expectedSigHex, "hex")
  if (actualBuf.length !== expectedBuf.length) return false
  if (!timingSafeEqual(actualBuf, expectedBuf)) return false

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { exp?: number }
    return typeof decoded.exp === "number" && decoded.exp > Date.now()
  } catch {
    return false
  }
}

export async function isEditorAuthenticated(): Promise<boolean> {
  if (!isEditorConfigured()) return false
  const store = await cookies()
  const token = store.get(EDITOR_COOKIE_NAME)?.value
  return verifyEditorSessionToken(token)
}

export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto")
  if (forwardedProto) {
    return forwardedProto.split(",")[0]?.trim() === "https"
  }
  try {
    return new URL(request.url).protocol === "https:"
  } catch {
    return process.env.NODE_ENV === "production"
  }
}

export function getSessionCookieOptions(request: Request) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isHttpsRequest(request),
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  }
}

export function checkLoginRateLimit(clientKey: string): {
  allowed: boolean
  retryAfterSeconds: number
} {
  const now = Date.now()
  const existing = failedAttempts.get(clientKey)
  if (!existing || existing.resetAt <= now) {
    return { allowed: true, retryAfterSeconds: 0 }
  }
  if (existing.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000)
      ),
    }
  }
  return { allowed: true, retryAfterSeconds: 0 }
}

export function recordFailedLoginAttempt(clientKey: string): void {
  const now = Date.now()
  const existing = failedAttempts.get(clientKey)
  if (!existing || existing.resetAt <= now) {
    failedAttempts.set(clientKey, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    })
    return
  }
  existing.count += 1
}

export function clearFailedLoginAttempts(clientKey: string): void {
  failedAttempts.delete(clientKey)
}
