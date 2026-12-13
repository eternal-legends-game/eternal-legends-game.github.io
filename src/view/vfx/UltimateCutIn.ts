import Phaser from 'phaser';
import { ensureVfxTextures } from './effects';

export interface CutInOptions {
  splashKey: string;
  ultimateName: string;
  heroName: string;
  /** Accent colour (element). */
  color: number;
  /** Background layer: fraction of the splash height (0..1) to centre in the band. */
  focusY?: number;
  /** Main layer: horizontal position of the face in the splash (0..1). Default 0.59. */
  focusX?: number;
  /** Main layer: fraction of the splash height shown from the top (hair to chest). Default 0.56. */
  visibleFrac?: number;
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

    // 2. Splash band. Two layers so the whole head always fits, whatever the screen shape:
    //    a dimmed copy covering the full band width (ambience), and the main image sized by
    //    HEIGHT to show `visibleFrac` of the art from the top (hair to chest), edges softened.
    ensureVfxTextures(scene);
    const bandH = Math.round(H * 0.56);
    const bandY = Math.round(H * 0.47);
    const tex = scene.textures.get(opt.splashKey).getSourceImage() as HTMLImageElement;
    const cropStrip = (img: Phaser.GameObjects.Image, scale: number, srcTop: number) => {
      const visH = Math.min(tex.height - srcTop, bandH / scale);
      img.setCrop(0, srcTop, tex.width, visH);
      // Crop keeps the frame's origin, so shift to centre the visible strip on bandY.
      img.setY(bandY + (tex.height / 2 - srcTop - visH / 2) * scale);
    };

    const bgScale = Math.max(W / tex.width, bandH / tex.height) * 1.1;
    const bg = keep(scene.add.image(W * 0.5 + W * 0.1, bandY, opt.splashKey).setScale(bgScale).setTint(0x3a4680));
    cropStrip(bg, bgScale, Phaser.Math.Clamp((opt.focusY ?? 0.3) * tex.height - bandH / bgScale / 2, 0, tex.height));

    const frac = opt.visibleFrac ?? 0.56;
    const scale = bandH / (tex.height * frac);
    const targetX = W * 0.62 - ((opt.focusX ?? 0.59) - 0.5) * tex.width * scale;
    const img = keep(scene.add.image(targetX + W * 0.35, bandY, opt.splashKey).setScale(scale));
    cropStrip(img, scale, 0);

    // Soft dark edges where the main image ends (both sides), so it melts into the band.
    const fadeW = Math.min(260, tex.width * scale * 0.25);
    const fades = [-1, 1].map((side) =>
      keep(
        scene.add
          .image(0, bandY, 'vfx_beam')
          .setAngle(90)
          .setDisplaySize(bandH + 4, fadeW * 2)
          .setTint(0x0b1026)
          .setAlpha(0.95)
          .setData('side', side),
      ),
    );
    const placeFades = () => {
      for (const f of fades) {
        const side = f.getData('side') as number;
        f.setX(img.x + side * (tex.width * scale) / 2 + side * fadeW * 0.35);
      }
    };
    placeFades();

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

    // Slide the splash in fast, then drift slowly (parallax: background drifts the other way).
    scene.tweens.add({
      targets: img,
      x: targetX + W * 0.03,
      duration: 260,
      ease: 'Expo.easeOut',
      onUpdate: placeFades,
      onComplete: () => scene.tweens.add({ targets: img, x: targetX - W * 0.02, duration: 1100, ease: 'Linear', onUpdate: placeFades }),
    });
    scene.tweens.add({ targets: bg, x: W * 0.5, duration: 1400, ease: 'Linear' });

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
