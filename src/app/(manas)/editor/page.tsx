import type { Metadata } from "next"

import { isEditorAuthenticated, isEditorConfigured } from "@/lib/editor-auth"
import { EditorGate } from "@/features/editor/editor-gate"
import { EditorWorkspace } from "@/features/editor/editor-workspace"
import { ManasLayout } from "@/features/manas/manas-layout"
import { ManasThemeProvider } from "@/features/manas/theme-provider"
import {
  getEditorCapabilities,
  readPortfolioContent,
} from "@/features/portfolio/data/portfolio-store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Editor",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function EditorPage() {
  const configured = isEditorConfigured()
  const authenticated = await isEditorAuthenticated()

  if (!authenticated) {
    return (
      <ManasThemeProvider>
        <ManasLayout>
          <EditorGate configured={configured} />
        </ManasLayout>
      </ManasThemeProvider>
    )
  }

  const [initialContent, capabilities] = await Promise.all([
    readPortfolioContent(),
    getEditorCapabilities(),
  ])

  return (
    <ManasThemeProvider>
      <ManasLayout>
        <EditorWorkspace
          initialContent={initialContent}
          capabilities={capabilities}
        />
      </ManasLayout>
    </ManasThemeProvider>
  )
}
