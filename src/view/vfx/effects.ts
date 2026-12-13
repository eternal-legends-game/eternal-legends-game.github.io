import Phaser from 'phaser';

/** Shared runtime-generated VFX textures (no image files needed). Call once per scene. */
export function ensureVfxTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists('vfx_spark')) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 8);
    g.generateTexture('vfx_spark', 16, 16);
    g.clear();
    // 4-point star glint.
    g.fillStyle(0xffffff, 1);
    g.fillTriangle(16, 0, 19, 16, 13, 16);
    g.fillTriangle(16, 32, 19, 16, 13, 16);
    g.fillTriangle(0, 16, 16, 13, 16, 19);
    g.fillTriangle(32, 16, 16, 13, 16, 19);
    g.generateTexture('vfx_star', 32, 32);
    g.clear();
    // Soft horizontal beam: full width, Gaussian falloff top-to-bottom (stretch it as needed).
    for (let y = 0; y < 64; y++) {
      const a = Math.exp(-Math.pow((y - 31.5) / 13, 2));
      g.fillStyle(0xffffff, a);
      g.fillRect(0, y, 64, 1);
    }
    g.generateTexture('vfx_beam', 64, 64);
    g.clear();
    // Soft radial glow.
    for (let r = 32; r > 0; r--) {
      g.fillStyle(0xffffff, 0.06 + 0.94 * Math.pow(1 - r / 32, 2) * 0.12);
      g.fillCircle(32, 32, r);
    }
    g.generateTexture('vfx_glow', 64, 64);
    g.destroy();
  }
}

/** Burst of sparks at a point (hit impact). */
export function hitSpark(scene: Phaser.Scene, x: number, y: number, tint = 0xffe68a, count = 18, timeScale = 1): void {
  const em = scene.add.particles(x, y, 'vfx_spark', {
    speed: { min: 180, max: 520 },
    angle: { min: 0, max: 360 },
    scale: { start: 0.7, end: 0 },
    lifespan: { min: 180, max: 380 },
    tint: [0xffffff, tint],
    blendMode: Phaser.BlendModes.ADD,
    emitting: false,
  });
  em.setDepth(600);
  em.timeScale = timeScale;
  em.explode(count);
  scene.time.delayedCall(800, () => em.destroy());

  // Expanding impact ring.
  const ring = scene.add.circle(x, y, 18).setStrokeStyle(6, 0xffffff, 1).setDepth(601).setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ targets: ring, scale: 3.2, alpha: 0, duration: 220, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
}

/** Golden glints floating upward (victory, buffs). */
export function sparkle(scene: Phaser.Scene, x: number, y: number, timeScale = 1): void {
  const em = scene.add.particles(x, y, 'vfx_star', {
    x: { min: -60, max: 60 },
    y: { min: -40, max: 40 },
    speedY: { min: -120, max: -40 },
    scale: { start: 0.9, end: 0 },
    rotate: { min: 0, max: 90 },
    lifespan: 900,
    tint: [0xffe68a, 0xffffff],
    blendMode: Phaser.BlendModes.ADD,
    emitting: false,
  });
  em.setDepth(600);
  em.timeScale = timeScale;
  em.explode(14);
  scene.time.delayedCall(1500, () => em.destroy());
}
