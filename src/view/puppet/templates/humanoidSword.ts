import type { AnimSet } from '../types';

/**
 * Archetype template: sword-and-shield humanoid. Rig art faces RIGHT (forward = +x): the shield
 * is the front arm, the sword hangs behind and is swung overhead to the front.
 * Parts: root, torso, head, arm_sword, arm_shield, leg_l (back leg), leg_r (front leg), cape.
 * Offsets in rig pixels; rotations in degrees (positive = clockwise on screen).
 *
 * Animation principles used throughout: anticipation (wind-up opposite to the action),
 * squash & stretch on the root, fast-in/overshoot easing, and staggered follow-through
 * (head and cape settle after the body). The spring layer in Puppet adds extra lag on top.
 *
 * Marker names are cosmetic cues for VFX/SFX. Gameplay hit timing lives in skill data and the
 * battle simulation; animations are authored to match it, never the other way round.
 *
 * Sword arm rotation reference: rest = sword pointing down-back; +110 = raised up behind the
 * head; +290 = chopped down in front; +360 = back to rest (same as 0).
 */
export const humanoidSword: AnimSet = {
  idle: {
    duration: 2.4,
    loop: true,
    life: 1,
    blendIn: 0.25,
    tracks: {
      root: {
        y: [{ t: 0, v: 0 }, { t: 1.2, v: 3 }, { t: 2.4, v: 0 }],
        sy: [{ t: 0, v: 1 }, { t: 1.2, v: 0.985 }, { t: 2.4, v: 1 }],
        sx: [{ t: 0, v: 1 }, { t: 1.2, v: 1.01 }, { t: 2.4, v: 1 }],
      },
    },
  },

  attack: {
    duration: 0.95,
    loop: false,
    life: 0.25,
    blendIn: 0.06,
    markers: [
      { t: 0.31, name: 'swoosh' },
      { t: 0.4, name: 'hit' },
    ],
    faces: [
      { t: 0, name: 'battle' },
      { t: 0.9, name: 'neutral' },
    ],
    tracks: {
      root: {
        x: [{ t: 0, v: 0 }, { t: 0.2, v: -26, ease: 'quadOut' }, { t: 0.38, v: 160, ease: 'expoOut' }, { t: 0.58, v: 150 }, { t: 0.95, v: 0, ease: 'cubicInOut' }],
        y: [{ t: 0, v: 0 }, { t: 0.2, v: 10, ease: 'quadOut' }, { t: 0.3, v: -26, ease: 'quadOut' }, { t: 0.4, v: 0, ease: 'quadIn' }, { t: 0.46, v: 4 }, { t: 0.56, v: 0 }],
        // Squash on the wind-up, stretch on the leap, squash on landing.
        sy: [{ t: 0, v: 1 }, { t: 0.2, v: 0.9 }, { t: 0.3, v: 1.08 }, { t: 0.42, v: 0.93 }, { t: 0.56, v: 1, ease: 'backOut' }],
        sx: [{ t: 0, v: 1 }, { t: 0.2, v: 1.08 }, { t: 0.3, v: 0.94 }, { t: 0.42, v: 1.06 }, { t: 0.56, v: 1, ease: 'backOut' }],
      },
      torso: {
        rot: [{ t: 0, v: 0 }, { t: 0.2, v: -10, ease: 'quadOut' }, { t: 0.4, v: 12, ease: 'quadIn' }, { t: 0.5, v: 9, ease: 'backOut' }, { t: 0.95, v: 0 }],
      },
      arm_sword: {
        rot: [
          { t: 0, v: 0 },
          { t: 0.22, v: 115, ease: 'quadOut' },
          { t: 0.29, v: 122 },
          { t: 0.4, v: 292, ease: 'quadIn' },
          { t: 0.5, v: 284, ease: 'backOut' },
          { t: 0.95, v: 360, ease: 'cubicInOut' },
        ],
      },
      arm_shield: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: 10 }, { t: 0.4, v: -12, ease: 'quadIn' }, { t: 0.55, v: -6 }, { t: 0.95, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: -6 }, { t: 0.44, v: 8, ease: 'quadIn' }, { t: 0.6, v: 4, ease: 'backOut' }, { t: 0.95, v: 0 }] },
      leg_r: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: 6 }, { t: 0.38, v: -16, ease: 'quadOut' }, { t: 0.58, v: -14 }, { t: 0.95, v: 0 }] },
      leg_l: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: -4 }, { t: 0.38, v: 14, ease: 'quadOut' }, { t: 0.58, v: 12 }, { t: 0.95, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.2, v: -8 }, { t: 0.42, v: 18, ease: 'quadOut' }, { t: 0.65, v: 6 }, { t: 0.95, v: 0 }] },
    },
  },

  skill: {
    // Aegis Charge: crouch behind the shield, explosive dash, shield bash, recover.
    duration: 1.3,
    loop: false,
    life: 0.15,
    blendIn: 0.06,
    markers: [
      { t: 0.22, name: 'dash' },
      { t: 0.42, name: 'hit' },
      { t: 0.52, name: 'shieldUp' },
    ],
    faces: [
      { t: 0, name: 'battle' },
      { t: 1.2, name: 'neutral' },
    ],
    tracks: {
      root: {
        x: [{ t: 0, v: 0 }, { t: 0.22, v: -40, ease: 'quadOut' }, { t: 0.42, v: 400, ease: 'expoOut' }, { t: 0.5, v: 385, ease: 'backOut' }, { t: 0.8, v: 380 }, { t: 1.3, v: 0, ease: 'cubicInOut' }],
        y: [{ t: 0, v: 0 }, { t: 0.22, v: 14 }, { t: 0.32, v: -10 }, { t: 0.42, v: 0 }],
        sy: [{ t: 0, v: 1 }, { t: 0.22, v: 0.86, ease: 'quadOut' }, { t: 0.32, v: 1.05 }, { t: 0.44, v: 0.9 }, { t: 0.6, v: 1, ease: 'backOut' }],
        sx: [{ t: 0, v: 1 }, { t: 0.22, v: 1.1, ease: 'quadOut' }, { t: 0.32, v: 0.95 }, { t: 0.44, v: 1.1 }, { t: 0.6, v: 1, ease: 'backOut' }],
      },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: 10 }, { t: 0.4, v: 16 }, { t: 0.48, v: 6, ease: 'backOut' }, { t: 0.8, v: 6 }, { t: 1.3, v: 0 }] },
      arm_shield: {
        x: [{ t: 0, v: 0 }, { t: 0.22, v: -20 }, { t: 0.4, v: 100, ease: 'expoOut' }, { t: 0.5, v: 80, ease: 'backOut' }, { t: 0.8, v: 80 }, { t: 1.3, v: 0 }],
        y: [{ t: 0, v: 0 }, { t: 0.4, v: -20 }, { t: 0.8, v: -20 }, { t: 1.3, v: 0 }],
        rot: [{ t: 0, v: 0 }, { t: 0.22, v: 6 }, { t: 0.4, v: -14 }, { t: 0.8, v: -10 }, { t: 1.3, v: 0 }],
      },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: -20 }, { t: 0.42, v: -35 }, { t: 0.8, v: -30 }, { t: 1.3, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: 8 }, { t: 0.42, v: 2 }, { t: 0.55, v: -6, ease: 'backOut' }, { t: 1.3, v: 0 }] },
      leg_r: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: 10 }, { t: 0.4, v: -22, ease: 'quadOut' }, { t: 0.8, v: -16 }, { t: 1.3, v: 0 }] },
      leg_l: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: -6 }, { t: 0.4, v: 20, ease: 'quadOut' }, { t: 0.8, v: 14 }, { t: 1.3, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: -6 }, { t: 0.42, v: 24, ease: 'quadOut' }, { t: 0.7, v: 8 }, { t: 1.3, v: 0 }] },
    },
  },

  hit: {
    duration: 0.5,
    loop: false,
    life: 0.4,
    blendIn: 0.02,
    faces: [
      { t: 0, name: 'hurt' },
      { t: 0.45, name: 'neutral' },
    ],
    tracks: {
      root: {
        x: [{ t: 0, v: 0 }, { t: 0.06, v: -34, ease: 'quadOut' }, { t: 0.5, v: 0, ease: 'cubicInOut' }],
        sx: [{ t: 0, v: 1 }, { t: 0.05, v: 0.92 }, { t: 0.18, v: 1.03 }, { t: 0.32, v: 1 }],
        sy: [{ t: 0, v: 1 }, { t: 0.05, v: 1.06 }, { t: 0.18, v: 0.97 }, { t: 0.32, v: 1 }],
      },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.06, v: -10, ease: 'quadOut' }, { t: 0.22, v: 3 }, { t: 0.5, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.08, v: -14, ease: 'quadOut' }, { t: 0.26, v: 4 }, { t: 0.5, v: 0 }] },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.06, v: 14 }, { t: 0.5, v: 0 }] },
      arm_shield: { rot: [{ t: 0, v: 0 }, { t: 0.06, v: -10 }, { t: 0.5, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.1, v: -14 }, { t: 0.3, v: 4 }, { t: 0.5, v: 0 }] },
    },
  },

  victory: {
    duration: 1.8,
    loop: false,
    life: 0.7,
    faces: [{ t: 0, name: 'battle' }],
    markers: [{ t: 0.42, name: 'sparkle' }],
    tracks: {
      root: {
        y: [{ t: 0, v: 0 }, { t: 0.14, v: 12, ease: 'quadOut' }, { t: 0.34, v: -90, ease: 'quadOut' }, { t: 0.54, v: 0, ease: 'quadIn' }, { t: 0.62, v: 8 }, { t: 0.78, v: 0, ease: 'backOut' }],
        sy: [{ t: 0, v: 1 }, { t: 0.14, v: 0.86 }, { t: 0.26, v: 1.1 }, { t: 0.54, v: 1 }, { t: 0.6, v: 0.88 }, { t: 0.78, v: 1, ease: 'backOut' }],
        sx: [{ t: 0, v: 1 }, { t: 0.14, v: 1.1 }, { t: 0.26, v: 0.93 }, { t: 0.54, v: 1 }, { t: 0.6, v: 1.1 }, { t: 0.78, v: 1, ease: 'backOut' }],
      },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.42, v: 140, ease: 'backOut' }, { t: 1.8, v: 136 }] },
      arm_shield: { rot: [{ t: 0, v: 0 }, { t: 0.4, v: 12 }, { t: 1.8, v: 8 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.45, v: 8, ease: 'backOut' }, { t: 1.8, v: 6 }] },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.4, v: -5 }, { t: 1.8, v: -4 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.3, v: 12 }, { t: 0.55, v: -12 }, { t: 0.9, v: 4 }, { t: 1.3, v: 0 }] },
    },
  },

  ult_pose: {
    // Valor of Aegis: crouch, leap raising the shield high toward the enemy, hold, land.
    duration: 1.75,
    loop: false,
    life: 0.2,
    markers: [{ t: 0.55, name: 'wave' }],
    faces: [
      { t: 0, name: 'ultimate' },
      { t: 1.55, name: 'battle' },
    ],
    tracks: {
      root: {
        y: [{ t: 0, v: 0 }, { t: 0.22, v: 18, ease: 'quadOut' }, { t: 0.5, v: -70, ease: 'quadOut' }, { t: 1.3, v: -62 }, { t: 1.55, v: 0, ease: 'quadIn' }, { t: 1.62, v: 8 }, { t: 1.75, v: 0 }],
        sy: [{ t: 0, v: 1 }, { t: 0.22, v: 0.86 }, { t: 0.4, v: 1.08 }, { t: 0.6, v: 1 }, { t: 1.56, v: 0.9 }, { t: 1.75, v: 1, ease: 'backOut' }],
        sx: [{ t: 0, v: 1 }, { t: 0.22, v: 1.1 }, { t: 0.4, v: 0.94 }, { t: 0.6, v: 1 }, { t: 1.56, v: 1.08 }, { t: 1.75, v: 1, ease: 'backOut' }],
      },
      arm_shield: {
        rot: [{ t: 0, v: 0 }, { t: 0.22, v: 8 }, { t: 0.5, v: -40, ease: 'backOut' }, { t: 1.3, v: -38 }, { t: 1.75, v: 0 }],
        x: [{ t: 0, v: 0 }, { t: 0.5, v: 40, ease: 'quadOut' }, { t: 1.3, v: 40 }, { t: 1.75, v: 0 }],
        y: [{ t: 0, v: 0 }, { t: 0.22, v: 12 }, { t: 0.5, v: -90, ease: 'backOut' }, { t: 1.3, v: -86 }, { t: 1.75, v: 0 }],
      },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: -25 }, { t: 1.3, v: -22 }, { t: 1.75, v: 0 }] },
      torso: { rot: [{ t: 0, v: 0 }, { t: 0.22, v: -6 }, { t: 0.5, v: 5 }, { t: 1.75, v: 0 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: -8, ease: 'backOut' }, { t: 1.3, v: -8 }, { t: 1.75, v: 0 }] },
      leg_r: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: -8 }, { t: 1.3, v: -8 }, { t: 1.75, v: 0 }] },
      leg_l: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: 10 }, { t: 1.3, v: 10 }, { t: 1.75, v: 0 }] },
      cape: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: 18 }, { t: 0.9, v: 6 }, { t: 1.3, v: 12 }, { t: 1.75, v: 0 }] },
    },
  },

  death: {
    duration: 1.2,
    loop: false,
    life: 0,
    faces: [{ t: 0, name: 'hurt' }],
    tracks: {
      root: {
        x: [{ t: 0, v: 0 }, { t: 0.15, v: -36 }, { t: 0.7, v: -100 }],
        y: [{ t: 0, v: 0 }, { t: 0.15, v: -24, ease: 'quadOut' }, { t: 0.7, v: 0, ease: 'quadIn' }, { t: 0.8, v: -8 }, { t: 0.9, v: 0 }],
        rot: [{ t: 0, v: 0 }, { t: 0.15, v: -8 }, { t: 0.7, v: -80, ease: 'quadIn' }, { t: 0.8, v: -72 }, { t: 0.92, v: -78 }],
      },
      arm_sword: { rot: [{ t: 0, v: 0 }, { t: 0.5, v: 40 }] },
      head: { rot: [{ t: 0, v: 0 }, { t: 0.4, v: -16 }] },
    },
  },
};
