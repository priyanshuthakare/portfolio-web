"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
} from "lucide-react"

import { DotGrid } from "@/features/manas/manas-layout"

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest("SHA-256", bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

export function EditorGate({ configured }: { configured: boolean }) {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [hashInput, setHashInput] = useState("")
  const [generatedHash, setGeneratedHash] = useState("")
  const [copiedHash, setCopiedHash] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!password || submitting) return

    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch("/api/editor/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) {
        setError(data.error || "Authentication failed.")
        return
      }
      router.refresh()
    } catch {
      setError("Network error while verifying password.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleGenerateHash(value: string) {
    setHashInput(value)
    setCopiedHash(false)
    if (!value) {
      setGeneratedHash("")
      return
    }
    const hex = await sha256Hex(value)
    setGeneratedHash(hex)
  }

  async function handleCopyEnv() {
    if (!generatedHash) return
    await navigator.clipboard.writeText(`EDITOR_PASSWORD_HASH=${generatedHash}`)
    setCopiedHash(true)
    setTimeout(() => setCopiedHash(false), 2000)
  }

  return (
    <section>
      <DotGrid className="h-6 sm:h-10" />

      <div className="pt-4">
        <Link href="/" className="manas-text-link">
          <ArrowLeft size={16} aria-hidden /> Back to portfolio
        </Link>
      </div>

      <div className="mx-auto mt-10 max-w-md sm:mt-16">
        <div
          className="rounded-xl p-6 sm:p-8"
          style={{
            border: "1px solid var(--manas-border)",
            background: "var(--manas-bg)",
          }}
        >
          <div className="flex items-center gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                border: "1px solid var(--manas-border)",
                color: "var(--manas-text)",
              }}
            >
              <Lock size={18} aria-hidden />
            </span>
            <div>
              <h1
                className="text-lg font-semibold"
                style={{ color: "var(--manas-text)" }}
              >
                Portfolio Editor
              </h1>
              <p className="text-xs" style={{ color: "var(--manas-muted)" }}>
                Owner access verified via SHA-256 hash
              </p>
            </div>
          </div>

          {configured ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="editor-password"
                  className="mb-1.5 block text-xs font-medium"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Access password
                </label>
                <div className="relative">
                  <input
                    id="editor-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your editor password"
                    autoComplete="current-password"
                    autoFocus
                    className="w-full rounded-md py-2.5 pr-10 pl-3 text-sm outline-none"
                    style={{
                      border: "1px solid var(--manas-border)",
                      background: "var(--manas-bg)",
                      color: "var(--manas-text)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center"
                    style={{ color: "var(--manas-muted)" }}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-md px-3 py-2 text-xs font-medium"
                  style={{
                    border: "1px solid #ef4444",
                    color: "#dc2626",
                  }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !password}
                className="manas-btn manas-btn-dark w-full disabled:cursor-not-allowed disabled:opacity-50"
              >
                <KeyRound size={16} aria-hidden />
                {submitting ? "Verifying..." : "Unlock editor"}
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <div
                className="rounded-lg p-3 text-xs leading-relaxed"
                style={{
                  border: "1px dashed var(--manas-rails)",
                  color: "var(--manas-muted)",
                }}
              >
                <p
                  className="font-semibold"
                  style={{ color: "var(--manas-text)" }}
                >
                  Setup required: EDITOR_PASSWORD_HASH
                </p>
                <p className="mt-1">
                  Add a 64-character SHA-256 hex digest to{" "}
                  <code>.env.local</code> (or Vercel Environment Variables),
                  then restart or redeploy.
                </p>
              </div>

              <div>
                <label
                  htmlFor="hash-generator-input"
                  className="mb-1.5 block text-xs font-medium"
                  style={{ color: "var(--manas-muted)" }}
                >
                  Generate SHA-256 hash locally (runs in browser)
                </label>
                <input
                  id="hash-generator-input"
                  type="password"
                  value={hashInput}
                  onChange={(e) => void handleGenerateHash(e.target.value)}
                  placeholder="Type your chosen password to hash"
                  className="w-full rounded-md px-3 py-2 text-sm outline-none"
                  style={{
                    border: "1px solid var(--manas-border)",
                    background: "var(--manas-bg)",
                    color: "var(--manas-text)",
                  }}
                />
              </div>

              {generatedHash && (
                <div
                  className="rounded-md p-3 font-mono text-[11px] break-all"
                  style={{
                    border: "1px solid var(--manas-border)",
                    color: "var(--manas-text)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <span style={{ color: "var(--manas-muted)" }}>
                      .env.local entry
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyEnv()}
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] hover:opacity-80"
                      style={{
                        border: "1px solid var(--manas-border)",
                        color: "var(--manas-text)",
                      }}
                    >
                      {copiedHash ? <Check size={12} /> : <Copy size={12} />}
                      {copiedHash ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <code>EDITOR_PASSWORD_HASH={generatedHash}</code>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
