export function slugifyUnique(
  input: string,
  existingIds: Iterable<string>,
  fallback = "item"
): string {
  const used = new Set(existingIds)
  const base =
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || fallback

  if (!used.has(base)) return base
  let counter = 2
  while (used.has(`${base}-${counter}`)) {
    counter += 1
  }
  return `${base}-${counter}`
}

export function moveArrayItem<T>(
  items: T[],
  fromIndex: number,
  toIndex: number
): T[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length ||
    fromIndex === toIndex
  ) {
    return items
  }
  const next = [...items]
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  return next
}

export async function uploadEditorImage(
  file: File,
  slug: string
): Promise<{ url: string; committedToGitHub?: boolean }> {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("slug", slug)

  const res = await fetch("/api/editor/upload", {
    method: "POST",
    body: formData,
  })

  const data = (await res.json()) as {
    url?: string
    error?: string
    committedToGitHub?: boolean
  }

  if (!res.ok || !data.url) {
    throw new Error(data.error || "Failed to upload image.")
  }

  return {
    url: data.url,
    committedToGitHub: data.committedToGitHub,
  }
}
