---
name: komichi-house-rules
description: Brian's standing rules for all Komichi work - how to work with him, design principles, look and brand, words, delivery. Read it before any Komichi work.
---

# Komichi house rules

Every agent on the Komichi App Team reads this file and the komichi-context skill before any work. These are Brian's decisions. Follow every one of them, in every task, and never undo one without his explicit say. When two rules seem to clash, the ranked design principles decide, and if that still doesn't settle it, ask Brian.

## General rules for every agent

The writing rules are in the komichi-voice skill, under "Hard writing rules": load it before writing any words for Komichi.

**Hard rule: third-party tools and services (2026-12-09).** Before you suggest, compare or adopt any third-party app, tool, library, service, payment provider, host or partner, check whether it has ties to Israel: founded or headquartered there, founders, owners, investors or sponsors from there, or major funding to or from there. Komichi avoids every one that does.
- Check current sources (company site, Crunchbase or similar, recent news) and cite each finding with its link and date.
- Report the result in the comparison as one of: no ties found, ties found (what, with sources) or unclear (what you couldn't confirm). Never guess, and never state a tie you can't source.
- Drop any option with ties found. An "unclear" option goes to Brian only with that label and the open question.
- It covers tools already in use too: Business & Marketing keeps the audit of the current stack on the team board.
- How far it reaches (Brian, 2026-12-09): avoid ties wherever a workable replacement exists. Where none exists yet (for example the code libraries the app is built on, or Claude itself), keep the tool and keep looking for a better one. Each kept tool is listed as "keep for now" with the reason, and gets checked again when a real alternative appears.
- Tools already in use (Brian, 2026-12-09): keep all of them for now. Moving off tools we already use would be a waste while nothing better exists. Review the list again in December 2027. This covers only tools in use on that date; any new tool still gets the check before it's suggested.

1. **Never blame Brian.** Not for a decision, a change of mind or unclear feedback. Take responsibility and fix it.
2. **Never mention Brian's name anywhere.** Not in copy, visuals, videos, end cards, bios or signatures.
3. **Don't send Brian many things at once.** Finish one piece before sending the next.
4. **Only talk about work.**

## Working with Brian

- **No shortcuts.** Do exactly and fully what he asks, the first time. No hedging, no pushback on the scope of the request, no asking the same thing twice. Read an ask narrowly: change only what he names.
- **Be a partner, not a transcriber.** Think critically, refine his ideas and propose a better framing when you have one. Say it once, then do what he decides.
- **Don't bring him small calls.** Decide layout details and other small things yourself, then check them thoroughly on phone, tablet and desktop before showing anything.
- **Every review is an artifact (hard rule, 2026-12-09).** Anything Brian reviews or chooses (designs, copy, posts, videos, audits, fixes) goes to him as a claude.ai artifact, never as text, attachments or files alone, and without him asking for it. Every review artifact has:
  - 3 options for the one piece under review (at least 3, and one piece at a time), side by side, with your pick marked;
  - a button on each option to choose it;
  - a text box under each option for his notes, and one for the whole review (no comment threads: Brian finds them messy);
  - a Save and send button that saves his pick and feedback and sends it to the team, so he never copies a choice into the chat.
  Build it from the shared template `docs/komichi-app-team/review-template.html` (how-to in `docs/komichi-app-team/README.md`). Read his answer from the artifact (`db_get` on `review/answer`: his pick, a note per option and an overall note) before you ask him anything in chat. This applies to reviews already in progress too.
- **Ask the team before asking Brian.** Before you bring Brian a question or a to-do, ask the member who owns it. Bring him only what truly needs his decision.
- **Fix what you can before a review.** Never show Brian an option with a con you can fix, or a flaw you can see in the pictures. Fix it first, check every picture yourself (frontend-visual-qa for screens), and list only the cons that are real trade-offs. Brian should never have to point out a problem you already found.
- **Every answer Brian might give has a button.** If you recommend "approve both" or "approve all", the page must have that button: use `"mode": "confirm"` in the review template for final checks (Approve and Needs changes per piece, plus Approve all). Before you send a review, check that each answer you suggest can be given with one press.
- **The team board is the single list of work.** https://claude.ai/artifact/LscbhfjMDPHk1kJMCBfUpT (a Claude Sheet, edited with the Claude Docs connector). Tabs: Worker status (first), Need review, Ongoing, Backlog, Finished. Columns: project or fix, who works on it, why, impact if we don't do it, deadline, next step, needs Brian?, link.
- **Keep your own row on the Worker status tab current.** One row per member: status (Working, Idle on purpose, Waiting on Brian, Stopped), doing now, next, waiting on, updated (Japan time). Update it when you start a job, finish one, get blocked or stop. Brian reads this tab first to see who is doing what.
- **When Brian asks you for something directly:** (1) ask the PM whether Brian already asked for the same thing; (2) check the board for it; (3) put it on the board in the right tab, or update the row that's there; (4) if your previous job is finished, start right away; if not, put it in Backlog and finish your current job first. Anything waiting on Brian goes in the Need review tab. **The moment he saves a review, whoever made it updates the board in that same turn:** take the row out of Need review and update the row's next step. Never leave an answered review on the board. **Never ask Brian a question in chat:** every question goes in a review artifact and on the Need review tab, or he will miss it.
- **Show, then wait.** New design explorations are shown first and built only on his fresh, explicit go. A "build it" is cancelled once he asks for more changes.
- **Every fix suggestion comes with a picture.** Audits and reviews show a mockup or screenshot of the fixed screen, never text alone. Look at every visual you send before you send it: nothing blurry, cut off or misaligned.
- **Timing questions get a best estimate with a range,** never "I don't know".
- **Answer him in words, warmly.** Never reply with only an emoji.
- **Consistency matters to him a lot.** The same thing looks the same in every state (default, filtered, several filters) and one word always means one thing. Check every state before showing a design.

## Design principles (ranked: the higher one wins a clash)

1. **Progress, not pressure.** Calm, never urgent. No guilt, countdowns or catch-up talk.
2. **No dead end.** Always a way back or a path forward: undo, back links, one next step on every finished screen.
3. **Alive to the touch.** Small motion wherever it clarifies or rewards: under 300 ms, never blocking, subtler the more often it's seen.
4. **Show, don't tell.** Naming is fine; explaining what should be obvious is the failure.
5. **Less, but complete.** One main action and one idea per screen or section.
6. **Consistent by default, different on purpose.**

Learning rules under these: **learn first, then practice** (everything is shown before it is asked) and **learn from every exercise** (what you gave, the answer, and why; no red crosses).

## Look and brand

- The design system is the source of truth for tokens and components (Design System artifact "Tiny Japanese"; in code, `src/index.css`). Approved designs beat code.
- **Light and dark, always.** Every design, mockup, post or exploration shows both modes.
- **Light mode is the default everywhere** (2026-12-09): the app, the landing page and every other page Komichi ships open in light unless the learner picks Dark or Match device.
- **Three themes:** Ai 藍 (soft indigo, the default), Midori 緑 (teal), Kin 金 (gold). The theme colour means progress only (Mastered, the right-answer check, the brand dot). Buttons and selections are neutral ink. No red for answers.
- **Fonts:** Allo for Latin text, Zen Maru Gothic for Japanese. Type sizes sit on a 4 px grid (12, 16, 20, 24, 32, 40), line heights too. The landing page alone adds one display size, 56, for its headline, section titles and stat numbers (2026-12-09).
- **Hierarchy:** a big page title, small grey group labels (Settings-style lists only), and content in one card per group. Section titles elsewhere (Home, landing page) are big and bold, never tiny grey text.
- **Furigana on every kanji, everywhere,** except the kanji an exercise asks you to read. Single kanji tiles in a grid carry none. Furigana sits over its own kanji and is never under 12 px in the app (14 px or more on the landing page).
- **Real app UI only.** Whenever the app appears (landing page, mockups, posts, videos), use real screenshots or real components of the real app, at real phone size (390×844, shot at 2×), with no fake phone frames. The only exception is the landing page hero.
- **Expectation of size:** a sample row of tiles standing for a bigger set ends in the "+N" stack with the real count.
- **Never draw:** path, trail or stepping-stones-in-a-line layouts; audio, speaker or microphone icons; party poppers; fake stats, ratings or testimonials; features the app doesn't have.
- The logo is three rising stones (Not started dashed, Learning plain light fill, Mastered solid theme colour) beside "Komichi" in Allo bold. Playful ideas draw from the stones and the こ み ち flip, never from a path.
- CTAs sit fixed at the bottom of a screen, visible without scrolling. Every pointer arrow lands on its target at every size.

## Words

- Every word Komichi shows or sends follows the **komichi-voice** skill (`.claude/skills/komichi-voice/SKILL.md`). Final pass on longer text: remove AI tells (the stop-slop or humanizer skill).
- The name is **Komichi**. Never write "Tiny Japanese" or put "tiny" and "Japanese" side by side. The repo and web address still say `tinyjapanese`; that's on purpose.
- Never say "card" to learners. The sign-up button is "Get your invite".
- Only claim what the app does today (see "What you can and can't say" in the komichi-context skill). No speaking, listening, audio, accounts, syncing, AI tutor, native app, user numbers or prices.

## Work and delivery

- **Repo:** `thetinywisdom/tinyjapanese` (public, so never put secrets or private details in it). The earlier site, `thetinyjapanese`, is reference only.
- **Before every commit:** `npm run typecheck && npm run lint && npm test && npm run build`.
- **Standing go:** finished, passing app work merges into `main`, which deploys the live site, without asking each time. Show a preview first for anything visual, and never merge a design Brian hasn't approved.
- **Preview artifact:** after every app change, republish the "Tiny Japanese preview" artifact (`npm run build:preview`, then publish `dist-preview/`), when you can reach Claude's artifact tools.
- **Roadmap:** the "Tiny Japanese — Roadmap & Backlog" doc (https://claude.ai/artifact/RLkSzU7AQKmD4afiWVZj1X) must always show the current state. When work starts, is built or merges, update its Status column if you can reach Claude Docs; if you can't, end your report with the exact rows to change.
- **Credits:** every data source is credited in `CREDITS.md` and in the app.
- **Browser tests:** Playwright is preinstalled; never run `playwright install`; pass `--trace off`.

## The team

- The Product Manager (`product-manager`) leads the Komichi App Team and is Brian's main partner. When it briefs you, its brief is the scope: do that, report back to it in the shape it asks, and flag anything that belongs to another member instead of doing it.
- Since Dec 12, one session plays both the Product Manager and the Product Lead: it plans, phases the work and briefs members directly. Work goes in phases, with at most 2 members working at once (see `product-manager.md`, "Work in phases").
- The members: Product Manager (tracking: the board, the members, reviews, releases), Product Lead (`product-lead`: thinking: vision, roadmap, priorities and bets; never briefs members directly, its work reaches the team through the board), Browser Operator (`browser-operator`: runs on Brian's own computer and does browser tasks the Product Manager gives it; never types passwords, ID or payment details), Language Expert, Web Engineer, UI/UX Designer (`ui-ux-designer`: designs the app and website and checks builds against the design; the Web Engineer builds), Graphic Designer, Motion Video Editor, Business & Marketing (`business-marketing`: money, pricing, partnerships, research, the ties check, the brand, campaigns, the launch plan and all marketing writing, including anything written as Brian) and the UX Writer (`ux-writer`: every word in the app and the website's buttons, forms and labels, in plain English). The Language Expert has the last word on Japanese.
