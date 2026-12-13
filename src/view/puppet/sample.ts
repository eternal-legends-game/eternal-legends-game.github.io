import { EASES } from './ease';
import type { AnimDef, Key, PartPose } from './types';

/** Value of a keyframe track at time t (seconds). Holds the first/last value outside the keys. */
export function sampleKeys(keys: Key[] | undefined, t: number, fallback: number): number {
  if (!keys || keys.length === 0) return fallback;
  const first = keys[0]!;
  if (t <= first.t) return first.v;
  const last = keys[keys.length - 1]!;
  if (t >= last.t) return last.v;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t <= b.t) {
      const a = keys[i - 1]!;
      const span = b.t - a.t;
      const u = span > 0 ? (t - a.t) / span : 1;
      const e = EASES[b.ease ?? 'sineInOut'](u);
      return a.v + (b.v - a.v) * e;
    }
  }
  return last.v;
}

export const REST_POSE: Readonly<PartPose> = Object.freeze({ x: 0, y: 0, rot: 0, sx: 1, sy: 1 });

/** Additive pose of one part at time t. */
export function samplePart(anim: AnimDef, part: string, t: number): PartPose {
  const tr = anim.tracks[part];
  if (!tr) return { ...REST_POSE };
  return {
    x: sampleKeys(tr.x, t, 0),
    y: sampleKeys(tr.y, t, 0),
    rot: sampleKeys(tr.rot, t, 0),
    sx: sampleKeys(tr.sx, t, 1),
    sy: sampleKeys(tr.sy, t, 1),
  };
}

/** Signed shortest angular difference b - a in degrees, in (-180, 180]. */
export function angleDelta(a: number, b: number): number {
  const d = (((b - a) % 360) + 540) % 360 - 180;
  return d === -180 ? 180 : d;
}

/** Blend two poses. Rotation takes the shortest path (360 blends to 0 without a spin). */
export function lerpPose(a: PartPose, b: PartPose, u: number): PartPose {
  return {
    x: a.x + (b.x - a.x) * u,
    y: a.y + (b.y - a.y) * u,
    rot: a.rot + angleDelta(a.rot, b.rot) * u,
    sx: a.sx + (b.sx - a.sx) * u,
    sy: a.sy + (b.sy - a.sy) * u,
  };
}

/** Names of timed entries crossed when time moves from `from` (exclusive) to `to` (inclusive). */
export function crossed(entries: { t: number; name: string }[] | undefined, from: number, to: number): string[] {
  if (!entries) return [];
  return entries.filter((e) => e.t > from && e.t <= to).map((e) => e.name);
}
