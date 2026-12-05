# Tiny Japanese: product design

Date: 2026-12-05

## Intent

A free tool that takes anyone from zero to N1, at their own pace. A complete beginner who can't read kana, an N4 learner and an N3 learner aiming for N1 all use the same tool. It starts where they are and teaches them what comes next.

### Why

The earlier site (thetinyjapanese) helped people remember what they already knew, but it couldn't help them level up:

- It tested first and taught second. You learned something new by getting it wrong, which is demotivating.
- Nothing took a learner from one level to the next. Picking N3 gave random N3 quizzes.
- It recorded answers but never used them to decide what to review.

Paid alternatives such as WaniKani also get pace wrong. They cap how much you can learn when you want more, and bury you in reviews after a missed day when you want less.

## Principles

1. **Teach before testing.** Every kanji, word, verb form and grammar pattern is shown and explained before it is ever asked.
2. **A wrong answer teaches.** It shows how it works, never a red cross.
3. **You set the pace.** Learn 5, then 5 more, or stop. No daily cap.
4. **No backlog.** Reviews come in short rounds, the items most likely to be forgotten first. There is never a pile of reviews, and a break is never held against you.
5. **Start anywhere.** A placement test, or pick your level yourself.
6. **Progress means distance to your next level**, never what you owe.
7. **Keep it simple.** No memory stories, no gamification.
8. **Free, no account.** Progress stays on the learner's device, with backup and restore.

## Scope

| Area | Range | Content available | Content to make |
| --- | --- | --- | --- |
| Kana | Hiragana, katakana | None | All of it |
| Kanji | About 2,000, N5–N1 | Teaching material for 612 (N5–N3), basic facts for all | Teaching material for about 1,400 (N2–N1), written and checked by Claude |
| Words | About 5,500, N5–N1 | All, tagged by level | Links to their kanji |
| Verb forms | Common forms and exceptions | All | Teach-first cards |
| Grammar | About 600–900 patterns, N5–N1 | None | Written and checked by Claude, N5–N4 first |

Existing data (kanji facts, words, example sentences, stroke order) comes from the earlier site's repo.

### Not in scope for now

Reading passages, listening and audio, accounts and syncing between devices, memory stories, streaks and leaderboards.

## Decisions

| Decision | Choice |
| --- | --- |
| Platform | A web app that installs on a phone like an app and works offline |
| The earlier site | Kept separate and unchanged, for reference |
| Repository | This one, new, built from scratch |
| Look | The Wonder design: dark by default, Nunito and Zen Maru Gothic, large rounded cards, the stone, ink and orange brand colours |
| Order of kanji | JLPT order (N5 to N1); within a level, simpler kanji and their parts first |
| Kanji and verb forms | Two separate paths, each with its own Learn new and Review |
| Grammar | Short format: meaning, how it attaches, 3 examples, fill-the-blank choices |
| Diary | Text only, with furigana; no drawing |
| Writing practice | Kept, as an optional step after learning a kanji |

### Approaches considered for the learning model

1. **Stay a trainer:** practice only, learning happens elsewhere. Rejected: it doesn't help anyone level up.
2. **A level-up path:** teach, practise and review kanji, words, verb forms and, later, grammar. Chosen.
3. **A full course with reading and listening:** months of content work that other products already do well. Deferred.

## Roadmap

| Phase | Name | Delivers |
| --- | --- | --- |
| 0 | Foundations | Project setup, design system, learner data with backup, content format with automatic checks |
| 1 | Learning loop | Teach, practise and review, end to end, with N5 kanji |
| 2 | Start anywhere | Kana course, placement test, pick or skip a level |
| 3 | Kanji to N3 | 533 more kanji, their words, writing practice, Report a mistake; **first public release** |
| 4 | Verb forms | Every form taught before it is tested |
| 5 | Grammar N5–N4 | About 210 patterns in the short format |
| 6 | Kanji to N1 | Teaching material for about 1,400 kanji, checked by Claude |
| 7 | Diary and grammar | Text diary; N3 to N1 grammar |

Each phase ends with something learners can use and is approved before the next starts. The item-by-item backlog with statuses is tracked in the project's roadmap doc.

## Risks

| Risk | Handling |
| --- | --- |
| Content mistakes in Claude-written material | Automatic checks, a full review of every entry, doubtful entries listed for the owner, a Report a mistake link from the first release |
| Grammar size | Level by level, N5–N4 first, short format |
| Copyright | All grammar text is written new; example sentences come only from openly licensed sources |
| Scope creep | Anything outside the principles waits until after the first release |
