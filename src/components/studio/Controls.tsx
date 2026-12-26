"use client"

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  ChevronDown,
  Italic,
  Lock,
  Unlock,
  Upload,
} from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import {
  BRAND_COLORS,
  EXTENDED_SWATCHES,
  FONT_FAMILIES,
  FONT_WEIGHTS,
} from "@/lib/presets"
import type { FontFamilyName, TextAlign, TextStyle } from "@/types/poster"

export const fieldClass =
  "min-h-10 w-full rounded-lg border border-brand-border bg-canvas px-3 text-sm text-ink-primary transition-colors placeholder:text-ink-secondary/60 outline-brand-jade"

export const controlClass =
  "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold whitespace-nowrap outline-brand-jade transition-colors hover:bg-jade-light disabled:pointer-events-none disabled:opacity-45"

export const labelClass = "text-xs font-medium text-ink-secondary"

export function Dropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <label className={`grid min-w-0 gap-1.5 ${labelClass}`}>
      <span>{label}</span>
      <span className="relative">
        <select
          className={`${fieldClass} appearance-none pr-8 font-medium`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-ink-secondary"
        />
      </span>
    </label>
  )
}

export function Range({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  suffix = "%",
  onChange,
  onCommit,
}: {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  suffix?: string
  onChange: (value: number) => void
  onCommit?: () => void
}) {
  return (
    <label className="grid min-w-0 gap-0.5">
      <span
        className={`flex flex-wrap items-center justify-between gap-x-1 ${labelClass}`}
      >
        <span>{label}</span>
        <span className="font-ui text-xs font-semibold text-brand-jade tabular-nums dark:text-[#7CC4B8]">
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        className="h-8 w-full accent-brand-jade outline-brand-jade"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
        onPointerUp={() => onCommit?.()}
        onKeyUp={() => onCommit?.()}
      />
    </label>
  )
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-lg text-left outline-brand-jade ${labelClass}`}
    >
      <span>{label}</span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
          checked ? "bg-brand-jade" : "bg-scroll-hover"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0 size-4 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[18px]" : "translate-x-0.5"
          }`}
        />
      </span>
    </button>
  )
}

export function ColorPicker({
  label,
  value,
  onChange,
  swatches,
}: {
  label: string
  value: string
  onChange: (color: string) => void
  swatches?: readonly { name: string; hex: string }[]
}) {
  const normalized = value.toLowerCase()
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className={`flex min-h-10 items-center gap-2 ${labelClass}`}>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="size-9 rounded-lg border border-brand-border bg-canvas p-0.5 outline-brand-jade"
          />
          <span>{label}</span>
        </label>
        {swatches && (
          <div
            className="flex flex-wrap items-center gap-1"
            role="group"
            aria-label={`${label} swatches`}
          >
            {swatches.map(({ name, hex }) => {
              const active = normalized === hex.toLowerCase()
              const lightSwatch = hex.toLowerCase() === "#ffffff"
              return (
                <button
                  key={hex}
                  type="button"
                  title={`${name} (${hex})`}
                  aria-label={`${label}: ${name}`}
                  aria-pressed={active}
                  onClick={() => onChange(hex)}
                  className="grid size-8 place-items-center rounded-lg border border-transparent transition-colors hover:bg-jade-light"
                >
                  <span
                    className="grid size-5 place-items-center rounded-full border border-scroll-hover shadow-xs"
                    style={{
                      background: hex,
                      color: lightSwatch ? BRAND_COLORS.ink : BRAND_COLORS.white,
                    }}
                  >
                    {active && <Check aria-hidden="true" className="size-3" />}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export function PillSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: () => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors outline-brand-jade ${
        checked
          ? "border-[#145C52] bg-[#145C52]"
          : "border-[#DDE8E4] bg-[#DDE8E4] dark:border-brand-border dark:bg-surface-border"
      }`}
    >
      <span
        className={`pointer-events-none inline-block size-3.5 rounded-full bg-white shadow-xs transition-transform ${
          checked ? "translate-x-[18px]" : "translate-x-0.5"
        }`}
      />
    </button>
  )
}

export function SectionAccordion({
  id,
  title,
  icon,
  open,
  onToggle,
  visible = true,
  onToggleVisible,
  locked,
  onToggleLock,
  badge,
  children,
}: {
  id: string
  title: string
  icon: ReactNode
  open: boolean
  onToggle: () => void
  visible?: boolean
  onToggleVisible?: () => void
  locked?: boolean
  onToggleLock?: () => void
  badge?: string
  children: ReactNode
}) {
  const panelId = `${id}-controls`
  const isExpanded = open && visible
  return (
    <section
      className={`rounded-xl border border-brand-border bg-canvas shadow-[0_1px_2px_rgba(17,22,20,0.03)] transition-opacity ${
        visible ? "" : "bg-jade-whisper/70"
      }`}
    >
      <div className="flex items-center gap-1 pr-2">
        <h2 className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={panelId}
            onClick={onToggle}
            className={`flex min-h-[50px] w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm font-semibold text-ink-primary outline-brand-jade transition-all hover:bg-jade-whisper ${
              visible ? "" : "opacity-55"
            }`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-jade-tint text-brand-jade dark:text-[#7CC4B8]">
              {icon}
            </span>
            <span className="min-w-0 flex-1 truncate">{title}</span>
            {badge && (
              <span className="rounded-full bg-jade-tint px-2 py-0.5 font-ui text-[10px] font-semibold tracking-wide text-brand-jade uppercase dark:text-[#7CC4B8]">
                {badge}
              </span>
            )}
            <ChevronDown
              aria-hidden="true"
              className={`size-4 shrink-0 text-ink-secondary transition-transform ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </h2>
        {onToggleLock && (
          <button
            type="button"
            title={locked ? `Unlock ${title}` : `Lock ${title}`}
            aria-label={locked ? `Unlock ${title}` : `Lock ${title}`}
            aria-pressed={locked}
            disabled={!visible}
            onClick={onToggleLock}
            className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors disabled:pointer-events-none disabled:opacity-35 ${
              locked
                ? "bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                : "text-ink-secondary hover:bg-jade-whisper hover:text-ink-primary"
            }`}
          >
            {locked ? (
              <Lock aria-hidden="true" className="size-3.5" />
            ) : (
              <Unlock aria-hidden="true" className="size-3.5" />
            )}
          </button>
        )}
        {onToggleVisible && (
          <PillSwitch
            checked={visible}
            onChange={onToggleVisible}
            label={`Toggle ${title} visibility`}
          />
        )}
      </div>
      <div
        id={panelId}
        hidden={!isExpanded}
        className="space-y-3 border-t border-brand-border/60 px-3.5 pt-3 pb-3.5"
      >
        {children}
      </div>
    </section>
  )
}

export function UploadDropzone({
  label,
  title,
  fileName,
  accept,
  onFile,
}: {
  label: string
  title: string
  fileName?: string
  accept: string
  onFile: (file: File) => void
}) {
  const [over, setOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const file = e.dataTransfer.files[0]
        if (file) onFile(file)
      }}
      className={`rounded-lg border border-dashed transition-colors ${
        over
          ? "border-brand-jade bg-jade-light"
          : "border-scroll-hover bg-jade-whisper hover:bg-jade-tint"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
          e.target.value = ""
        }}
      />
      <button
        type="button"
        aria-label={label}
        onClick={() => inputRef.current?.click()}
        className="flex min-h-[68px] w-full min-w-0 items-center gap-3 rounded-lg px-3 text-left outline-brand-jade"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-border bg-canvas text-brand-jade dark:text-[#7CC4B8]">
          <Upload aria-hidden="true" className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-brand-jade dark:text-[#7CC4B8]">
            {fileName || title}
          </span>
          <span className="block text-xs text-ink-secondary">
            Drop a file here or browse
          </span>
        </span>
      </button>
    </div>
  )
}

export function TextEditor({
  label,
  text,
  onText,
  onTextBlur,
  settings,
  onStyle,
  onCommit,
  min,
  max,
}: {
  label: string
  text: string
  onText: (text: string) => void
  onTextBlur?: () => void
  settings: TextStyle
  onStyle: (settings: TextStyle, commit?: boolean) => void
  onCommit?: () => void
  min: number
  max: number
}) {
  function set<K extends keyof TextStyle>(
    key: K,
    value: TextStyle[K],
    commit = true
  ) {
    onStyle({ ...settings, [key]: value }, commit)
  }

  return (
    <>
      <label className={`grid gap-1.5 ${labelClass}`}>
        <span>{label}</span>
        <textarea
          className={`${fieldClass} resize-y py-2`}
          rows={2}
          value={text}
          onChange={(e) => onText(e.target.value)}
          onBlur={onTextBlur}
        />
      </label>

      <div className="grid grid-cols-[1.45fr_1fr] gap-2.5">
        <Dropdown
          label="Font family"
          value={settings.family}
          options={FONT_FAMILIES}
          onChange={(v) => set("family", v as FontFamilyName)}
        />
        <Dropdown
          label="Weight"
          value={settings.weight}
          options={FONT_WEIGHTS}
          onChange={(v) => set("weight", v)}
        />
      </div>

      <Range
        label="Font size"
        value={settings.size}
        min={min}
        max={max}
        suffix=" px"
        onChange={(v) => set("size", v, false)}
        onCommit={onCommit}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={labelClass}>Alignment &amp; style</span>
        <div
          className="flex items-center gap-0.5 rounded-lg border border-brand-border bg-jade-whisper p-0.5"
          role="group"
          aria-label={`${label} alignment and style`}
        >
          {(
            [
              { align: "Left", icon: AlignLeft },
              { align: "Center", icon: AlignCenter },
              { align: "Right", icon: AlignRight },
            ] as const
          ).map(({ align, icon: Icon }) => (
            <button
              key={align}
              type="button"
              title={align}
              aria-label={`${align} align`}
              aria-pressed={settings.align === align}
              onClick={() => set("align", align as TextAlign)}
              className={`grid size-8 place-items-center rounded-md transition-colors ${
                settings.align === align
                  ? "bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                  : "text-ink-secondary hover:bg-canvas"
              }`}
            >
              <Icon aria-hidden="true" className="size-4" />
            </button>
          ))}
          <span className="mx-0.5 h-5 w-px bg-brand-border" />
          <button
            type="button"
            title="Italic"
            aria-label="Italic"
            aria-pressed={settings.italic}
            onClick={() => set("italic", !settings.italic)}
            className={`grid size-8 place-items-center rounded-md transition-colors ${
              settings.italic
                ? "bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                : "text-ink-secondary hover:bg-canvas"
            }`}
          >
            <Italic aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>

      <ColorPicker
        label="Text color"
        value={settings.color}
        onChange={(v) => set("color", v)}
        swatches={EXTENDED_SWATCHES}
      />

      <div className="grid grid-cols-2 gap-3">
        <Range
          label="Tracking"
          value={settings.spacing}
          min={-5}
          max={15}
          suffix=" px"
          onChange={(v) => set("spacing", v, false)}
          onCommit={onCommit}
        />
        <Range
          label="Line height"
          value={settings.line}
          min={0.8}
          max={2}
          step={0.05}
          suffix="×"
          onChange={(v) => set("line", v, false)}
          onCommit={onCommit}
        />
      </div>
    </>
  )
}
