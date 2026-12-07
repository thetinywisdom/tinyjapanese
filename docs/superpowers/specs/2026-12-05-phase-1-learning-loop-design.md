# Phase 1: Learning loop — design

Date: 2026-12-05. Builds on `2026-12-05-tinyjapanese-design.md` (the product design) and Phase 0.

## Intent

Phase 1 is the first time Tiny Japanese teaches anything. A learner opens the app, learns a few N5 kanji, practises them straight away, and gets reviews when each one is due. They choose the pace: "Learn 5 more" or "Done for today", never a cap and never a pile of reviews. A wrong answer shows how the kanji works instead of a red cross. They can see how far they are through N5.

Who it's for in this phase: anyone who can already read kana. Every reading is written in kana; the kana course is Phase 2. Complete beginners can't fully use Phase 1 yet, and the home page says so in one line with no blame ("Kana lessons are coming next").

## What a learner does

1. **Home.** Two cards: **Learn new** (shows the next 5 items, for example 一 二 三 四 五) and **Review**. Review says either "Some kanji are ready to review" or "Nothing to review right now". It never shows a count of overdue items. Under both: "23 of 79 N5 kanji learned".
2. **Learn new → teach cards.** One card per item, with Next between them. A kanji card shows:
   - the kanji, large, in Zen Maru Gothic;
   - its meaning;
   - each reading with its example word, the word's reading and meaning (日: ひ in 日, にち in 日曜日, び in 日曜日). 39 example words have no meaning in `words.json`; the content build takes their meanings from JMdict, which is already a credited source (Claude's call);
   - its parts with their names (休: 亻 person, 木 tree);
   - one example sentence in Japanese with its English.
3. **Practise these 5.** Straight after the last card, a short practice of the 5 just taught:
   - **Reading:** the example word is shown with the part to read highlighted (日曜日 with the first 日 highlighted). The learner types its reading in romaji, which turns into kana as they type (`ni` → に). A Japanese keyboard works too.
   - **Meaning:** the kanji is shown and the learner picks its meaning from four.
   - Every reading of every kanji is asked once, plus its meaning. Order is shuffled.
4. **A wrong answer** opens the "how it works" panel: the right answer, the example word with that reading highlighted, the meaning, the parts. Then Continue. That question comes back later in the same practice. Nothing red, no cross, no score.
5. **Another real reading of the same kanji** (typing ひ where にち was asked) is not wrong. It says "That's a reading of 日 too. In this word it's にち" and lets them try again.
6. **End of a lesson:** "You learned 5 kanji" (or "3 kanji and 2 words") with the items shown, then **Learn 5 more** or **Done for today**. A kanji counts as learned only when its practice is finished. Leaving halfway keeps nothing half-learned: the lesson starts again next time.
7. **Review.** A round of up to 10 items, the ones most likely to be forgotten first. Each review of a kanji asks its meaning and one of its readings (a different reading each time). The end of a round offers **Another round** (only if more are ready) or **Done**. After a long break there are still only rounds of 10, most at risk first.
8. **Words.** 95 N5 words are written only with N5 kanji. 72 of them are learned along with a kanji, because they are the kanji on its own with the same meaning (上, 人, 山) or an example word on a kanji's teach card (休む, 先生). The other 23 (今日, 一人, 男の子, 出かける…) are taught as their own items: once every kanji in one is learned, it joins "Learn new". A lesson is always 5 items: words that are ready come first, kanji fill the rest (2 words + 3 kanji). A word card shows the word, its reading, its meaning and its kanji. Word practice: type the whole word's reading; pick its meaning from four. The 64 N5 words written only in kana (テレビ, する, きれい) wait for the kana course in Phase 2.
9. **Progress page.** "23 of 79 N5 kanji learned", "40 of 95 words you can read". All 79 kanji in a grid, each shown as not started, learning or well known. Nothing is shown as owed.

## Goals

- Teach, practise and review all 79 N5 kanji and the 95 N5 words written only with them, end to end, offline.
- Every item is taught before it is ever asked.
- No moment that makes a learner feel behind: no overdue counts, no daily caps, no streaks, no timers.

## Non-goals (this phase)

Kana course, placement test, picking a level (Phase 2); N4 and above; writing practice; audio; furigana over unknown kanji in example sentences (Phase 4); Report a mistake (Phase 3).

## Anti-goals

- A count of reviews you "owe", or anything that grows while you're away.
- A red cross, a buzzer, a score out of 10.
- Marking a correct answer wrong because of English wording.

## Decisions

| Decision | Choice |
| --- | --- |
| Answering (owner, approach C) | Type the reading in romaji, shown as kana; pick the meaning from four |
| Lesson size | 5 items, then Learn 5 more or Done |
| Review round | Up to 10, lowest predicted memory first |
| Reading question | Example word with the part to read highlighted |
| Another valid reading | Gentle note, try again, not counted wrong |
| Wrong answer | "How it works" panel, the question returns later in the session |
| Words | 72 learned with their kanji; 23 taught on their own once their kanji are learned, ready words first in each 5-item lesson; kana-only words wait for Phase 2 |
| Progress | Learned out of total for N5 kanji and words; no streaks |

The owner chose answering approach C. The rest were Claude's proposals, sent to the owner before writing this down; the owner can change any of them.

### Approaches considered for answering

1. **Pick from four for everything.** Fast, works on any phone. Tests recognition only, and answers can be guessed.
2. **Type everything.** Real recall for both reading and meaning. But typed English meanings fail on synonyms (日 is "day", "sun", "daytime"), which marks right answers wrong.
3. **Type the reading, pick the meaning.** Chosen: you still recall the reading, which is what moves you up a level, without arguing over English wording.

## Rules the builder needs

- **Order of kanji (Claude's call):** a fixed list for the 79 N5 kanji, committed with the content: the numbers first (一 二 三 四 五 六 七 八 九 十 百 千 万), then by school grade, then fewer parts, then the dictionary order. Parts that are not kanji items (亻, 囗, ノ) are ignored. P3-2 replaces this with the full parts-first rule.
- **Matching a typed reading:** compare in hiragana after converting katakana. A trailing `n` becomes ん on submit.
- **The right answer is the sound in that word (Claude's call).** In 出発 (しゅっぱつ), 出 is said しゅっ, so しゅっ is right. The stored reading しゅつ is also accepted, and the feedback shows both ("In 出発 it's said しゅっ"). The sound in the word comes from aligning the word's reading with the kanji's readings, allowing the voicing and small っ changes the content check already allows.
- **A bare kanji as its own example** (十, 何, 日): any reading the kanji has on its own is right, since the word alone doesn't decide.
- **Near misses:** an answer that is right except for a long vowel or small っ is wrong, but the panel points at the difference ("Close: it's きゅう, not きょう").
- **Meaning choices:** the right meaning plus three others from N5. Never two choices that share a word (no "day" next to "day; sun").
- **The highlighted part:** the span of the example word that the reading covers. For a kun reading with okurigana it covers the kanji and the okurigana (休む: やすむ covers 休む).
- **Memory model (Claude's call):** each item stores how strong its memory is and when it was last seen. A review predicts how likely you are to remember each learned item now. An item becomes ready when that falls below 90%. A right answer lengthens the gap (roughly 1, 3, 7, 16, 35 days…). A wrong answer shortens it, but doesn't reset to zero. A long break only lowers the predictions; it creates no backlog.
- **What counts as reviewed:** both the reading and the meaning right on the first try. Otherwise the item is "shaky" and its gap shortens.
- **States for the progress grid (Claude's call):** not started; learning (gap under 21 days); well known (gap of 21 days or more).
- **Saving:** every answer is saved as it happens, using the Phase 0 progress store. Items are `kanji:日` and `word:<id>`.

## Technical work that comes with it

- In-app credits for the data sources (on About), required now that content is shown.
- Before the stored format changes: refuse to save over data from a newer version (Phase 0 deferred minor).
- An error screen with Reload for pages that fail to load after an update (Phase 0 deferred minor).
- Update the GitHub Actions that run on retired Node 20.

## Left to the builder

Component structure, the romaji-to-kana converter (a small, well-known library is fine), animation details within the motion rules, test design.
