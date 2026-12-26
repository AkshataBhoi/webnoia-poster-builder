import { BRAND_COLORS } from "@/lib/presets"
import type { CanvasTheme } from "@/types/poster"

function buildGlobePaths(cx: number, cy: number, radius: number): string[] {
  const project = (lat: number, lon: number) => {
    const x = Math.cos(lat) * Math.cos(lon)
    const y = Math.sin(lat)
    const z = Math.cos(lat) * Math.sin(lon)
    const tilt = -0.44
    const tip = 0.27
    const yy = y * Math.cos(tip) - z * Math.sin(tip)
    const zz = y * Math.sin(tip) + z * Math.cos(tip)
    return [
      cx + radius * (x * Math.cos(tilt) - yy * Math.sin(tilt)),
      cy - radius * (x * Math.sin(tilt) + yy * Math.cos(tilt)),
      zz,
    ]
  }

  const trace = (fn: (t: number) => number[]) => {
    let path = ""
    let visible = false
    for (let i = 0; i <= 180; i++) {
      const [x, y, z] = fn(i / 180)
      if (z >= 0) {
        path += `${visible ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `
      }
      visible = z >= 0
    }
    return path
  }

  return [
    ...Array.from({ length: 11 }, (_, i) =>
      trace((t) => project(((i - 5) * Math.PI) / 13, t * Math.PI * 2))
    ),
    ...Array.from({ length: 24 }, (_, i) =>
      trace((t) => project((t - 0.5) * Math.PI, (i * Math.PI) / 12))
    ),
  ]
}

export function StudioArt({
  width,
  height,
  dark,
  theme,
  idPrefix,
}: {
  width: number
  height: number
  dark: boolean
  theme: CanvasTheme
  idPrefix: string
}) {
  const isLandscape = width > height
  const radius = Math.min(width, height) * (isLandscape ? 0.36 : 0.35)
  const cx = isLandscape ? width * 0.84 : width * 0.82
  const cy = isLandscape ? height * 0.58 : height * 0.75
  const paths = buildGlobePaths(cx, cy, radius)

  const washId = `${idPrefix}-wash`
  const gridId = `${idPrefix}-grid`
  const fadeId = `${idPrefix}-grid-fade`
  const maskId = `${idPrefix}-grid-mask`

  const startColor = dark
    ? BRAND_COLORS.obsidian
    : theme === "Jade Tint"
      ? BRAND_COLORS.jadeTint
      : BRAND_COLORS.white
  const endColor = dark ? BRAND_COLORS.jade : BRAND_COLORS.jadeLight

  const crossSize = Math.max(12, Math.round(Math.min(width, height) * 0.02))
  const markers = [
    { x: cx - radius * 0.39, y: cy - radius * 1.19, r: crossSize },
    { x: cx - radius * 1.16, y: cy, r: crossSize * 0.85 },
    { x: cx - radius * 0.36, y: cy - radius * 1.05, dot: 5 },
    { x: cx - radius * 0.96, y: cy - radius * 0.01, dot: 6 },
  ]

  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 size-full"
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
    >
      <defs>
        <linearGradient
          id={washId}
          x1="0"
          y1="0"
          x2="0.78"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0" stopColor={startColor} />
          <stop offset="1" stopColor={endColor} />
        </linearGradient>
        <pattern
          id={gridId}
          width="54"
          height="54"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M54 0H0V54"
            stroke="currentColor"
            strokeOpacity="0.12"
            strokeWidth="1"
          />
        </pattern>
        <radialGradient id={fadeId} cx="0.79" cy="0.72" r="0.7">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId}>
          <rect width={width} height={height} fill={`url(#${fadeId})`} />
        </mask>
      </defs>

      <rect width={width} height={height} fill={`url(#${washId})`} />
      <rect
        width={width}
        height={height}
        fill={`url(#${gridId})`}
        mask={`url(#${maskId})`}
      />

      <g
        stroke="currentColor"
        strokeWidth="1.8"
        opacity={dark ? "0.44" : "0.28"}
      >
        <circle cx={cx} cy={cy} r={radius} />
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
        <ellipse
          cx={cx}
          cy={cy}
          rx={radius * 1.2}
          ry={radius * 0.45}
          transform={`rotate(-29 ${cx} ${cy})`}
          strokeDasharray="5 8"
        />
        {markers.map((marker, idx) =>
          "dot" in marker ? (
            <circle
              key={idx}
              cx={marker.x}
              cy={marker.y}
              r={marker.dot}
              fill="currentColor"
            />
          ) : (
            <path
              key={idx}
              d={`M${marker.x - marker.r / 2} ${marker.y}h${marker.r}m-${marker.r / 2}-${marker.r / 2}v${marker.r}`}
            />
          )
        )}
      </g>
    </svg>
  )
}
