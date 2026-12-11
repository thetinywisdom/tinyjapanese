# Komichi App Team

Eleven Claude Code agents, each one a role on the team, led by the Product Manager. Their definitions live in `.claude/agents/komichi-app-team/`. Claude Code finds them there on its own (it scans `.claude/agents/` and its subfolders), and every description starts with "Komichi App Team" so you can spot them in `/agents`.

| Agent | Name to call | What it owns |
| --- | --- | --- |
| Product Manager (lead) | `product-manager` | Brian's main partner: takes any ask, decides what to do and who does it, leads the team, brings proposals with pros, cons and a recommendation |
| Product Lead | `product-lead` | The thinking: vision, roadmap, priorities, learner and competitor research, bets and how we'll know they worked. Never briefs members directly; its work reaches the team through the board |
| Browser Operator | `browser-operator` | Runs on Brian's own computer. Does hands-on tasks in a web browser there (setting up Creem, changing a dashboard setting, filling in forms), one task at a time from the Product Manager. Never types passwords, ID, bank or card details, and asks before anything that costs money, publishes or deletes. |
| Language Expert | `language-expert` | Study content: kana, kanji, words, verb forms, grammar, example sentences, furigana, readings, meanings, JLPT levels, checking against sources |
| UI/UX Designer | `ui-ux-designer` | Designing the app and the website: flows, screens, states and interaction, mockups of the real UI, design reviews, and design QA of what's built |
| Graphic Designer | `graphic-designer` | Brand and still visuals: social posts, carousels, profile and store images, ads, press kit |
| Motion Video Editor | `motion-video-editor` | Video and motion for marketing: reels, app previews, demo and launch videos, animated logo and posts |
| Web Engineer | `web-engineer` | Building and shipping: app code, landing page, beta sign-up and invites, Kit and other services, deploys, app store submission |
| Business Analyst & Strategist | `business-strategist` | Ways to make money, pricing research, partnerships and collaborations, market research and growth numbers |
| UX Writer | `ux-writer` | Every word in the app, and the website's buttons, forms, badges and short labels, in plain English for second-language readers. Fills the copy placeholders the others leave |
| Brand & Marketing | `brand-marketing` | The brand, positioning, the founder's story, campaigns and the launch plan, and every marketing word: landing page story sections, emails, posts, store listing, press, outreach |

## How to use them

- Start your day with the lead: `claude --agent product-manager` in the repo folder. It hands work to the others itself.

- Ask in plain words and Claude picks the right one, or name it: "Use the language-expert to check the N3 grammar examples."
- Run several at once for work that splits cleanly, for example the Graphic Designer on a post while the Web Engineer builds the page.

## What every agent knows

Each agent starts with three skills loaded, so they all work from the same facts and rules:

- `komichi-context`: the Komichi context brief (what the app is, who it's for, what's inside, brand, voice, pricing, positioning, what you can and can't claim). The shared Claude Doc version is "Komichi — Context brief".
- `komichi-house-rules`: Brian's standing decisions (working style, design principles, look, words, delivery).
- `komichi-voice`: the voice and writing guide for every word Komichi shows or sends.

The Language Expert also uses two Japanese skills Brian picked: `natural-japanese` (in `.claude/skills/`) and the `jlpt` level checker, which it installs for itself because its data is for non-commercial use only and stays out of this repo.

All three live in `.claude/skills/`. When the brief, a rule or the voice changes, update the file there and every agent picks it up.

## Reviews: how every member shows Brian work

Brian's hard rule: every review is an artifact he can decide in, without asking for it. Use the shared template, `docs/komichi-app-team/review-template.html`, so every review looks and works the same.

1. Copy the template into your working folder as `index.html`. Edit only the JSON in `<script type="application/json" id="review">`: a unique `id`, `title`, `question`, `from` (your role), `recommendation`, and at least 3 `options`, each with `id`, `name`, `learner`, `pros`, `cons`, `effort`, and its `light` and `dark` pictures (a `.mp4` file plays as a video, with `<name>-cover.png` as its poster). Mark your pick with `"recommended": true`. Optional: `"link"` and `"linkText"` on an option show a link under its text, for example to a full draft. Publish the two font files with it, `public/fonts/zen-maru-gothic-500.woff2` and `public/fonts/zen-maru-gothic-700.woff2`, served as `fonts/zen-maru-gothic-500.woff2` and `fonts/zen-maru-gothic-700.woff2`. The template loads no Google Fonts: Google came back "ties found" in the tools check.
2. Put the pictures (real screenshots, PNG or JPEG) next to it and publish with `publish_files` (title and icon on the first publish).
3. Declare its capabilities once: `declare_capabilities` with `{"db": {}, "user": {}, "comments": {}}`.
4. Give Brian the link. Each option has a notes box, and there's one for the whole review; Brian doesn't use comment threads. When he presses Save and send, his pick and notes are saved in the artifact and your session is woken (the page posts one comment and resolves it at once). Read the answer with `db_get(slug, "review/answer")`: `choice`, `optionNotes`, `notes`, `savedAt`.
5. **A final check of finished work** (no choice to make, such as a post Brian already picked): set `"mode": "confirm"` and list each piece as an option. Each piece gets **Approve** and **Needs changes** buttons, and the bar gets **Approve all** (or **Approve** for a single piece), which approves and saves in one press. The answer has `decisions` (`approve` or `change` per piece) and `choice` is `approve-all` when everything is approved. Never write "approve both" in the recommendation of a page that has no button for it.
5. For the next round, republish the same artifact with a new `id`, so an old answer isn't read as the new one.
