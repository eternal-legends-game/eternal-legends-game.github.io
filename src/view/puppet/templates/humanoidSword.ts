import type { AnimSet } from '../types';

/**
 * Archetype template: sword-and-shield humanoid (rig art faces LEFT; forward = -x).
 * Parts: root, torso, head, arm_sword, arm_shield, leg_l, leg_r, cape.
 * Offsets are in rig pixels; rotations in degrees (positive = clockwise on screen).
 *
 * Any hero using this archetype gets these animations; heroes override only signature moves.
 * Marker names are cosmetic cues for VFX/SFX. Gameplay hit timing lives in skill data and the
 * battle simulation; animations are authored to match it, never the other way round.
 */
export const humanoidSword: AnimSet = {
  idle: {
    duration: 2.4,
    loop: true,
    life: 1,
    blendIn: 0.2,
    tracks: {
      root: { y: [{ t: 0, v: 0 }, { t: 1.2, v: 2 }, { t: 2.4, v: 0 }] },
    },
  },

  attack: {
    duration: 0.9,
    loop: false,
    life: 0.3,
    markers: [
      { t: 0.3, name: 'swoosh' },
      { t: 0.4, name: 'hit' },
    ],
    faces: [
      { t: 0, name: 'battle' },
      { t: 0.85, name: 'neutral' },
    ],
    tracks: {
      root: {
        x: [{ t: 0, v: 0 }, { t: 0.18, v: 20 }, { t: 0.38, v: -150, ease: 'quadOut' }, { t: 0.55, v: -150 }, { t: 0.9, v: 0 }],
        y: [{ t: 0, v: 0 }, { t: 0.18, v: 6 }, { t: 0.32, v: -14, ease: 'quadOut' }, { t: 0.42, v: 0 }],
      },
      torso: {
        rot: [{ t: 0, v: 0 }, { t: 0.18, v: 7 }, { t: 0.4, v: -9, ease: 'quadOut' }, { t: 0.55, v: -9 }, { t: 0.9, v: 0 }],
      },
      arm_sword: {
        rot: [
          { t: 0, v: 0 },
          { t: 0.2, v: 125, ease: 'quadOut' },
          { t: 0.28, v: 130 },
          { t: 0.4, v: -38, ease: 'quadIn' },
          { t: 0.55, v: -28 },
          { t: 0.9, v: 0 },
        ],
      },
      arm_shield: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: -8 }, { t: 0.4, v: 8 }, { t: 0.9, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: -5 }, { t: 0.4, v: 5 }, { t: 0.9, v: 0 }] },
      leg_l: { rot: [{ t: 0, v: 0 }, { t: 0.38, v: -10 }, { t: 0.55, v: -10 }, { t: 0.9, v: 0 }] },
      leg_r: { rot: [{ t: 0, v: 0 }, { t: 0.38, v: 12 }, { t: 0.55, v: 12 }, { t: 0.9, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: -6 }, { t: 0.45, v: 12 }, { t: 0.9, v: 0 }] },
    },
  },

  skill: {
    // Aegis Charge: dash forward behind the shield, slam, return.
    duration: 1.25,
    loop: false,
    life: 0.2,
    markers: [
      { t: 0.15, name: 'dash' },
      { t: 0.42, name: 'hit' },
      { t: 0.5, name: 'shieldUp' },
    ],
    faces: [
      { t: 0, name: 'battle' },
      { t: 1.15, name: 'neutral' },
    ],
    tracks: {
      root: {
        x: [{ t: 0, v: 0 }, { t: 0.15, v: 30 }, { t: 0.4, v: -380, ease: 'expoOut' }, { t: 0.75, v: -380 }, { t: 1.25, v: 0 }],
        y: [{ t: 0, v: 0 }, { t: 0.15, v: 8 }, { t: 0.4, v: 0 }],
      },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.15, v: 6 }, { t: 0.38, v: -12 }, { t: 0.75, v: -10 }, { t: 1.25, v: 0 }] },
      arm_shield: {
        x: [{ t: 0, v: 0 }, { t: 0.38, v: -90, ease: 'quadOut' }, { t: 0.75, v: -90 }, { t: 1.25, v: 0 }],
        rot: [{ t: 0, v: 0 }, { t: 0.38, v: -12 }, { t: 0.75, v: -12 }, { t: 1.25, v: 0 }],
      },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.3, v: 45 }, { t: 0.75, v: 45 }, { t: 1.25, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.38, v: -6 }, { t: 1.25, v: 0 }] },
      leg_l: { rot: [{ t: 0, v: 0 }, { t: 0.38, v: -14 }, { t: 0.75, v: -10 }, { t: 1.25, v: 0 }] },
      leg_r: { rot: [{ t: 0, v: 0 }, { t: 0.38, v: 16 }, { t: 0.75, v: 12 }, { t: 1.25, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.42, v: 16 }, { t: 0.8, v: 8 }, { t: 1.25, v: 0 }] },
    },
  },

  hit: {
    duration: 0.45,
    loop: false,
    life: 0.4,
    blendIn: 0.03,
    faces: [
      { t: 0, name: 'hurt' },
      { t: 0.4, name: 'neutral' },
    ],
    tracks: {
      root: { x: [{ t: 0, v: 0 }, { t: 0.06, v: 26, ease: 'quadOut' }, { t: 0.45, v: 0 }] },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.06, v: 8, ease: 'quadOut' }, { t: 0.45, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.06, v: 10, ease: 'quadOut' }, { t: 0.45, v: 0 }] },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.06, v: -10 }, { t: 0.45, v: 0 }] },
      arm_shield: { rot: [{ t: 0, v: 0 }, { t: 0.06, v: 8 }, { t: 0.45, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.1, v: -8 }, { t: 0.45, v: 0 }] },
    },
  },

  victory: {
    duration: 1.6,
    loop: false,
    life: 0.6,
    faces: [{ t: 0, name: 'battle' }],
    markers: [{ t: 0.35, name: 'sparkle' }],
    tracks: {
      root: { y: [{ t: 0, v: 0 }, { t: 0.12, v: 10 }, { t: 0.3, v: -70, ease: 'quadOut' }, { t: 0.5, v: 0, ease: 'quadIn' }, { t: 0.6, v: 6 }, { t: 0.75, v: 0 }] },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.35, v: 155, ease: 'backOut' }, { t: 1.6, v: 150 }] },
      arm_shield: { rot: [{ t: 0, v: 0 }, { t: 0.35, v: -10 }, { t: 1.6, v: -6 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.4, v: -7 }, { t: 1.6, v: -5 }] },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.35, v: 4 }, { t: 1.6, v: 3 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.3, v: -10 }, { t: 0.55, v: 10 }, { t: 1.0, v: 0 }] },
    },
  },

  ult_pose: {
    // Valor of Aegis: crouch, leap up raising the shield high, hold, land.
    duration: 1.7,
    loop: false,
    life: 0.2,
    markers: [{ t: 0.55, name: 'wave' }],
    faces: [
      { t: 0, name: 'ultimate' },
      { t: 1.5, name: 'battle' },
    ],
    tracks: {
      root: {
        y: [{ t: 0, v: 0 }, { t: 0.2, v: 16 }, { t: 0.5, v: -60, ease: 'quadOut' }, { t: 1.3, v: -54 }, { t: 1.55, v: 0, ease: 'quadIn' }, { t: 1.7, v: 0 }],
      },
      arm_shield: {
        // Shield thrust up and forward (forward = -x), tilted toward the enemy.
        rot: [{ t: 0, v: 0 }, { t: 0.2, v: 8 }, { t: 0.5, v: -28, ease: 'backOut' }, { t: 1.3, v: -26 }, { t: 1.7, v: 0 }],
        x: [{ t: 0, v: 0 }, { t: 0.5, v: -60, ease: 'quadOut' }, { t: 1.3, v: -60 }, { t: 1.7, v: 0 }],
        y: [{ t: 0, v: 0 }, { t: 0.2, v: 10 }, { t: 0.5, v: -80, ease: 'backOut' }, { t: 1.3, v: -76 }, { t: 1.7, v: 0 }],
      },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: -25 }, { t: 1.3, v: -22 }, { t: 1.7, v: 0 }] },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: 5 }, { t: 0.5, v: -4 }, { t: 1.7, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: -8 }, { t: 1.3, v: -8 }, { t: 1.7, v: 0 }] },
      leg_l: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: -6 }, { t: 1.3, v: -6 }, { t: 1.7, v: 0 }] },
      leg_r: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: 8 }, { t: 1.3, v: 8 }, { t: 1.7, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: 14 }, { t: 0.9, v: 6 }, { t: 1.3, v: 10 }, { t: 1.7, v: 0 }] },
    },
  },

  death: {
    duration: 1.1,
    loop: false,
    life: 0,
    faces: [{ t: 0, name: 'hurt' }],
    tracks: {
      root: {
        x: [{ t: 0, v: 0 }, { t: 0.15, v: 30 }, { t: 0.7, v: 90 }],
        y: [{ t: 0, v: 0 }, { t: 0.15, v: -20 }, { t: 0.7, v: 0, ease: 'quadIn' }],
        rot: [{ t: 0, v: 0 }, { t: 0.15, v: 8 }, { t: 0.7, v: 78, ease: 'quadIn' }, { t: 0.8, v: 72 }, { t: 0.9, v: 76 }],
      },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: -40 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.4, v: 15 }] },
    },
  },
};
