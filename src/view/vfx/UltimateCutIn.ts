import Phaser from 'phaser';

export interface CutInOptions {
  splashKey: string;
  ultimateName: string;
  heroName: string;
  /** Accent colour (element). */
  color: number;
  /** Fraction of the splash image (0..1) to centre in the band, vertically. */
  focusY?: number;
}

/**
 * Splash-art Ultimate cut-in: dim, slanted band with the hero's splash art sliding in, speed
 * lines, name banner, white flash. Purely presentational; the battle sim stays paused while it
 * plays and resolves the Ultimate exactly once afterwards. Returns a promise that resolves
 * when the cut-in has finished.
 */
export function playUltimateCutIn(scene: Phaser.Scene, opt: CutInOptions): Promise<void> {
  return new Promise((resolve) => {
    const { width: W, height: H } = scene.scale;
    const depth = 2000;
    const objs: Phaser.GameObjects.GameObject[] = [];
    const keep = <T extends Phaser.GameObjects.GameObject>(o: T): T => {
      (o as unknown as Phaser.GameObjects.Components.ScrollFactor).setScrollFactor?.(0);
      (o as unknown as Phaser.GameObjects.Components.Depth).setDepth?.(depth);
      objs.push(o);
      return o;
    };

    // 1. Dim the battlefield.
    const dim = keep(scene.add.rectangle(0, 0, W, H, 0x05060f, 1).setOrigin(0).setAlpha(0));
    scene.tweens.add({ targets: dim, alpha: 0.72, duration: 160 });

    // 2. Splash band (cropped horizontal strip of the splash art).
    const bandH = Math.round(H * 0.5);
    const bandY = Math.round(H * 0.47);
    const tex = scene.textures.get(opt.splashKey).getSourceImage() as HTMLImageElement;
    const scale = Math.max((W * 1.15) / tex.width, (bandH * 1.6) / tex.height);
    const img = keep(scene.add.image(W * 1.3, bandY, opt.splashKey).setScale(scale));
    const visibleSrcH = bandH / scale;
    const focusY = (opt.focusY ?? 0.32) * tex.height;
    img.setCrop(0, Phaser.Math.Clamp(focusY - visibleSrcH / 2, 0, tex.height - visibleSrcH), tex.width, visibleSrcH);
    // Crop keeps the frame's origin, so shift to centre the visible strip on bandY.
    const cropTop = Phaser.Math.Clamp(focusY - visibleSrcH / 2, 0, tex.height - visibleSrcH);
    img.setY(bandY + (tex.height / 2 - cropTop - visibleSrcH / 2) * scale);

    // Gold edges of the band.
    const edges = keep(scene.add.graphics());
    edges.fillStyle(opt.color, 1);
    edges.fillRect(0, bandY - bandH / 2 - 6, W, 6);
    edges.fillRect(0, bandY + bandH / 2, W, 6);
    edges.fillStyle(0xffffff, 0.9);
    edges.fillRect(0, bandY - bandH / 2 - 9, W, 2);
    edges.fillRect(0, bandY + bandH / 2 + 7, W, 2);
    edges.setScale(0, 1);
    scene.tweens.add({ targets: edges, scaleX: 1, duration: 180, ease: 'Quad.easeOut' });

    // Speed lines streaking across the band.
    const lines = keep(scene.add.graphics().setBlendMode(Phaser.BlendModes.ADD));
    const streaks = Array.from({ length: 26 }, () => ({
      y: bandY + Phaser.Math.Between(-bandH / 2, bandH / 2),
      x: Phaser.Math.Between(0, W),
      len: Phaser.Math.Between(80, 260),
      v: Phaser.Math.Between(1800, 3200),
    }));
    const onUpdate = (_t: number, dms: number) => {
      lines.clear();
      for (const s of streaks) {
        s.x -= (s.v * dms * scene.tweens.timeScale) / 1000;
        if (s.x + s.len < 0) s.x = W + Phaser.Math.Between(0, 200);
        lines.lineStyle(2, 0xffffff, 0.35);
        lines.lineBetween(s.x, s.y, s.x + s.len, s.y);
      }
    };
    scene.events.on(Phaser.Scenes.Events.UPDATE, onUpdate);

    // Slide the splash in fast, then drift slowly (parallax).
    scene.tweens.add({
      targets: img,
      x: W * 0.56,
      duration: 260,
      ease: 'Expo.easeOut',
      onComplete: () => scene.tweens.add({ targets: img, x: W * 0.5, duration: 1100, ease: 'Linear' }),
    });

    // 3. Name banner.
    const label = keep(
      scene.add
        .text(W * 0.08, bandY + bandH / 2 - 92, 'ULTIMATE', {
          fontFamily: 'system-ui, sans-serif',
          fontStyle: 'bold',
          fontSize: '22px',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 4,
        })
        .setAlpha(0),
    );
    const title = keep(
      scene.add
        .text(W * 0.08, bandY + bandH / 2 - 66, opt.ultimateName.toUpperCase(), {
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontStyle: 'bold',
          fontSize: '58px',
          color: '#ffe68a',
          stroke: '#2a1405',
          strokeThickness: 9,
        })
        .setAlpha(0),
    );
    const sub = keep(
      scene.add
        .text(W * 0.08, bandY - bandH / 2 + 18, opt.heroName, {
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: '26px',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 5,
        })
        .setAlpha(0),
    );
    for (const [o, d] of [[label, 200], [title, 240], [sub, 260]] as const) {
      o.x -= 60;
      scene.tweens.add({ targets: o, x: o.x + 60, alpha: 1, delay: d, duration: 220, ease: 'Quad.easeOut' });
    }

    // 4. Flash out.
    scene.time.delayedCall(1450, () => {
      const flash = keep(scene.add.rectangle(0, 0, W, H, 0xffffff, 1).setOrigin(0).setAlpha(0));
      scene.tweens.add({
        targets: flash,
        alpha: 1,
        duration: 70,
        onComplete: () => {
          for (const o of objs) if (o !== flash) o.destroy();
          scene.events.off(Phaser.Scenes.Events.UPDATE, onUpdate);
          scene.tweens.add({
            targets: flash,
            alpha: 0,
            duration: 260,
            onComplete: () => {
              flash.destroy();
              resolve();
            },
          });
        },
      });
    });
  });
}
