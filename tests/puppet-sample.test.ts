import { describe, expect, it } from 'vitest';
import { angleDelta, crossed, lerpPose, sampleKeys, samplePart } from '../src/view/puppet/sample';
import { EASES } from '../src/view/puppet/ease';
import { humanoidSword } from '../src/view/puppet/templates/humanoidSword';
import type { AnimDef, Key } from '../src/view/puppet/types';

describe('sampleKeys', () => {
  const keys = [
    { t: 0, v: 0 },
    { t: 1, v: 10, ease: 'linear' as const },
    { t: 2, v: 0, ease: 'linear' as const },
  ];

  it('returns the fallback when there are no keys', () => {
    expect(sampleKeys(undefined, 0.5, 7)).toBe(7);
    expect(sampleKeys([], 0.5, 7)).toBe(7);
  });
  it('holds first/last values outside the key range', () => {
    expect(sampleKeys(keys, -1, 0)).toBe(0);
    expect(sampleKeys(keys, 5, 0)).toBe(0);
  });
  it('interpolates with the easing of the segment end key', () => {
    expect(sampleKeys(keys, 0.5, 0)).toBeCloseTo(5);
    expect(sampleKeys(keys, 1.5, 0)).toBeCloseTo(5);
    expect(sampleKeys(keys, 1, 0)).toBeCloseTo(10);
  });
});

describe('easing', () => {
  it('every ease maps 0→0 and 1→1', () => {
    for (const [name, f] of Object.entries(EASES)) {
      expect(f(0), name).toBeCloseTo(0, 5);
      expect(f(1), name).toBeCloseTo(1, 5);
    }
  });
});

describe('samplePart / lerpPose', () => {
  it('untracked parts are at rest', () => {
    const anim: AnimDef = { duration: 1, loop: false, tracks: {} };
    expect(samplePart(anim, 'head', 0.5)).toEqual({ x: 0, y: 0, rot: 0, sx: 1, sy: 1 });
  });
  it('lerps all channels', () => {
    const p = lerpPose({ x: 0, y: 0, rot: 0, sx: 1, sy: 1 }, { x: 10, y: -10, rot: 90, sx: 2, sy: 0 }, 0.5);
    expect(p).toEqual({ x: 5, y: -5, rot: 45, sx: 1.5, sy: 0.5 });
  });
});

describe('rotation blending takes the shortest path', () => {
  it('angleDelta wraps to (-180, 180]', () => {
    expect(angleDelta(0, 360)).toBeCloseTo(0);
    expect(angleDelta(350, 10)).toBeCloseTo(20);
    expect(angleDelta(10, 350)).toBeCloseTo(-20);
    expect(angleDelta(0, 180)).toBeCloseTo(180);
  });
  it('blending a 360° sword swing back to idle does not spin', () => {
    const from = { x: 0, y: 0, rot: 360, sx: 1, sy: 1 };
    const to = { x: 0, y: 0, rot: 0, sx: 1, sy: 1 };
    for (const u of [0.25, 0.5, 0.75, 1]) expect(Math.abs(lerpPose(from, to, u).rot - 360)).toBeLessThan(1e-9);
  });
});

describe('crossed markers', () => {
  const m = [
    { t: 0.3, name: 'swoosh' },
    { t: 0.4, name: 'hit' },
  ];
  it('fires markers in (from, to]', () => {
    expect(crossed(m, 0.2, 0.35)).toEqual(['swoosh']);
    expect(crossed(m, 0.3, 0.4)).toEqual(['hit']);
    expect(crossed(m, 0.4, 0.9)).toEqual([]);
  });
  it('never fires a marker twice across consecutive frames', () => {
    const frames = [0, 0.1, 0.25, 0.33, 0.39, 0.41, 0.6];
    const fired: string[] = [];
    for (let i = 1; i < frames.length; i++) fired.push(...crossed(m, frames[i - 1]!, frames[i]!));
    expect(fired).toEqual(['swoosh', 'hit']);
  });
});

describe('humanoidSword template', () => {
  const PARTS = new Set(['root', 'torso', 'head', 'arm_sword', 'arm_shield', 'leg_l', 'leg_r', 'cape']);

  it('has the standard animation set', () => {
    for (const a of ['idle', 'attack', 'skill', 'hit', 'victory', 'ult_pose', 'death']) expect(humanoidSword[a]).toBeDefined();
  });

  it('only animates known parts, with keys sorted and inside the duration', () => {
    for (const [name, anim] of Object.entries(humanoidSword)) {
      for (const [part, tracks] of Object.entries(anim.tracks)) {
        expect(PARTS.has(part), `${name}: unknown part ${part}`).toBe(true);
        for (const [ch, keys] of Object.entries(tracks)) {
          const ts = ((keys as Key[] | undefined) ?? []).map((k) => k.t);
          expect([...ts].sort((a, b) => a - b), `${name}.${part}.${ch} sorted`).toEqual(ts);
          for (const t of ts) expect(t, `${name}.${part}.${ch} in range`).toBeLessThanOrEqual(anim.duration);
        }
      }
      for (const m of [...(anim.markers ?? []), ...(anim.faces ?? [])]) expect(m.t).toBeLessThanOrEqual(anim.duration);
    }
  });

  it('attack has exactly one hit marker', () => {
    expect(humanoidSword.attack!.markers!.filter((m) => m.name === 'hit')).toHaveLength(1);
  });
});
