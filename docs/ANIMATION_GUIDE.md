# Animation Guide

*Living document. Rationale: `REVIEW_2026-12-13.md` §H.*

## Approach
- Battle characters: **custom Puppet cutout rig** (one master chibi image → 10–15 parts with pivots), behind a `CharacterView` interface.
- AI frame-by-frame sprites: **VFX and cut-ins only** (character frames drift between AI generations).
- Ultimates: **splash-art cut-in** (dim → slide-in with parallax + speed lines + name → flash → battlefield effect).
- Everything runs on Phaser's clock so battle speed and pause apply.

## How to add a hero (current pipeline)
1. Put originals in `assets-src/heroes/<id>/original/` (see ASSET_PIPELINE).
2. Write `assets-src/heroes/<id>/rig/cut.json` (copy Aren's): part polygons in master-image pixels, priority order, pivots, `grow`/`growDark` for weapons, `fill` polygons for hidden areas behind moving parts. Use `node tools/grid.mjs <img> <out> 25 x,y,w,h scale` to measure coordinates, and `--debug <dir>` on the cutter to see an ownership map.
3. `node tools/cut-parts.mjs <id>` → `public/assets/heroes/<id>/` (parts, faces, splash, rig.json).
4. Pick an archetype template (`src/view/puppet/templates/`), override signature animations only.
5. Check every animation in the Lab (`#lab`) at 0.1–0.3× speed for holes, ghost lines and seams.

## Facing convention
Heroes are drawn **facing right** (toward the enemy side): chibi masters must be generated facing right (head turned right, front arm toward the right). Templates use forward = +x and are never mirrored for heroes; enemies (left-facing art or mirrored) stand on the right.

## Feel layers (automatic, on top of every animation)
- **Life layers:** breathing, head tilt, cape/weapon sway (weighted per animation via `life`).
- **Springs:** cape, head and shield arm lag behind and overshoot based on body velocity.
- **Blending:** cross-fade between animations; rotations take the shortest path.

## Rig format (implemented: `src/view/puppet/types.ts`)
- Part hierarchy: hair_back, body, cape, leg_l/r, arm_upper_l/r, arm_lower_l/r, hand_l/r, weapon, shield, head, face, hair_front.
- Per part: texture frame, pivot (x, y), parent, z-order, rest offset/rotation.
- Animations: keyframe tracks per part (rotation, offset, scale, alpha, texture swap) with easing and **event markers** (`hit`, `spawnVfx`, `sfx`, `footstep`). Markers are cosmetic; gameplay hit timing comes from skill data.
- **Archetype templates** (`humanoid_sword`, `humanoid_staff`, `humanoid_bow`, `humanoid_fist`, `large_beast`) provide idle, run, attack, cast, skill, hit, death, victory, ult_pose. Heroes override only signature moves.
- **Life layers** on every animation: breathing, hair/cape spring motion, blinking, weapon sway.
- **Expressions:** face texture swap — neutral, battle, hurt, ultimate.

## Animation states & priorities
Idle 1 · Move 2 · Attack 3 · Skill 4 · Ultimate 5 · Hit 6 · Stun 7 · Knockback 8 · Death 9 · Victory 10. Higher priority interrupts lower unless the playing animation is marked non-interruptible (e.g. Ultimate).

## Feel toolkit
Hit-stop 50–120 ms · white impact flash 1–2 frames · screen shake tiers (with "reduce shake" setting) · camera push-in on skills/ults · weapon trails (element colour) · pooled damage numbers (crit bigger) · ~6 shared VFX tinted per element.

## Animation Test Lab (Phase 1)
Pick hero/animation · play/pause · scrub · speed 0.1×–2× · loop · show pivots/bones/boxes/markers · drag pivots → copy JSON · trigger skills on a dummy · FPS/draw-call overlay · splash vs chibi side-by-side.

## QA checklist per hero
- [ ] Idle feels alive (breath, blink, hair/cape motion)
- [ ] Attack has anticipation → strike → recovery; hit marker aligns with skill `hitTimes`
- [ ] No gaps/seams at joints in any pose
- [ ] Expressions swap without head jump
- [ ] Ultimate cut-in uses clean splash (no text)
- [ ] 60 FPS on mid-range phone with 10 units
