---
name: komichi-context
description: The Komichi context brief - what the app is, who it is for, what is inside, brand, voice, pricing, positioning and what you can and cannot claim. Read it before any Komichi work.
---

# Komichi — Context brief

As of 2026-12-08 · Doc: https://claude.ai/artifact/11C6RjvBXtaDp7pvj762YT

Komichi (小道, こみち, a little path) is a calm web app for learning Japanese from zero to JLPT N1: kana, kanji with furigana, words, verb forms and grammar, with a level check to start where you are. This brief is the shared context for any agent working on Komichi, whether on marketing, social, support, copy, design or code.

## How to use this brief

- Read it whole before you write or build anything. The facts here come from the app's code (main branch, 2026-12-08) and the owner's recorded decisions.
- Only claim what the app does. The section "What you can and can't say" is the hard limit. If something isn't in this brief, treat it as unknown and ask.
- Anything marked as an open question is undecided. Don't fill it in yourself.
- All words Komichi shows or sends follow the voice and glossary below.
- The owner's personal details are left out on purpose. Write as the founder only where a task asks for it, using the story given here.

## What Komichi is

**One line:** Japanese in tiny lessons, at your own pace. (The official tagline.)

**In a few sentences:** Komichi teaches kanji, verb forms and grammar together, from the first kana to N1. You learn everything first, then practice it, and every exercise shows what's right, what's wrong, and why. You choose how much to learn each day, and reviews come in short rounds that never pile up.

**Category:** Japanese learning app for JLPT N5 to N1 (self-study, reading-focused).

**Product type:** A web app that runs in the browser, installs on a phone's home screen and works offline. There is no account: progress stays on the device, with a backup file to move it to another device.

**Name history:** It was called Tiny Japanese. The name changed to Komichi because "Tiny Japanese" read like a small Japanese person. The repository and the web address still say `tinyjapanese`. Never use the old name in anything new.

## How it works

1. **Find your level.** A first-run level check (a short "stair" of words that gets harder: N4 運動, N3 情報, N2 構造, N1 曖昧) places you. Separate level checks exist for verb forms and grammar. You can also pick your level yourself.
2. **Learn.** A lesson teaches a few new things first (a kanji with its meaning, readings and a word; a verb form with its rule; a grammar pattern with its meaning, how it attaches and 3 real example sentences). Then it asks about them.
3. **Answer and get taught.** A right answer gets a check and a small rise, no words. Any other answer shows what you gave, the answer, and a line of why. The question comes back later in the lesson.
4. **Review.** Short rounds bring back what you've learned, starting with what you're closest to forgetting. A break never builds a backlog.
5. **Practice.** Extra rounds you choose, on anything you've already learned.
6. **See progress.** Every kana, kanji and word is a tile in one of three states: Not started, Learning, Mastered.

Also in the app: stroke-order writing practice for kanji, a Verbs page and a Grammar page to browse, a Report a mistake link, three colour themes with light and dark, and lesson-end celebrations (a tile hop with fluttering confetti, or a seasonal fall such as sakura or maple leaves). A Diary page exists only as "Coming".

## Who it's for

**Lead audience: stuck learners.** They learned kana or kanji somewhere else (WaniKani, Anki, Duolingo, a course) but can't put sentences together, or they fell behind and stopped. A typical case: knows N3 kanji but can barely build a sentence, because they never learned the grammar or the verb forms.

**Also welcome:**

- Complete beginners who can't read kana yet. Komichi starts at hiragana.
- Learners studying for a JLPT level (N5 to N1) who want one place for kanji, verb forms and grammar.
- Learners coming back after a break, who don't want a wall of overdue reviews.

**Jobs they hire Komichi for:**

- Turn kanji they know into sentences they can read and build.
- Get a tutor's feedback loop (try, then see what's right, what's wrong, and why) while studying alone.
- Keep learning at their own pace without guilt or a pile of reviews.

**Not a good fit:** people who want to speak or listen (there's no audio), people who want a social or game-like app with streaks, leaderboards or XP, and people who need syncing across devices today (it comes with the paid plans, not built yet).

## The problem it solves

- **Kanji without grammar is stuck.** Most apps teach one thing, so learners collect kanji but can't use them. In the founder's words: "Learning kanji unlocks the basics of Japanese. Understanding grammar lets you use it."
- **Studying alone has no feedback.** Flashcards say right or wrong, but not why. A tutor explains; most learners don't have one.
- **Tested before taught.** Many tools quiz you on things you haven't been shown, so you learn by getting it wrong, which is demoralising.
- **Pace and backlogs.** Some apps cap how much you can learn when you want more, then bury you in reviews after a missed day.
- **The feeling:** being stuck for a long time despite real effort, and guilt about falling behind.

## What's inside today

Counted from the app's data on main, 2026-12-08. Use these numbers exactly; older drafts (landing brief, voice guide) still say "612 kanji" and "215 grammar patterns, N5–N4", which is now out of date.

| Area | N5 | N4 | N3 | N2 | N1 | Total |
| --- | --- | --- | --- | --- | --- | --- |
| Kana (hiragana and katakana) | | | | | | 208 |
| Kanji | 80 | 166 | 367 | 363 | 1,037 | 2,013 |
| Words in the word list | 556 | 520 | 207 | 1,472 | 2,830 | 5,585 |

**Public numbers (2026-12-09):** say 5,017 words, the word tiles a learner can count on the Progress screen; the word list itself has 5,585 entries. The others: 208 kana, 2,013 kanji, 579 grammar patterns, 100 practice verbs, N5 to N1. N2 and N1 grammar are labeled [beta] until they're finished; "beta" means work in progress.
| Grammar patterns | 94 | 121 | 131 | 156 | 77 | 579 |
| Practice verbs | 40 | | 20 | 20 | 20 | 100 |

- Every kanji comes with meanings, readings and words, and furigana on every kanji in words and sentences.
- Each grammar pattern has its meaning, how it attaches, a note, and real example sentences from Tatoeba.
- Verb forms are taught each with its rule, including exceptions.
- Stroke order comes from KanjiVG.
- Data sources are all openly licensed and credited in the app: JMdict, KANJIDIC2, KRADFILE, Tanaka Corpus, Tatoeba, JmdictFurigana, Jonathan Waller's JLPT lists, KanjiVG, plus the fonts Zen Maru Gothic and Allo.

**Content gaps to be honest about:** N1 grammar has 77 of the 195 patterns confirmed for that level, and N2 has 156 of 213, because only patterns with 3 good real example sentences went in. The N2/N1 content was built and checked on 2026-12-08 and is the newest part.

## Design principles

Ranked: when two clash, the higher one wins. They guide the product, the marketing and anything an agent makes.

1. **Progress, not pressure.** Calm, never urgent. No guilt, countdowns or catch-up talk. Progress means distance to your next level, never what you owe.
2. **No dead end.** Always a way back or a path forward: undo, back buttons, and one next step on every finished screen.
3. **Alive to the touch.** Small motion wherever it clarifies or rewards: under 300 ms, never blocking, subtler the more often you see it.
4. **Show, don't tell.** Naming is fine; explaining what should be obvious is the failure. Real screens and a real lesson do the explaining.
5. **Less, but complete.** One main action and one idea per screen or section.
6. **Consistent by default, different on purpose.** The same thing looks the same everywhere, and one word means one thing.

Two learning rules sit under these: **learn first, then practice** (everything is shown before it is asked) and **learn from every exercise** (no red crosses; the answer and why).

## Brand and look

- **Name:** Komichi (小道, こみち), "a little path". Write it "Komichi", capital K. Never write "Tiny Japanese" or put "tiny" and "Japanese" side by side.
- **Tagline:** Japanese in tiny lessons, at your own pace.
- **Logo:** three rounded stones stepping up, in the three progress states: Not started (grey dashed outline), Learning (plain light fill, never half-filled), Mastered (solid theme colour). Beside them, "Komichi" in Allo bold. On first view the stones flip and こ み ち write in; the kana drop out below about 64 px.
- **Fonts:** Allo (Josh Puckett) for Latin text, weights 400–700; Zen Maru Gothic for Japanese. Type sizes sit on a 4 px scale: 12, 16, 20, 24, 32, 40.
- **Colour themes:** the learner picks one. Ai 藍 (soft indigo, the default, Mastered #415cb2 light / #85a6ff dark), Midori 緑 (teal, #00786a / #57bfaf), Kin 金 (gold, #edb333 / #ecbd45). Every theme has light and dark.
- **What colour means:** the theme colour means progress only (Mastered tiles, the check on a right answer, the brand dot). Buttons and selections are neutral ink. No red anywhere for answers.
- **Shape and motion:** rounded and flat (tiles 12 px radius, cards 24, buttons fully round); small, quick motion under 300 ms; a bigger celebration only at the end of a lesson.
- **Japanese on screen:** Japanese first and largest, English supporting. Furigana over every kanji, everywhere, except the kanji an exercise asks you to read; single kanji tiles in a grid carry none.
- **Showing the app:** whenever marketing or a mockup shows the app, use real screenshots of the real app, never redrawn screens. Only the landing page hero is an exception.
- **Visual don'ts:** no path, trail or stepping-stones-in-a-line layouts; no audio, speaker or microphone icons; no party poppers; no fake stats or ratings.

Full tokens and components are in the Komichi design system artifact (ask the owner for access).

## Voice

Komichi sounds like the teacher you loved learning with: really excited about your progress, and never keeping score of your mistakes. Warm, plain and specific. It talks to *you*, in contractions, like a person.

| Principle (ranked) | Means | Example |
| --- | --- | --- |
| Excited for you, never judging | Praise what the learner actually did; mistakes are plain facts | "That's every hiragana! You can read any word written in it now." · "You typed みず. It's にち." |
| Always the next step | Every answer, error or finished screen ends with one way forward | "You're all caught up" · Learn 5 more |
| Name it, don't explain it | Short names, no helper lines or reassurance | "N5 kanji", "Mastered", "What to show" |
| One word, one meaning | Same moment, same words, every time | "All", never Everything, Both or Any |

**Tone by moment:** teaching is clear, one idea at a time. A right answer is quiet (the motion cheers). Any other answer is matter-of-fact, then teaches. A lesson end is warm and specific ("You learned 3 kanji and 2 words"), never "Great job!". A milestone is openly excited, with what it unlocks. Back after a break: "Nice to see you.", no catch-up talk.

**Mechanics:** sentence case everywhere; American spelling (practice, color); numerals for every number; one exclamation mark at most, only for real milestones; buttons start with a verb and say what happens; no serial comma ("kanji, verb forms and grammar").

**Glossary:**

| Use | For | Not |
| --- | --- | --- |
| Learn | Meeting something new | Study, unlock |
| Review | Bringing back what you've learned | Revise, repeat |
| Practice | Extra rounds you choose | Drill, train |
| Lesson | One round of learning new things | Session, unit |
| Round | One sitting of Review or Practice | Session |
| Mastered · Learning · Not started | The three progress states | Known, done, new, locked |
| Kana · Kanji · Words · Verb forms · Grammar | The five areas | Characters, vocabulary, conjugations |
| Level check | Finding where you start | Level test, placement test, quiz, exam |
| Today | The home screen | Home, dashboard |
| Get your invite | The beta sign-up button | Ask for an invite, Join the waitlist |

**Never use:** wrong, incorrect, failed, overdue, behind, streak lost, oops, successfully, please, "master Japanese", and "card" in anything a learner reads (it's jargon). Never promise speaking or fluency.

The full voice guide is the komichi-voice skill (`/mnt/project-files/writing/komichi-voice-SKILL.md` in the project). Its numbers are out of date; use the counts in this brief.

## Release and pricing

- **Release:** an invite-only closed beta. Visitors leave their email on the landing page and get a personal invite link that opens the app on their device. People are let in a few at a time so every bit of feedback can be read and fixed fast.
- **Sign-up:** two steps. Email, then "Where are you now?" (one of 4 choices), then "You're on the list". Emails go out through Kit.
- **Pricing:** free up to N5. To go further, subscribe or buy a lifetime license. Beta testers get a discount on the full price.
  - Approved page line: "Free up to N5. Beta testers get a discount on the full price."
  - Approved FAQ answer to "Is it free?": "Up to N5, yes. To go further, subscribe or buy a lifetime license. Beta testers get a discount on either."
- **No pressure tactics:** no countdowns, fake scarcity, "only 3 spots left", or invites traded for shares.
- **Privacy:** no account to learn; a free learner's progress stays on the device. Buying a plan will need an account, and paid plans will sync progress across devices (see Accounts and sync below). Counting (Brian, 2026-12-10, pick B): Komichi counts with its own counter on our Worker, daily totals only, kept 12 months. Website: page views, the referring site name, sign-ups started and finished. App: opened that day, level check finished, lesson finished (area and level), came back after 2, 7 and 30 days (worked out on the device). Never answers, typed words, or anything that follows a person or a device; synced progress is never used to count. No cookies, no outside script, no ids, no IP or user agent. Turned off by Global Privacy Control, the site's "Don't count my visits" link, or the app's "Count my lesson steps" switch (on by default). Not built yet: until it ships, live copy keeps its current claims, and they change in the same release as the counter. Don't write "no analytics" or "no tracking" anywhere new; the true line is "You don't need an account to learn, and Komichi doesn't track you." The email is used only for the invite and a few beta updates, with one-click unsubscribe.

Decided 2026-12-09 and public from 2026-12-09: a yearly plan at $60 and a lifetime license at $120, with no monthly plan. Beta testers get 40% off, always: $36 a year or $72 one time.

Rules for every discount line (the UX Writer owns the words on buttons, badges and labels; Business & Marketing owns them in posts, emails and page sections):
1. Always show the full price beside the beta price ("$36 a year instead of $60", "$72 one time instead of $120"), or say "40% off the full price".
2. The beta price applies to every renewal, even after a break. On buttons, badges and labels, write "Sign up during the beta and get 40% off paid plans" (Brian's wording, Dec 10). Never write "40% off, always" or the idiom "for good". The renewal detail belongs in the FAQ, in full sentences.
3. Never "limited", "only N spots", "ends soon", a countdown or a deadline. Repeating the line around the page is fine.
4. Don't imply anyone can pay today: paid plans open later, and learning is free up to N5 now. The button stays "Get your invite".
5. It's true for every sign-up: anyone who joins the beta gets it.

Europe and the UK (Brian, 2026-12-10): no representative there. Komichi isn't aimed at Europe, though people there can sign up and buy. To keep that true: no marketing aimed at Europe (no EU or UK ad targeting, no lines like "loved by learners in Germany"), prices in USD only (no euro or pound prices), and no Terms or Privacy wording framed as "if you are in the EU/UK"; rights we give (access, deletion) are given to everyone. Look again if Komichi adds a European language or currency, or if sales from Europe become a real share.

Japanese sales-law page (Brian, 2026-12-10): nothing bought (no virtual office, no 050 number). Creem is named as the seller; the maker's name, address and phone are sent by email on request, without delay.

Payment provider: Creem (decided 2026-12-09). It's the merchant of record and collects and pays sales tax and VAT. The ties check found no ties. Prices stay in USD for now.

Refunds: none (decided 2026-12-09). No refunds once the key is sent, except for faults we can't fix (the key never arrives, or a paid part doesn't work) or where the law requires one. Komichi is free up to N5 so people can try it before they pay. A yearly plan can be cancelled any time and runs to the end of the paid year. A payment that Creem or a bank reverses ends the plan.

**Paused (Brian, 2026-12-10): "leave out Creem for now. Launch day and beta test we don't need payments yet."** Nothing is sold during the launch or the beta. Payments, Creem, accounts, sync, the order screen, /terms/ and the 特商法 page wait; the decisions below stay as they are for when plans come back. Don't build or write copy for them until Brian lifts the pause.

Accounts and sync (Brian, 2026-12-10): "no account, but you will need account to buy" and "lifetime & subscription gives you device sync". Learning needs no account; buying a plan needs one; both paid plans include syncing progress across devices. Sign-in (Brian, 2026-12-10, pick A): a 6-digit code sent by email, no password and no licence key. Codes last 10 minutes, 5 tries. The learner picks a plan, types their email, types the code (button "See your order"), sees the order screen (Plan, Price, Refunds, Renewal in that order, one short Japanese line under the price, and the full Japanese terms one tap away in an in-app sheet; the consent to send the email to Creem sits here), then pays on Creem with the email filled in, and comes back unlocked. Signing out keeps the progress on the device. Deleting an account: "We delete it right away. Copies in our backups are cleared within 30 days." The whole account is deleted 12 months after a plan ends, with one reminder mail about 30 days before. Sign-in logs are kept 30 days. Codes are sent with Cloudflare Email Sending; the fallback is SMTP2GO (no ties found). Nothing is built yet, so until it ships: don't claim accounts or sync in copy, and don't write a plain "no account" anywhere new; write "no account to learn" instead.

## Marketing and positioning

**Vision** (Brian picked A, 2026-12-09): Komichi is where the kanji you know become sentences you can read and build.

**Positioning:** For Japanese learners who know some kanji but can't make a sentence, Komichi is a calm study app that teaches kanji, verb forms and grammar together, the way a good tutor does: you try, then see what's right, what's wrong, and why. Most apps teach one of these and test before they teach.

**The founder's story (the core of all marketing; approved wording from the landing page):** "My Japanese was stuck for more than two years. I tried apps, online courses, and lessons, and still felt like I wasn't going anywhere. This year I found what works for me. My tutor gives me a question. I answer. She tells me what's right, what's wrong, and why. But I couldn't learn that way on my own. And most apps teach one thing and leave you to find the rest somewhere else. At one point I knew N3 kanji but could barely put a sentence together, because I didn't know the grammar or the verb forms. So I made Komichi." Unsigned: it stays in first person, with no name.

**Point of view:** "Learning kanji unlocks the basics of Japanese. Understanding grammar lets you use it."

**Approved landing page lines:**

- Headline: Know the kanji, but can't make a sentence?
- Under it: Komichi teaches kanji, verb forms and grammar together. Every answer shows you what's right, what's wrong, and why.
- Button: Get your invite
- Promises: Learn from every exercise · Learn first, then practice.
- Brand idea: Know the kanji, then use them.
- Retired, never use: "Taught before tested", "Every answer teaches", "Follow the path, or go your own way", "Komichi tells you why".
- Closing: Your little path into Japanese.

**Differentiators (all true in the app today):**

- Kanji, verb forms and grammar in one place, N5 to N1.
- Learn first, then practice: nothing is asked before it's shown.
- Learn from every exercise: what you gave, the answer, and why. No red crosses.
- Your pace: learn 5, then 5 more, or stop. No daily cap, and reviews never pile up.
- Start where you are: a level check, or pick your level.
- Furigana on every kanji, so you're never blocked by a word you can't read yet.
- No account, works offline, progress stays on your device.

**Competitive landscape** (how learners compare; check any competitor fact before you publish it):

| Alternative | What learners use it for | Where it leaves a gap Komichi fills |
| --- | --- | --- |
| WaniKani | Kanji and vocabulary with spaced repetition | Kanji only; fixed pace; reviews can pile up after a break |
| Bunpro | Grammar with spaced repetition | Grammar only, separate from kanji |
| Anki | Do-it-yourself flashcards | Shows the answer, not why; you build or find decks yourself |
| Duolingo | Gamified daily lessons | Streak pressure; little explanation of why |
| Textbooks and courses (e.g. Genki) | Structured grammar | No feedback when you study alone |
| A tutor | Feedback and explanation | Costs money and time; Komichi gives the loop on your own |

Never attack or mock a competitor by name in public copy. Many learners use them alongside Komichi.

**Customer language:** no real user quotes exist yet (no testers have joined). The founder's own phrases to reuse: "stuck for more than two years", "I knew N3 kanji but could barely put a sentence together", "what's right, what's wrong, and why". Collect real phrases from beta feedback.

**Likely objections and answers:**

| Objection | Answer |
| --- | --- |
| Is it free? | Up to N5, yes. To go further, subscribe or buy a lifetime license. Beta testers get a discount on either. |
| Why invite-only? | People are let in a few at a time, so every bit of feedback gets read and fixed fast. |
| Is there audio? | No. Komichi teaches reading, kanji, verb forms and grammar. |
| Does it work on my phone? | Yes. It runs in the browser, installs on the home screen like an app, and works offline. |
| Where's my progress kept? | On your device. Save a backup file and restore it on another device. |

**Social media:** same voice, written as the founder, a learner who built the tool they needed. Good material: real app screens, a single kanji with its readings and a word, a verb form with its rule, the wrong-answer note, the level check, build-in-public updates. No engagement bait, countdowns, fake urgency or generic motivational quotes.

## What you can and can't say

**Safe to claim:**

- Kana, kanji, words, verb forms and grammar, N5 to N1, with the counts in "What's inside today".
- Learn first, then practice; every exercise shows what's right, what's wrong, and why.
- A level check to start where you are, or pick your level.
- Learn at your own pace; reviews come in short rounds and don't pile up.
- Furigana on every kanji; stroke-order writing practice.
- Works offline, installs on a phone, no account, progress stays on the device, backup and restore.
- Three colour themes, light and dark.
- Free up to N5; invite-only closed beta; beta testers get 40% off, always ($36 a year instead of $60, $72 one time instead of $120).

**Never claim or show:**

- Audio, speaking, listening, pronunciation or conversation. No speaker or microphone icons. Never promise fluency or "master Japanese".
- Accounts, profiles, sign-in or syncing between devices, until they're built. (Decided 2026-12-10: buying will need an account and paid plans will include sync.)
- Streaks as pressure, leaderboards, XP or badges. (The app shows a quiet "N in a row" count, nothing more.)
- Reading passages or a diary (the Diary is only "Coming").
- User numbers, ratings, reviews, testimonials or results. There are none yet; don't invent any.
- A launch date, or that paid plans can be bought today.
- Complete N1 or N2 grammar coverage (see the content gaps above).
- A native app in an app store. It's a web app.
- Any AI or AI-tutor claim. The app has no AI features for learners.

## Current state and roadmap

The app is built and live as a web app; the beta's invite system and payments are not built yet.

| Part | State |
| --- | --- |
| Learning loop (teach, answer, review, practice) | Live |
| Kana course and level checks (first-run, verb forms, grammar) | Live |
| Kanji and words N5–N1 | Live (N2/N1 added 2026-12-08) |
| Verb forms with rules and exceptions | Live |
| Grammar N5–N1 | Live (N3–N1 added 2026-12-08, N2 and N1 partial) |
| Writing practice, themes, backup, offline | Live |
| Landing page with two-step email sign-up | Being designed (round 11), not built |
| Invite link that opens the app on a device | Not built |
| Paid plans (subscription, lifetime) | Decided in principle, not built |
| Diary | Planned, shows "Coming" |

The live web address still uses the old `tinyjapanese` name and isn't gated yet, so don't publish or share it; send people to the landing page once it exists.

## Addresses, channels and reach (2026-12-09)

- **Web address:** getkomichi.com is the main one; getkomichi.app redirects to it.
- **Social:** Instagram @getkomichi. @briandito on X is the main channel for finding beta testers. @thetinywisdom does collab posts only, rarely.
- **Old site traffic, usable in posts:** about 3,400 visits in the last 3 months (September 9 to December 8, 2026).

## Open questions

These are undecided. Don't answer them in copy; ask the owner.

- [x] Prices: $60 a year, $120 lifetime, no monthly plan. Beta testers 40% off, always. Decided 2026-12-09, public from 2026-12-09.
- [x] Payment provider: Creem (2026-12-09).
- [ ] Web app, or iOS and Android apps (Brian, 2026-12-10: "I'm not 100% sure we will go website app. Thinking of making iOS and android app instead"). The Product Lead's review is coming; no tool is picked before the ties check and Brian's choice.
- [ ] (Paused with payments) How the account and sync get built: the Product Lead's spec. Decided 2026-12-10: learning needs no account, buying needs one, both paid plans include sync, sign-in is a 6-digit code by email. Still open: getting a plan back by Creem customer id (waits on a Creem test-mode check).
- [ ] Beta start date, batch sizes and how invites are paced.
- [ ] Whether social posts may show the N2/N1 content as finished, given N2 and N1 grammar are partial.
- [ ] A mobile app as a paid extra is not committed; confirm before mentioning it. (Syncing between devices is now part of both paid plans, decided 2026-12-10, but not built: don't claim it yet.)
