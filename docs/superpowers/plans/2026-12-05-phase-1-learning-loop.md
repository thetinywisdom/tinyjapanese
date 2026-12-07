# Phase 1: Learning loop — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A learner can learn, practise and review all 79 N5 kanji and the 95 N5 words written with them, offline, at their own pace.

**What a learner gets, task by task:**

| Task | The learner can… |
| --- | --- |
| 1 | (nothing visible) every N5 kanji has its teaching order, example-word meanings and the exact part of each example word to highlight |
| 2 | (nothing visible) type a reading in romaji or kana and have it judged fairly, and get four fair meaning choices |
| 3 | (nothing visible) have each kanji come back for review when it's due, with no backlog |
| 4 | open Home, learn 5 kanji with teach cards, practise them, see "how it works" on a wrong answer, and choose Learn 5 more or Done |
| 5 | do review rounds of up to 10, most at risk first |
| 6 | see Progress (N5 grid) and About (credits); a page that fails to load after an update offers Reload |
| 7 | use it on the live site after the owner's OK |

**Architecture:** The content build writes one small file, `src/content/data/course-n5.json`, holding everything Phase 1 shows (ordered kanji, taught words, covered words, sentences, highlight spans). The app never imports the full `kanji.json`/`words.json`. Pure functions in `src/learn/` judge answers, build questions, schedule reviews and count progress; React pages in `src/pages/` drive lessons and rounds and save through the Phase 0 progress store (format version 1 is unchanged: `ItemProgress` fields are reused).

**Tech Stack:** As Phase 0 (Vite 8, React 19, TypeScript 7, Tailwind 4, shadcn, react-router 8, vitest 5, Playwright 1.63.0) plus `wanakana@5.3.1` (MIT) for romaji→kana.

**Spec:** `docs/superpowers/specs/2026-12-05-phase-1-learning-loop-design.md` (approved by the owner, with the mockups at https://claude.ai/artifact/TFwAbExFQkK6Gzj1TkTonB). Product design: `docs/superpowers/specs/2026-12-05-tinyjapanese-design.md`.

## Global Constraints

- Every item is taught before it is ever asked.
- No count of reviews owed, anywhere. No daily cap, streak, timer, score, red colour, cross icon or sound.
- A lesson is always 5 items (fewer only when fewer remain): ready words first, kanji fill the rest.
- A review round is up to 10 items, lowest predicted memory first.
- Reading answers are typed (romaji shown as kana as you type, or a Japanese keyboard); meanings are picked from four.
- Ready means predicted memory below 90%. Gaps follow the ladder 1, 3, 7, 16, 35, 75, 160 days.
- Progress grid states: not started; learning (gap under 21 days); well known (21 days or more).
- Stored format stays `version: 1`; items are `kanji:<char>` and `word:<id>`.
- UI from shadcn components; check each new component's `cn` import points at `@/lib/utils`. Pipe `yes n` into `npx shadcn add` so it never overwrites `button.tsx`.
- Before every commit: `npm run typecheck && npm run lint && npm test && npm run build`.
- Motion: only the 0.96 button press and existing transitions; respect reduced motion. Japanese text in `lang="ja"` (Zen Maru Gothic).
- Light-theme orange is never used for small text; focus rings stay solid (`ring-ring`, `outline-ring`).
- Never merge to `main` without the owner's OK. Each task ends with a republished preview (slug `f472bd52-4dbe-4a8d-bd1e-7e55faa1b8ad`) when the UI changed.

**Exact copy** (from the spec and mockups):

| Where | Text |
| --- | --- |
| Home, learn card | "Learn new" · "Your next 5 kanji" (or "Your next 3 kanji and 2 words") · button "Start lesson" |
| Home, nothing left | "You've learned every N5 kanji and word. N4 is coming." |
| Home, review card | "Review" · "Some kanji are ready to review" + button "Start a round" · or "Nothing to review right now" (no button) |
| Home, kana note | "Can't read kana yet? Kana lessons are coming next." |
| Progress lines | "23 of 79 N5 kanji learned" · "40 of 95 words you can read" |
| Teach card button | "Next"; on the last card "Practise these 5" (the real count) |
| Reading question | "Type the reading of the highlighted part" · hint "Type in romaji: ni becomes に. A Japanese keyboard works too." · button "Check" |
| Meaning question | "What does it mean?" |
| Another reading | "That's a reading of 日 too. In this word it's にち." |
| Wrong panel | "Here's how it works" · "You typed きょう. It's きゅう." · near miss adds "Close!" before it · "This one comes back later in this practice." · button "Continue" |
| Sound note | "In 出発 it's said しゅっ." (when the accepted sound differs from the stored reading) |
| Lesson end | "You learned 5 kanji" / "You learned 3 kanji and 2 words" · "They'll come back for review when they're due." · "Learn 5 more" · "Done for today" |
| Round end | "Round done" · "Another round" (only if more are ready) · "Done" |
| Nothing to review (direct link) | "Nothing to review right now. Come back later, or learn something new." |
| Load error | "This page didn't load" · "A newer version of Tiny Japanese is probably ready." · button "Reload" |

## Review Focus

1. **Phone keyboards:** "Ni", "NICHI", " nichi ", "にち", "ニチ" and an autocorrected capital first letter are all the same answer as にち; a reading typed with a Japanese IME is never converted twice.
2. **Leaving mid-lesson** (closing the tab, Back, tapping Home in the header): nothing is half-learned, nothing crashes, and the next "Start lesson" offers the same items again.
3. **Back after a long break:** 60 items all overdue by 90 days still give a round of exactly 10, most at risk first, and Home shows no number.
4. **Nothing left or nothing ready:** every item learned, or nothing ready, never shows an empty lesson or round; a direct link to `/review` with nothing ready shows the "Nothing to review" line.
5. **Double submit:** pressing Enter twice, or Check then Enter, answers a question once; the second press never skips or judges the next question.

Each line has its test in the task that owns the code: 1 → Task 2, 2 → Task 4, 3 → Task 3, 4 → Tasks 4 and 5, 5 → Task 4.

---

### Task 1: N5 course content

**Files:**
- Modify: `src/content/types.ts`, `scripts/build-content.ts`, `src/content/check.ts`, `scripts/content-overrides.json` (if any alignment needs a fix)
- Create: `src/content/align.ts`, `src/content/course.ts`, `src/content/data/course-n5.json`
- Test: `src/content/align.test.ts`, `src/content/course.test.ts`, `src/content/check.test.ts`

**Interfaces:**
- Consumes: `soundVariants(kana)` (check.ts), `toHiragana`, `kanjiIn` (kana.ts), existing `Kanji`, `Word`, `Example`.
- Produces:
  - `KanjiReading.example` becomes `{ word: string; reading: string; meaning: string | null } | null`.
  - `interface Highlight { start: number; end: number; sound: string }` — `start`/`end` index the example word's characters (end exclusive); `sound` is the hiragana said for that span.
  - `interface CourseKanji extends Kanji { highlights: (Highlight | null)[] }` — one per reading, same order.
  - `interface Course { level: 'N5'; kanji: CourseKanji[]; words: Word[]; covered: Record<string, string>; examples: Record<string, Example[]> }` — `kanji` in teaching order; `words` the taught words (23); `covered` maps word id → the kanji char that teaches it (72); `examples` the sentences for these kanji.
  - `alignReading(word: string, reading: string, readingsOf: (kanji: string) => string[]): string[] | null` in `src/content/align.ts`.
  - `course` (default export of `src/content/course.ts`), typed `Course`, importing `course-n5.json`.

- [ ] **Step 1: Write the failing tests**

`align.test.ts` (readingsOf returns each kanji's readings from `kanji.json`, all kun prefixes included):
```ts
expect(alignReading('日曜日', 'にちようび', readingsOf)).toEqual(['にち', 'よう', 'び'])
expect(alignReading('出発', 'しゅっぱつ', readingsOf)).toEqual(['しゅっ', 'ぱつ'])
expect(alignReading('休む', 'やすむ', readingsOf)).toEqual(['やす', 'む'])
expect(alignReading('一つ', 'ひとつ', readingsOf)).toEqual(['ひと', 'つ'])
expect(alignReading('三人', 'さんにん', readingsOf)).toEqual(['さん', 'にん'])
expect(alignReading('日', 'ひ', readingsOf)).toEqual(['ひ'])
expect(alignReading('休む', 'たべる', readingsOf)).toBeNull()
```
`course.test.ts`:
- 79 kanji, all `level: 'N5'`, first 13 are `一二三四五六七八九十百千万` in that order, no duplicates.
- every reading of every course kanji has an example with a non-null `meaning` and a non-null highlight.
- 日's highlights: にち → `{ start: 0, end: 1, sound: 'にち' }`, び → `{ start: 2, end: 3, sound: 'び' }`; 休's やすむ → `{ start: 0, end: 2, sound: 'やすむ' }`; 出's しゅつ → `sound: 'しゅっ'`.
- `words.length === 23`, `Object.keys(covered).length === 72`, words + covered = 95 distinct ids, every word's kanji are course kanji, no word is written only in kana, `covered` contains 上 → '上' and 休む's id → '休'.
- `examples['日']` is the two sentences from `examples.json`.
`check.test.ts`: an N5 kanji whose reading example has `meaning: null` is an error `missing-example-meaning`.

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run src/content`
Expected: FAIL — `align` and `course` modules missing, `missing-example-meaning` not reported.

- [ ] **Step 3: Implement `alignReading` in `src/content/align.ts`**

Depth-first match over the word's characters: a kana character must equal the next reading character (both via `toHiragana`); a kanji tries each candidate from `readingsOf(kanji)` expanded with `soundVariants`, longest first, and recurses. Return the per-character segments of the first full match, else `null`. A kanji with no known readings tries 1–4 characters.

- [ ] **Step 4: Get the example-word meanings (needs network)**

`ftp.edrdg.org` is blocked by this environment's network rules. Ask the owner to allow it (environment update), then download `http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz` to `fonts-src/JMdict_e.gz` (git-ignored folder, cached like the fonts). Read the whole file before using it.

- [ ] **Step 5: Extend `scripts/build-content.ts`**

- New optional third argument: path to `JMdict_e.gz`. Example meaning = the `words.json` meaning when the word is there, else the first three English glosses of the JMdict entry whose kanji form and reading both match, joined with "; ". Without the file, meanings missing from `words.json` stay `null` (and the check fails for N5).
- Teaching order: the 13 numbers above, then by grade, then fewer parts (ignoring parts that aren't kanji items), then Unicode order.
- Highlights: align each example; the highlight is the occurrence of the kanji whose segment is in `soundVariants(reading)` (or, for a kun reading with okurigana, whose segment plus the following kana equals the reading); `sound` is that segment plus any okurigana covered.
- Covered words: an N5 word written only with N5 kanji is covered by kanji K when `word === K` and K's meaning shares a word with it, or when it is the example word of one of K's readings. Taught words: the rest, kana-only words excluded.
- Write `course-n5.json` with `writeLines`. Run: `npx tsx scripts/build-content.ts /home/user/thetinyjapanese fonts-src/JMdict_e.gz`.
- Add the `missing-example-meaning` rule to `checkContent` for teach-first levels.

- [ ] **Step 6: Create `src/content/course.ts`** exporting the typed course.

- [ ] **Step 7: Run tests, font build check and full suite**

Run: `npx vitest run src/content && python3 scripts/build-fonts.py && npm test`
Expected: PASS; the font build reports no missing characters (meanings are English, so the font should be unchanged).

- [ ] **Step 8: Commit**

```bash
git add src/content scripts docs
git commit -m "feat(content): N5 course file with order, example meanings and highlights"
```

### Task 2: Judging answers and building questions

**Files:**
- Create: `src/learn/answers.ts`, `src/learn/questions.ts`, `src/learn/random.ts`
- Test: `src/learn/answers.test.ts`, `src/learn/questions.test.ts`
- Modify: `package.json` (add `wanakana@5.3.1` exactly)

**Interfaces:**
- Consumes: `Course`, `CourseKanji`, `Highlight` (Task 1); `toHiragana`.
- Produces:
  - `toAnswerKana(typed: string): string` — trims, `wanakana.toKana`, `toHiragana`.
  - `type Verdict = { kind: 'right'; sound: string } | { kind: 'other-reading'; expected: string } | { kind: 'close'; expected: string } | { kind: 'wrong'; expected: string }`
  - `type ReadingQuestion = { type: 'reading'; itemId: string; kanji: string; word: string; wordReading: string; wordMeaning: string; highlight: Highlight; accepted: string[]; others: string[] }`
  - `type WordReadingQuestion = { type: 'word-reading'; itemId: string; word: string; accepted: string[]; meaning: string }`
  - `type MeaningQuestion = { type: 'meaning'; itemId: string; prompt: string; choices: string[]; answer: string }`
  - `type Question = ReadingQuestion | WordReadingQuestion | MeaningQuestion`
  - `judgeReading(typed: string, q: ReadingQuestion | WordReadingQuestion): Verdict`
  - `readingQuestions(k: CourseKanji): ReadingQuestion[]` — one per reading; `accepted` = the highlight's `sound` and the stored reading, plus every reading of the kanji when the example word is the kanji alone; `others` = the kanji's other readings and their sound variants.
  - `meaningQuestion(itemId: string, prompt: string, answer: string, pool: string[], rng: Rng): MeaningQuestion`
  - `wordQuestions(w: Word, pool: string[], rng: Rng): Question[]`
  - `type Rng = () => number`; `seeded(seed: number): Rng`; `shuffle<T>(xs: T[], rng: Rng): T[]` in `random.ts`.

- [ ] **Step 1: Write the failing tests** (`answers.test.ts`, using 日's にち question built from the course)

```ts
for (const typed of ['nichi', 'Nichi', 'NICHI', ' nichi ', 'にち', 'ニチ']) expect(judgeReading(typed, q).kind).toBe('right')
expect(judgeReading('hi', q)).toEqual({ kind: 'other-reading', expected: 'にち' })
expect(judgeReading('nitchi', q)).toEqual({ kind: 'close', expected: 'にち' })
expect(judgeReading('getsu', q)).toEqual({ kind: 'wrong', expected: 'にち' })
expect(judgeReading('', q).kind).toBe('wrong')
// 出発: both the sound and the stored reading are right
expect(judgeReading('shu', shutsuQ).kind).toBe('close'); expect(judgeReading('shuxtu', shutsuQ).kind).toBe('right'); expect(judgeReading('shutsu', shutsuQ).kind).toBe('right')
// 十 alone: any of its readings is right
expect(judgeReading('juu', tooQ).kind).toBe('right')
// trailing n
expect(judgeReading('nin', ninQ).kind).toBe('right')
```
`questions.test.ts`: 日 gives 3 reading questions with highlights as in Task 1; a meaning question has 4 distinct choices including the answer, and no two choices share a word (split on `;` and `,`, trimmed, lowercased) — run it for every course kanji with `seeded(1)`; the same seed gives the same choices.

- [ ] **Step 2: Run and see them fail**

Run: `npx vitest run src/learn`
Expected: FAIL — modules missing.

- [ ] **Step 3: Implement** `answers.ts`, `questions.ts`, `random.ts` to the signatures. Close = not right, not another reading, and kana edit distance exactly 1 with the expected answer at least 2 kana long. `expected` is always the highlight's `sound` (for a word question, its reading).

- [ ] **Step 4: Run and see them pass, then the full suite**

Run: `npx vitest run src/learn && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json src/learn
git commit -m "feat(learn): judge typed readings and build fair questions"
```

### Task 3: Scheduling and progress counts

**Files:**
- Create: `src/learn/schedule.ts`, `src/learn/lesson.ts`, `src/learn/counts.ts`
- Modify: `src/lib/progress/store.ts` (newer-version guard)
- Test: `src/learn/schedule.test.ts`, `src/learn/lesson.test.ts`, `src/learn/counts.test.ts`, `src/lib/progress/store.test.ts`

**Interfaces:**
- Consumes: `ItemProgress`, `Progress` (Phase 0); `Course` (Task 1); `Question`, `readingQuestions`, `meaningQuestion`, `wordQuestions`, `Rng`, `shuffle` (Task 2).
- Produces:
  - `LADDER = [1, 3, 7, 16, 35, 75, 160]` (days); `DAY = 86_400_000`.
  - `learnItem(id: string, now: number): ItemProgress` — streak 0, intervalDays 1, dueAt now + 1 day, lapses 0, lastReviewedAt null.
  - `recall(item: ItemProgress, now: number): number` — `0.9 ** (elapsedDays / intervalDays)`, elapsed from `lastReviewedAt ?? learnedAt`.
  - `isReady(item, now): boolean` — `recall < 0.9`.
  - `reviewItem(item: ItemProgress, firstTryRight: boolean, now: number): ItemProgress` — right: streak + 1 (capped at the ladder's end); wrong: streak − 2 (not below 0), lapses + 1; then intervalDays = `LADDER[streak]`, dueAt = now + interval, lastReviewedAt = now.
  - `pickRound(items: ItemProgress[], now: number, size = 10): ItemProgress[]` — ready items, lowest recall first.
  - `itemState(item: ItemProgress | undefined): 'new' | 'learning' | 'known'`.
  - `type LessonItem = { kind: 'kanji'; id: string; kanji: CourseKanji } | { kind: 'word'; id: string; word: Word }`
  - `nextLesson(course: Course, progress: Progress, size = 5): LessonItem[]`
  - `lessonQuestions(items: LessonItem[], course: Course, rng: Rng): Question[]` — every reading + the meaning per kanji; reading + meaning per word; shuffled.
  - `reviewQuestions(item: LessonItem, progress: ItemProgress, course: Course, rng: Rng): Question[]` — meaning + the reading at index `(streak + lapses) % readings.length` (a word: reading + meaning).
  - `counts(course: Course, progress: Progress): { kanjiLearned: number; kanjiTotal: number; wordsKnown: number; wordsTotal: number }` — ids not in the course are ignored.

- [ ] **Step 1: Write the failing tests**

- `schedule.test.ts`: a just-learned item isn't ready; it is ready 1 day + 1 ms later; right answers walk 1→3→7→16→35; a wrong answer at 16 drops to 3 and adds a lapse; `itemState` is 'learning' at 16 and 'known' at 35.
- Review Focus 3: 60 items learned 100 days ago with mixed gaps → `pickRound(items, now)` has length 10, sorted by `recall` ascending, and includes the item with the lowest recall.
- `lesson.test.ts`: a fresh progress gives `一 二 三 四 五`; with all kanji of 一人 learned (一, 人), the next lesson starts with 一人 and fills 4 kanji; with every item learned it's `[]`; lesson questions for 日 alone are 4 (3 readings + meaning); review questions rotate readings across reviews.
- `counts.test.ts`: fresh → `{ 0, 79, 0, 95 }`; learning 上 counts 1 kanji and as many words as `covered` maps to '上'; an unknown id `kanji:龍` changes nothing.
- `store.test.ts`: `saveProgress` returns false and leaves storage alone when the stored document has `version: 2`.

- [ ] **Step 2: Run and see them fail**

Run: `npx vitest run src/learn src/lib/progress`
Expected: FAIL.

- [ ] **Step 3: Implement** the three modules and the guard (read the stored text first; refuse when it parses to an object with a numeric `version` above 1).

- [ ] **Step 4: Run and see them pass, then the full suite**

Run: `npx vitest run src/learn src/lib/progress && npm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/learn src/lib/progress
git commit -m "feat(learn): review schedule, lessons and progress counts"
```

### Task 4: Home and the lesson

**Files:**
- Create: `src/pages/Lesson.tsx`, `src/components/learn/TeachCard.tsx`, `src/components/learn/WordCard.tsx`, `src/components/learn/ReadingQuestionView.tsx`, `src/components/learn/MeaningQuestionView.tsx`, `src/components/learn/HowItWorks.tsx`, `src/components/learn/Practice.tsx`, `src/components/learn/Highlighted.tsx`
- Modify: `src/pages/Home.tsx`, `src/App.tsx` (`/learn` → `Lesson`), `src/components/SiteHeader.tsx` if the nav needs it
- Test: `src/pages/Home.test.tsx`, `src/pages/Lesson.test.tsx`, `src/components/learn/Practice.test.tsx`

**Interfaces:**
- Consumes: `course`; `nextLesson`, `lessonQuestions`, `learnItem`, `pickRound`, `counts` (Task 3); `judgeReading`, `toAnswerKana`, `Question`, `seeded` (Task 2); `useProgress` (Phase 0).
- Produces:
  - `Practice({ questions, onFinish }: { questions: Question[]; onFinish: (firstTry: Record<string, boolean>) => void })` — runs a queue: right → next; other reading → note, same question; close/wrong → `HowItWorks` then the question moves to the end. `firstTry[itemId]` is false if any of that item's questions was missed.
  - `Highlighted({ word, highlight })` — the word with the highlighted span in `<mark>`.
  - Route `/learn`.

Layout follows mockup screens 1–6: shadcn Card for cards, Button for actions, the progress meter as shadcn Progress. Practice choices are buttons in a `role="radiogroup"`-free list (each a Button, variant `outline`); the chosen right one shows a `--correct` border and the word "Right". The reading input: `lang="ja"`, `autoComplete="off"`, `autoCapitalize="none"`, `autoCorrect="off"`, `spellCheck={false}`, `enterKeyHint="done"`, value shown through `wanakana.toKana(raw, { IMEMode: true })`.

- [ ] **Step 1: Write the failing tests**

- `Home.test.tsx`: fresh progress shows "Learn new", "Your next 5 kanji", the five characters 一二三四五, "Start lesson", "Nothing to review right now", "0 of 79 N5 kanji learned", the kana note; with one ready item shows "Some kanji are ready to review" and "Start a round" and no digit inside the review card; with everything learned shows "You've learned every N5 kanji and word. N4 is coming." and no Start lesson button. Keep the existing "small orange text" test passing or delete it with the hero if the hero goes.
- `Practice.test.tsx` (questions for 日 with `seeded(1)`): typing `ni` shows に in the input; answering `hi` shows "That's a reading of 日 too. In this word it's にち." and keeps the question; answering wrong shows "Here's how it works", "You typed", and after Continue the question reappears last; Review Focus 5: pressing Enter twice on a right answer advances exactly one question; `onFinish` gets `{ 'kanji:日': false }` after a miss.
- `Lesson.test.tsx`: going through 5 teach cards (the last button reads "Practise these 5"), answering every question right finishes with "You learned 5 kanji", "Learn 5 more", "Done for today", and storage now holds 5 items with `intervalDays: 1`; Review Focus 2: unmounting during practice leaves storage with no items, and mounting again offers the same 5.

- [ ] **Step 2: Run and see them fail**

Run: `npx vitest run src/pages src/components/learn`
Expected: FAIL.

- [ ] **Step 3: Build** the components and pages to the mockups. Items are saved only when the lesson finishes (`update` adds `learnItem` for each). "Learn 5 more" starts the next lesson in place; "Done for today" goes Home.

- [ ] **Step 4: Run and see them pass, then all checks**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all PASS.

- [ ] **Step 5: Look and preview**

Build the preview, screenshot Home, a teach card, a reading question, the wrong panel and the lesson end at 390 and 1280 px in dark and light, compare with the mockups, check for console errors and sideways scrolling, and republish the preview.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: home and lessons — teach, practise, how it works"
```

### Task 5: Review rounds

**Files:**
- Create: `src/pages/Review.tsx`
- Modify: `src/App.tsx` (`/review`), `src/pages/Home.tsx` (Start a round links to `/review`)
- Test: `src/pages/Review.test.tsx`

**Interfaces:**
- Consumes: `Practice`; `pickRound`, `reviewQuestions`, `reviewItem`, `isReady` (Task 3); `useProgress`.
- Produces: route `/review`.

- [ ] **Step 1: Write the failing tests**

- 12 ready items → the round asks about 10 items; answering all right updates those 10 with intervalDays 3 and leaves 2 untouched; "Round done" then shows "Another round"; the second round has 2 items and ends with "Done" only.
- An item with a miss gets `reviewItem(…, false, …)` (lapses + 1).
- Each finished item is saved as soon as its questions are done (storage changes before the round ends).
- Review Focus 4: nothing ready → "Nothing to review right now. Come back later, or learn something new." with a link to `/learn`.

- [ ] **Step 2: Run and see them fail**

Run: `npx vitest run src/pages/Review.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Build** `Review.tsx`. `Practice` gets an optional `onItemDone(itemId, firstTry)` called when an item's last question is answered right; Review saves there.

- [ ] **Step 4: Run and see them pass, then all checks**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all PASS.

- [ ] **Step 5: Preview** — screenshot a round and the round end, republish.

- [ ] **Step 6: Commit**

```bash
git add src
git commit -m "feat: review rounds, most at risk first"
```

### Task 6: Progress, About, load errors, CI actions

**Files:**
- Create: `src/pages/Progress.tsx`, `src/pages/About.tsx`, `src/components/RouteErrorBoundary.tsx`
- Modify: `src/App.tsx` (routes; `Lesson`, `Review`, `Progress`, `About` lazy-loaded inside `Suspense` and `RouteErrorBoundary`), `.github/workflows/ci.yml`, `.github/workflows/pages.yml`, `CREDITS.md` if wording changes
- Test: `src/pages/Progress.test.tsx`, `src/pages/About.test.tsx`, `src/components/RouteErrorBoundary.test.tsx`

**Interfaces:**
- Consumes: `counts`, `itemState` (Task 3); `course`.
- Produces: routes `/progress`, `/about`; `RouteErrorBoundary({ children })`.

- [ ] **Step 1: Write the failing tests**

- Progress: "23 of 79 N5 kanji learned" and "40 of 95 words you can read" for a fixture progress; 79 grid cells; each cell's accessible name is the kanji plus its state ("日, well known"); states use text in a legend, not colour alone.
- About: names JMdict, KANJIDIC2, KRADFILE, the Tanaka Corpus (EDRDG, CC BY-SA 4.0), KanjiVG (CC BY-SA 3.0), Zen Maru Gothic and Nunito (SIL OFL 1.1), each with a link.
- RouteErrorBoundary: a child that throws shows "This page didn't load", "A newer version of Tiny Japanese is probably ready." and a "Reload" button that calls `location.reload`.

- [ ] **Step 2: Run and see them fail**

Run: `npx vitest run src/pages/Progress.test.tsx src/pages/About.test.tsx src/components/RouteErrorBoundary.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Build** them. Bump each GitHub Action to its newest major that runs on Node 24 (find the tags with `git ls-remote --tags https://github.com/actions/<name>`); if a newer major can't be confirmed, keep it and ledger a ruling.

- [ ] **Step 4: Run and see them pass, then all checks**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all PASS.

- [ ] **Step 5: Preview** — screenshot Progress and About, republish.

- [ ] **Step 6: Commit**

```bash
git add src .github CREDITS.md
git commit -m "feat: progress grid, about and credits, reload on load errors"
```

### Task 7: Browser test and wrap-up

**Files:**
- Create: `e2e/lesson.spec.ts`

- [ ] **Step 1: Write the browser test**: open the app, Start lesson, step through 5 teach cards, answer every question right (answers taken from `course-n5.json`'s highlights and meanings), see "You learned 5 kanji", reload, see "5 of 79 N5 kanji learned"; then go offline, reload, and Home still shows it.

- [ ] **Step 2: Run it** — `npm run build && npm run e2e`. Expected: both browser tests pass.

- [ ] **Step 3: Final checks** — `npm run typecheck && npm run lint && npm test && npm run build && npm run e2e`, all pass.

- [ ] **Step 4: Push** `claude/phase-1-learning-loop`, republish the preview, mark P1-1 to P1-7 Done in the roadmap doc.

- [ ] **Step 5:** Merge to `main` (and so go live) only after the owner says so.
