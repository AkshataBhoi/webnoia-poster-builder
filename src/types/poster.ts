export type ElementKey =
  | "logo"
  | "brandName"
  | "tagline"
  | "subtitle"
  | "info"
  | "cta"
  | "contact"

export type Point = {
  x: number
  y: number
}

export type Layout = Record<ElementKey, Point>

export type TextAlign = "Left" | "Center" | "Right"

export type FontFamilyName = "Instrument Sans" | "Instrument Serif" | "DM Sans"

export type TextStyle = {
  family: FontFamilyName
  size: number
  weight: string
  italic: boolean
  align: TextAlign
  color: string
  spacing: number
  line: number
}

export type LogoBorderStyle = "none" | "jade" | "white"

export type CanvasTheme = "Light" | "Jade Tint" | "Dark Obsidian"

export type ButtonRadius = "Full" | "Rounded" | "Sharp"

export type ContactFooterStyle = "Minimal bar" | "Pill badges"

export type BackgroundFit = "Cover" | "Contain"

export type ImageFile = {
  name: string
  src: string
}

export type CanvasPresetId =
  | "instagram-4x5"
  | "instagram-9x16"
  | "instagram-1x1"
  | "linkedin-16x9"
  | "og-hero"

export type CanvasPreset = {
  id: CanvasPresetId
  slug: string
  label: string
  shortLabel: string
  ratio: string
  width: number
  height: number
  safeMargin: number
}

export type QuickLayoutId = "editorial" | "centered" | "bottom"

export type ExportFormat = "png" | "jpg" | "webp" | "svg"

export type BrandNameConfig = {
  visible: boolean
  text: string
  size: number
  weight: string
  spacing: number
  color: string
}

export type LogoConfig = {
  image: ImageFile | null
  size: number
  border: LogoBorderStyle
  shadow: boolean
}

export type PosterState = {
  presetId: CanvasPresetId
  canvasTheme: CanvasTheme
  quickLayout: QuickLayoutId
  positions: Layout
  layerOrder: ElementKey[]
  locked: Record<ElementKey, boolean>

  // Visibility toggles (persisted in Undo history, localStorage, and Firestore)
  showBackground: boolean
  showLogo: boolean
  showBrandName: boolean
  showTagline: boolean
  showSubtitle: boolean
  showMoreInfo: boolean
  showCta: boolean
  showContact: boolean
  showPhone: boolean
  showWebsite: boolean

  // Background
  background: ImageFile | null
  showStudioArt: boolean
  fit: BackgroundFit
  opacity: number
  dimmer: number

  // Decoupled Logo & Brand Name
  logo: LogoConfig
  brandName: BrandNameConfig

  // Tagline & Subtitle
  tagline: string
  tagStyle: TextStyle
  subtitle: string
  subStyle: TextStyle

  // More Info
  info: string
  showInfo: boolean
  infoSize: number
  infoColor: string

  // CTA Button
  cta: string
  ctaBg: string
  ctaColor: string
  ctaSize: number
  ctaRadius: ButtonRadius

  // Contact Details
  phone: string
  site: string
  showPhoneIcon: boolean
  showSiteIcon: boolean
  contactStyle: ContactFooterStyle
  contactSize: number
  contactColor: string
}

export type PosterDocument = {
  id: string
  name: string
  preset: CanvasPresetId
  width: number
  height: number
  thumbnailUrl: string
  backgroundUrl: string | null
  logoUrl: string | null
  state: PosterState
  createdAt: Date | null
  updatedAt: Date | null
}

