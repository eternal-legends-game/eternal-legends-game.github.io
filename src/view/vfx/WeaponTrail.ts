import Phaser from 'phaser';

interface Sample {
  tip: Phaser.Math.Vector2;
  base: Phaser.Math.Vector2;
  age: number;
}

/**
 * Ribbon trail between two points on a weapon (e.g. blade base and tip), drawn with additive
 * blending. Feed it the current points every frame while active; it fades out on its own.
 */
export class WeaponTrail {
  private readonly g: Phaser.GameObjects.Graphics;
  private readonly samples: Sample[] = [];
  private active = false;

  constructor(
    scene: Phaser.Scene,
    private readonly color = 0xfff0b0,
    private readonly lifeMs = 140,
  ) {
    this.g = scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(500);
  }

  start(): void {
    this.active = true;
  }

  stop(): void {
    this.active = false;
  }

  update(deltaMs: number, tip: Phaser.Math.Vector2, base: Phaser.Math.Vector2): void {
    for (const s of this.samples) s.age += deltaMs;
    while (this.samples.length && this.samples[0]!.age > this.lifeMs) this.samples.shift();
    if (this.active) this.samples.push({ tip: tip.clone(), base: base.clone(), age: 0 });

    this.g.clear();
    for (let i = 1; i < this.samples.length; i++) {
      const a = this.samples[i - 1]!;
      const b = this.samples[i]!;
      const alpha = Math.max(0, 1 - b.age / this.lifeMs) * 0.85;
      this.g.fillStyle(this.color, alpha);
      this.g.fillTriangle(a.base.x, a.base.y, a.tip.x, a.tip.y, b.tip.x, b.tip.y);
      this.g.fillTriangle(a.base.x, a.base.y, b.tip.x, b.tip.y, b.base.x, b.base.y);
      // Bright core near the tip.
      this.g.fillStyle(0xffffff, alpha * 0.8);
      const ax = a.base.x + (a.tip.x - a.base.x) * 0.7;
      const ay = a.base.y + (a.tip.y - a.base.y) * 0.7;
      const bx = b.base.x + (b.tip.x - b.base.x) * 0.7;
      const by = b.base.y + (b.tip.y - b.base.y) * 0.7;
      this.g.fillTriangle(ax, ay, a.tip.x, a.tip.y, b.tip.x, b.tip.y);
      this.g.fillTriangle(ax, ay, b.tip.x, b.tip.y, bx, by);
    }
  }

  destroy(): void {
    this.g.destroy();
  }
}
