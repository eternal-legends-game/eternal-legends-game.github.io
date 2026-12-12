# Asset Pipeline

*Zero-cost tools only. Rationale: `REVIEW_2026-12-13.md` §H-3.*

## Folders
```
assets-src/
├── heroes/<heroId>/
│   ├── original/     ← untouched AI outputs (PNG, full resolution)
│   ├── reference/    ← compressed copies, reference only
│   ├── parts/        ← cut layers for the rig (Phase 1)
│   └── faces/        ← expression textures (Phase 1)
├── style-reference/  ← Style A/B/C samples from the concept chat
└── _inbox/           ← unsorted drops
```
Generated game assets (atlases, WebP portraits/splash) will be produced by a build script into `public/assets/` (Phase 1).

## Per-hero workflow
1. **Character sheet** (ChatGPT image): front + 3/4, palette HEX, 5 signature features → `original/character_sheet.png`.
2. **Splash art**, detailed/mature, 16:9, **no text or logos** → `original/splash_clean.png`.
3. **Chibi battle master**: side 3/4, neutral pose, limbs and weapons not overlapping the torso/face, **real transparent PNG** → `original/chibi_master.png`.
4. **Faces**: 4 expressions (neutral, battle, hurt, ultimate), same head size/angle as the master, real transparency → `original/faces.png`.
5. **Cut parts** in Krita / GIMP / Photopea; inpaint hidden areas (shoulder under arm, hair behind head).
6. **Pack** with `free-tex-packer-core` script → atlas ≤ 1024², WebP portrait + splash.
7. **Rig + signature animations** in the Animation Test Lab.
8. **QA** with the checklist in `ANIMATION_GUIDE.md`.

## Prompting rules (ChatGPT image generation)
- Generate in the **same chat** as the character sheet so the design stays consistent.
- Always: "original design, not based on any existing franchise".
- Ask for **real PNG transparency, not a checkerboard pattern**; fallback plain #FFFFFF.
- One image per message; regenerate only the image that is wrong.
- Download the original PNG; never use screenshots or compressed copies as final assets.

## Status: Aren Valen
| File | Status |
|---|---|
| `splash_clean.png` 1672×941 | ✅ no text |
| `chibi_master.png` 1312×1199 | ✅ real alpha |
| `faces.png` 2172×724 | ✅ real alpha |
| `character_sheet.png` | ✅ reference board (sheet + palette HEX + features + early splash/chibi/faces) |

Canon note: the **chibi master's sword** (blue-gem crossguard) is the official design.

## Public repository note
The GitHub repo is public (required for free GitHub Pages), so everything in `assets-src/` is visible to anyone. Keep only art meant for the game there; no personal files.

## Audio & fonts
CC0 audio (Kenney packs, freesound.org CC0; CC-BY only with credit in `docs/CREDITS.md`), jsfxr for blips. Fonts from Google Fonts (OFL).
