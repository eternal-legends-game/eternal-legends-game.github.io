# Game Design

*Living document. Origin of each item: `PROJECT_CONTEXT.md`. Approved decisions: `DECISIONS.md`. Numbers are starting values for balancing.*

## Pillars
1. Beautiful character designs (Mini Anime art, chibi battle sprites, same character in both).
2. Premium, lively animation and satisfying hits.
3. Deep collection + progression without grind (Level Link, Quick Merge).
4. Strategic 5-hero teams (elements, roles, synergy, boss mechanics).
5. Idle/AFK friendly, offline, lightweight.

## Core loop
Summon → build team → battle (auto basics, player-timed skills/ultimates) → rewards (campaign + AFK) → level Core heroes / merge / equip → harder content → summon …

## Combat
- 5 heroes vs up to 5 enemies (or a boss with adds), side view, front/back rows.
- Per hero: Basic (auto, 1–3 combo variants) · Active (cooldown) · 2 Passives · Ultimate (energy 0–100).
- Energy: Basic +8, Active +15, taking damage +5–10, kill +10.
- Modes: Manual (player casts Actives + Ultimates) · Semi-Auto (Actives auto, Ultimates manual) · Auto.
- Speed 1× / 2× / 4× (4× unlocks after campaign progress; simplified VFX).
- Ultimate cinematic 1.5–4 s (splash-art cut-in), with full / quick / skip settings.
- Elements: Fire > Nature > Water > Fire; Light ⟷ Dark; ±25%.
- v1 mechanics: element advantage, status effects (Burn, Poison, Stun, Freeze, Silence, DEF Down, ATK Up, Shield, Regen — pick ~6 for launch), Break/Stagger on bosses, synergy (3/5 same element or faction), boss phases (Normal → Enraged → Ultimate phase).
- Later: elemental reactions (P2), field effects and team combos (P3).

## Heroes & gacha
- Rarity: Rare / Epic / Legendary (~2–3%), with pity. Rare heroes cap at 3★ and are the main merge material.
- Launch roster 8–12; grow to ~30; 50–100 long-term.
- Reference hero: **Aren Valen** — Legendary · Tank · Light. Basic *Royal Slash*; Active *Aegis Charge* (dash, path damage, self-shield, CD 8 s); Passive *Guardian* (front row takes less damage), *Last Stand* (DEF up < 30% HP); Ultimate *Valor of Aegis* (light wave: damage all enemies, shield all allies).

## Progression
| Axis | Rule |
|---|---|
| Level | EXP/gold spent on 5 **Core** heroes; others follow **Level Link** (5th-highest level, capped by stars) |
| Stars / Ascension | **Ascension Altar** merge: copies + same-rarity heroes at the required star tier; **Quick Merge** |
| Awakening | At 5★ and 6★ via merge: passive/ultimate upgrade + visual upgrade (aura, palette, extra layer) |
| Skill levels | Skill books (P2) |
| Equipment | 4 slots, fixed stats by tier (P2) |
| Artifact | 1 slot, unique effect (P3) |

Draft merge table (tuned by the economy sim):

| Upgrade | Same-hero copies | Other heroes (same rarity, required tier) |
|---|---|---|
| 1★→2★ | 1 | — |
| 2★→3★ | 1 | 1 at 2★ |
| 3★→4★ | 1 | 2 at 3★ |
| 4★→5★ | 1 | 2 at 4★, same element |
| 5★→6★ | 2 | 2 at 5★ |

Starting stars: Rare 1★ (max 3★), Epic 2★ (max 6★), Legendary 3★ (max 6★). Universal Soul item = one "other hero" slot.

## Modes
- P1: Campaign (chapter map), AFK rewards (12 h cap, timestamp-based), Training Ground (damage dummy + stats).
- P2: Challenge framework → Endless Tower, Elemental Dungeon, Boss Raid (damage-score tiers).
- P3: Random dungeon.

## Meta features
- P2: Hero Codex, achievements, light daily missions.
- P3: Replays UI, hero bonds, monster encyclopedia, skins, local profiles.

## Menus (landscape)
Home · Heroes (incl. Ascension Altar) · Summon · Adventure · Formation · Inventory · AFK Rewards · Settings. Server select before entering.
