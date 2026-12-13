import Phaser from 'phaser';
import { enableTapFullscreen } from '../fullscreen';

/**
 * Placeholder title scene: proves Phaser 4 boots, renders, tweens and runs particles, and that
 * the layout fills any screen shape (Scale.EXPAND) and resizes live.
 * Replaced by the real Boot/Preload/ServerSelect flow in later phases.
 */
export class BootScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private subtitle!: Phaser.GameObjects.Text;
  private sparks?: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Boot');
  }

  create(): void {
    this.bg = this.add.graphics().setDepth(-2);

    if (!this.textures.exists('spark')) {
      const dot = this.make.graphics({ x: 0, y: 0 }, false);
      dot.fillStyle(0xffe68a, 1);
      dot.fillCircle(8, 8, 8);
      dot.generateTexture('spark', 16, 16);
      dot.destroy();
    }

    this.title = this.add
      .text(0, 0, 'ETERNAL LEGENDS', {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: '72px',
        color: '#f7d793',
        stroke: '#2647a5',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subtitle = this.add
      .text(0, 0, 'Phase 1 — Animation Test Lab', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '24px',
        color: '#c9d4ff',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: this.title,
      scale: { from: 0.96, to: 1.04 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    enableTapFullscreen(this, true);

    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
  }

  /** Re-position everything for the current (expanded) game size. */
  private layout(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    this.bg.clear();
    this.bg.fillGradientStyle(0x0b1026, 0x0b1026, 0x2a1a5e, 0x2a1a5e, 1);
    this.bg.fillRect(0, 0, width, height);

    this.title.setPosition(cx, cy - 30);
    this.subtitle.setPosition(cx, cy + 50);

    // Emitter spans the full width, so rebuild it when the size changes.
    this.sparks?.destroy();
    this.sparks = this.add.particles(0, 0, 'spark', {
      x: { min: 0, max: width },
      y: height + 10,
      lifespan: 6000,
      speedY: { min: -60, max: -20 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.8, end: 0 },
      frequency: 120,
      blendMode: Phaser.BlendModes.ADD,
    });
    this.sparks.setDepth(-1);
  }
}
