# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **Prince Bhakta's Developer Portfolio** — a full-stack React 19 + TypeScript application with a Vite/Express server, deployed on Vercel. It features a cyberpunk-themed terminal portfolio with 19 projects across Game Systems, Web & UI, and Backend & Bots categories, plus an admin panel with Discord OAuth2 authentication, lead management, Discord community telemetry, GitHub repo proxy, and a network speed test suite.

## Quick Commands

```bash
# Development (starts Express + Vite middleware)
npm run dev

# Production build (outputs to dist/)
npm run build

# Preview production build locally
npm run preview

# Type-check only (no emit)
npm run lint

# Clean build artifacts
npm run clean
```

## Architecture

### Tech Stack
- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion 12, Motion 12
- **Backend**: Express 4 (server.ts), tsx for dev, Node.js 22+
- **Deployment**: Vercel (SPA with rewrites to index.html)
- **Auth**: Discord OAuth2 with HMAC-signed session tokens (8h TTL)
- **Email**: Resend API or SMTP (nodemailer)
- **External APIs**: Discord (widget/bot/user), GitHub (repos), ipwho.is (geo)

### Key Directories
```
src/
├── App.tsx                 # Root shell, routing, global state, modals
├── main.tsx                # Entry point
├── index.css               # Global styles, Tailwind v4 imports
├── types.ts                # Shared TypeScript interfaces
├── server.ts               # Express server (5000+ lines - auth, leads, discord, speedtest, github)
├── components/             # 30+ components (Navbar, Footer, Admin, Modals, etc.)
├── pages/                  # 8 pages (Home, Work, Creative, About, SpeedTest, Contact, Admin, NotFound)
├── context/                # SiteContentContext (CMS-like content management)
├── data/                   # Static data (portfolioData.ts - 19 projects, videos, milestones)
├── hooks/                  # Custom hooks (useSectionInView)
├── services/               # External services (discordAuthService)
├── utils/                  # Utilities (telemetry, speedTestEngine, cursorCoordinator)
└── types/                  # Extended types (cursorBuilder, siteContent)
```

### Routing
- Hash-based SPA routing (`#home`, `#work`, `#creative`, `#about`, `#speedtest`, `#contact`, `#admin`)
- Deep linking to home page sections via `HASH_SECTION_ALIASES` map
- Admin route at `/admin` (path-based, not hash)

### Server (`server.ts`)
Single-file Express server handling:
- **Admin Auth**: Discord OAuth2 flow with popup/opener pattern, HMAC token verification
- **Leads API**: POST `/api/leads` (public), CRUD `/api/admin/leads*` (authenticated)
- **Email Reply**: `/api/admin/leads/reply` via Resend or SMTP
- **Discord Community**: `/api/discord/community` (widget + invite + bot token enrichment)
- **GitHub Proxy**: `/api/github/repos` (5-min cache)
- **Speed Test**: `/api/speedtest/*` (info, ping, download stream, upload)
- **Static Serving**: Vite middleware (dev), `dist/` static (prod)

## Data Models

### Portfolio Data (`src/data/portfolioData.ts`)
- **19 Projects** across 3 categories: `game` (6), `web` (8), `backend` (5)
- Each project has: `id`, `num`, `title`, `category`, `techTags`, `badge`, `stats`, `metrics`, `codeSnippet`, `nodes`, `repo`/`liveUrl`, `version`, `status`, `lastPingMs`
- **4 Videos** with specs (resolution, fps, render, color, workflow, stack)
- **4 Milestones** (eras 2023-2026) with breakthroughs and lessons
- **4 Rig Tools** (DaVinci Resolve, Neovim/VS Code, Lavalink Cluster, FiveM Harness)

### Type Definitions (`src/types.ts`)
Core types: `NavPage`, `SpeedTestPhase`, `SpeedTestResult`, `ProjectItem`, `VideoShowcase`, `Milestone`, `RigTool`, `TelemetryNode`, `CookiePreferences`, `ProjectTimelineEvent`, `ProjectPhaseMilestoneItem`, `ProjectDevelopmentPhase`, `ProjectPhasesDossier`

## Admin Panel Features

The admin panel (`/admin` route) provides:
- **Home Tab**: Site stats, quick actions
- **About Tab**: Editable profile content
- **Creative Tab**: Video showcase management
- **Projects Tab**: Full project CRUD with timeline
- **Leads Manager**: Contact form submissions with email reply
- **Activity Tab**: Discord auth audit log
- **Contact Speed Tab**: Speed test results aggregation
- **Global Tab**: Site-wide settings

Auth: Discord OAuth2 with allowlist (`ADMIN_DISCORD_IDS`, `ADMIN_DISCORD_EMAILS`) or first-claim mode.

## Environment Variables

See `.env.example` for all options. Key variables:
- `GEMINI_API_KEY` — Injected by AI Studio at runtime
- `APP_URL` — Injected by AI Studio (Cloud Run URL)
- `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET` — Discord OAuth app
- `DISCORD_GUILD_ID`, `DISCORD_INVITE_CODE`, `DISCORD_BOT_TOKEN` — Community features
- `ADMIN_DISCORD_IDS`, `ADMIN_DISCORD_EMAILS` — Admin allowlist (CSV)
- `RESEND_API_KEY`, `RESEND_FROM` — Email via Resend
- `SMTP_*` — Email via SMTP (nodemailer)

## Deployment

**Vercel** (via `vercel.json`):
- Build: `npm run build`
- Output: `dist/`
- Framework: `vite`
- SPA rewrite: all routes → `index.html`
- Asset caching: 1 year immutable for `/assets/*` and `*.png`

**AI Studio** (current dev environment):
- Runs `npm run dev` (Express + Vite middleware on port 3000)
- Secrets managed via AI Studio Secrets panel

## Special Features

### Cursor Construction Engine
Animated "building" sequence on page load (`CursorConstructionEngine` component) with 8 stages from navbar to footer. Controlled via `constructionStage` state in `App.tsx`.

### Speed Test Suite (`SpeedTestPage`, `utils/speedTestEngine.ts`)
- Server selection, ping, download (streaming), upload tests
- Results stored in localStorage, synced to admin panel

### Discord Community Telemetry
Live member counts, online presence, voice channel activity via Discord Widget API + Bot Token enrichment.

### GitHub Repo Proxy
Cached (5 min) latest repos for `kingplayz1` via `/api/github/repos`.

## Code Style & Conventions

- **ESM** (`type: module` in package.json)
- **Path aliases**: `@/*` → `./*`
- **TypeScript**: Strict, ES2022 target, React JSX
- **Tailwind v4**: Imported via `@tailwindcss/vite` plugin
- **Component pattern**: Named exports, PascalCase files
- **State management**: React hooks + Context (SiteContentContext)
- **No tests** currently configured

## Git Workflow

- Main branch: `main`
- Remote: `origin` → `https://github.com/kingplayz1/Prince_Portfolio.git`
- Recent commits follow conventional format: `feat:`, `fix:`, `seo:`, `docs:`

## Development Notes

- AI Studio disables HMR via `DISABLE_HMR=true` env var (see `vite.config.ts`)
- Server uses `crypto.randomBytes` for session signing if `ADMIN_SESSION_SECRET` not set
- Cookie consent with granular preferences (essential/performance/analytics)
- Error boundary wraps entire app
- Custom 404 page (`Custom404`, `NotFoundPage`)