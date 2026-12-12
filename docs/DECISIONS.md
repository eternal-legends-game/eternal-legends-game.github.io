# Architecture & design decisions (ADR log)

Each entry: **date · decision · why**. Approved by the owner unless marked *proposed*. Details and rationale: `REVIEW_2026-12-13.md`.

| # | Date | Decision | Why / reference |
|---|---|---|---|
| 001 | 2026-12-13 | **Phaser 4** (pinned 4.2.1) + TypeScript (strict) + Vite | Phaser 4 stable since Apr 2026; avoid starting on v3. Review §C-1 |
| 002 | 2026-12-13 | **No GSAP**; all canvas animation on Phaser's clock | Two clocks break battle speed/pause. §C-1 |
| 003 | 2026-12-13 | **DOM/Preact UI for menus & HUD; Phaser for battle/cinematics** | Gacha games are menu-heavy; CSS gives responsive layout, scrolling, text input. §C-2 |
| 004 | 2026-12-13 | **Landscape everywhere**; portrait phones see a rotate overlay | Avoid rotating between menus and battle; orientation lock unreliable on mobile. §D-3 |
| 005 | 2026-12-13 | **Deterministic pure-TS battle sim**, separate from presentation; hit timings in skill data | Enables speed controls, AFK, replays, Training Ground, balance tests. §C-4, §D-20 |
| 006 | 2026-12-13 | **Row/slot-based positions**, no pathfinding; approach/dash is visual only | Simplicity. §D-23 |
| 007 | 2026-12-13 | **Data-driven heroes** with shared effect vocabulary + rare per-hero scripts | Scale to 50–100 heroes. §C-5 |
| 008 | 2026-12-13 | **Custom Puppet cutout rig** for battle characters; AI frame sprites only for VFX/cut-ins | Zero-cost (no Spine); AI frames drift. §H-2, §D-21 |
| 009 | 2026-12-13 | **Zero-cost toolchain** only | Owner requirement. Review "Zero-cost toolchain" |
| 010 | 2026-12-13 | **Merged progression**: Level, Stars/Ascension, Awakening (replaces Evolution), Skill levels, Equipment, Artifact, Element, Synergy | 8 clear axes instead of 11 overlapping. §E-2 |
| 011 | 2026-12-13 | **Hero Merge — Ascension Altar** (same-hero copies + same-rarity heroes at the required star tier) + **Quick Merge** (≤3★ by default) | Owner request. §E-6 |
| 012 | 2026-12-13 | **Level Link**: 5 Core heroes (top-5 invested level) levelled manually; all others use the 5th-highest level, capped by star; computed, never stored; refunds = actual spending | Owner request + example A–F. §E-7 |
| 013 | 2026-12-13 | **5 elements** (Fire > Nature > Water > Fire; Light ⟷ Dark) | 8 elements multiply balancing/VFX work. §D-17 |
| 014 | 2026-12-13 | **v1 combat mechanics**: element advantage, ~6 status effects, Break/Stagger on bosses, synergy, boss phases. Later: reactions (P2), field effects/combos (P3) | Balanceable solo, readable on screen. §D-18 |
| 015 | 2026-12-13 | **3 rarity tiers** (Rare / Epic / Legendary ~2–3%) with pity | Art cost per tier; Rare heroes become merge material. §D-19 |
| 016 | 2026-12-13 | **Virtual servers in IndexedDB**: one document per server, atomic writes, rotating backups, migrations, export/import; first launch creates `server_1a` then shows server select (never auto-enter) | §F, §D-1 |
| 017 | 2026-12-13 | **Static hosting on GitHub Pages under a free GitHub Organization** (repo `<org>.github.io`, public, deployed by GitHub Actions) + PWA; no backend/accounts. Never change the URL once friends play | Owner chose GitHub over Vercel (one account). A separate org gives the game its own origin, so its storage is fully separate from the owner's other github.io projects (e.g. Self Quest). Public repo accepted: others can view/fork, not modify |
| 022 | 2026-12-13 | **`Scale.EXPAND` with a 1280×720 safe area** (replaces `FIT`) + tap-to-fullscreen on touch devices | Owner saw black side bars on a 20:9 phone. Commercial-style layout: fill the screen, keep important content in the safe area |
| 021 | 2026-12-13 | All browser storage keys prefixed (`eternal-legends` DB, `el_` keys) | Defence in depth against name clashes with other games on similar hosts |
| 018 | 2026-12-13 | **Roadmap order**: Phase 1 = Aren Valen animation slice before the save system | Risk first. §E-1, §J |
| 019 | 2026-12-13 | Local player profiles **postponed** (P3); server records carry `profileId: 'local'` | §E-4 |
| 020 | 2026-12-13 | Project lives in `Documents\eternal-legends` (OneDrive); `node_modules` syncs too (junction workaround fails with npm 11) | Owner chose Documents. Revisit if OneDrive causes install errors. TECHNICAL_SPEC §8 |
