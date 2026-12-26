"use client"

import {
  ArrowLeft,
  Check,
  ChevronDown,
  CloudUpload,
  Download,
  Frame,
  Loader2,
  Maximize2,
  Redo2,
  RotateCcw,
  Sun,
  Undo2,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"
import { CANVAS_PRESETS, CANVAS_THEMES } from "@/lib/presets"
import type {
  CanvasPreset,
  CanvasPresetId,
  CanvasTheme,
  ExportFormat,
} from "@/types/poster"
import { controlClass } from "./Controls"

const EXPORT_OPTIONS: readonly {
  format: ExportFormat
  label: string
  description: string
}[] = [
  {
    format: "png",
    label: "PNG",
    description: "Lossless — Exact Pixels (2×)",
  },
  {
    format: "jpg",
    label: "JPG",
    description: "95% High Quality",
  },
  {
    format: "webp",
    label: "WebP",
    description: "Web Optimized",
  },
  {
    format: "svg",
    label: "SVG",
    description: "Vector",
  },
]

export function TopNavbar({
  fileName,
  onFileNameChange,
  preset,
  onPresetChange,
  canvasTheme,
  onCanvasThemeChange,
  safeMargins,
  onToggleSafeMargins,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetPositions,
  isSaving,
  justSaved,
  onSave,
  isExporting,
  exportingFormat,
  onExport,
}: {
  fileName: string
  onFileNameChange: (name: string) => void
  preset: CanvasPreset
  onPresetChange: (presetId: CanvasPresetId) => void
  canvasTheme: CanvasTheme
  onCanvasThemeChange: (theme: CanvasTheme) => void
  safeMargins: boolean
  onToggleSafeMargins: () => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onResetPositions: () => void
  isSaving: boolean
  justSaved: boolean
  onSave: () => void
  isExporting: boolean
  exportingFormat: ExportFormat | null
  onExport: (format: ExportFormat) => void
}) {
  const [downloadOpen, setDownloadOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!downloadOpen) return
    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setDownloadOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDownloadOpen(false)
    }
    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [downloadOpen])

  return (
    <header className="pt-safe sticky top-0 z-30 border-b border-brand-border bg-canvas">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5 lg:min-h-[68px] lg:flex-nowrap lg:gap-3">
        {/* Left: Back to Files */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/"
            title="Back to Start Page"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-brand-border bg-jade-whisper px-2.5 text-xs font-semibold text-ink-primary transition-colors hover:bg-jade-light hover:text-brand-jade sm:px-3 sm:text-sm dark:hover:text-[#7CC4B8]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span>Files</span>
          </Link>
        </div>

        {/* Center: Editable Custom File Name */}
        <div className="order-3 flex w-full min-w-0 items-center gap-2 sm:order-2 sm:w-auto sm:max-w-[260px] sm:flex-1 lg:max-w-[300px]">
          <input
            type="text"
            value={fileName}
            onChange={(e) => onFileNameChange(e.target.value)}
            placeholder="Untitled Poster"
            aria-label="Poster file name"
            className="min-h-10 w-full min-w-0 rounded-lg border border-transparent bg-jade-whisper px-3 text-sm font-semibold text-ink-primary transition-colors placeholder:text-ink-secondary/60 hover:border-brand-border focus:border-brand-jade focus:bg-canvas"
          />
          <span className="hidden shrink-0 rounded-full bg-jade-tint px-2 py-0.5 font-ui text-[11px] font-semibold text-brand-jade xl:inline-flex dark:text-[#7CC4B8]">
            {preset.ratio}
          </span>
        </div>

        {/* Right: Controls, Save, Export */}
        <div className="order-2 flex flex-wrap items-center gap-1.5 sm:order-3 sm:flex-nowrap">
          {/* Canvas Size Preset Dropdown */}
          <label className="relative hidden items-center md:inline-flex">
            <Maximize2
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 size-4 text-brand-jade dark:text-[#7CC4B8]"
            />
            <select
              aria-label="Canvas size preset"
              value={preset.id}
              onChange={(e) => onPresetChange(e.target.value as CanvasPresetId)}
              className="min-h-10 max-w-[205px] appearance-none rounded-lg border border-brand-border bg-canvas py-1.5 pr-7 pl-8 text-xs font-semibold text-ink-primary outline-brand-jade transition-colors hover:bg-jade-whisper xl:max-w-[235px] xl:text-sm"
            >
              {CANVAS_PRESETS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.shortLabel} — {item.width}×{item.height}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2 size-3.5 text-ink-secondary"
            />
          </label>

          {/* Safe Margins Toggle */}
          <button
            type="button"
            aria-label="Toggle Safe Margins (75px)"
            aria-pressed={safeMargins}
            title="Toggle Safe Margins (75px)"
            onClick={onToggleSafeMargins}
            className={`${controlClass} hidden border lg:inline-flex ${
              safeMargins
                ? "border-brand-jade/40 bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                : "border-transparent text-ink-secondary"
            }`}
          >
            <Frame aria-hidden="true" className="size-4" />
          </button>

          {/* Canvas Theme Selector */}
          {/* <label className="relative hidden items-center xl:inline-flex">
            <Sun
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 size-4 text-brand-jade dark:text-[#7CC4B8]"
            />
            <select
              aria-label="Poster canvas theme"
              value={canvasTheme}
              onChange={(e) =>
                onCanvasThemeChange(e.target.value as CanvasTheme)
              }
              className="min-h-10 appearance-none rounded-lg border border-brand-border bg-canvas py-1.5 pr-7 pl-8 text-xs font-semibold text-ink-primary outline-brand-jade transition-colors hover:bg-jade-whisper"
            >
              {CANVAS_THEMES.map((theme) => (
                <option key={theme} value={theme}>
                  {theme}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-2 size-3.5 text-ink-secondary"
            />
          </label> */}

          {/* Undo / Redo */}
          <div
            className="inline-flex items-center rounded-lg border border-brand-border bg-jade-whisper p-0.5"
            role="group"
            aria-label="History controls"
          >
            <button
              type="button"
              title="Undo (Ctrl+Z / Cmd+Z)"
              aria-label="Undo"
              disabled={!canUndo}
              onClick={onUndo}
              className="grid size-9 place-items-center rounded-md text-ink-primary transition-colors hover:bg-canvas disabled:pointer-events-none disabled:opacity-35"
            >
              <Undo2 aria-hidden="true" className="size-4" />
            </button>
            <button
              type="button"
              title="Redo (Ctrl+Y / Cmd+Shift+Z)"
              aria-label="Redo"
              disabled={!canRedo}
              onClick={onRedo}
              className="grid size-9 place-items-center rounded-md text-ink-primary transition-colors hover:bg-canvas disabled:pointer-events-none disabled:opacity-35"
            >
              <Redo2 aria-hidden="true" className="size-4" />
            </button>
          </div>

          {/* Reset Positions (desktop) */}
          <button
            type="button"
            title="Reset Positions"
            aria-label="Reset Positions"
            onClick={onResetPositions}
            className="hidden min-h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:bg-jade-light hover:text-ink-primary lg:inline-flex"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            <span className="hidden xl:inline">Reset Positions</span>
          </button>

          {/* Animated UI Theme Toggler */}
          <AnimatedThemeToggler
            title="Toggle editor light / dark mode"
            className="grid size-10 place-items-center rounded-lg border border-brand-border bg-canvas text-ink-primary transition-colors hover:bg-jade-light hover:text-brand-jade dark:hover:text-[#7CC4B8]"
          />

          {/* Cloud Save Button */}
          <button
            type="button"
            disabled={isSaving}
            onClick={onSave}
            className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors sm:text-sm ${
              justSaved
                ? "border-brand-jade bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                : "border-brand-jade/40 bg-jade-tint text-brand-jade hover:bg-jade-light dark:text-[#7CC4B8]"
            } disabled:opacity-70`}
          >
            {isSaving ? (
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
            ) : justSaved ? (
              <Check aria-hidden="true" className="size-4" />
            ) : (
              <CloudUpload aria-hidden="true" className="size-4" />
            )}
            <span>{isSaving ? "Saving…" : justSaved ? "Saved" : "Save"}</span>
          </button>

          {/* Multi-Format Export Dropdown */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={downloadOpen}
              disabled={isExporting}
              onClick={() => setDownloadOpen((prev) => !prev)}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-brand-jade px-3 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition-colors hover:bg-brand-jade-hover disabled:opacity-75 sm:px-3.5 sm:text-sm"
            >
              {isExporting ? (
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              ) : (
                <Download aria-hidden="true" className="size-4" />
              )}
              <span className="hidden sm:inline">
                {isExporting
                  ? `${(exportingFormat ?? "png").toUpperCase()}…`
                  : "Export"}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`size-3.5 transition-transform ${
                  downloadOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {downloadOpen && !isExporting && (
              <div
                role="menu"
                aria-label="Download format options"
                className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-brand-border bg-canvas p-1.5 shadow-[0_14px_38px_rgba(17,22,20,0.16)]"
              >
                <div className="px-2.5 pt-1.5 pb-1 font-ui text-[11px] font-semibold tracking-wider text-ink-secondary uppercase">
                  Export {preset.width} × {preset.height} px
                </div>
                {EXPORT_OPTIONS.map((option) => (
                  <button
                    key={option.format}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setDownloadOpen(false)
                      onExport(option.format)
                    }}
                    className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-jade-tint"
                  >
                    <div>
                      <div className="text-sm font-semibold text-ink-primary">
                        {option.label}
                      </div>
                      <div className="font-ui text-xs text-ink-secondary">
                        {option.description}
                      </div>
                    </div>
                    <span className="rounded-md bg-jade-light px-1.5 py-0.5 font-ui text-[11px] font-semibold text-brand-jade uppercase dark:text-[#7CC4B8]">
                      .{option.format}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
