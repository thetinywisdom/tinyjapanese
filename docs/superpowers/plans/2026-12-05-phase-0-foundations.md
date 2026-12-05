# Phase 0: Foundations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An installable, offline-capable web app shell with the Wonder look, learner progress saved on the device with backup and restore, and all kanji and word content imported and checked automatically.

**Architecture:** A static single-page app (Vite, React, TypeScript) deployed to GitHub Pages under `/tinyjapanese/`. UI is built from shadcn/ui components themed with the Wonder colours, not hand-made ones. A service worker precaches the app, the fonts and the content, so after the first visit everything works offline. Progress lives in `localStorage` as one versioned JSON document. Content is generated once from the earlier site's data by a script, committed as JSON, and validated by a test on every run.

**Tech Stack:** Node 22, Vite 8, React 19, TypeScript (strict), React Router (current major, used in library mode: `BrowserRouter` / `MemoryRouter`), Tailwind CSS 4 (`@tailwindcss/vite`), shadcn/ui (CLI 4, Radix primitives, `lucide-react` icons, `sonner` for toasts), vite-plugin-pwa 2, Vitest + jsdom + Testing Library, Playwright (preinstalled; do not run `playwright install`), `@fontsource-variable/nunito`, Python 3 with fontTools and brotli (to trim Zen Maru Gothic).

**Spec:** `docs/superpowers/specs/2026-12-05-tinyjapanese-design.md`

## Global Constraints

- Free, no account, no tracking or analytics. Nothing leaves the device.
- Base path `/tinyjapanese/`; the app must work when served from that subpath.
- Dark theme by default; light theme available; the choice persists.
- UI components come from shadcn/ui (`npx shadcn@latest add <name>`). Write a component by hand only when shadcn has nothing close. Edit the copied shadcn files to fit the Wonder look rather than wrapping them.
- Fonts: Nunito for Latin text, Zen Maru Gothic for Japanese; self-hosted, never a Google Fonts link. Zen Maru Gothic ships as ONE woff2 file per weight (500 and 700 only), trimmed to the characters the app uses. Never unicode-range slices: they download whenever a page shows new characters, so text flashes from the fallback font to Zen Maru Gothic mid-session.
- Body and control text meets 4.5:1 contrast in both themes (WCAG 1.4.3).
- Respect `prefers-reduced-motion`.
- Content comes from JMdict, KANJIDIC2, KRADFILE, the Tanaka Corpus (all EDRDG, CC BY-SA 4.0) and KanjiVG (CC BY-SA 3.0); credit them in `CREDITS.md` and in the app.
- Licences: content files CC BY-SA 4.0 (`src/content/data/LICENSE`); Zen Maru Gothic SIL OFL 1.1 (`public/fonts/OFL.txt`); code all rights reserved (`LICENSE`) unless the owner picks an open-source licence.
- The earlier site's data is read from a local checkout path passed to the script; the earlier repo is never modified.
- Every task ends with a private preview the owner can click: `npm run build:preview` (relative base `./`, in-memory router, no service worker), published as a Claude artifact.
- GitHub Pages works only once the owner makes the repo public (Settings → General → Danger Zone → Change visibility). Until then the deploy workflow is expected to fail; CI must still pass.
- Commit messages end with the session's attribution lines.

## Review Focus

1. **Storage unavailable or full** (Safari private mode, quota exceeded): the app still runs with in-memory progress and shows a one-line notice that progress won't be saved. Test in Task 5.
2. **Corrupt or old stored progress**: never crash and never silently wipe it; keep the raw text under a backup key and start fresh with a notice. Test in Task 5.
3. **Importing a bad backup** (not JSON, another app's file, a newer version, valid JSON with broken items): refuse with a plain reason and keep current progress untouched. Test in Task 5.
4. **A new deploy while a tab is open**: the old tab keeps working; the app offers "A new version is ready" with a Reload button instead of breaking or reloading by itself. Covered by `registerType: 'prompt'` and the UpdatePrompt test in Task 2.
5. **Sound changes in example words** (いち in 一緒 いっしょ, ほん in 三本 さんぼん): the content check must not flag them as wrong readings, while a genuinely mismatched example is flagged. Test in Task 3.

Task order: content (Task 3) comes before the design system (Task 4) because the trimmed font is built from the content's characters.

---

### Task 1: Project scaffold, shadcn, CI and deploy

**Files:**
- Create: `package.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `components.json`, `eslint.config.js`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/router.tsx`, `src/index.css`, `src/lib/utils.ts`, `src/components/ui/button.tsx`, `src/pages/Home.tsx`, `src/test/setup.ts`, `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `.gitignore`, `CREDITS.md`, `CLAUDE.md`, `LICENSE`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: `AppRoutes` (routes only, for tests) and `App` (default export) wrapping them in `AppRouter` from `src/router.tsx`: `BrowserRouter basename="/tinyjapanese"` normally, `MemoryRouter` when `import.meta.env.VITE_PREVIEW === '1'`. Route `/` → `Home`. Path alias `@/` → `src/`. `cn()` in `src/lib/utils.ts` (from shadcn init). Scripts: `dev`, `build`, `build:preview` (`VITE_PREVIEW=1 vite build --base ./ --outDir dist-preview`), `preview`, `test`, `typecheck`, `lint`, `e2e`.

- [ ] **Step 1: Write the failing test** `src/App.test.tsx` → `renders the home page`: render `<AppRoutes />` inside `MemoryRouter`, assert `getByRole('heading', { level: 1, name: /tiny japanese/i })`.
- [ ] **Step 2: Run** `npm test` → FAIL (no App).
- [ ] **Step 3: Scaffold** Vite React-TS with the scripts above and `base: '/tinyjapanese/'`; add Tailwind 4 via `@tailwindcss/vite`; run `npx shadcn@latest init` (base colour stone, CSS variables on) and `npx shadcn@latest add button`; Vitest with jsdom and `src/test/setup.ts` importing `@testing-library/jest-dom/vitest`. `Home` shows an `h1` "Tiny Japanese", the line "Learn Japanese from zero to N1, at your own pace." and a shadcn `Button` "Start". `CLAUDE.md` records: run `npm run typecheck && npm run lint && npm test && npm run build` before every commit; never merge to `main` without the owner's OK; use shadcn components before writing new ones; credit data sources. `CREDITS.md` lists the five sources with licences and links. `LICENSE`: code © The Tiny Wisdom, all rights reserved; points to the content and font licences. `.gitignore` includes `dist`, `dist-preview`, `fonts-src`.
- [ ] **Step 4: Run** `npm test` → PASS; `npm run typecheck`, `npm run lint`, `npm run build`, `npm run build:preview` all exit 0.
- [ ] **Step 5: CI** `ci.yml`: on push and pull_request, Node 22, `npm ci`, typecheck, lint, test, build. `pages.yml`: on push to `main`, build and deploy `dist` with `actions/deploy-pages`; copy `dist/index.html` to `dist/404.html` so deep links load the app.
- [ ] **Step 6: Preview** serve `dist-preview` with a static server, open it in Playwright, confirm the home page renders with no console errors, and publish it as the owner's private preview artifact.
- [ ] **Step 7: Commit** `git commit -m "Scaffold the app with shadcn, tests, CI and Pages deploy"`.

### Task 2: Installable and offline

**Files:**
- Modify: `vite.config.ts`, `src/App.tsx`
- Create: `src/components/UpdatePrompt.tsx`, `src/components/ui/alert.tsx` (shadcn), `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `playwright.config.ts`, `e2e/offline.spec.ts`
- Test: `src/components/UpdatePrompt.test.tsx`, `e2e/offline.spec.ts`

**Interfaces:**
- Consumes: `App` (Task 1), shadcn `Alert`, `Button`.
- Produces: `UpdatePrompt({ needRefresh: boolean, onReload: () => void, onDismiss: () => void })`, built from shadcn `Alert` and `Button`, mounted once in `App`, fed by `useRegisterSW` from `virtual:pwa-register/react` (not mounted in preview builds).

- [ ] **Step 1: Write the failing test** `UpdatePrompt.test.tsx`: with `needRefresh` false renders nothing; with true renders `role="status"` text "A new version is ready", a button "Reload" that calls `onReload` and a button "Not now" that calls `onDismiss`.
- [ ] **Step 2: Run** `npm test -- UpdatePrompt` → FAIL.
- [ ] **Step 3: Implement** `UpdatePrompt`; add `VitePWA` with `disable: process.env.VITE_PREVIEW === '1'`, `registerType: 'prompt'`, manifest (`name: 'Tiny Japanese'`, `short_name: 'Tiny Japanese'`, `start_url: '/tinyjapanese/'`, `scope: '/tinyjapanese/'`, `display: 'standalone'`, `background_color: '#181716'`, `theme_color: '#181716'`, the three icons), workbox `globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,json}']`, `maximumFileSizeToCacheInBytes: 3_000_000`, `navigateFallback: '/tinyjapanese/index.html'`. Icons: the orange dot from the Wonder header (`#ed733b` circle on `#181716`), generated once with a small script.
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Write e2e** `e2e/offline.spec.ts` → `works offline after the first visit`: serve `dist` with `vite preview` at `/tinyjapanese/`, load the page, wait for `navigator.serviceWorker.ready`, `context.setOffline(true)`, reload, expect the `h1` "Tiny Japanese". `playwright.config.ts` starts `npm run preview -- --port 4173` as `webServer`; run with `--trace off`.
- [ ] **Step 6: Run** `npm run build && npm run e2e` → 1 passed.
- [ ] **Step 7: Preview** rebuild and republish the preview artifact.
- [ ] **Step 8: Commit** `git commit -m "Make the app installable and work offline"`.

### Task 3: Content format and automatic checks

**Files:**
- Create: `src/content/types.ts`, `src/content/check.ts`, `src/content/kana.ts`, `src/content/characters.ts`, `scripts/build-content.ts`, `scripts/stand-ins.ts`, `scripts/content-overrides.json`, `src/content/data/kanji.json`, `src/content/data/words.json`, `src/content/data/examples.json`, `src/content/data/LICENSE` (CC BY-SA 4.0, naming the sources)
- Test: `src/content/check.test.ts`, `src/content/data.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  ```ts
  type JlptLevel = 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  interface KanjiReading { kind: 'on' | 'kun'; kana: string; example: { word: string; reading: string } | null }
  interface KanjiPart { char: string; name: string | null }
  interface Kanji { char: string; level: JlptLevel; meaning: string; readings: KanjiReading[]; parts: KanjiPart[]; grade: number | null; teachable: boolean }
  interface Word { id: string; word: string; reading: string; meaning: string; level: JlptLevel; kanji: string[] }
  interface Example { ja: string; en: string }
  interface Problem { severity: 'error' | 'warning'; code: string; item: string; message: string }
  ```
  `kana.ts`: `toHiragana(s: string): string`. `check.ts`: `soundVariants(kana: string): string[]`; `checkContent(kanji: Kanji[], words: Word[]): Problem[]`. `characters.ts`: `contentCharacters(kanji: Kanji[], words: Word[], examples: Record<string, Example[]>): string` — every distinct character in all text fields, sorted; the font trim in Task 4 uses it.
- Build script: `npx tsx scripts/build-content.ts <path-to-earlier-repo>` reads `src/data/kanji-study.json`, `kanji-radicals.json`, `words.json`, `examples.json` there and writes `src/content/data/*.json`. Kanji level = KANJIDIC JLPT tag, untagged → `N1`. Readings come from `kanji-study.json` (with examples) where present, else from KANJIDIC (on readings in hiragana; kun `あ.う` → `あう`) with `example: null`. `teachable` = every reading has an example. Word `kanji` = its distinct CJK characters. Examples keyed by kanji. `content-overrides.json` holds hand fixes `{ "<char>": Partial<Kanji> }`, applied last.
- Parts: from KRADFILE (`radicals` in `kanji-radicals.json`), named from its `radicalNames`, after replacing KRADFILE's stand-in components with the real part, then deduplicated by char. `scripts/stand-ins.ts` exports `STAND_INS: Record<string, KanjiPart | null>`, copied from the earlier repo's `src/data/kanji-radicals.ts`: 化→亻 person, 个→人 person (roof), 并→丷 eight (horns), 刈→刂 sword, 乞→drop (null), 込→辶 movement, 尚→小 small (top), 忙→忄 heart, 扎→扌 hand, 汁→氵 water, 犯→犭 animal, 艾→艹 grass, 邦→阝 village (right side), 阡→阝 hill (left side), 老→耂 old, 杰→灬 fire, 礼→礻 altar, 疔→疒 sickness, 禹→禸 track, 初→衤 clothing, 買→罒 net, 滴→啇 (no name).
- `soundVariants` rule: return the reading itself, the reading with its first kana voiced (か→が, さ→ざ, た→だ, は→ば and は→ぱ, for each row), and the reading with its last kana replaced by っ when it ends in く, き, つ, ち.
- Checks: `duplicate-kanji`, `duplicate-word`, `bad-level`, `example-missing-kanji` (example word lacks the char), `example-reading-mismatch` (none of `soundVariants(kana)` appears in the example reading), `not-teachable` (N5–N3 kanji with `teachable: false`), `stand-in-part` (a part's char is a key of `STAND_INS`) — all errors; `unknown-kanji-in-word` — warning.

- [ ] **Step 1: Write the failing tests.** `check.test.ts`: `soundVariants('いち')` contains `'いっ'`; `soundVariants('ほん')` contains `'ぼん'` and `'ぽん'`; 一 with reading いち and example 一緒/いっしょ → no problem; 日 with reading にち and example 日本/にほん → `example-reading-mismatch`, and with reading に → none; duplicate chars → `duplicate-kanji`; an N5 kanji with a reading lacking an example → `not-teachable`; a kanji whose parts include 化 → `stand-in-part`; a word containing an unknown kanji → one warning. `data.test.ts`: loads the generated JSON; `checkContent` returns zero errors; kanji count = 2012; N5+N4+N3 count = 612 and all teachable; words count = 5531; parts of 休 include 亻 and not 化; parts of 化 include 亻; parts of 汁 include 氵; no part anywhere is a key of `STAND_INS`.
- [ ] **Step 2: Run** `npm test -- content` → FAIL.
- [ ] **Step 3: Implement** types, `toHiragana`, `soundVariants`, `checkContent`, `contentCharacters`, the stand-in map and the build script; run it against `/home/user/thetinyjapanese`.
- [ ] **Step 4: Run** `npm test -- content`. Real-data errors are expected at first: review each one, fix it in `content-overrides.json` (correct reading or a better example word that exists in `words.json`), rebuild, repeat until zero errors. List every override, with the reason, in the commit message.
- [ ] **Step 5: Run** `npm test`, `npm run build` → PASS, exit 0.
- [ ] **Step 6: Preview** republish the preview artifact.
- [ ] **Step 7: Commit** `git commit -m "Import kanji and word content with automatic checks"`.

### Task 4: Design system: shadcn themed with the Wonder design

**Files:**
- Create: `scripts/build-fonts.py`, `scripts/font-extra-chars.txt`, `src/content/data/charset.txt`, `public/fonts/zen-maru-gothic-500.woff2`, `public/fonts/zen-maru-gothic-700.woff2`, `public/fonts/OFL.txt`, `src/styles/fonts.css`, `src/lib/theme.ts`, `src/components/SiteHeader.tsx`, `src/components/ThemeToggle.tsx`, `src/pages/DesignPreview.tsx`
- Add with the shadcn CLI: `card`, `badge`, `separator`, `progress`, `radio-group`, `label`, `alert-dialog`, `dropdown-menu`, `sonner`
- Modify: `src/index.css` (theme variables), `src/components/ui/button.tsx` (press scale, radii), `index.html`, `src/App.tsx`, `src/pages/Home.tsx`
- Test: `src/styles/contrast.test.ts`, `src/styles/font-coverage.test.ts`, `src/lib/theme.test.ts`, `src/components/ui/button.test.tsx`

**Interfaces:**
- Consumes: `contentCharacters` (Task 3).
- Produces:
  - shadcn theme variables in `src/index.css` on `:root` (light) and `.dark`, mapped from the Wonder export below; plus two app variables `--correct` and `--incorrect`, exposed through `@theme inline` as `text-correct`, `bg-correct`, `text-incorrect`, `bg-incorrect`. `--font-sans: 'Nunito Variable', system-ui, sans-serif`; `--font-jp: 'Zen Maru Gothic', 'Hiragino Maru Gothic ProN', 'Hiragino Sans', 'Yu Gothic', sans-serif` (utility `font-jp`); `--radius: 0.75rem` (cards 12px; panels use `rounded-[20px]`, the hero `rounded-[32px]`).
  - `type ThemeChoice = 'dark' | 'light' | 'system'`; `resolveTheme(choice: ThemeChoice, prefersDark: boolean): 'dark' | 'light'`; `applyTheme(choice: ThemeChoice): void` (toggles the `dark` class on `<html>`, suppressing transitions for one frame).
  - `SiteHeader()` with links Learn, Diary, Progress, About and a `ThemeToggle` (shadcn `DropdownMenu`: Dark, Light, Match device).
- Wonder colours mapped to shadcn names. In shadcn, `primary` is the main filled colour and `accent` is the soft hover background, so Wonder's orange becomes `primary`:

| shadcn variable | Wonder role | Light | Dark |
| --- | --- | --- | --- |
| `--background` | bg | `#efeeeb` | `#181716` |
| `--foreground`, `--card-foreground`, `--popover-foreground`, `--secondary-foreground`, `--accent-foreground` | fg | `#1a1a1a` | `#edece8` |
| `--card`, `--popover` | card | `#f6f6f3` | `#201f1d` |
| `--secondary`, `--accent` | secondary | `#e3e2dd` | `#2b2927` |
| `--muted` | muted | `#deddd8` | `#2b2927` |
| `--muted-foreground` | muted-fg | `#6b6b6b` | `#aba8a0` |
| `--border`, `--input` | border | `#d9d8d3` | `#363330` |
| `--primary`, `--ring` | accent (orange) | `#eb692d` | `#ed733b` |
| `--primary-foreground` | text on orange | `#1a1a1a` | `#181716` |
| `--destructive` | incorrect | `#a13f12` | `#f08a5d` |
| `--correct` | correct | `#1d7247` | `#4fb37f` (proposed; Wonder has no dark value) |
| `--incorrect` | incorrect | `#a13f12` | `#f08a5d` (proposed; Wonder has no dark value) |

  Light `--primary-foreground` is ink, not stone: stone on orange measures 2.75:1. In the light theme orange is a fill or text 24px and larger, never small text (2.75:1 on the background).

- [ ] **Step 1: Trim the font.** `scripts/build-fonts.py` downloads `ZenMaruGothic-Medium.ttf` and `ZenMaruGothic-Bold.ttf` from `https://raw.githubusercontent.com/google/fonts/main/ofl/zenmarugothic/` into the gitignored `fonts-src/`; writes `src/content/data/charset.txt` = `contentCharacters(...)` (via `npx tsx`) plus `scripts/font-extra-chars.txt` (hiragana U+3041–U+3096, katakana U+30A1–U+30FA, ー, 、。「」『』・〜, full-width ０–９ Ａ–Ｚ ａ–ｚ, printable ASCII); runs `pyftsubset --flavor=woff2 --layout-features='*' --text-file=charset.txt` for each weight into `public/fonts/zen-maru-gothic-{500,700}.woff2`; exits non-zero listing any charset character the font lacks. Expected size about 490 KB per weight (measured: 2,611 characters → 485 KB Medium, 492 KB Bold). Copy the font's `OFL.txt`. The woff2 files are committed; CI does not rebuild them.
- [ ] **Step 2: Write the failing tests.** `font-coverage.test.ts`: every character `contentCharacters` returns for the committed JSON is in `charset.txt` (failure message: "Content changed: run python3 scripts/build-fonts.py"); `fonts.css` has no `unicode-range`. `contrast.test.ts` parses `src/index.css` and asserts ratio ≥ 4.5 in each theme for foreground/background, foreground/card, muted-foreground/background, muted-foreground/card, primary-foreground/primary, correct/background, incorrect/background, correct/card, incorrect/card. `theme.test.ts`: `resolveTheme('system', true) === 'dark'`, `resolveTheme('system', false) === 'light'`, `resolveTheme('light', true) === 'light'`; `applyTheme('dark')` adds the `dark` class to `document.documentElement`. `button.test.tsx`: renders a native `<button>`; its classes include `enabled:active:scale-[0.96]`; a `disabled` button is not scaled.
- [ ] **Step 3: Run** `npm test` → FAIL.
- [ ] **Step 4: Implement.** Theme variables; `fonts.css` with `@font-face` for Zen Maru Gothic weights 500 and 700 (`font-display: swap`, no `unicode-range`, `src: url('/tinyjapanese/fonts/zen-maru-gothic-<w>.woff2')`) and Nunito from `@fontsource-variable/nunito` (latin); both Zen Maru Gothic files preloaded with `<link rel="preload" as="font" type="font/woff2" crossorigin>`; an inline script in `index.html` that reads `tj.progress` → `settings.theme` (default `'dark'`) and sets the `dark` class before first paint. Edit shadcn `button.tsx`: press scale 0.96 over 150ms ease-out via `enabled:active:scale-[0.96]`, transition limited to `scale, background-color, color`, a `static` variant flag that turns the scale off. Add the shadcn components listed above. `DesignPreview` at `/design` shows every colour, the type scale (Latin and Japanese), and each added component in its states. Home adopts the Wonder hero: こつこつ · little by little, the headline, a placeholder card.
- [ ] **Step 5: Run** `npm test` → PASS. If a contrast pair fails, report the pair and ratio to the owner instead of changing the colour.
- [ ] **Step 6: Look.** On a throttled first load, Japanese text swaps to Zen Maru Gothic once for the whole page, never character by character. Screenshot `/design` and `/` in dark and light at 390px and 1280px (deviceScaleFactor 2) and share them with the owner.
- [ ] **Step 7: Preview** republish the preview artifact.
- [ ] **Step 8: Commit** `git commit -m "Add the design system: shadcn themed with the Wonder design"`.

### Task 5: Learner progress on the device, with backup and restore

**Files:**
- Create: `src/lib/progress/types.ts`, `src/lib/progress/store.ts`, `src/lib/progress/backup.ts`, `src/lib/progress/useProgress.ts`, `src/pages/Settings.tsx`
- Modify: `src/App.tsx`, `src/components/SiteHeader.tsx`
- Test: `src/lib/progress/store.test.ts`, `src/lib/progress/backup.test.ts`, `src/pages/Settings.test.tsx`

**Interfaces:**
- Consumes: `ThemeChoice`, `applyTheme` (Task 4); shadcn `Card`, `RadioGroup`, `Label`, `Button`, `AlertDialog`, `Alert`.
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

- [ ] **Step 1: Write the failing tests.** `store.test.ts`: empty storage → `'empty'`; save/load round trip equals; garbage string → `'corrupt'` and a `tj.progress.corrupt-*` key holds the original text; `{version: 2}` → `'corrupt'` with the raw kept; one invalid item among valid ones is dropped and the rest kept; a storage whose `getItem` throws → `'unavailable'`; a storage whose `setItem` throws `QuotaExceededError` → `saveProgress` returns false. `backup.test.ts`: export then import returns equal progress; `'{'` → `not-json`; `{"app":"other"}` → `wrong-app`; `version: 2` → `newer-version`; right `app` but `progress.items` a string → `invalid`. `Settings.test.tsx`: shows "Back up progress" and "Restore from a file"; restoring a bad file shows the reason and leaves progress unchanged; when `saved` is false, shows "Progress can't be saved in this browser".
- [ ] **Step 2: Run** `npm test -- progress Settings` → FAIL.
- [ ] **Step 3: Implement** the modules. `Settings` at `/settings`: theme as a `RadioGroup` (Dark, Light, Match device); "Back up progress" downloads `tinyjapanese-backup-YYYY-MM-DD.json`; "Restore from a file" opens an `AlertDialog` titled "Replace your current progress with this backup?" with "Replace progress" and "Cancel". Reason copy: not-json and wrong-app "This file isn't a Tiny Japanese backup.", newer-version "This backup comes from a newer version. Reload the app and try again.", invalid "This backup is damaged and can't be restored."
- [ ] **Step 4: Run** `npm test` → PASS.
- [ ] **Step 5: Preview** republish the preview artifact.
- [ ] **Step 6: Commit** `git commit -m "Save progress on the device, with backup and restore"`.

### Task 6: Phase 0 wrap-up

- [ ] **Step 1:** Run `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e` → all pass.
- [ ] **Step 2:** Push `claude/phase-0-foundations`; republish the preview; mark P0-4 to P0-7 Done in the roadmap doc.
- [ ] **Step 3:** Merge to `main` only after the owner says so.
