"use client"

import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  ArrowDown,
  ArrowUp,
  LayoutTemplate,
  Loader2,
  Lock,
  MousePointer2,
  Unlock,
  X,
} from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"
import {
  loadPosterById,
  mergePosterState,
  savePosterDocument,
} from "@/lib/posters"
import {
  BRAND_COLORS,
  clampCoord,
  createInitialPosterState,
  ELEMENT_KEYS,
  ELEMENT_LABELS,
  getCanvasPreset,
  getExportFilename,
  getPresetLayout,
  getPresetScaledTypography,
  QUICK_LAYOUTS,
  STORAGE_KEY,
} from "@/lib/presets"
import type {
  CanvasPresetId,
  ElementKey,
  ExportFormat,
  PosterState,
  QuickLayoutId,
} from "@/types/poster"
import { EditorSidebar } from "./EditorSidebar"
import { MobileEditorDrawer } from "./MobileEditorDrawer"
import { PosterCanvas } from "./PosterCanvas"
import { TopNavbar } from "./TopNavbar"

const MAX_HISTORY = 50
const SNAP_THRESHOLD = 14

type DragSession = {
  id: ElementKey
  pointerId: number
  startX: number
  startY: number
  originX: number
  originY: number
  width: number
  height: number
  scale: number
  moved: boolean
}

function cloneState(s: PosterState): PosterState {
  return JSON.parse(JSON.stringify(s)) as PosterState
}

function statesEqual(a: PosterState, b: PosterState): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

function triggerDownload(href: string, filename: string, revoke = false) {
  const link = document.createElement("a")
  link.href = href
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  if (revoke) {
    setTimeout(() => URL.revokeObjectURL(href), 2000)
  }
}

export default function PosterStudio() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryId = searchParams.get("id")

  const [posterId, setPosterId] = useState<string | null>(queryId)
  const [fileName, setFileName] = useState("Untitled Poster")
  const [existingThumbnailUrl, setExistingThumbnailUrl] = useState("")
  const [isLoadingDoc, setIsLoadingDoc] = useState(Boolean(queryId))
  const [isSaving, setIsSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [state, setState] = useState<PosterState>(() =>
    createInitialPosterState()
  )
  const [hydrated, setHydrated] = useState(false)
  const [safeMargins, setSafeMargins] = useState(false)
  const [selected, setSelected] = useState<ElementKey | null>(null)
  const [guides, setGuides] = useState({ x: false, y: false })
  const [status, setStatus] = useState("")
  const [scale, setScale] = useState(0.43)
  const [isExporting, setIsExporting] = useState(false)
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(
    null
  )

  const [historyMeta, setHistoryMeta] = useState({ undo: 0, redo: 0 })
  const pastRef = useRef<PosterState[]>([])
  const futureRef = useRef<PosterState[]>([])
  const stateRef = useRef<PosterState>(state)
  const pendingSnapshotRef = useRef<PosterState | null>(null)
  const debounceTimerRef = useRef<number | null>(null)
  const dragRef = useRef<DragSession | null>(null)
  const dragStartSnapshotRef = useRef<PosterState | null>(null)

  const stageRef = useRef<HTMLDivElement>(null)
  const previewPosterRef = useRef<HTMLDivElement>(null)
  const exportPosterRef = useRef<HTMLDivElement>(null)

  const preset = getCanvasPreset(state.presetId)

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!justSaved) return
    const timer = window.setTimeout(() => setJustSaved(false), 2600)
    return () => window.clearTimeout(timer)
  }, [justSaved])

  const syncHistoryMeta = useCallback(() => {
    setHistoryMeta({
      undo: pastRef.current.length,
      redo: futureRef.current.length,
    })
  }, [])

  const pushSnapshot = useCallback(
    (snapshot: PosterState) => {
      const last = pastRef.current[pastRef.current.length - 1]
      if (last && statesEqual(last, snapshot)) return
      pastRef.current = [...pastRef.current.slice(-(MAX_HISTORY - 1)), snapshot]
      futureRef.current = []
      syncHistoryMeta()
    },
    [syncHistoryMeta]
  )

  const commitPending = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current)
      debounceTimerRef.current = null
    }
    if (pendingSnapshotRef.current) {
      const snapshot = pendingSnapshotRef.current
      pendingSnapshotRef.current = null
      if (!statesEqual(snapshot, stateRef.current)) {
        pushSnapshot(snapshot)
      }
    }
  }, [pushSnapshot])

  const applyPatch = useCallback(
    (updater: (prev: PosterState) => PosterState, commit = true) => {
      setJustSaved(false)
      if (commit) {
        commitPending()
        setState((prev) => {
          const next = updater(prev)
          if (!statesEqual(prev, next)) {
            pushSnapshot(cloneState(prev))
          }
          return next
        })
      } else {
        setState((prev) => {
          if (!pendingSnapshotRef.current) {
            pendingSnapshotRef.current = cloneState(prev)
          }
          return updater(prev)
        })
        if (debounceTimerRef.current !== null) {
          window.clearTimeout(debounceTimerRef.current)
        }
        debounceTimerRef.current = window.setTimeout(() => {
          commitPending()
        }, 420)
      }
    },
    [commitPending, pushSnapshot]
  )

  const handleUndo = useCallback(() => {
    commitPending()
    if (pastRef.current.length === 0) return
    const previous = pastRef.current.pop()!
    futureRef.current.push(cloneState(stateRef.current))
    setState(previous)
    setGuides({ x: false, y: false })
    syncHistoryMeta()
    setStatus("Undid last action.")
  }, [commitPending, syncHistoryMeta])

  const handleRedo = useCallback(() => {
    commitPending()
    if (futureRef.current.length === 0) return
    const next = futureRef.current.pop()!
    pastRef.current.push(cloneState(stateRef.current))
    setState(next)
    setGuides({ x: false, y: false })
    syncHistoryMeta()
    setStatus("Redid action.")
  }, [commitPending, syncHistoryMeta])

  // Load either Firestore poster (when ?id= is set) or local unsaved draft backup
  useEffect(() => {
    let cancelled = false

    async function init() {
      if (queryId) {
        setIsLoadingDoc(true)
        try {
          const docData = await loadPosterById(queryId)
          if (cancelled) return
          if (docData) {
            setPosterId(docData.id)
            setFileName(docData.name)
            setExistingThumbnailUrl(docData.thumbnailUrl)
            setState(docData.state)
            pastRef.current = []
            futureRef.current = []
            syncHistoryMeta()
            setStatus(`Loaded "${docData.name}" from cloud.`)
          } else {
            setPosterId(null)
            setToast("Poster not found. Started a new blank canvas.")
            setState(createInitialPosterState())
          }
        } catch {
          if (cancelled) return
          setToast("Could not load poster from Firebase. Check connection.")
        } finally {
          if (!cancelled) {
            setIsLoadingDoc(false)
            setHydrated(true)
          }
        }
        return
      }

      // Fresh /editor session: restore local unsaved draft backup if present
      setPosterId(null)
      setFileName("Untitled Poster")
      setExistingThumbnailUrl("")
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PosterState>
          setState(mergePosterState(parsed))
        }
      } catch {
        // Ignore corrupt storage entries
      } finally {
        if (!cancelled) {
          setIsLoadingDoc(false)
          setHydrated(true)
        }
      }
    }

    void init()
    return () => {
      cancelled = true
    }
  }, [queryId, syncHistoryMeta])

  // Keep localStorage purely as an unsaved draft backup for new posters
  useEffect(() => {
    if (!hydrated || posterId) return
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch {
        try {
          const lightState: PosterState = {
            ...state,
            background: null,
            logo: { ...state.logo, image: null },
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(lightState))
        } catch {
          // Storage unavailable
        }
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [state, hydrated, posterId])

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  // Global Undo/Redo keyboard shortcuts
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      const isEditable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean(target?.isContentEditable)
      if (isEditable) return

      const mod = e.metaKey || e.ctrlKey
      if (!mod) return

      const key = e.key.toLowerCase()
      if (key === "z" && !e.shiftKey) {
        e.preventDefault()
        handleUndo()
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault()
        handleRedo()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [handleUndo, handleRedo])

  // Responsive canvas scaling via ResizeObserver (works cleanly on mobile & desktop)
  useEffect(() => {
    const area = stageRef.current
    if (!area) return
    const updateScale = (width: number, height: number) => {
      if (width <= 0 || height <= 0) return
      const fitScale = Math.min(width / preset.width, height / preset.height)
      setScale(Math.max(0.12, Math.min(fitScale, 0.85)))
    }
    const rect = area.getBoundingClientRect()
    updateScale(rect.width, rect.height)
    const obs = new ResizeObserver(([entry]) => {
      updateScale(entry.contentRect.width, entry.contentRect.height)
    })
    obs.observe(area)
    return () => obs.disconnect()
  }, [preset.width, preset.height])

  function handlePresetChange(nextPresetId: CanvasPresetId) {
    applyPatch((prev) => {
      const align = prev.quickLayout === "centered" ? "Center" : "Left"
      const scaled = getPresetScaledTypography(nextPresetId, prev)
      return {
        ...prev,
        ...scaled,
        presetId: nextPresetId,
        positions: getPresetLayout(nextPresetId, prev.quickLayout),
        tagStyle: {
          ...prev.tagStyle,
          ...(scaled.tagStyle ?? {}),
          align,
        },
        subStyle: {
          ...prev.subStyle,
          ...(scaled.subStyle ?? {}),
          align,
        },
      }
    })
    setSelected(null)
    setGuides({ x: false, y: false })
    const nextPreset = getCanvasPreset(nextPresetId)
    setStatus(
      `Canvas resized to ${nextPreset.label} (${nextPreset.width} × ${nextPreset.height} px).`
    )
  }

  // Quick Layout strictly moves/aligns text content only (no logo, brandName, or contact details)
  function handleQuickLayout(layoutId: QuickLayoutId) {
    applyPatch((prev) => {
      const align = layoutId === "centered" ? "Center" : "Left"
      const nextLayout = getPresetLayout(prev.presetId, layoutId)
      return {
        ...prev,
        quickLayout: layoutId,
        positions: {
          ...prev.positions,
          tagline: nextLayout.tagline,
          subtitle: nextLayout.subtitle,
          info: nextLayout.info,
          cta: nextLayout.cta,
        },
        tagStyle: { ...prev.tagStyle, align },
        subStyle: { ...prev.subStyle, align },
      }
    })
    setSelected(null)
    setGuides({ x: false, y: false })
  }

  function handleResetPositions() {
    applyPatch((prev) => ({
      ...prev,
      positions: getPresetLayout(prev.presetId, prev.quickLayout),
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
    }))
    setSelected(null)
    setGuides({ x: false, y: false })
    setStatus("Reset all element positions (press Ctrl+Z to restore).")
  }

  function handleResetAll() {
    const fresh = createInitialPosterState()
    applyPatch(() => fresh)
    setSelected(null)
    setSafeMargins(false)
    setGuides({ x: false, y: false })
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
    setStatus("Studio reset to default settings (press Ctrl+Z to restore).")
  }

  function handleToggleLock(id: ElementKey) {
    applyPatch((prev) => ({
      ...prev,
      locked: { ...prev.locked, [id]: !prev.locked[id] },
    }))
    const willLock = !stateRef.current.locked[id]
    setStatus(`${ELEMENT_LABELS[id]} ${willLock ? "locked" : "unlocked"}.`)
  }

  function handleLayerShift(id: ElementKey, direction: "forward" | "backward") {
    applyPatch((prev) => {
      const idx = prev.layerOrder.indexOf(id)
      if (idx === -1) return prev
      const targetIdx = direction === "forward" ? idx + 1 : idx - 1
      if (targetIdx < 0 || targetIdx >= prev.layerOrder.length) return prev
      const nextOrder = [...prev.layerOrder]
      const [item] = nextOrder.splice(idx, 1)
      nextOrder.splice(targetIdx, 0, item)
      return { ...prev, layerOrder: nextOrder }
    })
    setStatus(
      `Moved ${ELEMENT_LABELS[id]} ${direction === "forward" ? "forward" : "backward"}.`
    )
  }

  function handleCenterSelected(axis: "x" | "y", overrideId?: ElementKey) {
    const targetId = overrideId ?? selected
    if (!targetId || stateRef.current.locked[targetId]) return
    const layerNode = previewPosterRef.current?.querySelector(
      `[data-element-id="${targetId}"]`
    ) as HTMLElement | null
    const w = layerNode?.offsetWidth ?? 0
    const h = layerNode?.offsetHeight ?? 0
    applyPatch((prev) => {
      const current = prev.positions[targetId]
      return {
        ...prev,
        positions: {
          ...prev.positions,
          [targetId]: {
            x:
              axis === "x"
                ? clampCoord((preset.width - w) / 2, preset.width - w)
                : current.x,
            y:
              axis === "y"
                ? clampCoord((preset.height - h) / 2, preset.height - h)
                : current.y,
          },
        },
      }
    })
    setStatus(
      `Centered ${ELEMENT_LABELS[targetId]} ${axis === "x" ? "horizontally" : "vertically"}.`
    )
  }

  function handleUploadImage(file: File, target: "background" | "logo") {
    const allowed =
      target === "logo"
        ? /^image\/(png|jpeg|webp|svg\+xml)$/
        : /^image\/(png|jpeg|webp)$/
    if (!allowed.test(file.type)) {
      setStatus(
        `Choose a PNG, JPG, or WebP${target === "logo" ? " (or SVG)" : ""} image.`
      )
      return
    }
    const reader = new FileReader()
    reader.onerror = () =>
      setStatus("This file could not be read. Try a different image.")
    reader.onload = () => {
      if (typeof reader.result !== "string") return
      const data = { name: file.name, src: reader.result }
      const img = new Image()
      img.onload = () => {
        if (target === "logo") {
          applyPatch((prev) => ({
            ...prev,
            showLogo: true,
            logo: { ...prev.logo, image: data },
          }))
          setStatus(`Updated circular logo (${file.name}).`)
        } else {
          applyPatch((prev) => ({
            ...prev,
            showBackground: true,
            background: data,
            showStudioArt: false,
          }))
          setStatus(`Updated background image (${file.name}).`)
        }
      }
      img.onerror = () =>
        setStatus("This image could not be opened. Try a different file.")
      img.src = data.src
    }
    reader.readAsDataURL(file)
  }

  function handleStartDrag(
    e: ReactPointerEvent<HTMLDivElement>,
    id: ElementKey
  ) {
    if (e.button !== 0 || dragRef.current) return
    e.stopPropagation()
    setSelected(id)
    e.currentTarget.focus({ preventScroll: true })
    if (stateRef.current.locked[id]) return

    commitPending()
    dragStartSnapshotRef.current = cloneState(stateRef.current)

    const point = stateRef.current.positions[id]
    const measuredScale =
      (previewPosterRef.current?.getBoundingClientRect().width ||
        preset.width * scale) / preset.width

    dragRef.current = {
      id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: point.x,
      originY: point.y,
      width: e.currentTarget.offsetWidth,
      height: e.currentTarget.offsetHeight,
      scale: measuredScale,
      moved: false,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function handleMoveDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    const rawX = d.originX + (e.clientX - d.startX) / d.scale
    const rawY = d.originY + (e.clientY - d.startY) / d.scale
    const centerX = (preset.width - d.width) / 2
    const centerY = (preset.height - d.height) / 2
    const snapX = e.shiftKey && Math.abs(rawX - centerX) <= SNAP_THRESHOLD
    const snapY = e.shiftKey && Math.abs(rawY - centerY) <= SNAP_THRESHOLD

    d.moved = true
    setGuides({ x: snapX, y: snapY })
    const minX = -d.width + 32
    const maxX = preset.width - 32
    const minY = -d.height + 32
    const maxY = preset.height - 32
    const nextX = Math.min(maxX, Math.max(minX, snapX ? centerX : rawX))
    const nextY = Math.min(maxY, Math.max(minY, snapY ? centerY : rawY))

    setState((prev) => ({
      ...prev,
      positions: {
        ...prev.positions,
        [d.id]: { x: Math.round(nextX), y: Math.round(nextY) },
      },
    }))
  }

  function handleFinishDrag(e: ReactPointerEvent<HTMLDivElement>) {
    const d = dragRef.current
    if (!d || d.pointerId !== e.pointerId) return
    dragRef.current = null
    setGuides({ x: false, y: false })
    if (d.moved && dragStartSnapshotRef.current) {
      pushSnapshot(dragStartSnapshotRef.current)
      setJustSaved(false)
    }
    dragStartSnapshotRef.current = null
  }

  function handleElementKeyDown(
    e: ReactKeyboardEvent<HTMLDivElement>,
    id: ElementKey
  ) {
    if (e.key === "Escape") {
      setSelected(null)
      return
    }
    const deltaMap: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    const dir = deltaMap[e.key]
    if (!dir) return
    e.preventDefault()
    if (stateRef.current.locked[id]) return
    const step = e.shiftKey ? 10 : 1
    const elWidth = e.currentTarget.offsetWidth
    const elHeight = e.currentTarget.offsetHeight
    setSelected(id)
    const minX = -elWidth + 32
    const maxX = preset.width - 32
    const minY = -elHeight + 32
    const maxY = preset.height - 32
    applyPatch(
      (prev) => ({
        ...prev,
        positions: {
          ...prev.positions,
          [id]: {
            x: Math.min(maxX, Math.max(minX, prev.positions[id].x + dir[0] * step)),
            y: Math.min(maxY, Math.max(minY, prev.positions[id].y + dir[1] * step)),
          },
        },
      }),
      false
    )
  }

  function getCanvasBg(): string {
    return state.canvasTheme === "Dark Obsidian"
      ? BRAND_COLORS.obsidian
      : state.canvasTheme === "Jade Tint"
        ? BRAND_COLORS.jadeTint
        : BRAND_COLORS.white
  }

  async function captureThumbnailBlob(): Promise<Blob | null> {
    const targetNode = exportPosterRef.current
    if (!targetNode) return null
    try {
      await document.fonts.ready
      await Promise.all(
        Array.from(targetNode.querySelectorAll("img"), (img) =>
          img.decode().catch(() => undefined)
        )
      )
      const { toCanvas } = await import("html-to-image")
      const canvas = await toCanvas(targetNode, {
        width: preset.width,
        height: preset.height,
        canvasWidth: preset.width,
        canvasHeight: preset.height,
        pixelRatio: 0.4,
        backgroundColor: getCanvasBg(),
        preferredFontFormat: "woff2",
        waitForFonts: true,
        exclude: ["[data-editor-only]"],
        style: { transform: "none", margin: "0" },
        filter: (node: HTMLElement) =>
          !(node instanceof Element && node.hasAttribute("data-editor-only")),
      })
      return await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.78)
      )
    } catch {
      return null
    }
  }

  async function handleSave() {
    if (isSaving) return
    commitPending()
    const cleanName = fileName.trim() || "Untitled Poster"
    setFileName(cleanName)
    setIsSaving(true)
    setStatus("Saving poster to cloud…")

    try {
      const isNew = !posterId
      const thumbnailBlob = await captureThumbnailBlob()
      const saved = await savePosterDocument({
        id: posterId,
        name: cleanName,
        state: stateRef.current,
        preset,
        thumbnailBlob,
        existingThumbnailUrl,
        isNew,
      })

      setPosterId(saved.id)
      setExistingThumbnailUrl(saved.thumbnailUrl)
      if (!saved.usedInlineFallback) {
        setState((prev) => ({
          ...prev,
          background:
            prev.background && saved.backgroundUrl
              ? { ...prev.background, src: saved.backgroundUrl }
              : prev.background,
          logo: {
            ...prev.logo,
            image:
              prev.logo.image && saved.logoUrl
                ? { ...prev.logo.image, src: saved.logoUrl }
                : prev.logo.image,
          },
        }))
      }

      try {
        localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Ignore storage errors
      }

      if (isNew) {
        router.replace(`/editor?id=${saved.id}`)
      }

      setJustSaved(true)
      setToast(
        saved.usedInlineFallback
          ? `Saved "${cleanName}" (Firestore mode)`
          : `Saved "${cleanName}"`
      )
      setStatus(
        saved.usedInlineFallback
          ? `Saved "${cleanName}" in Firestore (enable Firebase Storage for full-res bucket uploads).`
          : `Saved "${cleanName}" to cloud.`
      )
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "Could not save poster. Please check Firebase settings."
      setToast(msg)
      setStatus("Save failed.")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleExport(format: ExportFormat) {
    if (isExporting) return
    const targetNode = exportPosterRef.current
    if (!targetNode) return

    setIsExporting(true)
    setExportingFormat(format)
    setStatus(`Preparing ${format.toUpperCase()} export at 2× resolution…`)

    try {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
      await document.fonts.ready
      await Promise.all(
        Array.from(targetNode.querySelectorAll("img"), (img) =>
          img.decode().catch(() => undefined)
        )
      )

      const { toCanvas, toJpeg, toPng, toSvg } = await import("html-to-image")

      const commonOptions = {
        width: preset.width,
        height: preset.height,
        canvasWidth: preset.width,
        canvasHeight: preset.height,
        pixelRatio: 2,
        backgroundColor: getCanvasBg(),
        preferredFontFormat: "woff2",
        waitForFonts: true,
        exclude: ["[data-editor-only]"],
        style: {
          transform: "none",
          margin: "0",
        },
        filter: (node: HTMLElement) =>
          !(node instanceof Element && node.hasAttribute("data-editor-only")),
      }

      const filename = getExportFilename(preset.slug, format)

      if (format === "png") {
        const dataUrl = await toPng(targetNode, commonOptions)
        triggerDownload(dataUrl, filename)
      } else if (format === "jpg") {
        const dataUrl = await toJpeg(targetNode, {
          ...commonOptions,
          quality: 0.95,
        })
        triggerDownload(dataUrl, filename)
      } else if (format === "webp") {
        const renderedCanvas = await toCanvas(targetNode, commonOptions)
        const blob = await new Promise<Blob | null>((resolve) =>
          renderedCanvas.toBlob(resolve, "image/webp", 0.92)
        )
        if (!blob) throw new Error("WebP encoding failed")
        const url = URL.createObjectURL(blob)
        triggerDownload(url, filename, true)
      } else {
        const svgUrl = await toSvg(targetNode, commonOptions)
        triggerDownload(svgUrl, filename)
      }

      setStatus(
        `${format.toUpperCase()} exported (${preset.width} × ${preset.height} px${
          format === "svg" ? " vector" : " @ 2×"
        }).`
      )
    } catch {
      setStatus(
        `Could not export ${format.toUpperCase()}. Please try again.`
      )
    } finally {
      setIsExporting(false)
      setExportingFormat(null)
    }
  }

  const selectedIndex = selected ? state.layerOrder.indexOf(selected) : -1
  const canMoveForward =
    selectedIndex !== -1 && selectedIndex < state.layerOrder.length - 1
  const canMoveBackward = selectedIndex > 0

  if (isLoadingDoc) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-jade-whisper text-ink-secondary">
        <Loader2
          aria-hidden="true"
          className="size-7 animate-spin text-brand-jade"
        />
        <p className="font-ui text-sm font-medium">Loading saved poster…</p>
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-jade-whisper text-ink-primary">
      <TopNavbar
        fileName={fileName}
        onFileNameChange={(nextName) => {
          setFileName(nextName)
          setJustSaved(false)
        }}
        preset={preset}
        onPresetChange={handlePresetChange}
        canvasTheme={state.canvasTheme}
        onCanvasThemeChange={(canvasTheme) =>
          applyPatch((prev) => ({ ...prev, canvasTheme }))
        }
        safeMargins={safeMargins}
        onToggleSafeMargins={() => setSafeMargins((v) => !v)}
        canUndo={historyMeta.undo > 0}
        canRedo={historyMeta.redo > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onResetPositions={handleResetPositions}
        isSaving={isSaving}
        justSaved={justSaved}
        onSave={() => void handleSave()}
        isExporting={isExporting}
        exportingFormat={exportingFormat}
        onExport={(format) => void handleExport(format)}
      />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Desktop Sidebar (hidden on mobile — replaced by bottom tabbed drawer) */}
        <div className="hidden lg:contents">
          <EditorSidebar
            state={state}
            onPatch={applyPatch}
            onCommit={commitPending}
            onToggleLock={handleToggleLock}
            onUploadImage={handleUploadImage}
          />
        </div>

        {/* Workspace Canvas (sticky top preview on mobile, right column on desktop) */}
        <section
          aria-label="Poster workspace"
          className="flex min-h-0 flex-1 flex-col bg-jade-whisper"
        >
          {/* Desktop Workspace Sub-header */}
          <div className="hidden flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-brand-border bg-canvas px-4 py-3 sm:px-6 lg:flex">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-sm font-bold text-ink-primary sm:text-base">
                Live Workspace
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-jade-tint px-2.5 py-1 font-ui text-[11px] font-bold tracking-wide text-brand-jade dark:text-[#7CC4B8]">
                <span className="size-1.5 rounded-full bg-brand-jade dark:bg-[#7CC4B8]" />
                LIVE PREVIEW
              </span>
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
              {selected ? (
                <div
                  className="flex flex-wrap items-center gap-1 rounded-lg border border-brand-border bg-jade-whisper px-1.5 py-1"
                  role="toolbar"
                  aria-label={`Selected element controls for ${ELEMENT_LABELS[selected]}`}
                >
                  <span className="px-1.5 font-ui text-xs font-semibold text-brand-jade dark:text-[#7CC4B8]">
                    {ELEMENT_LABELS[selected]}
                  </span>
                  <span className="h-4 w-px bg-brand-border" />
                  <button
                    type="button"
                    title="Bring Forward"
                    aria-label="Bring Forward"
                    disabled={!canMoveForward}
                    onClick={() => handleLayerShift(selected, "forward")}
                    className="grid size-7 place-items-center rounded-md text-ink-primary transition-colors hover:bg-canvas disabled:opacity-35"
                  >
                    <ArrowUp aria-hidden="true" className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Send Backward"
                    aria-label="Send Backward"
                    disabled={!canMoveBackward}
                    onClick={() => handleLayerShift(selected, "backward")}
                    className="grid size-7 place-items-center rounded-md text-ink-primary transition-colors hover:bg-canvas disabled:opacity-35"
                  >
                    <ArrowDown aria-hidden="true" className="size-3.5" />
                  </button>
                  <span className="h-4 w-px bg-brand-border" />
                  <button
                    type="button"
                    title="Center Horizontally"
                    aria-label="Center Horizontally"
                    disabled={state.locked[selected]}
                    onClick={() => handleCenterSelected("x")}
                    className="grid size-7 place-items-center rounded-md text-ink-primary transition-colors hover:bg-canvas disabled:opacity-35"
                  >
                    <AlignCenterHorizontal
                      aria-hidden="true"
                      className="size-3.5"
                    />
                  </button>
                  <button
                    type="button"
                    title="Center Vertically"
                    aria-label="Center Vertically"
                    disabled={state.locked[selected]}
                    onClick={() => handleCenterSelected("y")}
                    className="grid size-7 place-items-center rounded-md text-ink-primary transition-colors hover:bg-canvas disabled:opacity-35"
                  >
                    <AlignCenterVertical
                      aria-hidden="true"
                      className="size-3.5"
                    />
                  </button>
                  <button
                    type="button"
                    title={
                      state.locked[selected]
                        ? "Unlock element"
                        : "Lock element"
                    }
                    aria-label={
                      state.locked[selected]
                        ? "Unlock element"
                        : "Lock element"
                    }
                    aria-pressed={state.locked[selected]}
                    onClick={() => handleToggleLock(selected)}
                    className={`grid size-7 place-items-center rounded-md transition-colors ${
                      state.locked[selected]
                        ? "bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                        : "text-ink-primary hover:bg-canvas"
                    }`}
                  >
                    {state.locked[selected] ? (
                      <Lock aria-hidden="true" className="size-3.5" />
                    ) : (
                      <Unlock aria-hidden="true" className="size-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    title="Deselect"
                    aria-label="Deselect"
                    onClick={() => setSelected(null)}
                    className="grid size-7 place-items-center rounded-md text-ink-secondary transition-colors hover:bg-canvas hover:text-ink-primary"
                  >
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <span className="font-ui text-xs font-medium text-ink-secondary">
                    Quick Layout
                  </span>
                  <div
                    className="flex flex-wrap gap-0.5 rounded-lg border border-brand-border bg-jade-whisper p-0.5"
                    role="group"
                    aria-label="Quick layout presets"
                  >
                    {QUICK_LAYOUTS.map((layoutItem) => {
                      const active = state.quickLayout === layoutItem.id
                      return (
                        <button
                          key={layoutItem.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleQuickLayout(layoutItem.id)}
                          className={`inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors ${
                            active
                              ? "bg-jade-light text-brand-jade dark:text-[#7CC4B8]"
                              : "text-ink-secondary hover:bg-canvas hover:text-ink-primary"
                          }`}
                        >
                          <LayoutTemplate
                            aria-hidden="true"
                            className="size-3.5"
                          />
                          <span>{layoutItem.name}</span>
                        </button>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Dotted Canvas Workspace */}
          <div className="bg-dots flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col px-4 py-3 sm:px-8 lg:pt-5 lg:pb-3">
              <div
                ref={stageRef}
                className="grid min-h-0 w-full flex-1 place-items-center"
              >
                <div
                  className="relative shadow-[0_14px_42px_rgba(17,22,20,0.16)] ring-1 ring-brand-border"
                  style={{
                    width: preset.width * scale,
                    height: preset.height * scale,
                  }}
                >
                  {/* Precision corner crop marks */}
                  <div
                    aria-hidden="true"
                    className="absolute -top-2 -left-2 size-2 border-t border-l border-scroll-hover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -top-2 -right-2 size-2 border-t border-r border-scroll-hover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-2 -left-2 size-2 border-b border-l border-scroll-hover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -right-2 -bottom-2 size-2 border-r border-b border-scroll-hover"
                  />

                  <div
                    className="absolute top-0 left-0 origin-top-left"
                    style={{ transform: `scale(${scale})` }}
                  >
                    <PosterCanvas
                      ref={previewPosterRef}
                      state={state}
                      preset={preset}
                      idPrefix="preview-art"
                      interactive
                      canvasScale={scale}
                      selected={selected}
                      safeMargins={safeMargins}
                      guides={guides}
                      hideEditorOverlays={isExporting}
                      onSelectNone={() => setSelected(null)}
                      onStartDrag={handleStartDrag}
                      onMoveDrag={handleMoveDrag}
                      onFinishDrag={handleFinishDrag}
                      onKeyDown={handleElementKeyDown}
                      onLayerShift={handleLayerShift}
                      onToggleLock={handleToggleLock}
                      onImageError={(target) => {
                        if (target === "logo") {
                          applyPatch((prev) => ({
                            ...prev,
                            logo: { ...prev.logo, image: null },
                          }))
                          setStatus(
                            "Restored default Webnoia badge because the logo failed to load."
                          )
                        } else {
                          applyPatch((prev) => ({ ...prev, background: null }))
                          setStatus("The background image could not be displayed.")
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Footer Status Bar */}
            <footer className="hidden min-h-[48px] flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-brand-border/60 bg-canvas/85 px-6 py-2 font-ui text-xs text-ink-secondary backdrop-blur-xs lg:flex">
              <div className="flex items-center gap-2">
                <MousePointer2 aria-hidden="true" className="size-3.5" />
                <span role="status">
                  {status ||
                    "Drag any element freely • Hold Shift to snap to center • Arrow keys nudge 1px"}
                </span>
              </div>
              <div className="flex items-center gap-3 whitespace-nowrap">
                <span className="rounded-md border border-brand-border bg-canvas px-2 py-0.5 font-semibold text-brand-jade tabular-nums dark:text-[#7CC4B8]">
                  {Math.round(scale * 100)}%
                </span>
                <span className="font-medium tabular-nums">
                  {preset.width} × {preset.height} px
                </span>
              </div>
            </footer>
          </div>
        </section>

        {/* Mobile Bottom Tabbed Control Drawer */}
        <MobileEditorDrawer
          state={state}
          selected={selected}
          onSelect={setSelected}
          onPatch={applyPatch}
          onCommit={commitPending}
          onToggleLock={handleToggleLock}
          onLayerShift={handleLayerShift}
          onCenterSelected={(axis) => handleCenterSelected(axis)}
          onPresetChange={handlePresetChange}
          onQuickLayout={handleQuickLayout}
          safeMargins={safeMargins}
          onToggleSafeMargins={() => setSafeMargins((v) => !v)}
          onResetAll={handleResetAll}
          onUploadImage={handleUploadImage}
        />
      </main>

      {/* Off-screen unscaled export clone (transform: none) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 -left-[99999px] overflow-visible"
        style={{
          width: preset.width,
          height: preset.height,
          transform: "none",
        }}
      >
        <PosterCanvas
          ref={exportPosterRef}
          state={state}
          preset={preset}
          idPrefix="export-art"
          interactive={false}
          hideEditorOverlays
        />
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brand-border bg-brand-dark px-4 py-2 font-ui text-xs font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
