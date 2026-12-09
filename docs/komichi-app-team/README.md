# Komichi App Team

Eight Claude Code agents, each one a role on the team, led by the Product Manager. Their definitions live in `.claude/agents/komichi-app-team/`. Claude Code finds them there on its own (it scans `.claude/agents/` and its subfolders), and every description starts with "Komichi App Team" so you can spot them in `/agents`.

| Agent | Name to call | What it owns |
| --- | --- | --- |
| Product Manager (lead) | `product-manager` | Brian's main partner: takes any ask, decides what to do and who does it, leads the team, brings proposals with pros, cons and a recommendation |
| Language Expert | `language-expert` | Study content: kana, kanji, words, verb forms, grammar, example sentences, furigana, readings, meanings, JLPT levels, checking against sources |
| UI/UX Designer | `ui-ux-designer` | Designing the app and the website: flows, screens, states and interaction, mockups of the real UI, design reviews, and design QA of what's built |
| Graphic Designer | `graphic-designer` | Brand and still visuals: social posts, carousels, profile and store images, ads, press kit |
| Motion Video Editor | `motion-video-editor` | Video and motion for marketing: reels, app previews, demo and launch videos, animated logo and posts |
| Web Engineer | `web-engineer` | Building and shipping: app code, landing page, beta sign-up and invites, Kit and other services, deploys, app store submission |
| Business Analyst & Strategist | `business-strategist` | Ways to make money, pricing research, partnerships and collaborations, launch and growth strategy |
| Writer | `writer` | Every word Komichi shows or sends, and anything written as Brian: app copy, landing page, emails, posts, store listing, press, outreach. Fills the placeholders the others leave |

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
