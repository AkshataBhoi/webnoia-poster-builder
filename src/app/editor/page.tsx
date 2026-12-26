import { Loader2 } from "lucide-react"
import { Suspense } from "react"
import PosterStudio from "@/components/studio/PosterStudio"

function EditorLoadingFallback() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-jade-whisper text-ink-secondary">
      <Loader2
        aria-hidden="true"
        className="size-7 animate-spin text-brand-jade"
      />
      <p className="font-ui text-sm font-medium">Loading Webnoia Studio…</p>
    </div>
  )
}

export default function EditorPage() {
  return (
    <Suspense fallback={<EditorLoadingFallback />}>
      <PosterStudio />
    </Suspense>
  )
}
