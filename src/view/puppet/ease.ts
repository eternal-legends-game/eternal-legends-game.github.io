import type { EaseName } from './types';

/** Easing functions mapping u in [0,1] to [0,1] (backOut may overshoot). */
export const EASES: Record<EaseName, (u: number) => number> = {
  linear: (u) => u,
  sineInOut: (u) => -(Math.cos(Math.PI * u) - 1) / 2,
  sineOut: (u) => Math.sin((u * Math.PI) / 2),
  quadIn: (u) => u * u,
  quadOut: (u) => 1 - (1 - u) * (1 - u),
  cubicInOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  expoOut: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
  backOut: (u) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  },
};
