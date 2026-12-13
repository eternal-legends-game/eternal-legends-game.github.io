import Phaser from 'phaser';

/** A wooden training dummy drawn at runtime: a hit target for the Animation Test Lab. */
export class TrainingDummy extends Phaser.GameObjects.Container {
  private readonly sprite: Phaser.GameObjects.Image;
  private wobble?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    if (!scene.textures.exists('lab_dummy')) TrainingDummy.makeTexture(scene);
    this.sprite = scene.add.image(0, 0, 'lab_dummy').setOrigin(0.5, 1);
    this.add(this.sprite);
    scene.add.existing(this);
  }

  /** Chest point in scene coordinates (where hits land). */
  get chest(): Phaser.Math.Vector2 {
    return new Phaser.Math.Vector2(this.x, this.y - 190 * this.scaleY);
  }

  react(heavy: boolean): void {
    this.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(heavy ? 90 : 60, () => this.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY));
    this.wobble?.stop();
    this.sprite.setAngle(0);
    this.wobble = this.scene.tweens.add({
      targets: this.sprite,
      angle: { from: heavy ? 16 : 9, to: 0 },
      duration: heavy ? 700 : 450,
      ease: 'Elastic.easeOut',
    });
  }

  /** Slide back on a heavy hit and settle home. */
  knockback(px: number): void {
    this.scene.tweens.add({
      targets: this.sprite,
      x: { from: 0, to: px },
      duration: 140,
      ease: 'Quad.easeOut',
      yoyo: true,
      hold: 120,
    });
  }

  private static makeTexture(scene: Phaser.Scene): void {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    const W = 220;
    const H = 320;
    const cx = W / 2;
    // Post and base.
    g.fillStyle(0x5b3a29, 1);
    g.fillRect(cx - 12, 120, 24, H - 140);
    g.fillStyle(0x3d2619, 1);
    g.fillEllipse(cx, H - 14, 150, 28);
    // Cross arms.
    g.fillStyle(0x6e4630, 1);
    g.fillRoundedRect(cx - 100, 150, 200, 18, 8);
    // Straw body.
    g.fillStyle(0xd9b45a, 1);
    g.fillEllipse(cx, 150, 120, 150);
    g.lineStyle(4, 0x8a6a25, 1);
    for (let i = -2; i <= 2; i++) g.lineBetween(cx - 50, 150 + i * 22, cx + 50, 150 + i * 22 + 6);
    // Target.
    g.fillStyle(0xffffff, 1);
    g.fillCircle(cx, 140, 34);
    g.fillStyle(0xc0392b, 1);
    g.fillCircle(cx, 140, 26);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(cx, 140, 14);
    g.fillStyle(0xc0392b, 1);
    g.fillCircle(cx, 140, 6);
    // Head sack.
    g.fillStyle(0xcaa24c, 1);
    g.fillCircle(cx, 50, 38);
    g.lineStyle(4, 0x7a5a20, 1);
    g.strokeCircle(cx, 50, 38);
    g.lineBetween(cx - 14, 46, cx - 4, 56);
    g.lineBetween(cx - 4, 46, cx - 14, 56);
    g.lineBetween(cx + 4, 46, cx + 14, 56);
    g.lineBetween(cx + 14, 46, cx + 4, 56);
    g.generateTexture('lab_dummy', W, H);
    g.destroy();
  }
}
