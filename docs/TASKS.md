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
- [x] Owner: opened the URL on a real Android phone: fills the screen, tap-to-fullscreen works (2026-12-13)

## Phase 1 — Aren Valen animation slice (P0)
- [x] Owner: add `character_sheet.png` original (all 4 Aren Valen originals present)
- [x] Part cutter `tools/cut-parts.mjs` (polygons, priority, grow/growDark, hole fill, 0.5× resample, faces, splash) + `cut.json` for Aren: 7 parts, 4 faces
- [x] Puppet engine (`src/view/puppet`): flat z-order + hierarchical transforms, keyframe sampler, cross-fade, markers, face swap, life layers, hit-stop freeze
- [x] `humanoidSword` template: idle, attack, skill (Aegis Charge), hit, victory, ult_pose, death
- [x] Animation Test Lab (`#lab`): DOM panel (anims, expressions, speed 0.1–2×, life/loop/pivots, FPS), training dummy
- [x] Feel toolkit v1: hit-stop, white flash, sparks + ring, camera shake, pooled damage numbers, weapon trail
- [x] Ultimate *Valor of Aegis*: splash cut-in → shield-raise pose → giant glowing shield, ground rings, light beam, big damage, barrier
- [ ] **Owner:** check on the phone (push needed): look, feel, FPS → go/no-go for the custom rig
- [ ] Blink: needs an "eyes closed" face from ChatGPT (life layer ready to use it)
- [ ] Atlas pack script (one texture per hero) + splash as WebP/JPEG (splash PNG is 1.8 MB of the hero's 2.7 MB)
- [ ] Optional polish: hand-paint hidden cape area behind the crossguard (auto-fill leaves a faint gold smear)
- Production time for Aren's cut (first hero, includes building the tool): ~1.5 h of iteration; a new hero should take ~20–40 min of polygon work in `cut.json`

## Phase 2 — Save system & virtual servers (P0)
See TECHNICAL_SPEC §6.

## Phase 3 — Combat core (P0/P1)
## Phase 4 — First playable loop, share with friends (P1)
Includes Ascension Altar 1★–4★ + Quick Merge, Level Link, gacha + pity, campaign, AFK, PWA.
## Phase 5 — Depth (P2)
## Phase 6 — Optional (P3)
