# ETERNAL LEGENDS — instructions for Claude Code

Personal, single-player, offline-capable anime fantasy gacha idle RPG for desktop and mobile browsers. Built by one person with Claude Code. Not for commercial release.

## Read first
- `docs/PROJECT_CONTEXT.md` — origin of every design decision (owner vs proposed).
- `docs/DECISIONS.md` — approved decisions. Do not re-litigate them; propose changes as a new ADR.
- `docs/TECHNICAL_SPEC.md` — architecture, layer rules, save format.
- `docs/TASKS.md` — current phase and next tasks.
- `docs/REVIEW_2026-12-13.md` — full review report (rationale, risks, detailed designs such as §E-6 Hero Merge and §E-7 Level Link).

## Owner
- Writes in Malay; reply in Malay. Keep code, comments and docs in English.
- **Zero-cost only**: no paid tools, licences, hosting, domains or services.
- Wants review/plan before major architectural changes.

## Hard rules
1. Layers: `core`, `content`, `sim`, `systems`, `save`, `session` never import Phaser, Preact, `view` or `ui` (enforced by `tests/architecture.test.ts`).
2. The battle sim is deterministic (seeded `Rng`), fixed-timestep, and never waits on animation. Hit timings live in skill data; animations only listen.
3. Every save/load call takes an explicit `serverId`. No gameplay state in module-level globals.
4. Heroes are data, not classes. Per-hero scripts only for truly unique mechanics.
5. No GSAP. All in-canvas animation uses Phaser's clock (respects battle speed and pause).
6. One phase at a time. Each phase ends with tests + build passing and a manual check; never claim a feature works without running it.
7. Update `docs/DEVELOPMENT_LOG.md` and `docs/TASKS.md` at the end of each work session.

## Commands
- `npm run dev` — dev server (also on LAN for phone testing)
- `npm test` — unit tests (Vitest)
- `npm run build` — typecheck + production build to `dist/`
- `node tools/cut-parts.mjs <heroId> [--debug <dir>]` — cut a hero's chibi master into rig parts (see docs/ANIMATION_GUIDE.md "How to add a hero")
- `node tools/grid.mjs <in.png> <out.png> [step] [x,y,w,h] [scale]` — coordinate grid overlay for measuring part polygons
- Animation Test Lab: open the app with `#lab` (navigating to the same URL with only a hash change does not reload; use a real reload when testing changes)

## Assets
- Raw/original art: `assets-src/heroes/<heroId>/original/` (never edited in place).
- First reference hero: **Aren Valen** (Legendary · Tank · Light). Chibi master version of the sword is canonical.
