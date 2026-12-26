"use client"

import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  ArrowDown,
  ArrowUp,
  CircleDot,
  Image as ImageIcon,
  Layers,
  Lock,
  MousePointerClick,
  Phone,
  RotateCcw,
  Sparkles,
  Type,
  Unlock,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import {
  CANVAS_PRESETS,
  CANVAS_THEMES,
  ELEMENT_LABELS,
  EXTENDED_SWATCHES,
  FONT_WEIGHTS,
  JADE_SWATCHES,
  QUICK_LAYOUTS,
} from "@/lib/presets"
import type {
  BackgroundFit,
  ButtonRadius,
  CanvasPresetId,
  CanvasTheme,
  ContactFooterStyle,
  ElementKey,
  LogoBorderStyle,
  PosterState,
  QuickLayoutId,
} from "@/types/poster"
import {
  ColorPicker,
  controlClass,
  Dropdown,
  fieldClass,
  labelClass,
  PillSwitch,
  Range,
  TextEditor,
  Toggle,
  UploadDropzone,
} from "./Controls"

type MobileTab = "bg" | "logo" | "text" | "cta" | "contact" | "layers"

const TABS: readonly { id: MobileTab; label: string; icon: ReactNode }[] = [
  { id: "bg", label: "BG", icon: <ImageIcon aria-hidden="true" className="size-4" /> },
  { id: "logo", label: "Logo", icon: <CircleDot aria-hidden="true" className="size-4" /> },
  { id: "text", label: "Text", icon: <Type aria-hidden="true" className="size-4" /> },
  { id: "cta", label: "CTA", icon: <MousePointerClick aria-hidden="true" className="size-4" /> },
  { id: "contact", label: "Contact", icon: <Phone aria-hidden="true" className="size-4" /> },
  { id: "layers", label: "Layers", icon: <Layers aria-hidden="true" className="size-4" /> },
]

export function MobileEditorDrawer({
  state,
  selected,
  onSelect,
  onPatch,
  onCommit,
  onToggleLock,
  onLayerShift,
  onCenterSelected,
  onPresetChange,
  onQuickLayout,
  safeMargins,
  onToggleSafeMargins,
  onResetAll,
  onUploadImage,
}: {
  state: PosterState
  selected: ElementKey | null
  onSelect: (id: ElementKey | null) => void
  onPatch: (
    updater: (prev: PosterState) => PosterState,
    commit?: boolean
  ) => void
  onCommit: () => void
  onToggleLock: (id: ElementKey) => void
  onLayerShift: (id: ElementKey, direction: "forward" | "backward") => void
  onCenterSelected: (axis: "x" | "y") => void
  onPresetChange: (presetId: CanvasPresetId) => void
  onQuickLayout: (layoutId: QuickLayoutId) => void
  safeMargins: boolean
  onToggleSafeMargins: () => void
  onResetAll: () => void
  onUploadImage: (file: File, target: "background" | "logo") => void
}) {
  const [activeTab, setActiveTab] = useState<MobileTab>("text")
  const [textSubTab, setTextSubTab] = useState<"tagline" | "subtitle" | "info">(
    "tagline"
  )

  return (
    <div className="flex flex-col border-t border-brand-border bg-canvas lg:hidden">
      {/* Tab Bar */}
      <nav
        aria-label="Mobile editor tabs"
        className="grid grid-cols-6 border-b border-brand-border bg-jade-tint"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 border-b-2 px-1 text-[11px] font-semibold transition-colors ${
                active
                  ? "border-brand-jade bg-canvas text-brand-jade dark:text-[#7CC4B8]"
                  : "border-transparent text-ink-secondary hover:text-ink-primary"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Scrollable Control Body */}
      <div className="pb-safe max-h-[42dvh] space-y-3.5 overflow-y-auto px-4 pt-3.5 pb-6">
        {activeTab === "bg" && (
          <>
            <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
              <span className="text-sm font-semibold text-ink-primary">
                Show Background
              </span>
              <PillSwitch
                checked={state.showBackground}
                onChange={() =>
                  onPatch((prev) => ({
                    ...prev,
                    showBackground: !prev.showBackground,
                  }))
                }
                label="Toggle Background visibility"
              />
            </div>
            <Dropdown
              label="Canvas size"
              value={
                CANVAS_PRESETS.find((p) => p.id === state.presetId)?.label ?? ""
              }
              options={CANVAS_PRESETS.map((p) => p.label)}
              onChange={(label) => {
                const match = CANVAS_PRESETS.find((p) => p.label === label)
                if (match) onPresetChange(match.id)
              }}
            />
            <Dropdown
              label="Poster theme"
              value={state.canvasTheme}
              options={CANVAS_THEMES}
              onChange={(v) =>
                onPatch((prev) => ({
                  ...prev,
                  canvasTheme: v as CanvasTheme,
                }))
              }
            />
            <UploadDropzone
              label="Upload background image"
              title="Upload background image"
              fileName={state.background?.name}
              accept="image/png,image/jpeg,image/webp"
              onFile={(file) => onUploadImage(file, "background")}
            />
            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <Dropdown
                  label="Background fit"
                  value={state.fit}
                  options={["Cover", "Contain"]}
                  onChange={(v) =>
                    onPatch((prev) => ({ ...prev, fit: v as BackgroundFit }))
                  }
                />
              </div>
              <button
                type="button"
                className={`${controlClass} min-h-11 border border-brand-border text-ink-secondary`}
                disabled={!state.showStudioArt && !state.background}
                onClick={() =>
                  onPatch((prev) => ({
                    ...prev,
                    background: null,
                    showStudioArt: false,
                  }))
                }
              >
                Remove BG
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Range
                label="Opacity"
                value={state.opacity}
                onChange={(v) =>
                  onPatch((prev) => ({ ...prev, opacity: v }), false)
                }
                onCommit={onCommit}
              />
              <Range
                label="Overlay dimmer"
                value={state.dimmer}
                onChange={(v) =>
                  onPatch((prev) => ({ ...prev, dimmer: v }), false)
                }
                onCommit={onCommit}
              />
            </div>
            {!state.showStudioArt && (
              <button
                type="button"
                className={`${controlClass} w-full justify-start text-brand-jade dark:text-[#7CC4B8]`}
                onClick={() =>
                  onPatch((prev) => ({
                    ...prev,
                    background: null,
                    showStudioArt: true,
                    opacity: 100,
                    dimmer: 0,
                  }))
                }
              >
                <Sparkles aria-hidden="true" className="size-4" />
                Restore studio artwork
              </button>
            )}
          </>
        )}

        {activeTab === "logo" && (
          <>
            <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
              <span className="text-sm font-semibold text-ink-primary">
                Show Circular Logo
              </span>
              <PillSwitch
                checked={state.showLogo}
                onChange={() =>
                  onPatch((prev) => ({ ...prev, showLogo: !prev.showLogo }))
                }
                label="Toggle Circular Logo visibility"
              />
            </div>
            <UploadDropzone
              label="Upload circular logo image"
              title="Upload logo image"
              fileName={state.logo.image?.name}
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onFile={(file) => onUploadImage(file, "logo")}
            />
            <Range
              label="Logo size"
              value={state.logo.size}
              min={40}
              max={240}
              suffix=" px"
              onChange={(v) =>
                onPatch(
                  (prev) => ({ ...prev, logo: { ...prev.logo, size: v } }),
                  false
                )
              }
              onCommit={onCommit}
            />
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-brand-border bg-jade-whisper p-0.5">
              {(
                [
                  { id: "none", label: "No Ring" },
                  { id: "jade", label: "Jade Ring" },
                  { id: "white", label: "White Ring" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={state.logo.border === item.id}
                  onClick={() =>
                    onPatch((prev) => ({
                      ...prev,
                      logo: {
                        ...prev.logo,
                        border: item.id as LogoBorderStyle,
                      },
                    }))
                  }
                  className={`min-h-10 rounded-md text-xs font-semibold ${
                    state.logo.border === item.id
                      ? "bg-canvas text-brand-jade shadow-xs dark:text-[#7CC4B8]"
                      : "text-ink-secondary"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <Toggle
              label="Logo drop shadow"
              checked={state.logo.shadow}
              onChange={() =>
                onPatch((prev) => ({
                  ...prev,
                  logo: { ...prev.logo, shadow: !prev.logo.shadow },
                }))
              }
            />
            <hr className="border-brand-border" />
            <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
              <span className="text-sm font-semibold text-ink-primary">
                Show Brand Name
              </span>
              <PillSwitch
                checked={state.showBrandName}
                onChange={() =>
                  onPatch((prev) => {
                    const next = !prev.showBrandName
                    return {
                      ...prev,
                      showBrandName: next,
                      brandName: { ...prev.brandName, visible: next },
                    }
                  })
                }
                label="Toggle Brand Name visibility"
              />
            </div>
            <label className={`grid gap-1.5 ${labelClass}`}>
              <span>Brand text</span>
              <input
                className={fieldClass}
                value={state.brandName.text}
                onChange={(e) =>
                  onPatch(
                    (prev) => ({
                      ...prev,
                      brandName: { ...prev.brandName, text: e.target.value },
                    }),
                    false
                  )
                }
                onBlur={onCommit}
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <Range
                label="Size"
                value={state.brandName.size}
                min={14}
                max={72}
                suffix=" px"
                onChange={(v) =>
                  onPatch(
                    (prev) => ({
                      ...prev,
                      brandName: { ...prev.brandName, size: v },
                    }),
                    false
                  )
                }
                onCommit={onCommit}
              />
              <Dropdown
                label="Weight"
                value={state.brandName.weight}
                options={FONT_WEIGHTS}
                onChange={(v) =>
                  onPatch((prev) => ({
                    ...prev,
                    brandName: { ...prev.brandName, weight: v },
                  }))
                }
              />
            </div>
            <ColorPicker
              label="Brand color"
              value={state.brandName.color}
              onChange={(v) =>
                onPatch((prev) => ({
                  ...prev,
                  brandName: { ...prev.brandName, color: v },
                }))
              }
              swatches={JADE_SWATCHES}
            />
          </>
        )}

        {activeTab === "text" && (
          <>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-brand-border bg-jade-whisper p-0.5">
              {(
                [
                  { id: "tagline", label: "Tagline" },
                  { id: "subtitle", label: "Subtitle" },
                  { id: "info", label: "More Info" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={textSubTab === item.id}
                  onClick={() => setTextSubTab(item.id)}
                  className={`min-h-10 rounded-md text-xs font-semibold ${
                    textSubTab === item.id
                      ? "bg-canvas text-brand-jade shadow-xs dark:text-[#7CC4B8]"
                      : "text-ink-secondary"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Quick text layout pills */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_LAYOUTS.map((layoutItem) => (
                <button
                  key={layoutItem.id}
                  type="button"
                  aria-pressed={state.quickLayout === layoutItem.id}
                  onClick={() => onQuickLayout(layoutItem.id)}
                  className={`min-h-9 rounded-full border px-3 text-xs font-semibold ${
                    state.quickLayout === layoutItem.id
                      ? "border-brand-jade/40 bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                      : "border-brand-border bg-canvas text-ink-secondary"
                  }`}
                >
                  {layoutItem.name}
                </button>
              ))}
            </div>

            {textSubTab === "tagline" && (
              <>
                <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
                  <span className="text-sm font-semibold text-ink-primary">
                    Show Tagline
                  </span>
                  <PillSwitch
                    checked={state.showTagline}
                    onChange={() =>
                      onPatch((prev) => ({
                        ...prev,
                        showTagline: !prev.showTagline,
                      }))
                    }
                    label="Toggle Tagline visibility"
                  />
                </div>
                {state.showTagline && (
                  <TextEditor
                    label="Headline text"
                    text={state.tagline}
                    onText={(text) =>
                      onPatch((prev) => ({ ...prev, tagline: text }), false)
                    }
                    onTextBlur={onCommit}
                    settings={state.tagStyle}
                    onStyle={(tagStyle, commit = true) =>
                      onPatch((prev) => ({ ...prev, tagStyle }), commit)
                    }
                    onCommit={onCommit}
                    min={24}
                    max={120}
                  />
                )}
              </>
            )}
            {textSubTab === "subtitle" && (
              <>
                <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
                  <span className="text-sm font-semibold text-ink-primary">
                    Show Subtitle
                  </span>
                  <PillSwitch
                    checked={state.showSubtitle}
                    onChange={() =>
                      onPatch((prev) => ({
                        ...prev,
                        showSubtitle: !prev.showSubtitle,
                      }))
                    }
                    label="Toggle Subtitle visibility"
                  />
                </div>
                {state.showSubtitle && (
                  <TextEditor
                    label="Subtitle text"
                    text={state.subtitle}
                    onText={(text) =>
                      onPatch((prev) => ({ ...prev, subtitle: text }), false)
                    }
                    onTextBlur={onCommit}
                    settings={state.subStyle}
                    onStyle={(subStyle, commit = true) =>
                      onPatch((prev) => ({ ...prev, subStyle }), commit)
                    }
                    onCommit={onCommit}
                    min={14}
                    max={56}
                  />
                )}
              </>
            )}
            {textSubTab === "info" && (
              <>
                <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
                  <span className="text-sm font-semibold text-ink-primary">
                    Show More Info
                  </span>
                  <PillSwitch
                    checked={state.showMoreInfo}
                    onChange={() =>
                      onPatch((prev) => {
                        const next = !prev.showMoreInfo
                        return { ...prev, showMoreInfo: next, showInfo: next }
                      })
                    }
                    label="Toggle More Info visibility"
                  />
                </div>
                {state.showMoreInfo && (
                  <>
                    <label className={`grid gap-1.5 ${labelClass}`}>
                      <span>Details</span>
                      <textarea
                        className={`${fieldClass} resize-y py-2`}
                        rows={3}
                        value={state.info}
                        onChange={(e) =>
                          onPatch(
                            (prev) => ({ ...prev, info: e.target.value }),
                            false
                          )
                        }
                        onBlur={onCommit}
                      />
                    </label>
                    <Range
                      label="Font size"
                      value={state.infoSize}
                      min={14}
                      max={56}
                      suffix=" px"
                      onChange={(v) =>
                        onPatch((prev) => ({ ...prev, infoSize: v }), false)
                      }
                      onCommit={onCommit}
                    />
                    <ColorPicker
                      label="Details color"
                      value={state.infoColor}
                      onChange={(v) =>
                        onPatch((prev) => ({ ...prev, infoColor: v }))
                      }
                      swatches={EXTENDED_SWATCHES}
                    />
                  </>
                )}
              </>
            )}
          </>
        )}

        {activeTab === "cta" && (
          <>
            <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
              <span className="text-sm font-semibold text-ink-primary">
                Show CTA Button
              </span>
              <PillSwitch
                checked={state.showCta}
                onChange={() =>
                  onPatch((prev) => ({ ...prev, showCta: !prev.showCta }))
                }
                label="Toggle CTA Button visibility"
              />
            </div>
            {state.showCta && (
              <>
                <label className={`grid gap-1.5 ${labelClass}`}>
                  <span>Button label</span>
                  <input
                    className={fieldClass}
                    value={state.cta}
                    onChange={(e) =>
                      onPatch(
                        (prev) => ({ ...prev, cta: e.target.value }),
                        false
                      )
                    }
                    onBlur={onCommit}
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <ColorPicker
                    label="Background"
                    value={state.ctaBg}
                    onChange={(v) => onPatch((prev) => ({ ...prev, ctaBg: v }))}
                  />
                  <ColorPicker
                    label="Text color"
                    value={state.ctaColor}
                    onChange={(v) =>
                      onPatch((prev) => ({ ...prev, ctaColor: v }))
                    }
                  />
                </div>
                <Dropdown
                  label="Pill radius"
                  options={["Full", "Rounded", "Sharp"]}
                  value={state.ctaRadius}
                  onChange={(v) =>
                    onPatch((prev) => ({
                      ...prev,
                      ctaRadius: v as ButtonRadius,
                    }))
                  }
                />
                <Range
                  label="Font size"
                  value={state.ctaSize}
                  min={14}
                  max={56}
                  suffix=" px"
                  onChange={(v) =>
                    onPatch((prev) => ({ ...prev, ctaSize: v }), false)
                  }
                  onCommit={onCommit}
                />
              </>
            )}
          </>
        )}

        {activeTab === "contact" && (
          <>
            <div className="flex items-center justify-between rounded-lg border border-brand-border bg-jade-whisper px-3 py-2">
              <span className="text-sm font-semibold text-ink-primary">
                Show Contact Bar
              </span>
              <PillSwitch
                checked={state.showContact}
                onChange={() =>
                  onPatch((prev) => ({
                    ...prev,
                    showContact: !prev.showContact,
                  }))
                }
                label="Toggle Contact Details visibility"
              />
            </div>
            {state.showContact && (
              <>
                <div className="space-y-2 rounded-lg border border-brand-border/70 bg-jade-whisper/60 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={labelClass}>Phone number</span>
                    <PillSwitch
                      checked={state.showPhone}
                      onChange={() =>
                        onPatch((prev) => ({
                          ...prev,
                          showPhone: !prev.showPhone,
                        }))
                      }
                      label="Toggle phone visibility"
                    />
                  </div>
                  {state.showPhone && (
                    <>
                      <input
                        type="tel"
                        aria-label="Phone number"
                        className={fieldClass}
                        value={state.phone}
                        onChange={(e) =>
                          onPatch(
                            (prev) => ({ ...prev, phone: e.target.value }),
                            false
                          )
                        }
                        onBlur={onCommit}
                      />
                      <Toggle
                        label="Show phone icon"
                        checked={state.showPhoneIcon}
                        onChange={() =>
                          onPatch((prev) => ({
                            ...prev,
                            showPhoneIcon: !prev.showPhoneIcon,
                          }))
                        }
                      />
                    </>
                  )}
                </div>
                <div className="space-y-2 rounded-lg border border-brand-border/70 bg-jade-whisper/60 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={labelClass}>Website link</span>
                    <PillSwitch
                      checked={state.showWebsite}
                      onChange={() =>
                        onPatch((prev) => ({
                          ...prev,
                          showWebsite: !prev.showWebsite,
                        }))
                      }
                      label="Toggle website visibility"
                    />
                  </div>
                  {state.showWebsite && (
                    <>
                      <input
                        aria-label="Website link"
                        className={fieldClass}
                        value={state.site}
                        onChange={(e) =>
                          onPatch(
                            (prev) => ({ ...prev, site: e.target.value }),
                            false
                          )
                        }
                        onBlur={onCommit}
                      />
                      <Toggle
                        label="Show globe icon"
                        checked={state.showSiteIcon}
                        onChange={() =>
                          onPatch((prev) => ({
                            ...prev,
                            showSiteIcon: !prev.showSiteIcon,
                          }))
                        }
                      />
                    </>
                  )}
                </div>
                <Dropdown
                  label="Footer style"
                  value={state.contactStyle}
                  options={["Minimal bar", "Pill badges"]}
                  onChange={(v) =>
                    onPatch((prev) => ({
                      ...prev,
                      contactStyle: v as ContactFooterStyle,
                    }))
                  }
                />
                <Range
                  label="Font size"
                  value={state.contactSize}
                  min={14}
                  max={48}
                  suffix=" px"
                  onChange={(v) =>
                    onPatch((prev) => ({ ...prev, contactSize: v }), false)
                  }
                  onCommit={onCommit}
                />
                <ColorPicker
                  label="Contact color"
                  value={state.contactColor}
                  onChange={(v) =>
                    onPatch((prev) => ({ ...prev, contactColor: v }))
                  }
                  swatches={EXTENDED_SWATCHES}
                />
              </>
            )}
          </>
        )}

        {activeTab === "layers" && (
          <>
            <div className="flex items-center justify-between gap-2">
              <Toggle
                label="Safe Margins (75px)"
                checked={safeMargins}
                onChange={onToggleSafeMargins}
              />
              <button
                type="button"
                onClick={onResetAll}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-brand-border px-3 text-xs font-semibold text-ink-secondary hover:bg-jade-tint"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                Reset
              </button>
            </div>
            <div className="space-y-1.5">
              {[...state.layerOrder].reverse().map((id) => {
                const idx = state.layerOrder.indexOf(id)
                const isLocked = state.locked[id]
                const isSelected = selected === id
                return (
                  <div
                    key={id}
                    className={`flex items-center gap-1 rounded-xl border px-2 py-1.5 ${
                      isSelected
                        ? "border-brand-jade bg-jade-tint"
                        : "border-brand-border bg-canvas"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(id)}
                      className="min-h-10 min-w-0 flex-1 truncate px-1 text-left text-sm font-semibold text-ink-primary"
                    >
                      {ELEMENT_LABELS[id]}
                    </button>
                    <button
                      type="button"
                      aria-label={`Center ${ELEMENT_LABELS[id]} horizontally`}
                      disabled={isLocked}
                      onClick={() => {
                        onSelect(id)
                        onCenterSelected("x")
                      }}
                      className="grid size-9 place-items-center rounded-lg text-ink-secondary hover:bg-canvas disabled:opacity-35"
                    >
                      <AlignCenterHorizontal
                        aria-hidden="true"
                        className="size-4"
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Center ${ELEMENT_LABELS[id]} vertically`}
                      disabled={isLocked}
                      onClick={() => {
                        onSelect(id)
                        onCenterSelected("y")
                      }}
                      className="grid size-9 place-items-center rounded-lg text-ink-secondary hover:bg-canvas disabled:opacity-35"
                    >
                      <AlignCenterVertical
                        aria-hidden="true"
                        className="size-4"
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={`Bring ${ELEMENT_LABELS[id]} forward`}
                      disabled={idx >= state.layerOrder.length - 1}
                      onClick={() => onLayerShift(id, "forward")}
                      className="grid size-9 place-items-center rounded-lg text-ink-secondary hover:bg-canvas disabled:opacity-35"
                    >
                      <ArrowUp aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Send ${ELEMENT_LABELS[id]} backward`}
                      disabled={idx <= 0}
                      onClick={() => onLayerShift(id, "backward")}
                      className="grid size-9 place-items-center rounded-lg text-ink-secondary hover:bg-canvas disabled:opacity-35"
                    >
                      <ArrowDown aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={
                        isLocked
                          ? `Unlock ${ELEMENT_LABELS[id]}`
                          : `Lock ${ELEMENT_LABELS[id]}`
                      }
                      aria-pressed={isLocked}
                      onClick={() => onToggleLock(id)}
                      className={`grid size-9 place-items-center rounded-lg ${
                        isLocked
                          ? "bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                          : "text-ink-secondary hover:bg-canvas"
                      }`}
                    >
                      {isLocked ? (
                        <Lock aria-hidden="true" className="size-4" />
                      ) : (
                        <Unlock aria-hidden="true" className="size-4" />
                      )}
                    </button>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
