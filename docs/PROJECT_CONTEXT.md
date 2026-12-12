# ETERNAL LEGENDS: Project Context

*Source: the owner's ChatGPT design conversation "Konsep Game Gacha Idle" (12 owner messages, Malay), read in full on 2026-12-13, plus the owner's final review brief. This is a **structured summary**, not a transcript. Each item is tagged:*

- **[OWNER]**: the owner chose or stated it
- **[GPT-PROPOSED]**: ChatGPT proposed it and the owner did not explicitly confirm it
- **[SUPERSEDED]**: replaced by a later decision in the same conversation

---

## 1. Origin and intent

- **[OWNER]** A gacha game with beautiful, lively animation that **isn't heavy**, plus idle/AFK, levels, many characters, mechanics, strategy and nice effects. **For personal use, not for publishing.**
- **[GPT-PROPOSED]** Name and concept: *ETERNAL LEGENDS*, a Fantasy Chibi Idle Gacha RPG (kingdoms, dungeons, monsters, bosses, heroes).
- **[GPT-PROPOSED]** Direction "A with a bit of C": idle gacha RPG that runs on auto, where the player can control Ultimates and targeting and trigger combos.

## 2. Art style

- ChatGPT showed three styles: **A: Chibi SD**, **B: Mini Anime**, **C: Pixel Anime**.
- **[OWNER]** "I like B, but I agree with you." → **Style B (Mini Anime) for hero/menu art, Style A (Chibi) for battle sprites.**
- **[OWNER]** Animation quality: **B: Premium** (anticipation, follow-through, squash & stretch, impact frames, trails, particles, dynamic camera).
- **[OWNER]** Asset workflow: **AI-generated**.
- **[OWNER]** Platforms: **both** PC and mobile browser.
- **[GPT-PROPOSED]** Use selective "C: Full Cinematic" treatment for Ultimates only.

## 3. Combat (owner's settings)

- **[OWNER]** Combat: **Hybrid** · Ultimate: **Cinematic** · Formation: **5 heroes** · Camera: **Side view**.
- **[GPT-PROPOSED]** 5 heroes vs up to 5 enemies, or a few enemies plus one boss.
- **[GPT-PROPOSED]** Free 5-slot formation; front/middle/back positions matter (tanks more likely targeted, archer back-row bonuses, assassins dive the backline).
- **[GPT-PROPOSED]** Battle UI: boss/enemy HP at the top; battlefield in the middle; **5 hero portraits at the bottom** with HP, Energy and Ultimate gauge; **Auto / Speed / Pause on the right**; the Ultimate button glows when ready.
- **[GPT-PROPOSED]** Per hero: Basic Attack (1–3 combo variants, automatic, based on attack speed) · 1 Active (cooldown) · 2 Passives · 1 Ultimate (energy).
- **[GPT-PROPOSED]** Energy 0–100: Basic +8, Active +15, taking damage +5–10, kill +10 (initial values).
- **[GPT-PROPOSED]** Ultimate cinematic 2–4 s: dim battlefield → zoom → portrait cut-in + Ultimate name → special move → VFX → camera returns → damage/buffs resolve. Options: **full / quick / skip**. Skipping must never skip the damage.
- **[GPT-PROPOSED]** Six strategic mechanics: elemental reactions, Break & Stagger (boss break gauge), team combos, summon assists (pets/spirits), battlefield effects (ice, fire, healing zones), status effects (Burn, Freeze, Poison, Stun, Slow, Silence, DEF Down, ATK Up, Shield, Regen).
- **[GPT-PROPOSED]** Enemy archetypes: Goblin (fast), Golem (slow/heavy), Assassin (backline), Mage (AoE), Healer, Dragon boss. Bosses have 3 phases: Normal → Enraged → Ultimate phase.
- **[GPT-PROPOSED]** Speeds: 1× / 2× / **4×** (4× simplifies VFX). Modes: Auto, Hybrid, Manual (future).
- **[GPT-PROPOSED]** Damage formula: `ATK × skillMult × 100/(100+DEF) × element × crit × other`, all configurable.
- **[GPT-PROPOSED]** Targeting: nearest, lowest HP, highest threat, backline, random, boss priority (per skill).
- **[GPT-PROPOSED]** Architecture rules: combat logic separate from animation; fixed-timestep sim; rendering independent of sim speed; data-driven skills; shared animation interface; pooled effects; UI never mutates combat state; seeded RNG where reproducibility matters.

## 4. Elements and synergy

- **[GPT-PROPOSED, first version]** 5 elements: Fire > Nature > Water > Fire; Light ⟷ Dark.
- **[GPT-PROPOSED, tech spec]** 8 elements: Fire, Water, Nature, Light, Dark, **Lightning, Ice, Wind** (contradicts the 5-element version; unresolved).
- **[GPT-PROPOSED]** Reactions, e.g. Fire + Wind = Flame Tornado, Water + Lightning = Chain/Electro Shock, Ice + Physical = Armor Shatter, Nature + Water = Regeneration, Light + Dark = Eclipse Burst. Defined in data, and only a few combos.
- **[GPT-PROPOSED]** Synergy: 3 Fire → +15% ATK; 3 Nature → +15% HP; 2 Light + 2 Dark → special; 5 same faction → team bonus. **Factions** exist.

## 5. Heroes and gacha

- **[GPT-PROPOSED]** Role archetypes: Knight (tank), Fire Mage, Archer, Priestess (healer), Assassin, Samurai (crit).
- **[GPT-PROPOSED]** Rarity: Common (grey) 40% · Rare (blue) 30% · Epic (purple) 20% · Legendary (gold) 8% · Mythic (red) 2%.
- **[GPT-PROPOSED]** Start with 12–20 heroes; 50–100 eventually.
- **[GPT-PROPOSED]** First test hero: **Aren Valen**, Legendary · Tank · Light.
  - Basic: *Royal Slash* (2 sword hits + shield strike)
  - Active: *Aegis Charge* (dash, damage along the path, self-shield, CD 8 s)
  - Passive 1: *Guardian* (front-row allies take less damage)
  - Passive 2: *Last Stand* (DEF up below 30% HP)
  - Ultimate: *Valor of Aegis* (leap to the centre, giant glowing shield, light wave: damage to all enemies + shield to all allies)
- **[GPT-PROPOSED]** Per-hero animations: idle (breathing, hair, blink), run/approach, attack, skill, ultimate, hit, stun, knockback, death/defeat, victory.

## 6. Progression and modes

- **[GPT-PROPOSED]** Progression: Level, Star rank (duplicates), Evolution (possibly a changed appearance), Equipment (weapon, armor, helmet, boots, accessory), Skill upgrades, Awakening, Artifacts.
- **[GPT-PROPOSED]** Modes: Campaign, Endless Tower, World Boss, Treasure Dungeon, Elemental Trial.
- **[GPT-PROPOSED]** AFK: computed from timestamps (no offline simulation), **12 h cap**, scales with campaign stage, optional claim multiplier, no internet needed.
- **[GPT-PROPOSED]** Main menu: Home · Heroes · Summon · Adventure · Formation · Inventory · AFK Rewards.
- **[GPT-PROPOSED]** Extras mentioned: achievements, daily missions, collection bonus, monster encyclopedia, Hero Bond, Ultimate Chain, Faction War, Pet System, Relic Collection, Character Evolution, Random Dungeon, Hero Codex (silhouettes for unowned heroes), Training Ground, Skins, World Map.

## 7. Animation and asset pipeline (from the ChatGPT tech spec v1.0)

- **[GPT-PROPOSED]** Do not rely on AI to generate every animation frame (face, outfit and weapon drift). Use AI artwork plus rigging/cutout plus sprite animation.
- **[GPT-PROPOSED]** Two methods behind one interface: **A. layered cutout rig** (idle, breathing, hair, walk, hit) and **B. frame-based sprites** (complex attacks, skills, Ultimates, victory).
- **[SUPERSEDED]** The earlier workflow step "AI-generate sprite sheets for Idle/Attack/Run/Hit/Victory" was replaced by the cutout + sprite hybrid above.
- **[GPT-PROPOSED]** Animation state priorities: Idle 1 · Move 2 · Attack 3 · Skill 4 · Ultimate 5 · Hit 6 · Stun 7 · Knockback 8 · Death 9 · Victory 10, with interruptible/non-interruptible flags.
- **[GPT-PROPOSED]** Animation events by time (attack, damage, effect, sound, camera, movement); attacks split into anticipation / active / recovery.
- **[GPT-PROPOSED]** AI asset stages: concept sheet (front, 3/4, full body, colours, weapon, expressions) → key poses → part separation → cleanup checklist → animation → integration. Per-hero folder: `concept/`, `rig/`, `sprites/`, `effects/`.
- **[GPT-PROPOSED]** **Animation Test Lab**: pick a character/state, play/pause, speed slider, frame stepping, background swap, scale, hitboxes, pivots, event markers.
- **[GPT-PROPOSED]** Quality settings Low / Medium / High; performance target 60 FPS with 10–15 active battle objects, verified on real devices.

## 8. Technology

- **[GPT-PROPOSED]** Phaser 3 + TypeScript + Vite, WebGL, IndexedDB, JSON data, Phaser particles, Web Audio, **GSAP for UI transitions and cinematic camera timelines**, TexturePacker-style atlases. (An earlier mention of PixiJS, Spine/DragonBones and Howler.js was not carried forward.)
- **[GPT-PROPOSED]** Responsive: desktop 16:9 landscape; mobile **landscape in battle, portrait for collection, inventory and menus**; safe areas.
- **[GPT-PROPOSED]** Required docs: README, GAME_DESIGN, TECHNICAL_SPEC, ANIMATION_GUIDE, ASSET_PIPELINE, DEVELOPMENT_LOG, TASKS.
- **[GPT-PROPOSED]** Claude Code rules: inspect first, one phase at a time, strict TS, validate data, test combat maths, run the build, keep the dev log, never claim completion without testing.

## 9. Virtual servers

- **[OWNER]** On entry, choose a server. At first there is only one. After playing on Server 1A, closing and reopening the game, **the player must choose a server again**. The player can add new servers, each a **fresh start that doesn't touch earlier progress**, e.g. to try a different meta or to let someone else play.
- **[GPT-PROPOSED]** Flow: loading → server select → pick → load that save → play. Never auto-enter the last server. **The first launch may show a short welcome screen, but the server must still be selected by the player.**
- **[GPT-PROPOSED]** Server card: name, created date, last played, level, chapter, hero count. Create / Rename / Delete (with strong confirmation). Export/import per server and for all servers; show the last backup date.
- **[GPT-PROPOSED]** Per-server isolated data includes gameplay settings specific to that save; global settings (language, volume, display) are shared.

## 10. Sharing with friends

- **[OWNER]** Wants a few friends to try the game, or play it themselves, unconnected to the owner's data. If anything were shared, they would just create a new server.
- **[GPT-PROPOSED → resolved]** Each device/browser has its own IndexedDB, so friends get fresh data even on "Server 1A". Creating servers is for multiple worlds or people **on the same device**.
- **[SUPERSEDED]** "No deploy: localhost + LAN (same Wi-Fi)" and "Cloudflare Tunnel" options.
- **[OWNER, final]** **Static hosting (e.g. Vercel) + IndexedDB + virtual servers; one URL; no accounts, backend or multiplayer; PWA offline after caching; backup export/import.** Cloudflare Tunnel is not the default.
- **[GPT-PROPOSED]** Optional local player profiles (A/B/C) for shared devices; to be evaluated.

## 11. Decisions made in Claude Code (2026-12-13)

- **[OWNER]** Approved every recommendation in ETERNAL_LEGENDS_REVIEW.md ("Decisions" section): landscape everywhere, DOM menus + Phaser battle, Phaser 4 without GSAP, custom Puppet rig, merged progression, first-launch flow, animation slice first, 5 elements, trimmed v1 mechanics, 3 rarity tiers with pity.
- **[OWNER]** **Zero-cost only:** no paid tools, licences, hosting or domains.
- **[OWNER]** **Hero merge:** to evolve or upgrade a hero through its stages, the player must also feed **other heroes of the same tier** (plus copies of the same hero). Designed as the Ascension Altar (review §E-6).
- **[OWNER]** **Quick Merge** on the altar: perform all valid merges in one go (review §E-6).
- **[OWNER]** **Level Link:** other heroes' levels follow the 5th-highest hero, or the lowest hero in the team, so heroes don't need levelling one by one. Recommended: the top-5 version (review §E-7).
- **[OWNER]** Confirmed top-5 behaviour with an example: A, B, C, D at 130 and E at 120 → level F (showing 120) once → F = 121 → link = 121 for everyone else. Levelling a linked hero starts from its current linked level.

## 12. Advice the owner received

- Two goals: the **experience** should feel like a commercial gacha game, while the **architecture** stays simple enough for one developer.
- Don't build multiplayer, accounts or a backend just to imitate commercial games.
- Finish **one hero completely** (Aren Valen) before scaling the roster.
- Review Claude's recommendations before accepting them, so the project doesn't balloon.
