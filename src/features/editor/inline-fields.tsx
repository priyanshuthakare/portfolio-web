"use client"

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"
import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from "lucide-react"

import { cn } from "@/lib/utils"

export function InlineText({
  value,
  onChange,
  placeholder = "Click to edit...",
  className,
  style,
  ariaLabel,
  allowEmpty = false,
}: {
  value: string
  onChange: (next: string) => void
  placeholder?: string
  className?: string
  style?: CSSProperties
  ariaLabel?: string
  allowEmpty?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editing])

  function commit() {
    setEditing(false)
    const trimmed = draft.trim()
    if (!allowEmpty && !trimmed) {
      setDraft(value)
      return
    }
    if (trimmed !== value) {
      onChange(trimmed)
    }
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={draft}
        aria-label={ariaLabel || placeholder}
        placeholder={placeholder}
        onChange={(e) => {
          setDraft(e.target.value)
          if (allowEmpty || e.target.value.trim()) {
            onChange(e.target.value)
          }
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault()
            commit()
          } else if (e.key === "Escape") {
            e.preventDefault()
            setDraft(value)
            onChange(value)
            setEditing(false)
          }
        }}
        className={cn(
          "-mx-1 w-full min-w-[4ch] rounded bg-transparent px-1 outline-2 outline-[var(--manas-text)] outline-dashed",
          className
        )}
        style={style}
      />
    )
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={ariaLabel ? `Edit ${ariaLabel}` : "Edit text"}
      onClick={(e) => {
        e.stopPropagation()
        setDraft(value)
        setEditing(true)
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          e.stopPropagation()
          setDraft(value)
          setEditing(true)
        }
      }}
      className={cn(
        "-mx-1 cursor-text rounded px-1 transition-colors hover:outline-1 hover:outline-[var(--manas-rails)] hover:outline-dashed focus-visible:outline-2 focus-visible:outline-[var(--manas-text)]",
        !value && "opacity-60",
        className
      )}
      style={style}
    >
      {value || placeholder}
    </span>
  )
}

export function InlineTextarea({
  value,
  onChange,
  placeholder = "Click to edit...",
  className,
  style,
  ariaLabel,
  rows = 2,
}: {
  value: string
  onChange: (next: string) => void
  placeholder?: string
  className?: string
  style?: CSSProperties
  ariaLabel?: string
  rows?: number
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const ref = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus()
      ref.current.style.height = "auto"
      ref.current.style.height = `${ref.current.scrollHeight}px`
    }
  }, [editing])

  function resize(el: HTMLTextAreaElement) {
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }

  function commit() {
    setEditing(false)
    const trimmed = draft.trim()
    if (!trimmed) {
      setDraft(value)
      return
    }
    if (trimmed !== value) {
      onChange(trimmed)
    }
  }

  if (editing) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        value={draft}
        aria-label={ariaLabel || placeholder}
        placeholder={placeholder}
        onChange={(e) => {
          setDraft(e.target.value)
          resize(e.target)
          if (e.target.value.trim()) {
            onChange(e.target.value)
          }
        }}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault()
            setDraft(value)
            onChange(value)
            setEditing(false)
          }
        }}
        className={cn(
          "-mx-1 w-full resize-none overflow-hidden rounded bg-transparent px-1 outline-2 outline-[var(--manas-text)] outline-dashed",
          className
        )}
        style={style}
      />
    )
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={ariaLabel ? `Edit ${ariaLabel}` : "Edit text"}
      onClick={(e) => {
        e.stopPropagation()
        setDraft(value)
        setEditing(true)
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          e.stopPropagation()
          setDraft(value)
          setEditing(true)
        }
      }}
      className={cn(
        "-mx-1 block cursor-text rounded px-1 transition-colors hover:outline-1 hover:outline-[var(--manas-rails)] hover:outline-dashed focus-visible:outline-2 focus-visible:outline-[var(--manas-text)]",
        !value && "opacity-60",
        className
      )}
      style={{ ...style, whiteSpace: "pre-line" }}
    >
      {value || placeholder}
    </span>
  )
}

export function SectionFrame({
  label,
  visible,
  onToggleVisible,
  onMoveUp,
  onMoveDown,
  onDelete,
  extraControls,
  children,
}: {
  label: string
  visible?: boolean
  onToggleVisible?: () => void
  onMoveUp?: () => void
  onMoveDown?: () => void
  onDelete?: () => void
  extraControls?: ReactNode
  children: ReactNode
}) {
  const isHidden = visible === false

  return (
    <div
      className={cn(
        "group/section relative rounded-xl transition-all",
        isHidden && "opacity-55"
      )}
    >
      <div
        className="mt-8 mb-1 flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-1.5 font-mono text-[11px]"
        style={{
          border: "1px dashed var(--manas-rails)",
          background:
            "color-mix(in srgb, var(--manas-border) 35%, var(--manas-bg))",
          color: "var(--manas-muted)",
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="font-semibold tracking-wider uppercase"
            style={{ color: "var(--manas-text)" }}
          >
            {label}
          </span>
          {isHidden && (
            <span
              className="rounded px-1.5 py-0.5 text-[10px]"
              style={{
                border: "1px solid var(--manas-border)",
                color: "var(--manas-muted)",
              }}
            >
              Hidden on live site
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {extraControls}
          {onToggleVisible && (
            <button
              type="button"
              onClick={onToggleVisible}
              title={
                isHidden
                  ? "Show section on live site"
                  : "Hide section on live site"
              }
              aria-label={isHidden ? `Show ${label}` : `Hide ${label}`}
              className="inline-flex items-center gap-1 rounded px-2 py-1 hover:opacity-80"
              style={{
                border: "1px solid var(--manas-border)",
                background: "var(--manas-bg)",
                color: "var(--manas-text)",
              }}
            >
              {isHidden ? <EyeOff size={12} /> : <Eye size={12} />}
              <span>{isHidden ? "Hidden" : "Visible"}</span>
            </button>
          )}
          {onMoveUp && (
            <button
              type="button"
              onClick={onMoveUp}
              title="Move section up"
              aria-label={`Move ${label} up`}
              className="inline-flex items-center justify-center rounded p-1 hover:opacity-80"
              style={{
                border: "1px solid var(--manas-border)",
                background: "var(--manas-bg)",
                color: "var(--manas-text)",
              }}
            >
              <ArrowUp size={12} />
            </button>
          )}
          {onMoveDown && (
            <button
              type="button"
              onClick={onMoveDown}
              title="Move section down"
              aria-label={`Move ${label} down`}
              className="inline-flex items-center justify-center rounded p-1 hover:opacity-80"
              style={{
                border: "1px solid var(--manas-border)",
                background: "var(--manas-bg)",
                color: "var(--manas-text)",
              }}
            >
              <ArrowDown size={12} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={onDelete}
              title="Delete section"
              aria-label={`Delete ${label}`}
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-red-600 hover:opacity-80"
              style={{
                border: "1px solid var(--manas-border)",
                background: "var(--manas-bg)",
              }}
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>

      {children}
    </div>
  )
}
