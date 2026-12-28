# Mindstack — Personal iPhone Anti-Doomscrolling Knowledge Hub (₹0 / Free PWA)

Mindstack is a personal, Deepstash-inspired microlearning hub built specifically for your iPhone 18 Pro Max at **₹0 cost**. Installed straight to your Home Screen via Safari as a full-screen Progressive Web App (no App Store fee, no subscriptions, no paid APIs), it ships pre-loaded with 8 distilled book & mastery decks, lets you upload your own **Book PDFs** (both text-based and scanned) directly from your iPhone, and generates decks on *any* topic on demand—replacing TikTok doomscrolling with effortless learning.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The plan has been updated with **serverless-safe PDF & scanned-PDF batching** so your app runs smoothly at **₹0** both here and if you later sync to GitHub and deploy on Vercel Hobby—while keeping your `GEMINI_API_KEY` safely server-side at all times.

- **Confirmed Decision — Upload Any Book PDF (Text OR Scanned, Serverless-Safe at ₹0)**:
  - *Text-based PDFs (95%+ of ebooks, even 400+ pages)*: Parsed directly on your iPhone (`pdfjs-dist`) so only compact text (~50–200 KB) is sent to the server—allowing both **Whole Book Highlights** and **Page-Range / Chapter Distillation** well within any serverless payload limit.
  - *Scanned / Image-only PDFs*: Automatically detects when selected pages lack selectable text, renders those pages locally into compressed, readable JPEG snapshots in compact batches (staying safely under ~3 MB per request—well below Vercel's 4.5 MB cap), and sends them to Gemini's multimodal reader.
- **Confirmed Decision — Server-Side Key Security & Free Hosting Compatibility**:
  - `GEMINI_API_KEY` always lives strictly in server environment variables (never pasted into the app UI or exposed in browser storage).
  - Works immediately over HTTPS via AI Studio Preview/Publish and cleanly supports GitHub → Vercel Hobby free-tier hosting, with optional support for a server-configured access gate if you ever host it at a public URL so nobody else can burn your free-tier quota.
- **Confirmed Decision — Pre-Loaded Books Ready Immediately (Offline)**: Launches with **8 complete, deeply written Book & Mastery Decks (40+ bite-sized Idea Cards)** pre-installed out of the box—covering *Influence & Dark Persuasion*, *Power & Human Nature*, *Thinking, Fast & Slow*, *Tactical Negotiation*, *Stoic Meditations*, *Neuroscience of Focus & Dopamine*, *Psychology of Money & Game Theory*, and *Patterns of History*.
- **Confirmed Decision — Personal iPhone 18 Pro Max App (₹0 Forever)**:
  - **Installable iOS PWA**: Runs full-screen from your iPhone Home Screen (`display: standalone`) with custom PNG icon, Dynamic Island & Home Indicator safe-area support, and a 2-step in-app Safari installation guide (auto-hides once installed).
  - **100% On-Device Storage + JSON Backup (₹0)**: All Stashes, saved cards, personal notes, uploaded PDF book decks, AI-generated decks, and daily streaks live locally on your iPhone with one-tap JSON Export/Import backup.
  - **Free-Tier AI Only (₹0)**: Free-tier Gemini (`gemini-helium`) for PDF/book/topic distillation and "Go Deeper" Q&A, plus free-tier voice narration (`gemini-3.8-flash-lite-tts`) with automatic free iOS built-in speech fallback offline.

---

### 1. Overview & Core Concept

- **What It Does**: Replaces the unconscious thumb reflex of opening TikTok with a fast, gratifying book-and-idea stream. Open the app to swipe through pre-loaded landmark books on Dark Psychology, persuasion, human behavior, negotiation, philosophy, neuroscience, wealth, and history—upload your own PDF books to turn them into bite-sized decks—or type any curiosity in the world to master it permanently.
- **Pre-Loaded Initial Book & Mastery Library (Ready on First Open)**:
  1. **Influence & Dark Persuasion** *(Cialdini & Dark Psychology Defense)* — Reciprocity Traps, Scarcity Illusion, Authority Compliance, Framing & Anchoring, Gaslighting & Spot-the-Tactic Defenses.
  2. **Power, Strategy & Human Nature** *(Machiavelli & Power Dynamics)* — Strategic Silence, Asymmetric Leverage, Reading Hidden Motives, Guarding Reputation, Mirroring Ambition.
  3. **Thinking, Fast and Slow** *(Cognitive Psychology & Biases)* — System 1 vs System 2, Loss Aversion, Availability Heuristic, Confirmation Bias, Halo Effect.
  4. **Tactical Negotiation & Persuasion** *(High-Stakes Communication)* — Tactical Empathy, Verbal Mirroring, Labeling Emotions, Calibrated "How" Questions, Accusation Audits.
  5. **Meditations & Stoic Control** *(Marcus Aurelius & Seneca)* — Dichotomy of Control, Premeditatio Malorum, View from Above, Emotional Detachment, Amor Fati.
  6. **Dopamine & Rewiring Focus** *(Neuroscience of Anti-Doomscrolling)* — Dopamine Baseline & Crashes, Variable Reward Loops, Attention Residue, Flow Triggers, Deep Focus.
  7. **Wealth, Incentives & Game Theory** *(Economics & Systems Thinking)* — Compounding Tail Events, Asymmetric Risk, Incentive Superpowers, Nash Equilibrium, Second-Order Thinking.
  8. **Patterns of Civilizations & History** *(Macro History & World Systems)* — Imagined Orders, Thucydides Trap, Innovation Cycles, Information Networks, Rise & Fall Dynamics.
- **Target Audience / Persona**: Built exclusively for your personal daily learning routine on iPhone 18 Pro Max—designed to work one-handed on the couch, in bed (Night Reader dark mode), or offline anywhere.

---

### 2. User Experience & Visual Design

#### Key User Flows

1. **Instant Launch & Focus Feed (The Anti-TikTok Swipe Stream)**:
   - Open directly into a full-viewport, vertical scroll-snap feed pre-populated with all 40+ curated book cards plus your uploaded PDF book cards and generated decks.
   - Swipe up smoothly with one thumb (`↑` / `↓` on desktop) to glide from card to card. Each card displays clean unboxed metadata (`Dark Psychology · Influence · 45 sec`), an editorial serif headline, a sharp 2–4 sentence insight, a **Real-World Pattern / Counter-Defense** block, book/author lineage, and thumb-reachable controls (**Stash**, **Listen**, **Go Deeper**, **Recall Check**).
2. **Discover Library & "Distill Any Book or Topic" Engine**:
   - Browse the pre-loaded **Book & Mastery Shelf** and your **My Uploaded Books** section filtered across domains (`All`, `Dark Psychology`, `Psychology & Brain`, `Strategy & Power`, `Philosophy`, `Economics`, `Communication`, `Science & Systems`, `History`). Tap any book deck to read its full sequence of cards or launch it straight into Focus Mode.
   - Type **any book title or topic** into the top prompt bar to generate and save a new 5-card Book/Topic Deck in seconds.
   - Track daily momentum in a compact **Daily Habit Strip** (today's cards mastered vs. daily goal, active streak days, and estimated minutes reclaimed from TikTok).
3. **Distill Studio (Upload Book PDFs OR Paste Text → Idea Cards)**:
   - **Upload Book PDF Tab**: Pick any `.pdf` book straight from your iPhone Files app or desktop. Mindstack inspects the PDF locally on-device, displays detected title, total pages, and whether the PDF is text-based or scanned, and lets you choose:
     - *Whole Book Overview* (samples and distills key ideas across the book into 6–8 crisp cards), or
     - *Chapter / Page Range* (enter `From Page` → `To Page`, e.g., `1–25`, to absorb long books chapter-by-chapter; scanned PDFs automatically guide you into crisp ≤6-page image batches so uploads stay fast and under 3 MB), plus choose a category tag (*Dark Psychology*, *Strategy*, *Finance*, etc.).
   - **Paste Text / Notes Tab**: Paste any article, passage, or rough notes to condense into bite-sized Idea Cards.
4. **My Stashes (Offline Second Brain + Backup)**:
   - Save cards into custom collections (*Dark Psychology Defense*, *Mental Models*, *Power & Strategy*, or any stash you create), attach personal reflection notes, search saved insights offline, launch a **Focus Review** session on any Stash, and export/import a `.json` backup anytime.
5. **One-Tap iPhone Installation & Offline Readiness**:
   - When opened in Safari on your iPhone, an unobtrusive **"Add to iPhone"** button opens a clear 2-step guide (*Tap Safari Share → Add to Home Screen*). Once launched from your Home Screen, the guide disappears and the app runs full-screen with offline caching.

#### Visual Identity & Theme

- **Aesthetic Direction**: *Archival Editorial Calm meets Tactile iPhone Study*—warm paper elegance by day and low-glare **Night Reader Ink** by night (crafted for OLED iPhone Pro Max late-night reading). Clean hairline dividers, zero noisy pill badges, zero neon gradients.
- **Color Palette & Mood (60-30-10 Discipline)**:
  - *Light Mode (Archival Warm Paper)*:
    - `--background`: `#F7F5F0` (60% warm alabaster canvas)
    - `--surface`: `#FFFFFF` with `#E7E3DA` 1px hairline borders (30% cards & sheets)
    - `--foreground`: `#181614` (deep ink) and `#57534E` (muted stone metadata)
    - `--primary`: `#1E3A8A` (deep scholar indigo — 10% primary CTA & active tab)
    - `--accent`: `#B45309` (warm ochre/bronze — streaks & saved bookmarks)
  - *Dark Mode (OLED Night Reader Ink — toggled via Tailwind v4 `@custom-variant dark`)*:
    - `--background`: `#0E0E0D` (deep charcoal obsidian)
    - `--surface`: `#181715` with `#2A2825` hairline borders
    - `--foreground`: `#F5F3EE` (soft parchment ink, optically weighted for OLED legibility) and `#A8A29E` muted stone
    - `--primary`: `#60A5FA` (crisp cerulean for dark-mode CTAs)
    - `--accent`: `#F59E0B` (warm amber for streaks & bookmarks)
- **Typography & Hierarchy**:
  - *Display & Card Headlines*: `Fraunces` (editorial optical serif with `text-wrap: balance`).
  - *UI & Body Prose*: `Plus Jakarta Sans` (crisp 15px–16px prose at 1.65 leading).
  - *Streaks, Indices & Timers*: `IBM Plex Mono` with `tabular-nums`.
- **iPhone 18 Pro Max & Responsive Layout Rules**:
  - **Mobile / iPhone Pro Max Viewport**: Safe-area padded compact top bar + thumb-zone fixed bottom tab bar (`Focus`, `Discover`, `Stashes`, `Distill`), aggregate sticky height $\le 15\%$ of viewport, and $\ge 44 \times 44\text{px}$ tap targets everywhere. Bottom drawers slide cleanly from the lower edge for Stash picking and "Go Deeper" Q&A.
  - **Desktop Browser Layout**: Scales naturally into a full multi-column editorial workspace (`max-w-7xl`) with a strict 3-zone top bar (`Mindstack` wordmark — 4 single-line nav links — 1 primary action).
  - **Custom Editorial Cover Artwork**: High-resolution bespoke editorial book/topic illustrations generated for featured starter decks, paired with crisp typographic book-cover compositions for uploaded PDF books and AI-generated decks.
- **Interactive Feedback & Motion**:
  - Crisp $\le 200\text{ms}$ compositor transitions (`transform`, `opacity`), tactile press states (`active:scale-[0.98]`), vertical snap physics in Focus Feed, step-by-step progress feedback while extracting & distilling PDFs, offline connectivity badge, and retryable error banners.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Serverless-Safe On-Device PDF Extraction + Scanned Page-Batch Rendering**
  - *Chosen Approach*: Extract selectable text directly on the iPhone (`pdfjs-dist`) so even 400-page books send only compact text (~50–200 KB) to the server. When a PDF is scanned (image-only), render the chosen pages locally onto compressed JPEG canvases (up to 6 pages per batch, < 3 MB total) and send those page images to Gemini's multimodal endpoint.
  - *Why*: Eliminates the 4.5 MB Vercel Functions request-body cap for scanned PDFs *without* exposing `GEMINI_API_KEY` in the browser or adding an API-key settings form.
  - *Alternatives Considered*: Putting the API key directly in browser storage (exposes credentials and violates secure server-side API architecture) or sending raw 10+ MB PDFs to serverless functions (hits payload caps).

- **Decision 2: Pre-Loaded Offline Book Library + On-Demand Book/Topic Distiller**
  - *Chosen Approach*: Bundle 8 curated book & mastery decks (40+ rich cards) directly inside the app so they work offline on first open, alongside your uploaded PDF books and on-demand topic decks.
  - *Why*: Instant Deepstash-style reading on second zero, plus unlimited expansion with your own personal PDFs and curiosities.

- **Decision 3: Installable iOS PWA + On-Device Storage (₹0 Forever)**
  - *Chosen Approach*: Full Vite PWA (`vite-plugin-pwa`, Web App Manifest, 180×180 PNG `apple-touch-icon`, 192/512 PNG icons, Workbox offline service worker, `viewport-fit=cover` safe-area CSS, and iOS install guide) paired with versioned local storage and one-tap JSON Backup/Restore.
  - *Why*: Strictly **₹0** (no $99/yr Apple Developer account, no cloud database cost, no login friction) and works seamlessly offline on your iPhone 18 Pro Max.

- **Decision 4: Free-Tier Gemini Models + Free Native iOS Speech Fallback**
  - *Chosen Approach*: Use free-tier `gemini-helium` for PDF/book/topic synthesis and "Go Deeper" Q&A, plus free-tier `gemini-3.8-flash-lite-tts` with automatic fallback to free iOS `window.speechSynthesis` when offline or rate-limited.
  - *Why*: Keeps every AI feature completely free (₹0) and resilient offline.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

#### System & Component Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                Mindstack iOS PWA (iPhone 18 Pro Max + Web)              │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │  Safe-Area Top Bar (Desktop 3-Zone / Mobile Compact Header)       │  │
│  │  + In-App iOS Install Guide & Offline Connectivity Indicator      │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                   │                                     │
│     ┌─────────────────────────────┼─────────────────────────────┐       │
│     ▼                             ▼                             ▼       │
│ ┌──────────────┐          ┌──────────────┐             ┌──────────────┐ │
│ │  Focus Feed  │          │   Discover   │             │  My Stashes  │ │
│ │ • Snap Cards │          │ • Book/Topic │             │ • Collections│ │
│ │ • Thumb Rail │          │   AI Prompt  │             │ • Notes/Tags │ │
│ │ • Recall Quiz│          │ • Pre-Loaded │             │ • Focus Play │ │
│ │ • Audio Read │          │   Book Shelf │             │ • JSON Backup│ │
│ └──────┬───────┘          └──────┬───────┘             └──────┬───────┘ │
│        │                         │                            │         │
│        └────────────┬────────────┴──────────────┬─────────────┘         │
│                     ▼                           ▼                       │
│         ┌─────────────────────────┐   ┌─────────────────┐               │
│         │     Distill Studio      │   │ Go Deeper Sheet │               │
│         │ • Upload Book PDF       │   │ (Follow-up Q&A) │               │
│         │   - Text Extract (<200KB│   └────────┬────────┘               │
│         │   - Scanned Page Batch  │            │                        │
│         │     JPEG (<3MB safe)    │            │                        │
│         │ • Paste Text / Notes    │            │                        │
│         └───────────┬─────────────┘            │                        │
│                     └─────────────┬────────────┘                        │
│                                   ▼                                     │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │  Mobile Thumb-Zone Bottom Tab Bar (safe-area-inset-bottom)        │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                   │                                     │
│         ┌─────────────────────────┴──────────────────────────┐          │
│         ▼                                                    ▼          │
│  ┌──────────────────────────────┐         ┌──────────────────────────┐  │
│  │ On-Device Persistence Layer  │         │ Workbox Service Worker   │  │
│  │ • Pre-Loaded 8 Book Decks    │         │ • Precache Shell & Fonts │  │
│  │ • Uploaded PDF Book Decks    │         │ • Offline Asset Caching  │  │
│  │ • Stashes, Notes & Streaks   │         │ • Native Speech Fallback │  │
│  │ • JSON Export / Import       │         └──────────────────────────┘  │
│  └──────────────────────────────┘                                       │
└───────────────────────────────────────┬─────────────────────────────────┘
                                        │ HTTPS /api/* (<3MB serverless-safe)
                                        ▼
                       ┌────────────────────────────────┐
                       │    Express Server (Port 3000)  │
                       │  • POST /api/decks/generate    │
                       │  • POST /api/decks/distill     │
                       │  • POST /api/decks/distill-scan│
                       │  • POST /api/cards/deeper      │
                       │  • POST /api/cards/audio (TTS) │
                       │  (Optional server access lock) │
                       │               │                │
                       │               ▼                │
                       │     @google/genai Server SDK   │
                       │  • gemini-helium (Free Tier)   │
                       │  • gemini-3.8-flash-lite-tts   │
                       └────────────────────────────────┘
```

#### Data Model & State

- **Book / Topic Deck (`Deck`)**: Collection of 5–8 distilled atomic Idea Cards sharing a `category`, `title`, `authorOrDomain`, `subtitle`, `readTimeMin`, optional cover artwork, optional `pdfPageRange` metadata, and `origin` (`curated` | `pdf_book` | `ai_generated` | `distilled`).
- **Idea Card (`IdeaCard`)**: Atomic learning card containing `id`, `deckId`, `category`, `subtopic`, `title`, `summary` (2–4 punchy sentences), `keyInsight` (memorable single-line mental model), `realWorldExample`, `counterOrApplication` (how to apply it or defend against a Dark Psychology tactic), `sourceAttribution`, `readTimeSec`, and `recallQuiz` (`question`, `options`, `correctIndex`, `explanation`).
- **Stash (`Stash`)**: Custom on-device collection (`id`, `name`, `description`, `createdAt`, `updatedAt`) seeded with starter collections (*Dark Psychology Defense*, *Mental Models*, *Power & Strategy*).
- **Saved Card (`SavedCard`)**: Stores the full card snapshot, `stashIds`, user reflection `note`, `mastered` flag, and `savedAt` timestamp so every pre-loaded, AI-generated, and uploaded PDF book card remains readable offline forever.
- **Habit & Streak State (`HabitProgress`)**: Tracks `dailyGoal` (default 5 cards/day), `cardsReadToday`, `readCardIdsToday`, `currentStreak`, `longestStreak`, `lastActiveDate`, `totalCardsRead`, `totalQuizzesPassed`, and `categoryCounts`.

#### Interactive Component & State Mapping

- **Serverless-Safe PDF Book Uploader & Distiller**: Reads any `.pdf` locally via `pdfjs-dist`, reports page count and text density, lets the user pick *Whole Book* or a *Page Range* (e.g., `1–30`), sends compact extracted text (< 200 KB) to `/api/decks/distill`, or—when scanned pages are detected—renders up to 6 pages per batch onto compressed JPEG data URLs (< 3 MB total) and sends them to `/api/decks/distill-scan`, saving the resulting Book Deck permanently to on-device storage with a one-tap **"Start Focus Reading"** trigger.
- **Focus Feed Swipe Engine**: Vertical `snap-y snap-mandatory` card container with IntersectionObserver tracking active card index, swipe & keyboard (`↑`/`↓`) navigation, deck-specific focus playback, automatic read credit, and instant audio stop on swipe.
- **Any-Book / Any-Topic Generator**: Accepts any book title or subject, calls `/api/decks/generate`, validates returned JSON cards, prepends to Discover & Focus Feed, and saves locally.
- **Audio Narration Controller**: Calls `/api/cards/audio` (caching WAV object URLs in memory per session) and automatically falls back to iOS Safari's built-in `window.speechSynthesis` if offline or rate-limited.
- **Stash & Notes Bottom Sheet**: Toggles multiple Stashes per card, creates new Stashes inline, and persists personal reflection notes locally.
- **Backup & Restore Controls**: Provides one-tap **Export Backup (.json)** and **Import Backup (.json)** inside My Stashes.
- **PWA Install & Offline Lifecycle**: Detects `standalone` mode to show the iOS Home Screen guide only inside Safari, suppresses it once installed, and surfaces a subtle offline banner whenever disconnected.
