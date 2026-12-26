"use client"

import {
  CircleDot,
  Globe,
  Image as ImageIcon,
  Layers,
  List,
  MousePointerClick,
  Phone,
  Sparkles,
  TextQuote,
  Type,
} from "lucide-react"
import { useState, type ReactNode } from "react"
import {
  EXTENDED_SWATCHES,
  FONT_WEIGHTS,
  JADE_SWATCHES,
} from "@/lib/presets"
import type {
  BackgroundFit,
  ButtonRadius,
  ContactFooterStyle,
  ElementKey,
  LogoBorderStyle,
  PosterState,
} from "@/types/poster"
import {
  ColorPicker,
  controlClass,
  Dropdown,
  fieldClass,
  labelClass,
  PillSwitch,
  Range,
  SectionAccordion,
  TextEditor,
  Toggle,
  UploadDropzone,
} from "./Controls"

export function EditorSidebar({
  state,
  onPatch,
  onCommit,
  onToggleLock,
  onUploadImage,
}: {
  state: PosterState
  onPatch: (
    updater: (prev: PosterState) => PosterState,
    commit?: boolean
  ) => void
  onCommit: () => void
  onToggleLock: (id: ElementKey) => void
  onUploadImage: (file: File, target: "background" | "logo") => void
}) {
  const [openSections, setOpenSections] = useState<string[]>([
    "background",
    "logo",
    "brandName",
    "tagline",
  ])

  function toggleSection(key: string) {
    setOpenSections((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    )
  }

  function renderSection(
    key: string,
    title: string,
    icon: ReactNode,
    children: ReactNode,
    opts?: {
      lockKey?: ElementKey
      badge?: string
      visible: boolean
      onToggleVisible: () => void
    }
  ) {
    return (
      <SectionAccordion
        id={key}
        title={title}
        icon={icon}
        open={openSections.includes(key)}
        onToggle={() => toggleSection(key)}
        visible={opts?.visible ?? true}
        onToggleVisible={opts?.onToggleVisible}
        locked={opts?.lockKey ? state.locked[opts.lockKey] : undefined}
        onToggleLock={
          opts?.lockKey ? () => onToggleLock(opts.lockKey!) : undefined
        }
        badge={opts?.badge}
      >
        {children}
      </SectionAccordion>
    )
  }

  return (
    <aside
      aria-label="Poster editor"
      className="order-2 min-w-0 border-brand-border bg-jade-tint lg:order-1 lg:w-[388px] lg:shrink-0 lg:overflow-y-auto lg:border-r xl:w-[400px]"
    >
      <div className="px-5 pt-6 pb-4">
        <div className="mb-1.5 flex items-center gap-2 font-ui text-xs font-semibold tracking-wider text-brand-jade uppercase dark:text-[#7CC4B8]">
          <Layers aria-hidden="true" className="size-4" />
          Design Studio
        </div>
        <h2 className="font-serif text-[38px] leading-none tracking-tight text-ink-primary">
          Poster editor
        </h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Live two-way controls. Drag elements freely on the canvas.
        </p>
      </div>

      <div className="grid gap-2.5 px-4 pb-8 sm:px-5">
        {/* 1. Background */}
        {renderSection(
          "background",
          "Background",
          <ImageIcon aria-hidden="true" className="size-4" />,
          <>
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
                className={`${controlClass} border border-brand-border bg-canvas text-ink-secondary hover:text-ink-primary`}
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
          </>,
          {
            visible: state.showBackground,
            onToggleVisible: () =>
              onPatch((prev) => ({
                ...prev,
                showBackground: !prev.showBackground,
              })),
          }
        )}

        {/* 2. Decoupled Circular Logo */}
        {renderSection(
          "logo",
          "Circular Logo",
          <CircleDot aria-hidden="true" className="size-4" />,
          <>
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
            <div className="space-y-1.5">
              <span className={labelClass}>Border ring</span>
              <div
                className="grid grid-cols-3 gap-1 rounded-lg border border-brand-border bg-jade-whisper p-0.5"
                role="group"
                aria-label="Logo border ring style"
              >
                {(
                  [
                    { id: "none", label: "None" },
                    { id: "jade", label: "Jade" },
                    { id: "white", label: "White" },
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
                    className={`min-h-9 rounded-md text-xs font-semibold transition-colors ${
                      state.logo.border === item.id
                        ? "bg-canvas text-brand-jade shadow-xs dark:text-[#7CC4B8]"
                        : "text-ink-secondary hover:text-ink-primary"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <Toggle
              label="Drop shadow"
              checked={state.logo.shadow}
              onChange={() =>
                onPatch((prev) => ({
                  ...prev,
                  logo: { ...prev.logo, shadow: !prev.logo.shadow },
                }))
              }
            />
            {state.logo.image && (
              <button
                type="button"
                className={`${controlClass} w-full justify-start text-brand-jade dark:text-[#7CC4B8]`}
                onClick={() =>
                  onPatch((prev) => ({
                    ...prev,
                    logo: { ...prev.logo, image: null },
                  }))
                }
              >
                Use default Webnoia badge
              </button>
            )}
          </>,
          {
            lockKey: "logo",
            badge: "1:1",
            visible: state.showLogo,
            onToggleVisible: () =>
              onPatch((prev) => ({ ...prev, showLogo: !prev.showLogo })),
          }
        )}

        {/* 3. Decoupled Brand Name (WEBNOIA) */}
        {renderSection(
          "brandName",
          "Brand Name",
          <Type aria-hidden="true" className="size-4" />,
          <>
            <label className={`grid gap-1.5 ${labelClass}`}>
              <span>Brand text</span>
              <input
                type="text"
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
                label="Font size"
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
                label="Font weight"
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

            <Range
              label="Letter spacing"
              value={state.brandName.spacing}
              min={-2}
              max={16}
              step={0.5}
              suffix=" px"
              onChange={(v) =>
                onPatch(
                  (prev) => ({
                    ...prev,
                    brandName: { ...prev.brandName, spacing: v },
                  }),
                  false
                )
              }
              onCommit={onCommit}
            />

            <ColorPicker
              label="Color"
              value={state.brandName.color}
              onChange={(v) =>
                onPatch((prev) => ({
                  ...prev,
                  brandName: { ...prev.brandName, color: v },
                }))
              }
              swatches={JADE_SWATCHES}
            />
          </>,
          {
            lockKey: "brandName",
            visible: state.showBrandName,
            onToggleVisible: () =>
              onPatch((prev) => {
                const next = !prev.showBrandName
                return {
                  ...prev,
                  showBrandName: next,
                  brandName: { ...prev.brandName, visible: next },
                }
              }),
          }
        )}

        {/* 4. Tagline */}
        {renderSection(
          "tagline",
          "Tagline",
          <Sparkles aria-hidden="true" className="size-4" />,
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
          />,
          {
            lockKey: "tagline",
            visible: state.showTagline,
            onToggleVisible: () =>
              onPatch((prev) => ({ ...prev, showTagline: !prev.showTagline })),
          }
        )}

        {/* 5. Subtitle */}
        {renderSection(
          "subtitle",
          "Subtitle",
          <TextQuote aria-hidden="true" className="size-4" />,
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
          />,
          {
            lockKey: "subtitle",
            visible: state.showSubtitle,
            onToggleVisible: () =>
              onPatch((prev) => ({
                ...prev,
                showSubtitle: !prev.showSubtitle,
              })),
          }
        )}

        {/* 6. More Info */}
        {renderSection(
          "info",
          "More Info",
          <List aria-hidden="true" className="size-4" />,
          <>
            <label className={`grid gap-1.5 ${labelClass}`}>
              <span>Details</span>
              <textarea
                className={`${fieldClass} resize-y py-2`}
                rows={3}
                value={state.info}
                onChange={(e) =>
                  onPatch((prev) => ({ ...prev, info: e.target.value }), false)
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
          </>,
          {
            lockKey: "info",
            visible: state.showMoreInfo,
            onToggleVisible: () =>
              onPatch((prev) => {
                const next = !prev.showMoreInfo
                return { ...prev, showMoreInfo: next, showInfo: next }
              }),
          }
        )}

        {/* 7. CTA Button */}
        {renderSection(
          "cta",
          "CTA Button",
          <MousePointerClick aria-hidden="true" className="size-4" />,
          <>
            <label className={`grid gap-1.5 ${labelClass}`}>
              <span>Button label</span>
              <input
                className={fieldClass}
                value={state.cta}
                onChange={(e) =>
                  onPatch((prev) => ({ ...prev, cta: e.target.value }), false)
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
                onChange={(v) => onPatch((prev) => ({ ...prev, ctaColor: v }))}
              />
            </div>
            <Dropdown
              label="Pill radius"
              options={["Full", "Rounded", "Sharp"]}
              value={state.ctaRadius}
              onChange={(v) =>
                onPatch((prev) => ({ ...prev, ctaRadius: v as ButtonRadius }))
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
          </>,
          {
            lockKey: "cta",
            visible: state.showCta,
            onToggleVisible: () =>
              onPatch((prev) => ({ ...prev, showCta: !prev.showCta })),
          }
        )}

        {/* 8. Contact Details */}
        {renderSection(
          "contact",
          "Contact Details",
          <Phone aria-hidden="true" className="size-4" />,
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
          </>,
          {
            lockKey: "contact",
            visible: state.showContact,
            onToggleVisible: () =>
              onPatch((prev) => ({ ...prev, showContact: !prev.showContact })),
          }
        )}

        <p className="flex items-center gap-1.5 px-1 pt-1 font-ui text-xs text-ink-secondary">
          <Globe aria-hidden="true" className="size-3.5 shrink-0" />
          Auto-saved locally in your browser.
        </p>
      </div>
    </aside>
  )
}
