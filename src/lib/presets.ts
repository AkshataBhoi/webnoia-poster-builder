import type {
  CanvasPreset,
  CanvasPresetId,
  ElementKey,
  FontFamilyName,
  Layout,
  PosterState,
  QuickLayoutId,
  TextStyle,
} from "@/types/poster"

export const BRAND_COLORS = {
  jade: "#145C52",
  jadeHover: "#0D4039",
  ink: "#111614",
  secondary: "#5F6B67",
  jadeTint: "#F2F8F6",
  jadeWhisper: "#F8FBFA",
  jadeLight: "#E6F1EE",
  border: "#DDE8E4",
  white: "#FFFFFF",
  obsidian: "#06110E",
  scrollHover: "#A8BBB5",
} as const

export const JADE_SWATCHES = [
  { name: "Jade", hex: BRAND_COLORS.jade },
  { name: "Ink", hex: BRAND_COLORS.ink },
  { name: "White", hex: BRAND_COLORS.white },
] as const

export const EXTENDED_SWATCHES = [
  { name: "Ink", hex: BRAND_COLORS.ink },
  { name: "Jade", hex: BRAND_COLORS.jade },
  { name: "White", hex: BRAND_COLORS.white },
  { name: "Slate", hex: BRAND_COLORS.secondary },
] as const

export const FONT_FAMILIES: readonly FontFamilyName[] = [
  "Instrument Sans",
  "Instrument Serif",
  "DM Sans",
]

export const FONT_WEIGHTS = ["400", "500", "600", "700"] as const

export const ELEMENT_KEYS: readonly ElementKey[] = [
  "logo",
  "brandName",
  "tagline",
  "subtitle",
  "info",
  "cta",
  "contact",
]

export const ELEMENT_LABELS: Record<ElementKey, string> = {
  logo: "Circular Logo",
  brandName: "Brand Name",
  tagline: "Tagline",
  subtitle: "Subtitle",
  info: "More Info",
  cta: "CTA Button",
  contact: "Contact Details",
}

export const CANVAS_THEMES = ["Light", "Jade Tint", "Dark Obsidian"] as const

export const SAFE_MARGIN = 75

export const CANVAS_PRESETS: readonly CanvasPreset[] = [
  {
    id: "instagram-4x5",
    slug: "instagram-4x5",
    label: "Instagram Post (4:5)",
    shortLabel: "IG 4:5",
    ratio: "4:5",
    width: 1080,
    height: 1350,
    safeMargin: 75,
  },
  {
    id: "instagram-9x16",
    slug: "instagram-9x16",
    label: "Instagram Reel / Story (9:16)",
    shortLabel: "IG 9:16",
    ratio: "9:16",
    width: 1080,
    height: 1920,
    safeMargin: 75,
  },
  {
    id: "instagram-1x1",
    slug: "instagram-1x1",
    label: "Instagram Square Post (1:1)",
    shortLabel: "IG 1:1",
    ratio: "1:1",
    width: 1080,
    height: 1080,
    safeMargin: 75,
  },
  {
    id: "linkedin-16x9",
    slug: "linkedin-16x9",
    label: "LinkedIn / Web Banner (16:9)",
    shortLabel: "Banner 16:9",
    ratio: "16:9",
    width: 1920,
    height: 1080,
    safeMargin: 75,
  },
  {
    id: "og-hero",
    slug: "og-hero",
    label: "Website Hero / OG Banner",
    shortLabel: "OG Banner",
    ratio: "1.91:1",
    width: 1200,
    height: 630,
    safeMargin: 75,
  },
]

export const QUICK_LAYOUTS: readonly {
  id: QuickLayoutId
  name: string
}[] = [
  { id: "editorial", name: "Clean Editorial" },
  { id: "centered", name: "Centered Hero" },
  { id: "bottom", name: "Bottom-Heavy Offer" },
]

export const DEFAULT_TAGLINE = "Built for speed. Designed to convert."
export const DEFAULT_SUBTITLE_LINES = [
  "Custom websites & web apps for startups",
  "and growing brands in Mumbai & Navi Mumbai.",
] as const
export const DEFAULT_SUBTITLE = DEFAULT_SUBTITLE_LINES.join(" ")

export const STORAGE_KEY = "webnoia-poster-studio-draft-v2"

export function getCanvasPreset(id: CanvasPresetId): CanvasPreset {
  return (
    CANVAS_PRESETS.find((preset) => preset.id === id) ?? CANVAS_PRESETS[0]
  )
}

export function getContentWidth(preset: CanvasPreset): number {
  const usable = preset.width - preset.safeMargin * 2
  if (preset.id === "linkedin-16x9") {
    return Math.min(1180, usable)
  }
  return Math.max(300, usable)
}

export function makeTextStyle(overrides: Partial<TextStyle>): TextStyle {
  return {
    family: "DM Sans",
    size: 36,
    weight: "400",
    italic: false,
    align: "Left",
    color: BRAND_COLORS.secondary,
    spacing: 0,
    line: 1.35,
    ...overrides,
  }
}

export function getPresetLayout(
  presetId: CanvasPresetId,
  quickLayout: QuickLayoutId
): Layout {
  if (presetId === "instagram-9x16") {
    if (quickLayout === "centered") {
      return {
        logo: { x: 75, y: 95 },
        brandName: { x: 178, y: 115 },
        tagline: { x: 75, y: 540 },
        subtitle: { x: 75, y: 840 },
        info: { x: 75, y: 1030 },
        cta: { x: 315, y: 1220 },
        contact: { x: 75, y: 1740 },
      }
    }
    if (quickLayout === "bottom") {
      return {
        logo: { x: 75, y: 95 },
        brandName: { x: 178, y: 115 },
        tagline: { x: 75, y: 870 },
        subtitle: { x: 77, y: 1160 },
        info: { x: 77, y: 1330 },
        cta: { x: 75, y: 1465 },
        contact: { x: 75, y: 1740 },
      }
    }
    return {
      logo: { x: 75, y: 95 },
      brandName: { x: 178, y: 115 },
      tagline: { x: 75, y: 610 },
      subtitle: { x: 77, y: 900 },
      info: { x: 77, y: 1080 },
      cta: { x: 75, y: 1230 },
      contact: { x: 75, y: 1740 },
    }
  }

  if (presetId === "instagram-1x1") {
    if (quickLayout === "centered") {
      return {
        logo: { x: 75, y: 72 },
        brandName: { x: 172, y: 92 },
        tagline: { x: 75, y: 295 },
        subtitle: { x: 75, y: 548 },
        info: { x: 75, y: 695 },
        cta: { x: 315, y: 785 },
        contact: { x: 75, y: 952 },
      }
    }
    if (quickLayout === "bottom") {
      return {
        logo: { x: 75, y: 72 },
        brandName: { x: 172, y: 92 },
        tagline: { x: 75, y: 375 },
        subtitle: { x: 77, y: 610 },
        info: { x: 77, y: 726 },
        cta: { x: 75, y: 810 },
        contact: { x: 75, y: 952 },
      }
    }
    return {
      logo: { x: 75, y: 72 },
      brandName: { x: 172, y: 92 },
      tagline: { x: 75, y: 315 },
      subtitle: { x: 77, y: 556 },
      info: { x: 77, y: 690 },
      cta: { x: 75, y: 790 },
      contact: { x: 75, y: 952 },
    }
  }

  if (presetId === "linkedin-16x9") {
    if (quickLayout === "centered") {
      return {
        logo: { x: 75, y: 75 },
        brandName: { x: 178, y: 96 },
        tagline: { x: 370, y: 335 },
        subtitle: { x: 370, y: 590 },
        info: { x: 370, y: 720 },
        cta: { x: 710, y: 810 },
        contact: { x: 75, y: 950 },
      }
    }
    if (quickLayout === "bottom") {
      return {
        logo: { x: 75, y: 75 },
        brandName: { x: 178, y: 96 },
        tagline: { x: 75, y: 400 },
        subtitle: { x: 77, y: 650 },
        info: { x: 77, y: 760 },
        cta: { x: 75, y: 845 },
        contact: { x: 75, y: 950 },
      }
    }
    return {
      logo: { x: 75, y: 75 },
      brandName: { x: 178, y: 96 },
      tagline: { x: 75, y: 310 },
      subtitle: { x: 77, y: 560 },
      info: { x: 77, y: 690 },
      cta: { x: 75, y: 792 },
      contact: { x: 75, y: 950 },
    }
  }

  if (presetId === "og-hero") {
    if (quickLayout === "centered") {
      return {
        logo: { x: 75, y: 46 },
        brandName: { x: 158, y: 60 },
        tagline: { x: 75, y: 190 },
        subtitle: { x: 75, y: 338 },
        info: { x: 75, y: 425 },
        cta: { x: 405, y: 472 },
        contact: { x: 75, y: 554 },
      }
    }
    if (quickLayout === "bottom") {
      return {
        logo: { x: 75, y: 46 },
        brandName: { x: 158, y: 60 },
        tagline: { x: 75, y: 205 },
        subtitle: { x: 77, y: 345 },
        info: { x: 77, y: 425 },
        cta: { x: 75, y: 475 },
        contact: { x: 75, y: 554 },
      }
    }
    return {
      logo: { x: 75, y: 46 },
      brandName: { x: 158, y: 60 },
      tagline: { x: 75, y: 175 },
      subtitle: { x: 77, y: 325 },
      info: { x: 77, y: 410 },
      cta: { x: 75, y: 465 },
      contact: { x: 75, y: 554 },
    }
  }

  // Default: instagram-4x5 (1080 × 1350) — Webnoia editorial layout
  if (quickLayout === "centered") {
    return {
      logo: { x: 75, y: 75 },
      brandName: { x: 172, y: 95 },
      tagline: { x: 75, y: 350 },
      subtitle: { x: 75, y: 634 },
      info: { x: 75, y: 800 },
      cta: { x: 311, y: 942 },
      contact: { x: 75, y: 1203 },
    }
  }
  if (quickLayout === "bottom") {
    return {
      logo: { x: 75, y: 75 },
      brandName: { x: 172, y: 95 },
      tagline: { x: 75, y: 514 },
      subtitle: { x: 77, y: 763 },
      info: { x: 77, y: 897 },
      cta: { x: 75, y: 1007 },
      contact: { x: 75, y: 1203 },
    }
  }
  return {
    logo: { x: 75, y: 75 },
    brandName: { x: 172, y: 95 },
    tagline: { x: 75, y: 410 },
    subtitle: { x: 77, y: 669 },
    info: { x: 77, y: 827 },
    cta: { x: 75, y: 958 },
    contact: { x: 75, y: 1203 },
  }
}

export function createInitialPosterState(): PosterState {
  return {
    presetId: "instagram-4x5",
    canvasTheme: "Light",
    quickLayout: "editorial",
    positions: getPresetLayout("instagram-4x5", "editorial"),
    layerOrder: [...ELEMENT_KEYS],
    locked: {
      logo: false,
      brandName: false,
      tagline: false,
      subtitle: false,
      info: false,
      cta: false,
      contact: false,
    },
    showBackground: true,
    showLogo: true,
    showBrandName: true,
    showTagline: true,
    showSubtitle: true,
    showMoreInfo: true,
    showCta: true,
    showContact: true,
    showPhone: true,
    showWebsite: true,
    background: null,
    showStudioArt: true,
    fit: "Cover",
    opacity: 100,
    dimmer: 0,
    logo: {
      image: null,
      size: 76,
      border: "none",
      shadow: false,
    },
    brandName: {
      visible: true,
      text: "WEBNOIA",
      size: 34,
      weight: "700",
      spacing: 1,
      color: BRAND_COLORS.ink,
    },
    tagline: DEFAULT_TAGLINE,
    tagStyle: makeTextStyle({
      family: "Instrument Serif",
      size: 109,
      color: BRAND_COLORS.ink,
      spacing: -2,
      line: 0.94,
    }),
    subtitle: DEFAULT_SUBTITLE,
    subStyle: makeTextStyle({
      family: "DM Sans",
      size: 37,
      color: BRAND_COLORS.secondary,
      spacing: 0,
      line: 1.35,
    }),
    info: "• Mobile-first speed   • WhatsApp lead capture   • Clean UI/UX",
    showInfo: true,
    infoSize: 26,
    infoColor: BRAND_COLORS.jade,
    cta: "Start Your Build → DM 'WEB'",
    ctaBg: BRAND_COLORS.jade,
    ctaColor: BRAND_COLORS.white,
    ctaSize: 29,
    ctaRadius: "Full",
    phone: "9975558544",
    site: "webnoia.com",
    showPhoneIcon: true,
    showSiteIcon: true,
    contactStyle: "Minimal bar",
    contactSize: 27,
    contactColor: BRAND_COLORS.jade,
  }
}

export function getPresetScaledTypography(
  presetId: CanvasPresetId,
  current: PosterState
): Partial<PosterState> {
  if (presetId === "og-hero") {
    return {
      logo: { ...current.logo, size: Math.min(current.logo.size, 58) },
      brandName: { ...current.brandName, size: Math.min(current.brandName.size, 26) },
      tagStyle: { ...current.tagStyle, size: Math.min(current.tagStyle.size, 64) },
      subStyle: { ...current.subStyle, size: Math.min(current.subStyle.size, 26) },
      infoSize: Math.min(current.infoSize, 20),
      ctaSize: Math.min(current.ctaSize, 22),
      contactSize: Math.min(current.contactSize, 20),
    }
  }
  if (presetId === "linkedin-16x9") {
    return {
      logo: { ...current.logo, size: Math.max(68, Math.min(current.logo.size, 96)) },
      brandName: { ...current.brandName, size: Math.max(28, Math.min(current.brandName.size, 42)) },
      tagStyle: { ...current.tagStyle, size: Math.max(76, Math.min(current.tagStyle.size, 108)) },
      subStyle: { ...current.subStyle, size: Math.max(28, Math.min(current.subStyle.size, 36)) },
      infoSize: Math.max(22, Math.min(current.infoSize, 28)),
      ctaSize: Math.max(24, Math.min(current.ctaSize, 30)),
      contactSize: Math.max(22, Math.min(current.contactSize, 28)),
    }
  }
  if (presetId === "instagram-1x1") {
    return {
      logo: { ...current.logo, size: Math.max(64, Math.min(current.logo.size, 84)) },
      brandName: { ...current.brandName, size: Math.max(26, Math.min(current.brandName.size, 36)) },
      tagStyle: { ...current.tagStyle, size: Math.min(current.tagStyle.size, 94) },
      subStyle: { ...current.subStyle, size: Math.min(current.subStyle.size, 33) },
      infoSize: Math.min(current.infoSize, 24),
      ctaSize: Math.min(current.ctaSize, 27),
      contactSize: Math.min(current.contactSize, 24),
    }
  }
  return {
    logo: { ...current.logo, size: Math.max(70, Math.min(current.logo.size, 88)) },
    brandName: { ...current.brandName, size: Math.max(30, Math.min(current.brandName.size, 38)) },
    tagStyle: { ...current.tagStyle, size: Math.max(92, Math.min(current.tagStyle.size, 110)) },
    subStyle: { ...current.subStyle, size: Math.max(34, Math.min(current.subStyle.size, 40)) },
    infoSize: Math.max(24, Math.min(current.infoSize, 28)),
    ctaSize: Math.max(26, Math.min(current.ctaSize, 32)),
    contactSize: Math.max(24, Math.min(current.contactSize, 28)),
  }
}

export function clampCoord(value: number, max: number): number {
  return Math.min(Math.max(0, max), Math.max(0, value))
}

export function getExportFilename(presetSlug: string, ext: string): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `webnoia-${presetSlug}-${timestamp}.${ext}`
}
