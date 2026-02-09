# CLAUDE.md

## Project Overview

Malaysian Chinese New Year Song Rankings (马年新年歌排行榜 2026) — a full-stack PWA that ranks YouTube Chinese New Year songs by popularity. Features a sortable dashboard with view/like/comment stats and a bracket-style "World Cup" tournament mode for users to vote on their favorite songs.

**Live URL:** https://cny2026.lovable.app

## Tech Stack

- **Framework:** React 18 + TypeScript 5.8
- **Build:** Vite 5.4 with SWC
- **Styling:** Tailwind CSS 3.4 + shadcn/ui (Radix primitives)
- **State:** React Query (TanStack Query) for server state, useState for UI
- **Backend:** Supabase (PostgreSQL + Edge Functions)
- **Routing:** React Router DOM 6
- **PWA:** vite-plugin-pwa with workbox caching

## Commands

```bash
npm run dev          # Start dev server (port 8080)
npm run build        # Production build
npm run build:dev    # Development mode build
npm run lint         # ESLint check
npm run test         # Run tests once (vitest run)
npm run test:watch   # Run tests in watch mode
```

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui primitives (button, card, dialog, etc.)
│   ├── dashboard/       # Rankings dashboard (SongTable, TrendIndicator, etc.)
│   └── worldcup/        # Tournament game (BattleArena, SongCard, etc.)
├── pages/               # Route pages (Index, WorldCup, NotFound)
├── hooks/               # Custom hooks (useYouTubeVideos, useWorldCupGame, etc.)
├── lib/                 # Utilities (worldCupUtils, sponsorDetector, formatters)
├── integrations/supabase/  # Supabase client + auto-generated types
├── assets/              # Static images
└── test/                # Test setup + test files

supabase/
├── functions/youtube-cny-songs/  # Edge function: YouTube search + caching
├── migrations/                   # PostgreSQL schema migrations
└── config.toml                   # Supabase project config
```

## Code Conventions

- **Components:** Functional components with hooks, one per file, PascalCase names
- **Hooks:** `use` prefix, camelCase (e.g., `useWorldCupGame`)
- **Constants:** UPPER_SNAKE_CASE
- **Imports:** Use path alias `@/` which maps to `src/` (e.g., `@/components/ui/button`)
- **Styling:** Tailwind utility classes; use `cn()` from `@/lib/utils` for conditional class merging
- **UI components:** Use shadcn/ui components from `@/components/ui/` — do not install alternative UI libraries
- **Data fetching:** React Query hooks wrapping Supabase calls, async/await pattern
- **Types:** Define interfaces at the top of files; project uses loose TS settings (noImplicitAny: false)
- **Language:** UI text is in Chinese; code identifiers are in English

## Key Patterns

- **Server state:** All API data flows through React Query hooks (e.g., `useYouTubeVideos`) that call Supabase Edge Functions
- **Feature organization:** Components grouped by feature (dashboard/, worldcup/) not by type
- **Form validation:** React Hook Form + Zod schemas
- **Theming:** CSS custom properties in `index.css`, dark mode via class strategy
- **Error/loading states:** Dedicated components (LoadingState, ErrorState) per feature

## Testing

- **Framework:** Vitest + Testing Library + jsdom
- **Setup:** `src/test/setup.ts` (includes jest-dom matchers and matchMedia mock)
- **File pattern:** `src/**/*.{test,spec}.{ts,tsx}`
- Tests have access to global Vitest APIs (no explicit imports needed)

## Lint & Formatting

- ESLint 9 flat config (`eslint.config.js`) with TypeScript and React hooks plugins
- No Prettier config — rely on ESLint rules
- `@typescript-eslint/no-unused-vars` is disabled

## Environment

- Supabase credentials in `.env` (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
- All client env vars must be prefixed with `VITE_`

## Database

Two main tables via Supabase:
- `cache_metadata` — tracks last YouTube data update timestamp
- `cny_songs` — cached song data with YouTube stats and `previous_rank` for trend tracking
