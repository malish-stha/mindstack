# Mindstack: guide for coding agents

A personal, free (₹0) reading app for one person on an iPhone 18 Pro Max. It replaces doomscrolling with short idea cards. The full spec is in [docs/implementation_plan.md](docs/implementation_plan.md); where this file and the plan differ, this file wins.

## Commands

| Task | Command |
|---|---|
| Dev server (port 3000) | `npm run dev` |
| Type check | `npm run lint` |
| Unit tests | `npm test` |
| Browser tests (iPhone and desktop sizes) | `npm run test:e2e` |
| Production build | `npm run build` |

Run the type check, unit tests and browser tests before every push. They don't depend on each other, so run them in parallel.

## Build order

1. App shell, theme, reading progress, 8 decks, Focus Feed, Discover (**done**)
2. Stashes, notes, recall quizzes, JSON backup
3. Offline support and installation, tested on the real iPhone
4. AI: topic generation, Go Deeper, audio
5. PDF upload and distillation

Don't show a control before it works. No dead buttons, no "coming soon".

## Layout

- `shared/types.ts`: the data model, shared with the server from step 4
- `src/data/`: one file per deck, registered in `index.ts`
- `src/lib/`: logic without React (progress, feed order, theme, routing), with tests alongside
- `src/components/`: the screens
- `e2e/`: Playwright tests

## Decisions

- **Routing** is by URL hash (`src/lib/route.ts`), so the iPhone back gesture works with no router dependency.
- **Storage:** progress and theme are tiny and live in `localStorage` under versioned keys. Saved cards and generated decks (step 2 onward) go in IndexedDB, because `localStorage` is too small for them.
- **Dates** are local calendar days (`YYYY-MM-DD`), never UTC. Nepal is UTC+5:45, so UTC days would break streaks in the early morning.
- **Covers** are SVG drawn in code: free, sharp and offline.
- **Card length:** every card must fit a 440 × 956 screen without scrolling. A browser test enforces this.
- **Card content** is written from general knowledge of the books, in our own words. Never paste text from a book, and never invent quotes, statistics or studies.

## Design

- Colours, fonts and spacing follow section 2 of the plan. Colours are CSS variables in `src/index.css`; don't hard-code hex values in components (cover art is the exception).
- Tap targets are at least 44 × 44 px. Text contrast is at least 4.5:1 in both themes.
- Respect safe areas, `prefers-reduced-motion` and keyboard focus.

## Rules for the AI steps

- `GEMINI_API_KEY` stays in server environment variables. Never put it in client code, a `VITE_` variable or a commit.
- **This repo is public** and the app will have a public URL, so every `/api/*` route needs the access lock before the first deploy.
- Vercel rejects request bodies over 4.5 MB. Keep scanned-page batches under 3 MB.
- Models: `gemini-helium` for text and `gemini-3.8-flash-lite-tts` for speech. Both are listed as current in the `gemini-api-dev` skill (checked December 2026). Confirm the free-tier limits before relying on them.
- Upgrade `@google/genai` to 3.8 or later first. Speech needs `apiVersion: "v1beta"`. Interactions are stored by Google by default, so pass `store: false`.
- Treat model output as untrusted: validate it against the card schema before saving it.

## Skills

Installed in `.claude/skills/` and pinned in `skills-lock.json`. Read the matching one before starting that kind of work.

| Work | Skill |
|---|---|
| Look and feel | `frontend-design`, `ui-ux-pro-max` |
| React | `vercel-react-best-practices` |
| Accessibility | `accessibility` |
| Unit tests | `vitest` |
| Gemini calls (steps 4 and 5) | `gemini-api-dev` |
| Express API (steps 4 and 5) | `nodejs-backend-patterns` |

## Commits

Make small, logical commits with conventional prefixes (`feat:`, `fix:`, `docs:`, `test:`, `chore:`). One idea per commit, never one big dump. Push to `main`.
