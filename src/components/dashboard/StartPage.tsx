"use client"

import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Download,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"
import {
  deletePosterDocument,
  duplicatePoster,
  formatPosterDate,
  getPresetBadgeLabel,
  renamePoster,
  subscribeToPosters,
} from "@/lib/posters"
import type { PosterDocument } from "@/types/poster"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export default function StartPage() {
  const [posters, setPosters] = useState<PosterDocument[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState("")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)

  useEffect(() => {
    const unsubscribe = subscribeToPosters(
      (docs) => {
        setPosters(docs)
        setLoading(false)
        setError(null)
      },
      (err) => {
        setError(err.message || "Could not load saved posters from Firebase.")
        setLoading(false)
      }
    )
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    function handleBeforeInstall(event: Event) {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
      setShowInstallBanner(true)
    }
    function handleInstalled() {
      setInstallPrompt(null)
      setShowInstallBanner(false)
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstall)
    window.addEventListener("appinstalled", handleInstalled)
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
      window.removeEventListener("appinstalled", handleInstalled)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredPosters = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return posters
    return posters.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        getPresetBadgeLabel(p.preset).toLowerCase().includes(q)
    )
  }, [posters, search])

  async function handleInstallApp() {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === "accepted") {
      setInstallPrompt(null)
      setShowInstallBanner(false)
      setToast("Webnoia Poster Studio installed!")
    }
  }

  function startRename(poster: PosterDocument) {
    setConfirmDeleteId(null)
    setEditingId(poster.id)
    setEditingName(poster.name)
  }

  async function commitRename(id: string) {
    const trimmed = editingName.trim()
    setEditingId(null)
    if (!trimmed) return
    setBusyId(id)
    try {
      await renamePoster(id, trimmed)
      setToast(`Renamed to "${trimmed}"`)
    } catch {
      setToast("Failed to rename poster. Please try again.")
    } finally {
      setBusyId(null)
    }
  }

  async function handleDuplicate(poster: PosterDocument) {
    setBusyId(poster.id)
    try {
      await duplicatePoster(poster)
      setToast(`Duplicated "${poster.name}"`)
    } catch {
      setToast("Failed to duplicate poster.")
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(poster: PosterDocument) {
    setBusyId(poster.id)
    setConfirmDeleteId(null)
    try {
      await deletePosterDocument(poster)
      setToast(`Deleted "${poster.name}"`)
    } catch {
      setToast("Failed to delete poster.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="min-h-dvh bg-jade-whisper text-ink-primary">
      {/* Top Floating Install Banner (Mobile only on first load) */}
      {installPrompt && showInstallBanner && (
        <div className="fixed inset-x-3 top-20 z-50 flex items-center justify-between gap-3 rounded-2xl border border-brand-jade/30 bg-brand-dark px-3.5 py-2.5 text-white shadow-[0_12px_32px_rgba(17,22,20,0.28)] md:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="./icons/webnoia.svg"
              alt="Webnoia"
              className="aspect-square size-8 shrink-0 rounded-full object-cover ring-1 ring-white/20"
            />
            <div className="min-w-0">
              <div className="truncate text-xs font-bold leading-tight">
                Install Webnoia Studio
              </div>
              <div className="truncate text-[11px] text-white/70">
                Quick access on your home screen
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleInstallApp}
              aria-label="Install App"
              className="inline-flex min-h-9 items-center gap-1 rounded-full bg-brand-jade px-3 text-xs font-semibold text-white active:scale-95"
            >
              <Download aria-hidden="true" className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowInstallBanner(false)}
              aria-label="Dismiss install banner"
              className="grid size-8 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Sticky Header */}
      <header className="pt-safe sticky top-0 z-30 border-b border-brand-border bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          {/* Circular Logo + Title + Icon-only Install Button */}
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/"
              className="flex min-w-0 items-center gap-3 rounded-xl outline-brand-jade"
            >
              <img
                src="./icons/webnoia.svg"
                alt="Webnoia"
                className="aspect-square size-10 shrink-0 rounded-full object-cover ring-2 ring-brand-jade/20"
              />
              <div className="min-w-0">
                <div className="truncate text-base leading-tight font-bold tracking-tight text-ink-primary sm:text-[17px]">
                  Webnoia Poster Studio
                </div>
                <div className="font-ui text-[11px] font-medium text-ink-secondary">
                  Cloud File Library
                </div>
              </div>
            </Link>

            {/* {installPrompt && (
              <button
                type="button"
                onClick={handleInstallApp}
                title="Install App"
                aria-label="Install App"
                className="grid size-9 shrink-0 place-items-center rounded-full border border-brand-border bg-jade-tint text-brand-jade transition-colors hover:bg-jade-light dark:text-[#7CC4B8]"
              >
                <Download aria-hidden="true" className="size-4" />
              </button>
            )} */}
          </div>

          {/* Desktop Search Bar */}
          <div className="relative hidden max-w-md flex-1 md:block">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-secondary"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posters by name or size…"
              aria-label="Search saved posters"
              className="min-h-11 w-full rounded-full border border-brand-border bg-jade-whisper pr-4 pl-10 text-sm text-ink-primary transition-colors placeholder:text-ink-secondary/70 focus:border-brand-jade focus:bg-canvas"
            />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <AnimatedThemeToggler
              title="Toggle light / dark mode"
              className="grid size-11 place-items-center rounded-full border border-brand-border bg-canvas text-ink-primary transition-colors hover:bg-jade-light hover:text-brand-jade dark:hover:text-[#7CC4B8]"
            />

            {/* Hidden on mobile (< sm), shown on tablet & desktop */}
            <Link
              href="/editor"
              className="btn-jade-bubble group hidden min-h-11 items-center gap-2 rounded-full bg-brand-jade px-5 text-sm font-semibold whitespace-nowrap text-white shadow-sm sm:inline-flex"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Create New Poster</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>

        {/* Mobile Full-Width Search */}
        <div className="px-4 pb-3 md:hidden">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-secondary"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved posters…"
              aria-label="Search saved posters"
              className="min-h-11 w-full rounded-full border border-brand-border bg-jade-whisper pr-4 pl-10 text-sm text-ink-primary placeholder:text-ink-secondary/70 focus:border-brand-jade focus:bg-canvas"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1440px] px-4 pt-7 pb-28 sm:px-6 md:pt-10 md:pb-16 lg:px-8">
        {/* Hero Greeting */}
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 md:mb-9">
          <div>
            <h1 className="text-3xl leading-tight font-bold tracking-tight text-ink-primary sm:text-4xl">
              Your recent{" "}
              <span className="font-serif text-[1.12em] font-normal text-brand-jade italic dark:text-[#7CC4B8]">
                designs
              </span>
            </h1>
          </div>
          {!loading && !error && posters.length > 0 && (
            <p className="font-ui text-sm font-medium text-ink-secondary">
              {filteredPosters.length}{" "}
              {filteredPosters.length === 1 ? "poster" : "posters"}
              {search.trim() ? " matching search" : " saved in cloud"}
            </p>
          )}
        </div>

        {/* Firebase Error Banner */}
        {error && (
          <div className="mb-6 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
            <div className="font-semibold">Unable to connect to Firestore</div>
            <p className="mt-1 opacity-90">{error}</p>
            <p className="mt-2 font-ui text-xs opacity-80">
              You can still open the{" "}
              <Link href="/editor" className="underline">
                editor
              </Link>{" "}
              and design locally while Firebase rules or environment variables
              are checked.
            </p>
          </div>
        )}

        {/* Loading Skeleton Grid */}
        {loading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-2xl border border-brand-border bg-canvas"
              >
                <div className="aspect-[4/5] max-h-64 w-full animate-pulse bg-jade-tint" />
                <div className="space-y-2.5 p-4">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-jade-tint" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-jade-tint" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && posters.length === 0 && (
          <div className="bg-dots flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-border bg-canvas px-6 py-16 text-center sm:py-24">
            <div className="mb-5 grid size-16 place-items-center rounded-2xl bg-jade-tint text-brand-jade ring-1 ring-brand-border dark:text-[#7CC4B8]">
              <ImageIcon aria-hidden="true" className="size-8" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
              No posters saved{" "}
              <span className="font-serif font-normal text-brand-jade italic dark:text-[#7CC4B8]">
                yet
              </span>
            </h2>
            <p className="mt-2.5 max-w-md text-sm text-ink-secondary sm:text-base">
              Start crafting your first Webnoia social post, story, or web
              banner. Cloud saves keep your designs ready on mobile and desktop.
            </p>
            <Link
              href="/editor"
              className="btn-jade-bubble group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-brand-jade px-6 text-sm font-semibold text-white shadow-sm sm:text-base"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Create First Poster</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>
        )}

        {/* No Search Matches */}
        {!loading && posters.length > 0 && filteredPosters.length === 0 && (
          <div className="rounded-3xl border border-brand-border bg-canvas px-6 py-14 text-center">
            <p className="text-base font-semibold text-ink-primary">
              No posters match &ldquo;{search}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-3 inline-flex min-h-10 items-center rounded-full border border-brand-border px-4 text-sm font-semibold text-brand-jade hover:bg-jade-tint dark:text-[#7CC4B8]"
            >
              Clear search
            </button>
          </div>
        )}

        {/* Saved Files Grid */}
        {!loading && filteredPosters.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPosters.map((poster) => {
              const isBusy = busyId === poster.id
              const isEditing = editingId === poster.id
              const isConfirmingDelete = confirmDeleteId === poster.id

              return (
                <article
                  key={poster.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-canvas shadow-[0_2px_10px_rgba(17,22,20,0.04)] transition-all hover:-translate-y-0.5 hover:border-brand-jade/40 hover:shadow-[0_12px_28px_rgba(17,22,20,0.08)]"
                >
                  {/* Thumbnail Preview */}
                  <Link
                    href={`/editor?id=${poster.id}`}
                    className="bg-dots relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b border-brand-border bg-jade-tint p-3"
                  >
                    {poster.thumbnailUrl ? (
                      <img
                        src={poster.thumbnailUrl}
                        alt={poster.name}
                        loading="lazy"
                        className="max-h-full max-w-full rounded-lg object-contain shadow-sm transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="grid size-14 place-items-center rounded-2xl bg-canvas text-brand-jade/70 ring-1 ring-brand-border dark:text-[#7CC4B8]">
                        <ImageIcon aria-hidden="true" className="size-7" />
                      </div>
                    )}

                    {/* Canvas Size Badge */}
                    <span className="absolute top-2.5 right-2.5 rounded-full border border-brand-border bg-canvas/95 px-2.5 py-0.5 font-ui text-[11px] font-semibold text-brand-jade shadow-xs backdrop-blur-xs dark:text-[#7CC4B8]">
                      {getPresetBadgeLabel(poster.preset)}
                    </span>
                  </Link>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div className="min-w-0">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            autoFocus
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                void commitRename(poster.id)
                              } else if (e.key === "Escape") {
                                setEditingId(null)
                              }
                            }}
                            aria-label="Rename poster"
                            className="min-h-10 min-w-0 flex-1 rounded-lg border border-brand-jade bg-canvas px-2.5 text-sm font-semibold text-ink-primary outline-none"
                          />
                          <button
                            type="button"
                            aria-label="Save name"
                            onClick={() => void commitRename(poster.id)}
                            className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-jade text-white hover:bg-brand-jade-hover"
                          >
                            <Check aria-hidden="true" className="size-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Cancel rename"
                            onClick={() => setEditingId(null)}
                            className="grid size-10 shrink-0 place-items-center rounded-lg border border-brand-border text-ink-secondary hover:bg-jade-tint"
                          >
                            <X aria-hidden="true" className="size-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/editor?id=${poster.id}`}
                            className="min-w-0 flex-1 truncate text-[15px] font-bold text-ink-primary hover:text-brand-jade dark:hover:text-[#7CC4B8]"
                          >
                            {poster.name}
                          </Link>
                          <button
                            type="button"
                            title="Rename poster"
                            aria-label={`Rename ${poster.name}`}
                            onClick={() => startRename(poster)}
                            className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-secondary transition-colors hover:bg-jade-tint hover:text-brand-jade dark:hover:text-[#7CC4B8]"
                          >
                            <Pencil aria-hidden="true" className="size-3.5" />
                          </button>
                        </div>
                      )}

                      <div className="mt-1 flex items-center gap-1.5 font-ui text-xs text-ink-secondary">
                        <Clock aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="truncate">
                          {formatPosterDate(poster.updatedAt)}
                        </span>
                      </div>
                    </div>

                    {/* Actions Row (44px+ mobile touch targets) */}
                    {isConfirmingDelete ? (
                      <div className="mt-auto flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(poster)}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {isBusy ? (
                            <Loader2
                              aria-hidden="true"
                              className="size-3.5 animate-spin"
                            />
                          ) : (
                            <Trash2 aria-hidden="true" className="size-3.5" />
                          )}
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-border px-3 text-xs font-semibold text-ink-secondary hover:bg-jade-tint"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="mt-auto flex items-center gap-1.5 pt-1">
                        <Link
                          href={`/editor?id=${poster.id}`}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-jade-tint px-3 text-xs font-semibold text-brand-jade transition-colors hover:bg-jade-light sm:text-sm dark:text-[#7CC4B8]"
                        >
                          Open / Edit
                          <ArrowUpRight aria-hidden="true" className="size-3.5" />
                        </Link>
                        <button
                          type="button"
                          disabled={isBusy}
                          title="Duplicate poster"
                          aria-label={`Duplicate ${poster.name}`}
                          onClick={() => void handleDuplicate(poster)}
                          className="grid size-11 shrink-0 place-items-center rounded-xl border border-brand-border text-ink-secondary transition-colors hover:bg-jade-tint hover:text-brand-jade disabled:opacity-50 dark:hover:text-[#7CC4B8]"
                        >
                          {isBusy ? (
                            <Loader2
                              aria-hidden="true"
                              className="size-4 animate-spin"
                            />
                          ) : (
                            <Copy aria-hidden="true" className="size-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          title="Delete poster"
                          aria-label={`Delete ${poster.name}`}
                          onClick={() => setConfirmDeleteId(poster.id)}
                          className="grid size-11 shrink-0 place-items-center rounded-xl border border-brand-border text-ink-secondary transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:hover:border-red-800 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </main>

      {/* Mobile Floating Create Button */}
      <div className="pb-safe pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-end px-4 md:hidden">
        <Link
          href="/editor"
          className="btn-jade-bubble pointer-events-auto inline-flex min-h-13 items-center gap-2 rounded-full bg-brand-jade px-5 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(20,92,82,0.4)]"
        >
          <Plus aria-hidden="true" className="size-5" />
          New Poster
        </Link>
      </div>

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-full border border-brand-border bg-brand-dark px-4 py-2 font-ui text-xs font-semibold text-white shadow-lg md:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  )
}