# Phase 0: Foundations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An installable, offline-capable web app shell with the Wonder look, learner progress saved on the device with backup and restore, and all kanji and word content imported and checked automatically.

**Architecture:** A static single-page app (Vite, React, TypeScript) deployed to GitHub Pages under `/tinyjapanese/`. A service worker precaches the app, the fonts and the content, so after the first visit everything works offline. Progress lives in `localStorage` as one versioned JSON document. Content is generated once from the earlier site's data by a script, committed as JSON, and validated by a test on every run.

**Tech Stack:** Node 22, Vite 5, React 18, TypeScript (strict), React Router 6, Tailwind CSS 3, vite-plugin-pwa, Vitest + jsdom + Testing Library, Playwright (preinstalled; do not run `playwright install`), Fontsource (`@fontsource-variable/nunito`, `@fontsource/zen-maru-gothic`).

**Spec:** `docs/superpowers/specs/2026-12-05-tinyjapanese-design.md`

## Global Constraints

- Free, no account, no tracking or analytics. Nothing leaves the device.
- Base path `/tinyjapanese/`; the app must work when served from that subpath.
- Dark theme by default; light theme available; the choice persists.
- Fonts: Nunito for Latin text, Zen Maru Gothic for Japanese; self-hosted, never a Google Fonts link.
- Body and control text meets 4.5:1 contrast in both themes (WCAG 1.4.3).
- Respect `prefers-reduced-motion`.
- Content is derived from JMdict, KANJIDIC2, KRADFILE, the Tanaka Corpus (all EDRDG, CC BY-SA 4.0) and KanjiVG (CC BY-SA 3.0); credit them in `CREDITS.md` and in the app.
- Earlier site's data is read from a local checkout path passed to the script; the earlier repo is never modified.
- Commit messages end with the session's attribution lines.

## Review Focus

1. **Storage unavailable or full** (Safari private mode, quota exceeded): the app still runs with in-memory progress and shows a one-line notice that progress won't be saved. Test in Task 4.
2. **Corrupt or old stored progress**: never crash and never silently wipe it; keep the raw text under a backup key and start fresh with a notice. Test in Task 4.
3. **Importing a bad backup** (not JSON, another app's file, a newer version, valid JSON with broken items): refuse with a plain reason and keep current progress untouched. Test in Task 4.
4. **A new deploy while a tab is open**: the old tab keeps working; the app offers "A new version is ready — Reload" instead of breaking or reloading by itself. Covered by `registerType: 'prompt'` and the UpdatePrompt test in Task 2.
5. **Sound changes in example words** (いち in 一緒 いっしょ, ほん in 三本 さんぼん): the content check must not flag them as wrong readings, while a genuinely mismatched example is flagged. Test in Task 5.

---

### Task 1: Project scaffold, CI and deploy

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `tailwind.config.ts`, `postcss.config.js`, `eslint.config.js`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/pages/Home.tsx`, `src/test/setup.ts`, `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `.gitignore`, `CREDITS.md`, `CLAUDE.md`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: `App` (default export, `src/App.tsx`) rendering routes inside `BrowserRouter basename="/tinyjapanese"`; route `/` → `Home`. Scripts: `dev`, `build`, `preview`, `test`, `typecheck`, `lint`, `e2e`.

- [ ] **Step 1: Write the failing test** `src/App.test.tsx` → `renders the home page`: render `<App />` with `MemoryRouter`-compatible entry (export `AppRoutes` from `App.tsx` for tests), assert `getByRole('heading', { level: 1, name: /tiny japanese/i })` exists.
- [ ] **Step 2: Run** `npm test` → FAIL (no App).
- [ ] **Step 3: Scaffold** Vite React-TS with the scripts above, `base: '/tinyjapanese/'`, Vitest with jsdom and `src/test/setup.ts` importing `@testing-library/jest-dom/vitest`. `Home` shows an `h1` "Tiny Japanese" and the line "Learn Japanese from zero to N1, at your own pace." `CLAUDE.md` records: run `npm run typecheck && npm run lint && npm test && npm run build` before every commit; never merge to `main` without the owner's OK; credit data sources. `CREDITS.md` lists the five sources with licences and links.
- [ ] **Step 4: Run** `npm test` → PASS; `npm run typecheck`, `npm run lint`, `npm run build` all exit 0.
- [ ] **Step 5: CI** `ci.yml`: on push and pull_request, Node 22, `npm ci`, typecheck, lint, test, build. `pages.yml`: on push to `main`, build and deploy `dist` with `actions/deploy-pages`; also copy `dist/index.html` to `dist/404.html` so deep links load the app.
- [ ] **Step 6: Commit** `git commit -m "Scaffold the app, tests, CI and Pages deploy"`.

### Task 2: Installable and offline

**Files:**
- Modify: `vite.config.ts`, `src/main.tsx`
- Create: `src/components/UpdatePrompt.tsx`, `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `playwright.config.ts`, `e2e/offline.spec.ts`
- Test: `src/components/UpdatePrompt.test.tsx`, `e2e/offline.spec.ts`

**Interfaces:**
- Consumes: `App` (Task 1).
- Produces: `UpdatePrompt({ needRefresh: boolean, onReload: () => void, onDismiss: () => void })`, mounted once in `App`, fed by `useRegisterSW` from `virtual:pwa-register/react`.

- [ ] **Step 1: Write the failing test** `UpdatePrompt.test.tsx`: with `needRefresh` false renders nothing; with true renders `role="status"` text "A new version is ready" and a button "Reload" that calls `onReload`.
- [ ] **Step 2: Run** `npm test -- UpdatePrompt` → FAIL.
- [ ] **Step 3: Implement** `UpdatePrompt`; add `VitePWA` with `registerType: 'prompt'`, manifest (`name: 'Tiny Japanese'`, `short_name: 'Tiny Japanese'`, `start_url: '/tinyjapanese/'`, `scope: '/tinyjapanese/'`, `display: 'standalone'`, `background_color: '#181716'`, `theme_color: '#181716'`, the three icons), workbox `globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,json}']`, `maximumFileSizeToCacheInBytes: 3_000_000`, `navigateFallback: '/tinyjapanese/index.html'`. Icons: the orange dot from the Wonder header (`#ed733b` circle on `#181716`), generated once with a small script or by hand.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Write e2e** `e2e/offline.spec.ts` → `works offline after the first visit`: build, serve `dist` with `vite preview` at `/tinyjapanese/`, load the page, wait for `navigator.serviceWorker.ready`, set `context.setOffline(true)`, reload, expect the `h1` "Tiny Japanese". `playwright.config.ts` starts `npm run preview -- --port 4173` as `webServer`; run with `--trace off`.
- [ ] **Step 6: Run** `npm run build && npm run e2e` → 1 passed.
- [ ] **Step 7: Commit** `git commit -m "Make the app installable and work offline"`.

### Task 3: Design system from the Wonder design

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/fonts.css`, `src/styles/index.css`, `src/lib/theme.ts`, `src/components/ui/Button.tsx`, `src/components/ui/Card.tsx`, `src/components/SiteHeader.tsx`, `src/pages/DesignPreview.tsx`
- Modify: `tailwind.config.ts`, `index.html`, `src/App.tsx`, `src/pages/Home.tsx`
- Test: `src/styles/contrast.test.ts`, `src/lib/theme.test.ts`, `src/components/ui/Button.test.tsx`

**Interfaces:**
- Produces:
  - CSS variables on `:root` (light) and `[data-theme="dark"]`: `--bg --fg --card --secondary --muted --muted-fg --border --accent --accent-fg --ring --correct --incorrect`, exposed in Tailwind as `bg-bg text-fg bg-card …`; `fontFamily.sans = ['Nunito Variable', 'system-ui', 'sans-serif']`, `fontFamily.jp = ['Zen Maru Gothic', 'Hiragino Maru Gothic ProN', 'Hiragino Sans', 'Yu Gothic', 'sans-serif']`; radii `rounded-card` 12px, `rounded-panel` 20px, `rounded-hero` 32px.
  - `type ThemeChoice = 'dark' | 'light' | 'system'`; `resolveTheme(choice: ThemeChoice, prefersDark: boolean): 'dark' | 'light'`; `applyTheme(choice: ThemeChoice): void` (sets `data-theme` on `<html>`, suppressing transitions for one frame).
  - `Button({ variant: 'primary' | 'secondary' | 'ghost', ...buttonProps })`, `Card({ as?, className?, children })`, `SiteHeader()` with links Learn, Diary, Progress, About and a theme toggle.
- Token values (from the Wonder export):

| Token | Light | Dark |
| --- | --- | --- |
| `--bg` | `#efeeeb` | `#181716` |
| `--fg` | `#1a1a1a` | `#edece8` |
| `--card` | `#f6f6f3` | `#201f1d` |
| `--secondary` | `#e3e2dd` | `#2b2927` |
| `--muted` | `#deddd8` | `#2b2927` |
| `--muted-fg` | `#6b6b6b` | `#aba8a0` |
| `--border` | `#d9d8d3` | `#363330` |
| `--accent` | `#eb692d` | `#ed733b` |
| `--accent-fg` | `#1a1a1a` | `#181716` |
| `--ring` | `#eb692d` | `#ed733b` |
| `--correct` | `#1d7247` | `#4fb37f` (proposed; Wonder has no dark value) |
| `--incorrect` | `#a13f12` | `#f08a5d` (proposed; Wonder has no dark value) |

  Light `--accent-fg` is ink, not stone: stone on orange measures 2.75:1. Orange is used as a fill or for text 24px and larger in the light theme, never for small text (2.75:1 on `--bg`).

- [ ] **Step 1: Write the failing tests.** `contrast.test.ts` parses `tokens.css` and asserts WCAG ratio ≥ 4.5 for, in each theme: fg/bg, fg/card, muted-fg/bg, muted-fg/card, accent-fg/accent, correct/bg, incorrect/bg, correct/card, incorrect/card. `theme.test.ts`: `resolveTheme('system', true) === 'dark'`, `resolveTheme('system', false) === 'light'`, `resolveTheme('light', true) === 'light'`; `applyTheme('dark')` sets `document.documentElement.dataset.theme === 'dark'`. `Button.test.tsx`: renders a native `<button>`; `disabled` buttons get no press scale class.
- [ ] **Step 2: Run** `npm test` → FAIL.
- [ ] **Step 3: Implement** tokens, fonts (`@fontsource-variable/nunito` and `@fontsource/zen-maru-gothic` weights 400, 500, 700, `font-display: swap`), Tailwind mapping, theme helpers, an inline script in `index.html` that reads `tj.progress` → `settings.theme` (default `'dark'`) and sets `data-theme` before first paint, Button (press scale 0.96 over 150ms ease-out, `enabled:active:` only, transition limited to `scale, background-color`), Card, SiteHeader, and `DesignPreview` at `/design` showing every token, the type scale and both button states. Home adopts the Wonder hero layout: こつこつ · little by little, the headline, a placeholder card.
- [ ] **Step 4: Run** `npm test` → PASS; if a contrast pair fails, report the pair and ratio to the owner instead of changing the colour.
- [ ] **Step 5: Look** — screenshot `/tinyjapanese/design` and `/tinyjapanese/` in dark and light at 390px and 1280px (deviceScaleFactor 2), and share them with the owner.
- [ ] **Step 6: Commit** `git commit -m "Add the design system from the Wonder design"`.

### Task 4: Learner progress on the device, with backup and restore

**Files:**
- Create: `src/lib/progress/types.ts`, `src/lib/progress/store.ts`, `src/lib/progress/backup.ts`, `src/lib/progress/useProgress.ts`, `src/pages/Settings.tsx`
- Modify: `src/App.tsx`, `src/components/SiteHeader.tsx`
- Test: `src/lib/progress/store.test.ts`, `src/lib/progress/backup.test.ts`, `src/pages/Settings.test.tsx`

**Interfaces:**
- Consumes: `ThemeChoice`, `applyTheme` (Task 3).
- Produces (`types.ts`):
  ```ts
  type ItemId = string; // 'kana:あ' | 'kanji:日' | 'word:1381390' | 'form:te' | 'grammar:<slug>'
  interface ItemProgress { id: ItemId; learnedAt: number; dueAt: number; intervalDays: number; streak: number; lapses: number; lastReviewedAt: number | null }
  interface Settings { theme: ThemeChoice; startLevel: 'kana' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1' | null }
  interface Progress { version: 1; items: Record<ItemId, ItemProgress>; settings: Settings; updatedAt: number }
  ```
  `store.ts`: `STORAGE_KEY = 'tj.progress'`; `emptyProgress(): Progress` (theme `'dark'`, startLevel `null`); `parseProgress(raw: unknown): Progress | null` (drops individual invalid items, rejects a wrong shape or `version !== 1`); `loadProgress(storage?: Storage): { progress: Progress; status: 'ok' | 'empty' | 'corrupt' | 'unavailable' }` (on corrupt, copies the raw string to `tj.progress.corrupt-<epoch ms>` before returning empty); `saveProgress(p: Progress, storage?: Storage): boolean` (false on any throw).
  `backup.ts`: `exportBackup(p: Progress, now?: number): string` → `{"app":"tinyjapanese","version":1,"exportedAt":…,"progress":…}`; `importBackup(text: string): { ok: true; progress: Progress } | { ok: false; reason: 'not-json' | 'wrong-app' | 'newer-version' | 'invalid' }`.
  `useProgress(): { progress: Progress; update: (fn: (p: Progress) => Progress) => void; saved: boolean; status }`.

- [ ] **Step 1: Write the failing tests.** `store.test.ts`: empty storage → status `'empty'`; round trip save/load equals; garbage string → status `'corrupt'`, a `tj.progress.corrupt-*` key holds the original text; `{version: 2}` → `'corrupt'` with the raw kept; one invalid item among valid ones is dropped and the rest kept; a storage whose `getItem` throws → `'unavailable'`; a storage whose `setItem` throws `QuotaExceededError` → `saveProgress` returns false. `backup.test.ts`: export then import returns equal progress; `'{'` → `not-json`; `{"app":"other"}` → `wrong-app`; `version: 2` → `newer-version`; `app` right but `progress.items` a string → `invalid`. `Settings.test.tsx`: shows "Back up progress" and "Restore from a file"; restoring a bad file shows the reason text and leaves progress unchanged; when `saved` is false, shows "Progress can't be saved in this browser".
- [ ] **Step 2: Run** `npm test -- progress Settings` → FAIL.
- [ ] **Step 3: Implement** the modules. `Settings` page at `/settings`: theme choice (Dark, Light, Match device), "Back up progress" downloads `tinyjapanese-backup-YYYY-MM-DD.json`, "Restore from a file" asks "Replace your current progress with this backup?" with buttons "Replace progress" and "Cancel" before replacing. Reason copy: not-json "This file isn't a Tiny Japanese backup.", wrong-app the same, newer-version "This backup comes from a newer version. Reload the app and try again.", invalid "This backup is damaged and can't be restored."
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Commit** `git commit -m "Save progress on the device, with backup and restore"`.

### Task 5: Content format and automatic checks

**Files:**
- Create: `src/content/types.ts`, `src/content/check.ts`, `src/content/kana.ts`, `scripts/build-content.ts`, `scripts/content-overrides.json`, `src/content/data/kanji.json`, `src/content/data/words.json`, `src/content/data/examples.json`
- Test: `src/content/check.test.ts`, `src/content/data.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  ```ts
  type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  interface KanjiReading { kind: 'on' | 'kun'; kana: string; example: { word: string; reading: string } | null }
  interface Kanji { char: string; level: JlptLevel; meaning: string; readings: KanjiReading[]; parts: string[]; grade: number | null; teachable: boolean }
  interface Word { id: string; word: string; reading: string; meaning: string; level: JlptLevel; kanji: string[] }
  interface Example { ja: string; en: string }
  interface Problem { severity: 'error' | 'warning'; code: string; item: string; message: string }
  ```
  `kana.ts`: `toHiragana(s: string): string`. `check.ts`: `soundVariants(kana: string): string[]`; `checkContent(kanji: Kanji[], words: Word[]): Problem[]`.
- Build script: `npx tsx scripts/build-content.ts <path-to-earlier-repo>` reads `src/data/kanji-study.json`, `kanji-radicals.json`, `words.json`, `examples.json` there and writes `src/content/data/*.json`. Kanji level = KANJIDIC JLPT tag, untagged → `N1`. Readings come from `kanji-study.json` (with examples) where present, else from KANJIDIC (on readings in hiragana; kun `あ.う` → `あう`) with `example: null`. `teachable` = every reading has an example. Word `kanji` = its distinct CJK characters. Examples keyed by kanji. `content-overrides.json` holds hand fixes `{ "<char>": Partial<Kanji> }`, applied last.
- `soundVariants` rule (the one algorithm here): return the reading itself, the reading with its first kana voiced (か→が, さ→ざ, た→だ, は→ば and は→ぱ, for each row), and the reading with its last kana replaced by っ when it ends in く, き, つ, ち.
- Checks: `duplicate-kanji` (error), `duplicate-word` (error), `bad-level` (error), `example-missing-kanji` — example word lacks the char (error), `example-reading-mismatch` — none of `soundVariants(kana)` appears in the example reading (error), `not-teachable` — N5–N3 kanji with `teachable: false` (error), `unknown-kanji-in-word` (warning).

- [ ] **Step 1: Write the failing tests.** `check.test.ts`: `soundVariants('いち')` contains `'いっ'`; `soundVariants('ほん')` contains `'ぼん'` and `'ぽん'`; a kanji 一 with reading いち and example 一緒/いっしょ yields no problem; 日 with reading にち and example 日本/にほん yields `example-reading-mismatch` (error) — then the same with reading に yields none; duplicate chars → `duplicate-kanji`; an N5 kanji with a reading lacking an example → `not-teachable`; a word containing an unknown kanji → one warning. `data.test.ts`: loads the generated JSON; `checkContent` returns zero errors; kanji count = 2012; N5+N4+N3 count = 612 and all teachable; words count = 5531.
- [ ] **Step 2: Run** `npm test -- content` → FAIL.
- [ ] **Step 3: Implement** types, `toHiragana`, `soundVariants`, `checkContent`, the build script; run it against `/home/user/thetinyjapanese`.
- [ ] **Step 4: Run** `npm test -- content`. Real-data errors are expected at first: review each one, fix it in `content-overrides.json` (correct reading or a better example word that exists in `words.json`), rebuild, repeat until zero errors. List every override made, with the reason, in the commit message.
- [ ] **Step 5: Run** `npm test`, `npm run build` → PASS, exit 0.
- [ ] **Step 6: Commit** `git commit -m "Import kanji and word content with automatic checks"`.

### Task 6: Phase 0 wrap-up

- [ ] **Step 1:** Run `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e` → all pass.
- [ ] **Step 2:** Push `claude/phase-0-foundations`; publish a private preview for the owner; mark P0-4 to P0-7 Done in the roadmap doc.
- [ ] **Step 3:** Merge to `main` only after the owner says so.
