import Phaser from 'phaser';
import { VIEW_HEIGHT, VIEW_WIDTH } from '../constants';

/**
 * Phase 0 placeholder scene: proves Phaser 4 boots, renders, tweens and runs particles.
 * Replaced by the real Boot/Preload/ServerSelect flow in later phases.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create(): void {
    const cx = VIEW_WIDTH / 2;
    const cy = VIEW_HEIGHT / 2;

    // Vertical gradient background.
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0b1026, 0x0b1026, 0x2a1a5e, 0x2a1a5e, 1);
    bg.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Soft glowing dot texture generated at runtime (no asset files needed yet).
    const dot = this.make.graphics({ x: 0, y: 0 }, false);
    dot.fillStyle(0xffe68a, 1);
    dot.fillCircle(8, 8, 8);
    dot.generateTexture('spark', 16, 16);
    dot.destroy();

    this.add.particles(0, 0, 'spark', {
      x: { min: 0, max: VIEW_WIDTH },
      y: VIEW_HEIGHT + 10,
      lifespan: 6000,
      speedY: { min: -60, max: -20 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.8, end: 0 },
      frequency: 120,
      blendMode: Phaser.BlendModes.ADD,
    });

    const title = this.add
      .text(cx, cy - 30, 'ETERNAL LEGENDS', {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: '72px',
        color: '#f7d793',
        stroke: '#2647a5',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy + 50, 'Phase 0 — foundation online', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '24px',
        color: '#c9d4ff',
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      scale: { from: 0.96, to: 1.04 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
