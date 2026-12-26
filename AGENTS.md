# Webnoia Poster Studio

Next.js (App Router) + React 19 + TypeScript + Tailwind CSS v4 studio for creating, cloud-saving, and exporting multi-format Webnoia posters with the official `webnoia.com` Jade design system.

## Commands

- `npm run dev` — Start the Next.js development server
- `npm run build` — Build the production bundle
- `npm run start` — Serve the production build
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
- `npm run format` — Format source files with `oxfmt`

## Project Structure

- `src/app/layout.tsx` — Root layout loading `Instrument Sans`, `Instrument Serif`, and `DM Sans` via `next/font/google`, PWA metadata, and `<PwaRegister />`
- `src/app/globals.css` — Webnoia Jade design tokens, light/dark chrome variables, `.bg-dots`, safe-area utilities, and `.btn-jade-bubble`
- `src/app/page.tsx` — Firebase-backed Start Page / file history dashboard
- `src/app/editor/page.tsx` — Poster editor route (supports `?id=` for saved posters)
- `src/components/dashboard/StartPage.tsx` — Real-time Firestore grid, search, rename, duplicate, delete, and PWA install prompt
- `src/components/studio/` — Modular desktop sidebar, mobile tabbed drawer, top navbar, poster canvas, generative artwork, and export pipeline
- `src/components/pwa/PwaRegister.tsx` — Service worker registration
- `src/lib/firebase.ts` — Firebase initialization reading `NEXT_PUBLIC_FIREBASE_*` env vars
- `src/lib/posters.ts` — Firestore & Storage CRUD helpers (real-time subscribe, save with thumbnail upload, rename, duplicate, delete)
- `public/manifest.json`, `public/sw.js`, `public/icons/` — PWA installability assets

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
