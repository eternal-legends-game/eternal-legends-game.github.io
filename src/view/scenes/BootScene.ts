import Phaser from 'phaser';

/**
 * Phase 0 placeholder scene: proves Phaser 4 boots, renders, tweens and runs particles,
 * and that the layout fills any screen shape (Scale.EXPAND) and resizes live.
 * Replaced by the real Boot/Preload/ServerSelect flow in later phases.
 */
export class BootScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private subtitle!: Phaser.GameObjects.Text;
  private hint?: Phaser.GameObjects.Text;
  private sparks?: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Boot');
  }

  create(): void {
    this.bg = this.add.graphics();

    // Soft glowing dot texture generated at runtime (no asset files needed yet).
    const dot = this.make.graphics({ x: 0, y: 0 }, false);
    dot.fillStyle(0xffe68a, 1);
    dot.fillCircle(8, 8, 8);
    dot.generateTexture('spark', 16, 16);
    dot.destroy();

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
      .text(0, 0, 'Phase 0 — foundation online', {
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

    this.setupFullscreenOnTap();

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
    this.hint?.setPosition(cx, height - 40);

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
    this.bg.setDepth(-2);
  }

  /**
   * Touch devices: the first tap enters fullscreen (hides the browser address bar).
   * Works on Android Chrome; iPhone Safari does not allow fullscreen for web pages,
   * which will be solved by installing the game as a PWA (Phase 4).
   */
  private setupFullscreenOnTap(): void {
    const canFullscreen = this.sys.game.device.fullscreen.available;
    const isTouch = this.sys.game.device.input.touch;
    if (!canFullscreen || !isTouch) return;

    this.hint = this.add
      .text(0, 0, 'Tap to play fullscreen', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        color: '#f7d793',
      })
      .setOrigin(0.5)
      .setAlpha(0.85);

    this.tweens.add({ targets: this.hint, alpha: 0.35, duration: 900, yoyo: true, repeat: -1 });

    this.input.on(Phaser.Input.Events.POINTER_UP, () => {
      if (!this.scale.isFullscreen) this.scale.startFullscreen();
    });
    this.scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, () => this.hint?.setVisible(false));
    this.scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, () => this.hint?.setVisible(true));
  }
}
