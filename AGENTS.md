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

1. App shell, theme, reading progress, 8 decks, Focus Feed, Discover (built)
2. Stashes, notes, recall quizzes, JSON backup (built)
3. Offline support and installation (built, **not yet tried on the real iPhone**)
4. AI: topic generation, Go Deeper, audio (built; making a deck works live with real Gemini, **Go Deeper and audio not yet confirmed**)
5. PDF upload and distillation (built, **not yet tried with a real Gemini key**)

Don't show a control before it works. No dead buttons, no "coming soon".

## Layout

- `shared/`: the data model, validation and limits used by both the app and the server
- `server/`: the Express API. `app.ts` has the routes and access lock, `gemini.ts` is the only file that talks to Gemini
- `e2e/regressions.spec.ts`: one browser test per bug found in review. Add one when you fix a bug
- `api/index.ts`: hands the same Express app to Vercel. In development, a small plugin in `vite.config.ts` serves it
- `src/data/`: one file per deck, registered in `index.ts`
- `src/lib/`: logic without React components (progress, library, backup, feed, PDF, audio, routing), with tests alongside
- `src/components/`: the screens
- `e2e/`: Playwright tests

## Decisions

- **Routing** is by URL hash (`src/lib/route.ts`), so the iPhone back gesture works with no router dependency.
- **Storage:** progress and theme are tiny and live in `localStorage` under versioned keys. Stashes, notes and generated decks live in IndexedDB, because `localStorage` is too small for them. Change them only through `changeLibrary`, which is safe with two tabs open and warns if saving fails.
- **Saved cards** are full copies, so they outlive their deck. A card is saved while it is in a stash or has a note.
- **Importing a backup** only ever adds. A damaged file is refused whole.
- **Audio** tries Gemini first and falls back to the phone's own voice.
- **Dates** are local calendar days (`YYYY-MM-DD`), never UTC. Nepal is UTC+5:45, so UTC days would break streaks in the early morning.
- **Covers** are SVG drawn in code: free, sharp and offline.
- **Card length:** every card must fit a 440 × 956 screen without scrolling. A browser test enforces this.
- **Card content** is written from general knowledge of the books, in our own words. Never paste text from a book, and never invent quotes, statistics or studies.

## Design

- Colours, fonts and spacing follow section 2 of the plan. Colours are CSS variables in `src/index.css`; don't hard-code hex values in components (cover art is the exception).
- Tap targets are at least 44 × 44 px. Text contrast is at least 4.5:1 in both themes.
- Respect safe areas, `prefers-reduced-motion` and keyboard focus.

## Rules for the API

- `GEMINI_API_KEY` stays in server environment variables. Never put it in client code, a `VITE_` variable or a commit.
- **This repo is public** and the app will have a public URL, so every `/api/*` route stays behind the access lock. In production the API refuses to run without an `ACCESS_CODE` of 16 characters or more.
- Vercel rejects request bodies over 4.5 MB. Scanned pages go six at a time and under 3 MB. Responses have the same cap, which is why speech text is limited (`shared/limits.ts`).
- Models: `gemini-helium` for text and `gemini-3.8-flash-lite-tts` for speech. Both are listed as current in the `gemini-api-dev` skill (checked December 2026). Both have a free tier, but Google only shows your exact daily limits inside AI Studio.
- Speech needs `apiVersion: "v1beta"`. Google stores interactions by default, so always pass `store: false`.
- Set retries and timeouts per request. This API ignores the client's `retryOptions` and would retry past the time limit. Vercel's free plan allows 300 seconds per request.
- Text requests try each of `TEXT_MODELS` in turn, because free models are often overloaded (503). Time limit per model x number of models must stay under `maxDuration`.
- `gemini-helium` thinks at `high` unless told otherwise. Keep `thinking_level: 'low'`, or decks take too long.
- Files under `api/`, `server/` and `shared/` import each other with a `.js` ending. Vercel runs them as native ES modules, which need it.
- Treat model output as untrusted: validate it against the card schema before saving it.

## Deploying to Vercel

Import the GitHub repo in Vercel, then set `GEMINI_API_KEY` and `ACCESS_CODE` in the project's environment variables (see `.env.example`). `vercel.json` covers the rest. The app asks for the access code the first time AI is used.

## Skills

Installed in `.claude/skills/` and pinned in `skills-lock.json`. Read the matching one before starting that kind of work.

| Work | Skill |
|---|---|
| Look and feel | `frontend-design`, `ui-ux-pro-max` |
| React | `vercel-react-best-practices` |
| Accessibility | `accessibility` |
| Unit tests | `vitest` |
| Gemini calls | `gemini-api-dev` |
| Express API | `nodejs-backend-patterns` |

## Commits

Make small, logical commits with conventional prefixes (`feat:`, `fix:`, `docs:`, `test:`, `chore:`). One idea per commit, never one big dump. Push to `main`.
