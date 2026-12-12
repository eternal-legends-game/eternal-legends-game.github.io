# Tasks

*Roadmap detail: `REVIEW_2026-12-13.md` §J. Priority: P0 foundation · P1 core · P2 expansion · P3 optional.*

## Phase 0 — Foundation (P0) ← current
- [x] Project scaffold: Vite + TypeScript strict + Phaser 4.2.1 + Preact + Vitest
- [x] Layer folders + architecture boundary test
- [x] Seeded RNG + tests
- [x] Placeholder boot scene + rotate-device overlay
- [x] Docs: CLAUDE.md, README, DECISIONS, TECHNICAL_SPEC, GAME_DESIGN, ANIMATION_GUIDE, ASSET_PIPELINE, TASKS, DEVELOPMENT_LOG
- [x] Git repository
- [x] GitHub Actions deploy workflow (test → build → GitHub Pages)
- [x] Owner: GitHub Organization `eternal-legends-game` + public repo `eternal-legends-game.github.io`, Pages source = GitHub Actions
- [x] First commit + push; Actions run succeeded
- [x] Production URL **https://eternal-legends-game.github.io/** loads (Phaser 4.2.1 WebGL, no console errors), checked in the browser pane
- [ ] Owner: open the URL on a real phone

## Phase 1 — Aren Valen animation slice (P0)
- [x] Owner: add `character_sheet.png` original (all 4 Aren Valen originals present)
- [ ] Cut Aren Valen into parts + face textures
- [ ] Atlas pack script
- [ ] Puppet rig engine + `humanoid_sword` template + life layers
- [ ] Animation Test Lab scene
- [ ] One enemy placeholder; feel toolkit v1 (hit-stop, flash, shake, numbers, trail)
- [ ] Ultimate cut-in *Valor of Aegis* using `splash_clean.png`
- [ ] Measure 60 FPS on a phone; record per-hero production time
- [ ] Owner approves the look (go/no-go for the rig approach)

## Phase 2 — Save system & virtual servers (P0)
See TECHNICAL_SPEC §6.

## Phase 3 — Combat core (P0/P1)
## Phase 4 — First playable loop, share with friends (P1)
Includes Ascension Altar 1★–4★ + Quick Merge, Level Link, gacha + pity, campaign, AFK, PWA.
## Phase 5 — Depth (P2)
## Phase 6 — Optional (P3)
