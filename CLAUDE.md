# Komichi

The app was called Tiny Japanese; the repository and the address still use `tinyjapanese`.

A free web app for learning Japanese from zero to N1. No account; progress stays
on the device. Design: `docs/superpowers/specs/2026-12-05-tinyjapanese-design.md`.

## Rules

- Before every commit run: `npm run typecheck && npm run lint && npm test && npm run build`.
- Never merge to `main` (which deploys the live site) without the owner's explicit OK. Show a preview first.
- UI components come from shadcn/ui: `npx shadcn@latest add <name>`. Write a component by hand only when shadcn has nothing close. Edit the copied files in `src/components/ui/` to fit the look rather than wrapping them. After adding one, check its `cn` import points at `@/lib/utils`.
- Credit every data source in `CREDITS.md` and in the app.
- The earlier site (`thetinyjapanese` repo) is reference only; never modify it.
- Motion: use the project's animation skills (in `.claude/skills/`) for their purposes: `find-animation-opportunities` to find where motion helps (and where it doesn't), `improve-animations` to audit existing motion, `animate` to build one animation, `choreograph` when several elements move together.
- Browser tests: Playwright is preinstalled; never run `playwright install`. Pass `--trace off`.

## Commands

- `npm run dev`: local server at /tinyjapanese/
- `npm test`: unit tests (Vitest)
- `npm run e2e`: browser tests (Playwright)
- `npm run build:preview`: a build that opens from any folder (relative paths, in-memory router, no service worker), for previews

## Komichi App Team

Eleven agents in `.claude/agents/komichi-app-team/`, led by `product-manager` (run it as the main session: `claude --agent product-manager`) (see `docs/komichi-app-team/README.md`). Hand work to the one whose role fits:

- `product-manager`: Brian's main partner; plans, leads the team, brings proposals
- `product-lead`: vision, roadmap, priorities, what to build next and why (the thinking; the Product Manager does the tracking)
- `browser-operator`: hands-on tasks in a web browser on Brian's own computer (accounts, dashboards, forms), given by the Product Manager; never types passwords, ID or payment details
- `language-expert`: study content (kanji, words, verb forms, grammar, furigana, JLPT levels, sources)
- `ui-ux-designer`: designing the app and website (flows, screens, states), design reviews and design QA of builds
- `graphic-designer`: brand, social posts and still marketing visuals
- `motion-video-editor`: reels, videos and motion for marketing
- `web-engineer`: landing page, sign-up and services, deploys, app store submission, app code
- `business-strategist`: ways to make money, pricing, partnerships, market research and growth numbers
- `ux-writer`: every word in the app and the website's buttons, forms and labels, in plain English (others leave placeholders)
- `brand-marketing`: the brand, campaigns, the launch plan and all marketing writing, including anything written as Brian

Each one starts with the `komichi-context` (the context brief), `komichi-house-rules` and `komichi-voice` skills from `.claude/skills/`.
