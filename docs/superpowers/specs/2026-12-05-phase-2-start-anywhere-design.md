# Phase 2: Start anywhere

Date: 2026-12-05. Builds on Phase 1 (the learning loop with N5 kanji).

## What it delivers

1. **A kana course.** Hiragana, then katakana, taught and practised the way kanji are: a teach card for each, a practice straight after, then reviews.
2. **A choice of where to start.** A new learner picks: from the very beginning (kana), "I can read kana" (N5 kanji), or a short placement test.
3. **A placement test** that suggests where to start.
4. **Change it later** in Settings.

## The kana course

- 208 items: for each script, the 46 basic kana, 25 with ゛ or ゜, and 33 combinations such as きゃ. Ids are `kana:あ`, `kana:きゃ`, `kana:ア`.
- A lesson is one row of the kana table (あいうえお, かきくけこ…), so each lesson has 3 to 6 kana that belong together. Combinations come two rows per lesson (きゃ きゅ きょ しゃ しゅ しょ).
- Teach card: the kana, its sound in romaji, and a word that uses it with its meaning. A katakana card also shows the hiragana with the same sound.
- Practice: type each kana's sound, then pick the kana for a sound from four. A wrong answer shows the right one, as everywhere else.
- Review: type the sound. Kana use the same review ladder and rounds as kanji.
- Example words come from the word list already in the app (JMdict): for hiragana, the reading of a common word; for katakana, a loanword written in katakana. A few rare kana have none.

## Where to start

- Shown on Home the first time, instead of Learn new: three choices, each one tap.
- Learners who already have progress from Phase 1 are treated as starting at N5 and never see it.
- **Skipping** a level (or kana) means its items are treated as known for unlocking words, are not put into reviews, and show as "Skipped" in Progress. They can still be learned later from Progress. Nothing is marked as learned that wasn't.

## Placement test

- Kana first: 8 kana (4 of each script), "What sound is this?", four choices plus "Not sure". 6 or more right means the learner can read kana.
- Then each kanji level the app teaches, in order: 8 kanji, "What does it mean?", four choices plus "Not sure". 6 or more right passes the level and moves on; otherwise the suggestion is that level.
- "Not sure" counts as a miss, without a penalty or a red mark, so guessing isn't needed.
- The result names the suggested start and why, with "Start here" and a way to pick something else.

## Decisions for the owner

- Lessons are kana-table rows rather than a fixed 5.
- Skipped items are not reviewed (rather than marked as known and checked now and then), so a skip never adds reviews.
- The pass mark is 6 of 8 per stage.
- Katakana starts only after all hiragana, including combinations.
