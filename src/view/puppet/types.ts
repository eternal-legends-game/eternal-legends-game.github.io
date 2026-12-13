/** Rig and animation data formats for the Puppet cutout-animation engine. */

/** One body part of a rig, as written by tools/cut-parts.mjs. All coordinates are rig pixels relative to the feet origin. */
export interface RigPartDef {
  name: string;
  /** Path relative to the hero's asset folder. */
  texture: string;
  /** Parent part name, or 'root'. */
  parent: string;
  /** Draw order: lower is further back. */
  z: number;
  /** Joint position (rotation/scale centre). */
  pivot: [number, number];
  /** Top-left of the part image. */
  image: [number, number];
  size: [number, number];
}

/** An alternative head texture (expression), aligned to the master head. */
export interface RigFaceDef {
  name: string;
  texture: string;
  image: [number, number];
  size: [number, number];
}

export interface RigDef {
  hero: string;
  scale: number;
  /** Rig height in rig pixels (feet to top of hair). */
  height: number;
  parts: RigPartDef[];
  faces: RigFaceDef[];
  /** Detailed splash art (Ultimate cut-in, hero page), if any. */
  splash?: { texture: string; size: [number, number] } | null;
}

export type EaseName =
  | 'linear'
  | 'sineInOut'
  | 'sineOut'
  | 'quadIn'
  | 'quadOut'
  | 'cubicInOut'
  | 'expoOut'
  | 'backOut';

/** A keyframe. `t` in seconds; `ease` shapes the segment that ENDS at this key. */
export interface Key {
  t: number;
  v: number;
  ease?: EaseName;
}

/** Additive channels per part: offsets in rig px, rotation in degrees, scale multipliers. */
export interface PartTracks {
  x?: Key[];
  y?: Key[];
  rot?: Key[];
  sx?: Key[];
  sy?: Key[];
}

export interface TimedName {
  t: number;
  name: string;
}

export interface AnimDef {
  duration: number;
  loop: boolean;
  /** Track per part name; 'root' moves the whole body. */
  tracks: Record<string, PartTracks>;
  /** Cosmetic events (VFX/SFX cues). Gameplay timing comes from skill data, never from here. */
  markers?: TimedName[];
  /** Expression changes over time. */
  faces?: TimedName[];
  /** Weight of the always-on life layers (breathing, sway). Default 1. */
  life?: number;
  /** Cross-fade time from the previous pose, seconds. Default 0.08. */
  blendIn?: number;
}

export type AnimSet = Record<string, AnimDef>;

/** Resolved additive pose of one part. */
export interface PartPose {
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
}
