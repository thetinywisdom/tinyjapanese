# Tiny Japanese

A free web app for learning Japanese from zero to N1. No account; progress stays
on the device. Design: `docs/superpowers/specs/2026-12-05-tinyjapanese-design.md`.

## Rules

- Before every commit run: `npm run typecheck && npm run lint && npm test && npm run build`.
- Never merge to `main` (which deploys the live site) without the owner's explicit OK. Show a preview first.
- UI components come from shadcn/ui: `npx shadcn@latest add <name>`. Write a component by hand only when shadcn has nothing close. Edit the copied files in `src/components/ui/` to fit the look rather than wrapping them. After adding one, check its `cn` import points at `@/lib/utils`.
- Credit every data source in `CREDITS.md` and in the app.
- The earlier site (`thetinyjapanese` repo) is reference only; never modify it.
- Browser tests: Playwright is preinstalled; never run `playwright install`. Pass `--trace off`.

## Commands

- `npm run dev`: local server at /tinyjapanese/
- `npm test`: unit tests (Vitest)
- `npm run e2e`: browser tests (Playwright)
- `npm run build:preview`: a build that opens from any folder (relative paths, in-memory router, no service worker), for previews
