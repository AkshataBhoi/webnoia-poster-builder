import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  type Unsubscribe,
} from "firebase/firestore"
import { db, isFirebaseConfigured } from "@/lib/firebase"
import { createInitialPosterState, getCanvasPreset } from "@/lib/presets"
import type {
  CanvasPreset,
  CanvasPresetId,
  PosterDocument,
  PosterState,
} from "@/types/poster"

const COLLECTION_NAME = "posters"

function isRemoteHttpUrl(src: string | null | undefined): boolean {
  return Boolean(src && /^https?:\/\//i.test(src))
}

async function compressDataUrl(
  dataUrl: string,
  maxDimension: number,
  quality: number,
  mimeType: "image/webp" | "image/jpeg" = "image/webp"
): Promise<string> {
  if (typeof document === "undefined" || !dataUrl.startsWith("data:")) {
    return dataUrl
  }
  // Keep small SVGs untouched
  if (dataUrl.startsWith("data:image/svg+xml") && dataUrl.length < 40_000) {
    return dataUrl
  }
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const ratio = Math.min(1, maxDimension / Math.max(img.width, img.height))
      const width = Math.max(1, Math.round(img.width * ratio))
      const height = Math.max(1, Math.round(img.height * ratio))
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (!ctx) {
        resolve(dataUrl)
        return
      }
      ctx.drawImage(img, 0, 0, width, height)
      const compressed = canvas.toDataURL(mimeType, quality)
      resolve(compressed.length < dataUrl.length ? compressed : dataUrl)
    }
    img.onerror = () => resolve(dataUrl)
    img.src = dataUrl
  })
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result)
      else reject(new Error("Could not encode thumbnail"))
    }
    reader.onerror = () => reject(reader.error ?? new Error("FileReader error"))
    reader.readAsDataURL(blob)
  })
}

async function prepareImageForFirestore(
  src: string | null | undefined,
  maxDimension: number,
  quality: number
): Promise<string | null> {
  if (!src) return null
  if (isRemoteHttpUrl(src)) return src
  if (!src.startsWith("data:")) return src
  return compressDataUrl(src, maxDimension, quality)
}

function stripDuplicateImageSrc(state: PosterState): PosterState {
  return {
    ...state,
    background: state.background ? { ...state.background, src: "" } : null,
    logo: {
      ...state.logo,
      image: state.logo.image ? { ...state.logo.image, src: "" } : null,
    },
  }
}

export const PRESET_BADGE_LABELS: Record<CanvasPresetId, string> = {
  "instagram-4x5": "4:5 Post",
  "instagram-9x16": "9:16 Story",
  "instagram-1x1": "1:1 Square",
  "linkedin-16x9": "16:9 Banner",
  "og-hero": "OG Banner",
}

export function getPresetBadgeLabel(presetId: CanvasPresetId): string {
  return PRESET_BADGE_LABELS[presetId] ?? "4:5 Post"
}

export function formatPosterDate(date: Date | null): string {
  if (!date) return "Just now"
  const datePart = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date)
  return `${datePart} • ${timePart}`
}

function toDate(value: unknown): Date | null {
  if (!value) return null
  if (value instanceof Timestamp) return value.toDate()
  if (value instanceof Date) return value
  if (typeof value === "object" && "seconds" in value) {
    const secs = Number((value as { seconds: number }).seconds)
    if (Number.isFinite(secs)) return new Date(secs * 1000)
  }
  return null
}

export function mergePosterState(
  partial: Partial<PosterState> | undefined
): PosterState {
  const fallback = createInitialPosterState()
  if (!partial) return fallback
  const showBrandName =
    partial.showBrandName ?? partial.brandName?.visible ?? fallback.showBrandName
  const showMoreInfo =
    partial.showMoreInfo ?? partial.showInfo ?? fallback.showMoreInfo
  return {
    ...fallback,
    ...partial,
    showBrandName,
    showMoreInfo,
    showInfo: showMoreInfo,
    positions: { ...fallback.positions, ...(partial.positions ?? {}) },
    locked: { ...fallback.locked, ...(partial.locked ?? {}) },
    logo: { ...fallback.logo, ...(partial.logo ?? {}) },
    brandName: {
      ...fallback.brandName,
      ...(partial.brandName ?? {}),
      visible: showBrandName,
    },
    tagStyle: { ...fallback.tagStyle, ...(partial.tagStyle ?? {}) },
    subStyle: { ...fallback.subStyle, ...(partial.subStyle ?? {}) },
    layerOrder:
      Array.isArray(partial.layerOrder) &&
      partial.layerOrder.length === fallback.layerOrder.length
        ? partial.layerOrder
        : fallback.layerOrder,
  }
}

function mapPosterDoc(id: string, data: Record<string, unknown>): PosterDocument {
  const presetId = (data.preset as CanvasPresetId) || "instagram-4x5"
  const preset = getCanvasPreset(presetId)
  const backgroundUrl =
    typeof data.backgroundUrl === "string" ? data.backgroundUrl : null
  const logoUrl = typeof data.logoUrl === "string" ? data.logoUrl : null

  const mergedState = mergePosterState(
    data.state as Partial<PosterState> | undefined
  )

  // Re-hydrate image src from top-level fields (stored once, never duplicated in state)
  const hydratedState: PosterState = {
    ...mergedState,
    background: backgroundUrl
      ? {
          name: mergedState.background?.name || "background",
          src: backgroundUrl,
        }
      : mergedState.background?.src
        ? mergedState.background
        : null,
    logo: {
      ...mergedState.logo,
      image: logoUrl
        ? {
            name: mergedState.logo.image?.name || "logo",
            src: logoUrl,
          }
        : mergedState.logo.image?.src
          ? mergedState.logo.image
          : null,
    },
  }

  return {
    id,
    name:
      typeof data.name === "string" && data.name.trim()
        ? data.name
        : "Untitled Poster",
    preset: preset.id,
    width: typeof data.width === "number" ? data.width : preset.width,
    height: typeof data.height === "number" ? data.height : preset.height,
    thumbnailUrl: typeof data.thumbnailUrl === "string" ? data.thumbnailUrl : "",
    backgroundUrl,
    logoUrl,
    state: hydratedState,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  }
}

export function subscribeToPosters(
  onData: (posters: PosterDocument[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured) {
    onError(new Error("Firebase environment variables are not configured."))
    return () => undefined
  }
  const q = query(collection(db, COLLECTION_NAME), orderBy("updatedAt", "desc"))
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapPosterDoc(d.id, d.data() as Record<string, unknown>)
      )
      onData(items)
    },
    (error) => {
      onError(error)
    }
  )
}

export async function loadPosterById(id: string): Promise<PosterDocument | null> {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase environment variables are not configured.")
  }
  const snap = await getDoc(doc(db, COLLECTION_NAME, id))
  if (!snap.exists()) return null
  return mapPosterDoc(snap.id, snap.data() as Record<string, unknown>)
}

export async function savePosterDocument({
  id,
  name,
  state,
  preset,
  thumbnailBlob,
  existingThumbnailUrl,
  isNew,
}: {
  id: string | null
  name: string
  state: PosterState
  preset: CanvasPreset
  thumbnailBlob: Blob | null
  existingThumbnailUrl?: string
  isNew: boolean
}): Promise<{
  id: string
  backgroundUrl: string | null
  logoUrl: string | null
  thumbnailUrl: string
  usedInlineFallback: boolean
}> {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase environment variables are not configured.")
  }

  const posterId = id ?? doc(collection(db, COLLECTION_NAME)).id
  const cleanName = name.trim() || "Untitled Poster"

  const [backgroundUrl, logoUrl] = await Promise.all([
    prepareImageForFirestore(state.background?.src, 960, 0.72),
    prepareImageForFirestore(state.logo.image?.src, 256, 0.84),
  ])

  let thumbnailUrl = existingThumbnailUrl ?? ""
  if (thumbnailBlob) {
    const dataUrl = await blobToDataUrl(thumbnailBlob)
    thumbnailUrl = await compressDataUrl(dataUrl, 360, 0.66)
  }

  // Store image data URLs ONLY at top-level fields — never duplicate inside state
  const stateToSave = stripDuplicateImageSrc(state)

  const payload: Record<string, unknown> = {
    name: cleanName,
    preset: preset.id,
    width: preset.width,
    height: preset.height,
    thumbnailUrl,
    backgroundUrl,
    logoUrl,
    state: stateToSave,
    updatedAt: serverTimestamp(),
  }

  if (isNew) {
    payload.createdAt = serverTimestamp()
  }

  // Guard against Firestore's 1 MB document limit
  const estimatedBytes = new Blob([JSON.stringify(payload)]).size
  if (estimatedBytes > 950_000) {
    throw new Error(
      "Images are too large to save in Firestore (1 MB limit). Please use smaller images."
    )
  }

  await setDoc(doc(db, COLLECTION_NAME, posterId), payload, { merge: true })

  return {
    id: posterId,
    backgroundUrl,
    logoUrl,
    thumbnailUrl,
    usedInlineFallback: true,
  }
}

export async function renamePoster(id: string, name: string): Promise<void> {
  const cleanName = name.trim() || "Untitled Poster"
  await updateDoc(doc(db, COLLECTION_NAME, id), {
    name: cleanName,
    updatedAt: serverTimestamp(),
  })
}

export async function duplicatePoster(source: PosterDocument): Promise<string> {
  const newRef = doc(collection(db, COLLECTION_NAME))
  const copyName = `${source.name} (Copy)`

  await setDoc(newRef, {
    name: copyName,
    preset: source.preset,
    width: source.width,
    height: source.height,
    thumbnailUrl: source.thumbnailUrl,
    backgroundUrl: source.backgroundUrl,
    logoUrl: source.logoUrl,
    state: stripDuplicateImageSrc(source.state),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return newRef.id
}

export async function deletePosterDocument(poster: PosterDocument): Promise<void> {
  await deleteDoc(doc(db, COLLECTION_NAME, poster.id))
}
