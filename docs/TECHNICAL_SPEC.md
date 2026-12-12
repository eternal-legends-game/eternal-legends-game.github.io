# Technical Specification

*Living document. Rationale for each choice: `REVIEW_2026-12-13.md` (§ references below). Decisions: `DECISIONS.md`.*

## 1. Stack
| Area | Choice |
|---|---|
| Rendering / battle | Phaser 4 (pinned `4.2.1`), WebGL with Canvas fallback |
| Menus / HUD | Preact (DOM overlay `#ui` above canvas `#game`) |
| Language | TypeScript, `strict` + `noUncheckedIndexedAccess` |
| Build / dev | Vite |
| Tests | Vitest (`tests/**/*.test.ts`) |
| Storage (Phase 2) | IndexedDB via `idb` |
| Offline (Phase 4) | `vite-plugin-pwa` |
| Hosting | GitHub Pages under a free GitHub Organization: repo `<org>.github.io` (public), deployed by `.github/workflows/deploy.yml` (test → build → publish `dist/`). Vite `base` stays `/` because the site is served at the domain root |

Not used: GSAP, Howler, Spine, any backend.

**Stale-cache guard (until the PWA service worker, Phase 4):** GitHub Pages serves `index.html` with `Cache-Control: max-age=600`, and each deploy deletes the previous build's hashed assets. A cached page then requests missing files (404, blank screen). An inline script in `index.html` catches a failed `<script>`/`<link>` load and reloads once with `?r=<timestamp>` (guard flag `el_stale_reload` in sessionStorage prevents loops); `main.ts` clears the flag and strips `?r` after a successful boot.

## 2. Layers (§C-3)
```
ui (Preact)        view (Phaser)          ← presentation only
        session (ServerSession)           ← one entered server: state + autosave
systems (meta rules)   sim (battle)       ← pure TS, deterministic
        content (data + validators)
        core (rng, version, events, utils)
save (IndexedDB) — used only by session
```
Rule: `core`, `content`, `sim`, `systems`, `save`, `session` never import Phaser, Preact, `view` or `ui`. Enforced by `tests/architecture.test.ts`.

## 3. Battle simulation contract (§C-4)
- Fixed timestep (target 30 ticks/s of game time), seeded `Rng` from `src/core/rng.ts`.
- Units occupy formation slots (front/back rows). No movement or pathfinding in the sim.
- **Out:** event stream — `actionStart`, `hit`, `damage{amount,crit,element}`, `heal`, `buffApplied`, `energyChanged`, `ultReady`, `death`, `waveCleared`, `battleEnd`.
- **In:** commands only — `castActive(unitId)`, `castUltimate(unitId)`, `setMode('manual'|'semi'|'auto')`, `pause()`, `resume()`.
- Each skill declares `windup` and `hitTimes[]` (seconds). Animations are authored to match; the sim never waits for them.
- Ultimate cut-ins pause the sim; resolution happens exactly once, even when skipped.
- Speed 1×/2×/4× multiplies both the sim tick rate and Phaser's time scale.
- Damage: `ATK × skillMult × 100/(100+DEF) × element × crit × other` (all configurable).

## 4. Hero data (§C-5)
Heroes are `HeroDef` objects in `src/content/heroes/`: id, name, element, role, rarity, rig archetype, base stats, basic/active/2 passives/ultimate built from a shared effect vocabulary (damage, heal, shield, buff, debuff, DoT, cleanse, energy, summon, taunt, revive), target selectors and triggers. Optional per-hero `script` hook (<10% of heroes). A build-time validator checks all content.

## 5. Progression rules (§E-2, §E-6, §E-7)
- **Level Link:** `effectiveLevel = max(investedLevel, min(linkLevel, starCap(hero)))`, where `linkLevel` = 5th-highest `investedLevel` (no link with < 5 heroes). Computed on read, never stored. Levelling a linked hero starts from its effective level. Each hero tracks `spentExp`/`spentGold`; refunds return actual spending.
- **Ascension Altar:** rules table in `src/content/ascension.ts`; same-hero copies + same-rarity heroes at the required star tier; locked/teamed heroes excluded from auto-fill; Quick Merge (`planQuickMerge`) defaults to ≤3★; merge = one state update + immediate save.

## 6. Save system (§F) — Phase 2
- DB `eternal-legends`: stores `meta` (prefs, counters), `servers` (`ServerRecord`), `saves` (key `[serverId, slot]`, slot ∈ `current|backup1|backup2`).
- One `SaveDoc` per server (`serverId`, `saveVersion`, `savedAt`, `state`), written in a single transaction with backup rotation.
- Load: current → migrate → validate → else backup1 → backup2 → else offer raw download + reset.
- Autosave: dirty flag + ~10 s debounce + immediately on `visibilitychange:hidden`, `pagehide`, battle end, summon, merge.
- Server IDs `server_1a, 1b … 1z, 2a …` from a persistent counter; never reused. `profileId: 'local'` on every record.
- Export/import `.elsave` (gzip JSON); import always creates a new server; reject saves from newer game versions.
- Request `navigator.storage.persist()` on first entry.

## 7. Rendering & performance
- **Safe area 1280×720 with `Scale.EXPAND`:** the game area grows to fill any screen shape (e.g. 20:9 phone → ~1940×720; 4:3 tablet → 1280×960), so there are no black bars. Characters, HUD and text stay inside the centred 1280×720 safe area; backgrounds and decoration must cover up to ~21:9 wide and 4:3 tall. Scenes lay out from `scale.width/height` and re-layout on `RESIZE`. Landscape only (portrait phones → rotate overlay).
- **Fullscreen:** on touch devices the first tap calls `scale.startFullscreen()` with `fullscreenTarget: document.body` (so the DOM UI stays visible). Works on Android Chrome; iPhone Safari doesn't support it, so iPhone gets fullscreen via PWA "Add to Home Screen" (Phase 4).
- Atlases ≤ 2048² (per-hero battle atlas usually ≤ 1024²). Load per battle, unload after.
- Pool damage numbers, hit sparks, projectiles. Quality presets Low/Medium/High.
- Profile on a real mid-range Android phone from Phase 1 onward. Target 60 FPS with 10–15 units.

## 8. Dev setup
- Node 26, npm 11, Git.
- **OneDrive:** the project is inside OneDrive, so `node_modules` (~194 MB, ~7,400 files at Phase 0) syncs too. A junction to a folder outside OneDrive was tried and failed: npm 11 deletes the junction ("Removing non-directory") and recreates a real folder. Accepted for now, since `npm install` runs rarely. If OneDrive locks files during an install (EPERM/EBUSY errors), pause OneDrive syncing and retry. If it becomes a real problem, move the project to a non-synced folder such as `C:\Users\ASUS\Projects\eternal-legends` (GitHub remains the backup).
- `npm run dev` binds to the LAN for phone testing during development only. Friends use the static production URL.
