import Phaser from 'phaser';
import { crossed, lerpPose, REST_POSE, samplePart } from './sample';
import type { AnimDef, AnimSet, PartPose, RigDef, RigPartDef } from './types';

const DEG = Math.PI / 180;

interface WorldXf {
  x: number;
  y: number;
  rot: number; // radians
  sx: number;
  sy: number;
}

/** Texture key for a rig part or face. */
export const puppetTextureKey = (hero: string, texture: string): string => `${hero}/${texture}`;

/** Queue every texture a rig needs (call in a scene's preload, after the rig JSON is loaded). */
export function loadRigTextures(scene: Phaser.Scene, rig: RigDef, baseUrl: string): void {
  for (const p of rig.parts) scene.load.image(puppetTextureKey(rig.hero, p.texture), `${baseUrl}/${p.texture}`);
  for (const f of rig.faces) scene.load.image(puppetTextureKey(rig.hero, f.texture), `${baseUrl}/${f.texture}`);
}

/**
 * A cutout-animated character. Parts are positioned hierarchically (arm follows torso) but
 * drawn flat in z order, so e.g. the cape can sit behind the legs while following the torso.
 *
 * Time is driven explicitly through `tick(deltaMs)` by the owning scene, so battle speed,
 * pause and hit-stop all apply. Animations are data (AnimDef); nothing is hero-specific.
 */
export class Puppet extends Phaser.GameObjects.Container {
  readonly rig: RigDef;
  readonly anims: AnimSet;

  /** Called for every animation marker crossed (cosmetic cues: 'hit', 'swoosh', ...). */
  onMarker?: (name: string, anim: string) => void;
  /** Called when a non-looping animation reaches its end. */
  onComplete?: (anim: string) => void;

  /** Enable/disable the always-on life layers (breathing, sway). */
  lifeEnabled = true;

  private readonly partDefs = new Map<string, RigPartDef>();
  private readonly images = new Map<string, Phaser.GameObjects.Image>();
  private readonly order: RigPartDef[] = [];
  private readonly world = new Map<string, WorldXf>();
  private readonly lastPose = new Map<string, PartPose>();

  private current?: { name: string; def: AnimDef; time: number };
  private blend?: { from: Map<string, PartPose>; t: number; dur: number };
  private lifeTime = Math.random() * 10;
  private freezeMs = 0;
  /** Secondary-motion springs: parts that lag behind and overshoot when the body moves. */
  private readonly springs = new Map<string, { gain: number; max: number; x: number; v: number }>([
    ['cape', { gain: 0.03, max: 20, x: 0, v: 0 }],
    ['head', { gain: -0.012, max: 9, x: 0, v: 0 }],
    ['arm_shield', { gain: -0.008, max: 6, x: 0, v: 0 }],
  ]);
  private prevRoot?: { x: number; y: number };
  private faceName = 'base';
  private pivotDots?: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number, y: number, rig: RigDef, anims: AnimSet) {
    super(scene, x, y);
    this.rig = rig;
    this.anims = anims;

    for (const p of rig.parts) this.partDefs.set(p.name, p);
    // Parents before children, so world transforms can be computed in one pass.
    const visit = (p: RigPartDef, seen: Set<string>) => {
      if (seen.has(p.name)) return;
      if (p.parent !== 'root') {
        const parent = this.partDefs.get(p.parent);
        if (!parent) throw new Error(`Rig ${rig.hero}: part ${p.name} has unknown parent ${p.parent}`);
        visit(parent, seen);
      }
      seen.add(p.name);
      this.order.push(p);
    };
    const seen = new Set<string>();
    for (const p of rig.parts) visit(p, seen);

    for (const p of [...rig.parts].sort((a, b) => a.z - b.z)) {
      const img = scene.add.image(0, 0, puppetTextureKey(rig.hero, p.texture));
      img.setOrigin((p.pivot[0] - p.image[0]) / p.size[0], (p.pivot[1] - p.image[1]) / p.size[1]);
      this.images.set(p.name, img);
      this.add(img);
    }

    scene.add.existing(this);
    this.applyPose(new Map());
  }

  get animName(): string | undefined {
    return this.current?.name;
  }

  get animTime(): number {
    return this.current?.time ?? 0;
  }

  /** Play an animation from the start, cross-fading from the current pose. */
  play(name: string): this {
    const def = this.anims[name];
    if (!def) throw new Error(`Puppet ${this.rig.hero}: no animation "${name}"`);
    this.blend = { from: new Map(this.lastPose), t: 0, dur: def.blendIn ?? 0.08 };
    this.current = { name, def, time: 0 };
    for (const f of def.faces ?? []) if (f.t <= 0) this.setFace(f.name);
    return this;
  }

  /** Freeze animation for a short time (hit-stop). */
  freeze(ms: number): void {
    this.freezeMs = Math.max(this.freezeMs, ms);
  }

  /** Swap the head texture to an expression ('base' = the original master head). */
  setFace(name: string): void {
    if (name === this.faceName) return;
    const head = this.images.get('head');
    const headDef = this.partDefs.get('head');
    if (!head || !headDef) return;
    if (name === 'base' || name === 'neutral') {
      head.setTexture(puppetTextureKey(this.rig.hero, headDef.texture));
      head.setOrigin(
        (headDef.pivot[0] - headDef.image[0]) / headDef.size[0],
        (headDef.pivot[1] - headDef.image[1]) / headDef.size[1],
      );
    } else {
      const face = this.rig.faces.find((f) => f.name === name);
      if (!face) return;
      head.setTexture(puppetTextureKey(this.rig.hero, face.texture));
      head.setOrigin((headDef.pivot[0] - face.image[0]) / face.size[0], (headDef.pivot[1] - face.image[1]) / face.size[1]);
    }
    this.faceName = name;
  }

  get face(): string {
    return this.faceName;
  }

  /** Advance time and redraw. Call once per frame with the (speed-scaled) delta in ms. */
  tick(deltaMs: number): void {
    if (this.freezeMs > 0) {
      this.freezeMs -= deltaMs;
      return;
    }
    const dt = deltaMs / 1000;
    this.lifeTime += dt;

    const poses = new Map<string, PartPose>();
    const cur = this.current;
    if (cur) {
      const prev = cur.time;
      cur.time += dt;
      let finished = false;
      if (cur.time >= cur.def.duration) {
        if (cur.def.loop) {
          this.fire(cur, prev, cur.def.duration);
          cur.time %= cur.def.duration;
          this.fire(cur, -1, cur.time);
        } else {
          this.fire(cur, prev, cur.def.duration);
          cur.time = cur.def.duration;
          finished = true;
        }
      } else {
        this.fire(cur, prev, cur.time);
      }
      for (const p of ['root', ...this.order.map((o) => o.name)]) poses.set(p, samplePart(cur.def, p, cur.time));
      if (finished) this.onComplete?.(cur.name);
    }

    if (this.blend) {
      this.blend.t += dt;
      const u = this.blend.dur > 0 ? Math.min(1, this.blend.t / this.blend.dur) : 1;
      for (const [p, target] of poses) poses.set(p, lerpPose(this.blend.from.get(p) ?? REST_POSE, target, u));
      if (u >= 1) this.blend = undefined;
    }

    for (const [p, pose] of poses) this.lastPose.set(p, pose);
    this.stepSprings(poses.get('root') ?? REST_POSE, dt);
    this.applyPose(poses);
  }

  /**
   * Damped springs driven by the body's velocity: the cape swings back when lunging forward,
   * the head lags then catches up. Adds life to every animation without authoring it.
   */
  private stepSprings(root: PartPose, dt: number): void {
    if (dt <= 0) return;
    const prev = this.prevRoot ?? { x: root.x, y: root.y };
    const vx = (root.x - prev.x) / dt;
    const vy = (root.y - prev.y) / dt;
    this.prevRoot = { x: root.x, y: root.y };
    const k = 170; // stiffness
    const c = 13; // damping
    const h = Math.min(dt, 1 / 30);
    for (const s of this.springs.values()) {
      const target = Phaser.Math.Clamp((vx + 0.4 * Math.abs(vy)) * s.gain, -s.max, s.max);
      s.v += (k * (target - s.x) - c * s.v) * h;
      s.x += s.v * h;
    }
  }

  /** Scene-space position of a point given in rig pixels, attached to a part (e.g. the sword tip). */
  partPointToScene(part: string, rigX: number, rigY: number, out = new Phaser.Math.Vector2()): Phaser.Math.Vector2 {
    const def = this.partDefs.get(part);
    const w = this.world.get(part);
    if (!def || !w) return out.set(this.x, this.y);
    const dx = (rigX - def.pivot[0]) * w.sx;
    const dy = (rigY - def.pivot[1]) * w.sy;
    const c = Math.cos(w.rot);
    const s = Math.sin(w.rot);
    const lx = w.x + dx * c - dy * s;
    const ly = w.y + dx * s + dy * c;
    return out.set(this.x + lx * this.scaleX, this.y + ly * this.scaleY);
  }

  /**
   * Leave a fading, tinted copy of the current pose behind (dash afterimages).
   * Drawn just behind the puppet; assumes the container itself is not rotated.
   */
  spawnAfterimage(tint: number, alpha: number, lifeMs: number): void {
    const sx = this.scaleX;
    const sy = this.scaleY;
    for (const obj of this.list) {
      if (!(obj instanceof Phaser.GameObjects.Image) || !obj.visible) continue;
      const g = this.scene.add
        .image(this.x + obj.x * sx, this.y + obj.y * sy, obj.texture.key)
        .setOrigin(obj.originX, obj.originY)
        .setRotation(obj.rotation)
        .setScale(obj.scaleX * sx, obj.scaleY * sy)
        .setTint(tint)
        .setTintMode(Phaser.TintModes.FILL)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(alpha)
        .setDepth(this.depth - 1);
      this.scene.tweens.add({ targets: g, alpha: 0, duration: lifeMs, ease: 'Quad.easeOut', onComplete: () => g.destroy() });
    }
  }

  setTintAll(color: number, fill: boolean): void {
    for (const img of this.images.values()) {
      img.setTint(color).setTintMode(fill ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY);
    }
  }

  clearTintAll(): void {
    for (const img of this.images.values()) img.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  }

  /** Debug: draw joint pivots. */
  showPivots(on: boolean): void {
    if (on && !this.pivotDots) {
      this.pivotDots = this.scene.add.graphics();
      this.add(this.pivotDots);
    } else if (!on && this.pivotDots) {
      this.pivotDots.destroy();
      this.pivotDots = undefined;
    }
  }

  private fire(cur: { name: string; def: AnimDef }, from: number, to: number): void {
    for (const f of crossed(cur.def.faces, from, to)) this.setFace(f);
    for (const m of crossed(cur.def.markers, from, to)) this.onMarker?.(m, cur.name);
  }

  /** Breathing and secondary motion, added on top of every animation. */
  private lifeLayer(part: string, base: PartPose, weight: number): PartPose {
    const p = { ...base };
    const spring = this.springs.get(part);
    if (spring) p.rot += spring.x;
    if (!this.lifeEnabled || weight <= 0) return p;
    const t = this.lifeTime;
    const breath = Math.sin((2 * Math.PI * t) / 2.4);
    switch (part) {
      case 'torso':
        p.sy += 0.022 * breath * weight;
        p.sx -= 0.008 * breath * weight;
        p.rot += 0.8 * Math.sin((2 * Math.PI * t) / 3.6) * weight;
        break;
      case 'head':
        // Head follows the breath slightly late, with a slow look-around tilt.
        p.rot += 2.2 * Math.sin((2 * Math.PI * t) / 3.1) * weight;
        p.y += 1.6 * Math.sin((2 * Math.PI * t) / 2.4 - 0.7) * weight;
        break;
      case 'cape':
        p.rot += 3.2 * Math.sin((2 * Math.PI * t) / 2.0 + 1) * weight + 1.2 * Math.sin((2 * Math.PI * t) / 0.9) * weight;
        break;
      case 'arm_sword':
        p.rot += 2.6 * Math.sin((2 * Math.PI * t) / 2.4 + 0.6) * weight;
        break;
      case 'arm_shield':
        p.rot -= 2 * Math.sin((2 * Math.PI * t) / 2.4 + 0.3) * weight;
        p.y += 1.5 * breath * weight;
        break;
    }
    return p;
  }

  private applyPose(poses: Map<string, PartPose>): void {
    const weight = this.current?.def.life ?? 1;
    const rootPose = this.lifeLayer('root', poses.get('root') ?? REST_POSE, weight);
    const root: WorldXf = { x: rootPose.x, y: rootPose.y, rot: rootPose.rot * DEG, sx: rootPose.sx, sy: rootPose.sy };
    const rootPivot: [number, number] = [0, 0];

    for (const def of this.order) {
      const parent = def.parent === 'root' ? root : this.world.get(def.parent)!;
      const parentPivot = def.parent === 'root' ? rootPivot : this.partDefs.get(def.parent)!.pivot;
      const pose = this.lifeLayer(def.name, poses.get(def.name) ?? REST_POSE, weight);
      // Local position of this joint relative to the parent joint, plus animated offset.
      const lx = (def.pivot[0] - parentPivot[0] + pose.x) * parent.sx;
      const ly = (def.pivot[1] - parentPivot[1] + pose.y) * parent.sy;
      const c = Math.cos(parent.rot);
      const s = Math.sin(parent.rot);
      const w: WorldXf = {
        x: parent.x + lx * c - ly * s,
        y: parent.y + lx * s + ly * c,
        rot: parent.rot + pose.rot * DEG,
        sx: parent.sx * pose.sx,
        sy: parent.sy * pose.sy,
      };
      this.world.set(def.name, w);
      const img = this.images.get(def.name)!;
      img.setPosition(w.x, w.y);
      img.setRotation(w.rot);
      img.setScale(w.sx, w.sy);
    }

    if (this.pivotDots) {
      this.pivotDots.clear();
      this.pivotDots.fillStyle(0xff3366, 1);
      for (const w of this.world.values()) this.pivotDots.fillCircle(w.x, w.y, 5 / Math.abs(this.scaleX));
      this.bringToTop(this.pivotDots);
    }
  }
}
