"use client"

import { ArrowDown, ArrowUp, Globe, Lock, Phone, Unlock } from "lucide-react"
import {
  forwardRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react"
import {
  BRAND_COLORS,
  DEFAULT_SUBTITLE,
  DEFAULT_SUBTITLE_LINES,
  DEFAULT_TAGLINE,
  ELEMENT_LABELS,
  getContentWidth,
} from "@/lib/presets"
import type {
  CanvasPreset,
  ElementKey,
  PosterState,
  TextStyle,
} from "@/types/poster"
import { StudioArt } from "./StudioArt"
import { WebnoiaMark } from "./WebnoiaMark"

function fontFamilyCss(family: TextStyle["family"]): string {
  if (family === "Instrument Serif") {
    return `var(--font-instrument-serif), "Instrument Serif", Georgia, serif`
  }
  if (family === "Instrument Sans") {
    return `var(--font-instrument-sans), "Instrument Sans", sans-serif`
  }
  return `var(--font-dm-sans), "DM Sans", sans-serif`
}

export type PosterCanvasProps = {
  state: PosterState
  preset: CanvasPreset
  idPrefix: string
  interactive?: boolean
  canvasScale?: number
  selected?: ElementKey | null
  safeMargins?: boolean
  guides?: { x: boolean; y: boolean }
  hideEditorOverlays?: boolean
  onSelectNone?: () => void
  onStartDrag?: (e: PointerEvent<HTMLDivElement>, id: ElementKey) => void
  onMoveDrag?: (e: PointerEvent<HTMLDivElement>) => void
  onFinishDrag?: (e: PointerEvent<HTMLDivElement>) => void
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>, id: ElementKey) => void
  onLayerShift?: (id: ElementKey, direction: "forward" | "backward") => void
  onToggleLock?: (id: ElementKey) => void
  onImageError?: (target: "background" | "logo") => void
}

export const PosterCanvas = forwardRef<HTMLDivElement, PosterCanvasProps>(
  function PosterCanvas(
    {
      state,
      preset,
      idPrefix,
      interactive = false,
      canvasScale = 1,
      selected = null,
      safeMargins = false,
      guides = { x: false, y: false },
      hideEditorOverlays = false,
      onSelectNone,
      onStartDrag,
      onMoveDrag,
      onFinishDrag,
      onKeyDown,
      onLayerShift,
      onToggleLock,
      onImageError,
    },
    ref
  ) {
    const dark = state.canvasTheme === "Dark Obsidian"
    const contentWidth = getContentWidth(preset)
    const isCompact = preset.id === "og-hero"

    const backgroundColor = dark
      ? BRAND_COLORS.obsidian
      : state.canvasTheme === "Jade Tint"
        ? BRAND_COLORS.jadeTint
        : BRAND_COLORS.white

    const artColor = dark ? BRAND_COLORS.jadeLight : BRAND_COLORS.jade

    function resolveThemeColor(color: string, fallback: string): string {
      return dark && color.toLowerCase() === fallback.toLowerCase()
        ? BRAND_COLORS.jadeTint
        : color
    }

    function typographyStyle(s: TextStyle, fallback: string): CSSProperties {
      return {
        fontFamily: fontFamilyCss(s.family),
        fontSize: s.size,
        fontWeight: s.weight,
        fontStyle: s.italic ? "italic" : "normal",
        textAlign: s.align.toLowerCase() as CSSProperties["textAlign"],
        color: resolveThemeColor(s.color, fallback),
        letterSpacing: s.spacing,
        lineHeight: s.line,
        whiteSpace: "pre-wrap",
      }
    }

    const fontAccent =
      state.tagline === DEFAULT_TAGLINE &&
      state.tagStyle.family === "Instrument Serif" &&
      !state.tagStyle.italic

    const showSubtitleBreak =
      state.subtitle === DEFAULT_SUBTITLE && state.subStyle.size <= 38

    const contactItems = [
      {
        key: "phone" as const,
        value: state.phone,
        showIcon: state.showPhoneIcon,
        enabled: state.showPhone,
      },
      {
        key: "site" as const,
        value: state.site,
        showIcon: state.showSiteIcon,
        enabled: state.showWebsite,
      },
    ].filter((item) => item.enabled && item.value.trim().length > 0)

    const logoRingClass =
      state.logo.border === "jade"
        ? "ring-[3px] ring-[#145C52]"
        : state.logo.border === "white"
          ? "ring-[3px] ring-white"
          : ""

    const logoShadowStyle: CSSProperties = state.logo.shadow
      ? {
          boxShadow: dark
            ? "0 14px 36px rgba(0, 0, 0, 0.55)"
            : "0 12px 30px rgba(17, 22, 20, 0.2)",
        }
      : {}

    const buttonBorderRadius =
      state.ctaRadius === "Full"
        ? 999
        : state.ctaRadius === "Rounded"
          ? 20
          : 0

    function renderLayer(
      id: ElementKey,
      zIndex: number,
      children: ReactNode,
      style?: CSSProperties
    ) {
      const point = state.positions[id]
      const isLocked = state.locked[id]
      const isSelected = interactive && !hideEditorOverlays && selected === id
      const layerIdx = state.layerOrder.indexOf(id)
      const canForward =
        layerIdx !== -1 && layerIdx < state.layerOrder.length - 1
      const canBackward = layerIdx > 0
      const placeBelow = point.y < 84
      const invScale = 1 / Math.max(0.12, canvasScale)

      return (
        <div
          key={id}
          data-element-id={id}
          tabIndex={interactive ? 0 : undefined}
          role={interactive ? "group" : undefined}
          aria-label={
            interactive
              ? `${ELEMENT_LABELS[id]}${
                  isLocked ? ", position locked" : ", move with arrow keys"
                }`
              : undefined
          }
          className={`group absolute touch-none break-words focus-visible:outline-none ${
            interactive
              ? isLocked
                ? "cursor-default"
                : "cursor-grab active:cursor-grabbing"
              : ""
          }`}
          style={{
            left: point.x,
            top: point.y,
            zIndex: isSelected ? 90 : zIndex,
            ...style,
          }}
          onPointerDown={interactive ? (e) => onStartDrag?.(e, id) : undefined}
          onPointerMove={interactive ? onMoveDrag : undefined}
          onPointerUp={interactive ? onFinishDrag : undefined}
          onPointerCancel={interactive ? onFinishDrag : undefined}
          onLostPointerCapture={interactive ? onFinishDrag : undefined}
          onKeyDown={interactive ? (e) => onKeyDown?.(e, id) : undefined}
        >
          {children}
          {interactive && !hideEditorOverlays && (
            <span
              data-editor-only="true"
              className={`pointer-events-none absolute -inset-2 rounded-sm border-[1.5px] border-dashed ${
                dark ? "border-[#E6F1EE]/85" : "border-[#145C52]/85"
              } ${
                isSelected
                  ? "visible opacity-100"
                  : "invisible group-hover:visible group-focus-visible:visible"
              }`}
            />
          )}
          {isSelected && (onLayerShift || onToggleLock) && (
            <div
              data-editor-only="true"
              onPointerDown={(e) => e.stopPropagation()}
              className={`absolute left-0 z-[120] flex items-center gap-0.5 rounded-lg border border-[#DDE8E4] bg-white/95 px-1.5 py-1 text-[#111614] shadow-lg backdrop-blur-xs ${
                placeBelow ? "top-full mt-2" : "bottom-full mb-2"
              }`}
              style={{
                transform: `scale(${invScale})`,
                transformOrigin: placeBelow ? "top left" : "bottom left",
              }}
            >
              <span className="px-1.5 text-[11px] font-semibold whitespace-nowrap text-[#145C52]">
                {ELEMENT_LABELS[id]}
              </span>
              {onLayerShift && (
                <>
                  <button
                    type="button"
                    title="Bring Forward"
                    aria-label={`Bring ${ELEMENT_LABELS[id]} forward`}
                    disabled={!canForward}
                    onClick={() => onLayerShift(id, "forward")}
                    className="grid size-6 place-items-center rounded text-[#111614] transition-colors hover:bg-[#E6F1EE] disabled:opacity-35"
                  >
                    <ArrowUp aria-hidden="true" className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Send Backward"
                    aria-label={`Send ${ELEMENT_LABELS[id]} backward`}
                    disabled={!canBackward}
                    onClick={() => onLayerShift(id, "backward")}
                    className="grid size-6 place-items-center rounded text-[#111614] transition-colors hover:bg-[#E6F1EE] disabled:opacity-35"
                  >
                    <ArrowDown aria-hidden="true" className="size-3.5" />
                  </button>
                </>
              )}
              {onToggleLock && (
                <button
                  type="button"
                  title={isLocked ? "Unlock position" : "Lock position"}
                  aria-label={isLocked ? "Unlock position" : "Lock position"}
                  aria-pressed={isLocked}
                  onClick={() => onToggleLock(id)}
                  className={`grid size-6 place-items-center rounded transition-colors ${
                    isLocked
                      ? "bg-[#E6F1EE] text-[#145C52]"
                      : "text-[#111614] hover:bg-[#E6F1EE]"
                  }`}
                >
                  {isLocked ? (
                    <Lock aria-hidden="true" className="size-3.5" />
                  ) : (
                    <Unlock aria-hidden="true" className="size-3.5" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )
    }

    function renderElement(id: ElementKey, index: number) {
      const zIndex = 10 + index

      switch (id) {
        case "logo": {
          if (!state.showLogo) return null
          return renderLayer(
            id,
            zIndex,
            <div
              className={`aspect-square overflow-hidden rounded-full ${logoRingClass}`}
              style={{
                width: state.logo.size,
                height: state.logo.size,
                ...logoShadowStyle,
              }}
            >
              {state.logo.image ? (
                <img
                  src={state.logo.image.src}
                  alt="Logo"
                  draggable={false}
                  crossOrigin={
                    /^https?:\/\//i.test(state.logo.image.src)
                      ? "anonymous"
                      : undefined
                  }
                  className="block size-full rounded-full object-cover"
                  onError={() => onImageError?.("logo")}
                />
              ) : (
                <div
                  className="grid size-full place-items-center rounded-full"
                  style={{
                    background: BRAND_COLORS.jade,
                    color: BRAND_COLORS.white,
                  }}
                >
                  <WebnoiaMark className="size-[58%]" />
                </div>
              )}
            </div>,
            {
              width: state.logo.size,
              height: state.logo.size,
            }
          )
        }

        case "brandName": {
          if (!state.showBrandName) return null
          return renderLayer(
            id,
            zIndex,
            <span
              className="block leading-none whitespace-nowrap"
              style={{
                fontFamily: fontFamilyCss("Instrument Sans"),
                fontSize: state.brandName.size,
                fontWeight: state.brandName.weight,
                letterSpacing: state.brandName.spacing,
                color: resolveThemeColor(
                  state.brandName.color,
                  BRAND_COLORS.ink
                ),
              }}
            >
              {state.brandName.text || "\u00A0"}
            </span>,
            { width: "max-content", maxWidth: contentWidth }
          )
        }

        case "tagline": {
          if (!state.showTagline) return null
          const eyebrowOffset = isCompact ? -42 : -68
          return renderLayer(
            id,
            zIndex,
            <>
              {state.showStudioArt && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 flex items-center gap-[14px] leading-tight font-semibold not-italic ${
                    state.tagStyle.align === "Center"
                      ? "justify-center"
                      : state.tagStyle.align === "Right"
                        ? "justify-end"
                        : ""
                  }`}
                  style={{
                    top: eyebrowOffset,
                    color: artColor,
                    fontFamily: fontFamilyCss("DM Sans"),
                    fontSize: isCompact ? 15 : 21,
                    letterSpacing: isCompact ? 3 : 4,
                  }}
                >
                  <span
                    className="shrink-0 rounded-full"
                    style={{
                      width: isCompact ? 8 : 11,
                      height: isCompact ? 8 : 11,
                      background: "currentColor",
                    }}
                  />
                  <span>INDEPENDENT WEB STUDIO / MUMBAI</span>
                </div>
              )}
              {fontAccent ? (
                <>
                  Built for speed.
                  <br />
                  <em
                    style={{
                      color:
                        state.tagStyle.color.toLowerCase() ===
                        BRAND_COLORS.ink.toLowerCase()
                          ? artColor
                          : typographyStyle(state.tagStyle, BRAND_COLORS.ink)
                              .color,
                    }}
                  >
                    Designed to convert.
                  </em>
                </>
              ) : (
                state.tagline || "\u00A0"
              )}
            </>,
            {
              ...typographyStyle(state.tagStyle, BRAND_COLORS.ink),
              width: contentWidth,
            }
          )
        }

        case "subtitle": {
          if (!state.showSubtitle) return null
          return renderLayer(
            id,
            zIndex,
            showSubtitleBreak ? (
              <>
                {DEFAULT_SUBTITLE_LINES[0]}
                <br />
                {DEFAULT_SUBTITLE_LINES[1]}
              </>
            ) : (
              state.subtitle || "\u00A0"
            ),
            {
              ...typographyStyle(state.subStyle, BRAND_COLORS.secondary),
              width: contentWidth,
            }
          )
        }

        case "info": {
          if (!state.showMoreInfo) return null
          return renderLayer(id, zIndex, state.info || "\u00A0", {
            fontFamily: fontFamilyCss("DM Sans"),
            fontSize: state.infoSize,
            fontWeight: 600,
            lineHeight: 1.4,
            whiteSpace: "pre-wrap",
            width: contentWidth,
            color: resolveThemeColor(state.infoColor, BRAND_COLORS.jade),
            textAlign: state.quickLayout === "centered" ? "center" : "left",
          })
        }

        case "cta": {
          if (!state.showCta) return null
          return renderLayer(
            id,
            zIndex,
            <span
              className="inline-flex max-w-full items-center justify-center leading-tight font-semibold"
              style={{
                background: state.ctaBg,
                color: state.ctaColor,
                borderRadius: buttonBorderRadius,
                paddingLeft: isCompact ? 26 : 35,
                paddingRight: isCompact ? 26 : 35,
                paddingTop: isCompact ? 15 : 22,
                paddingBottom: isCompact ? 15 : 22,
                fontFamily: fontFamilyCss("Instrument Sans"),
              }}
            >
              {state.cta || "\u00A0"}
            </span>,
            {
              fontSize: state.ctaSize,
              width: "max-content",
              maxWidth: contentWidth,
            }
          )
        }

        case "contact": {
          if (!state.showContact || contactItems.length === 0) return null
          const iconPx = Math.max(16, Math.round(state.contactSize * 0.92))
          return renderLayer(
            id,
            zIndex,
            <div
              className={`flex flex-wrap items-center gap-x-[23px] gap-y-2 ${
                state.contactStyle === "Minimal bar"
                  ? "border-t-2 pt-[20px]"
                  : ""
              }`}
              style={{
                borderColor:
                  state.contactStyle === "Minimal bar"
                    ? dark
                      ? "rgba(230,241,238,0.25)"
                      : "rgba(20,92,82,0.25)"
                    : undefined,
                fontFamily: fontFamilyCss("DM Sans"),
              }}
            >
              {contactItems.map((item, i) => (
                <div
                  key={item.key}
                  className="flex max-w-full items-center gap-[20px]"
                >
                  {i > 0 && state.contactStyle === "Minimal bar" && (
                    <span
                      className="w-px"
                      style={{
                        height: Math.round(state.contactSize * 0.9),
                        background: dark
                          ? "rgba(230,241,238,0.4)"
                          : "rgba(20,92,82,0.4)",
                      }}
                    />
                  )}
                  <span
                    className={`flex min-w-0 items-center gap-[11px] ${
                      state.contactStyle === "Pill badges"
                        ? "rounded-full border-2 border-current px-[22px] py-[9px]"
                        : ""
                    }`}
                  >
                    {item.showIcon &&
                      (item.key === "phone" ? (
                        <Phone
                          aria-hidden="true"
                          style={{ width: iconPx, height: iconPx }}
                          strokeWidth={2}
                          className="shrink-0"
                        />
                      ) : (
                        <Globe
                          aria-hidden="true"
                          style={{ width: iconPx, height: iconPx }}
                          strokeWidth={2}
                          className="shrink-0"
                        />
                      ))}
                    <span className="min-w-0 leading-tight">{item.value}</span>
                  </span>
                </div>
              ))}
            </div>,
            {
              width: contentWidth,
              fontSize: state.contactSize,
              fontWeight: 600,
              color: resolveThemeColor(state.contactColor, BRAND_COLORS.jade),
            }
          )
        }
      }
    }

    return (
      <div
        ref={ref}
        aria-label={interactive ? "Editable poster" : undefined}
        className="relative isolate overflow-hidden select-none"
        style={{
          width: preset.width,
          height: preset.height,
          background: backgroundColor,
          color: artColor,
          fontFamily: fontFamilyCss("Instrument Sans"),
        }}
        onPointerDown={interactive ? onSelectNone : undefined}
      >
        {/* Background layer */}
        {state.showBackground && (
          <>
            <div
              className="pointer-events-none absolute inset-0"
              style={{ opacity: state.opacity / 100 }}
            >
              {state.background ? (
                <img
                  className="block size-full"
                  style={{ objectFit: state.fit === "Cover" ? "cover" : "contain" }}
                  src={state.background.src}
                  crossOrigin={
                    /^https?:\/\//i.test(state.background.src)
                      ? "anonymous"
                      : undefined
                  }
                  alt=""
                  onError={() => onImageError?.("background")}
                />
              ) : state.showStudioArt ? (
                <StudioArt
                  width={preset.width}
                  height={preset.height}
                  dark={dark}
                  theme={state.canvasTheme}
                  idPrefix={idPrefix}
                />
              ) : null}
            </div>

            {/* Overlay dimmer */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: BRAND_COLORS.obsidian,
                opacity: state.dimmer / 100,
              }}
            />

            {/* Studio series badge */}
            {state.showStudioArt && (
              <div
                aria-hidden="true"
                className="pointer-events-none font-semibold"
                style={{
                  fontFamily: fontFamilyCss("DM Sans"),
                }}
              >
                <div
                  className="absolute border border-current"
                  style={{
                    top: isCompact ? 46 : 82,
                    right: preset.safeMargin,
                    paddingLeft: isCompact ? 12 : 17,
                    paddingRight: isCompact ? 12 : 17,
                    paddingTop: isCompact ? 6 : 9,
                    paddingBottom: isCompact ? 6 : 9,
                    fontSize: isCompact ? 14 : 20,
                    letterSpacing: isCompact ? 2 : 3,
                  }}
                >
                  STUDIO SERIES <span className="ml-2">01</span>
                </div>
              </div>
            )}
          </>
        )}

        {/* Independently ordered & draggable layers */}
        {state.layerOrder.map((id, index) => renderElement(id, index))}

        {/* Editor-only overlays (always stripped on export) */}
        {interactive && !hideEditorOverlays && safeMargins && (
          <div
            data-editor-only="true"
            className="pointer-events-none absolute z-[100] border-2 border-dashed border-current opacity-55"
            style={{ inset: preset.safeMargin }}
          />
        )}
        {interactive && !hideEditorOverlays && guides.x && (
          <div
            data-editor-only="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-[101] border-l-2 border-dashed border-current"
          />
        )}
        {interactive && !hideEditorOverlays && guides.y && (
          <div
            data-editor-only="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 z-[101] border-t-2 border-dashed border-current"
          />
        )}
      </div>
    )
  }
)
