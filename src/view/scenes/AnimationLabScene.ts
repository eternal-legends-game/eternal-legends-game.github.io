import Phaser from 'phaser';
import { createRng } from '../../core/rng';
import { labBus, type LabCommand } from '../lab/labBus';
import { TrainingDummy } from '../lab/TrainingDummy';
import { loadRigTextures, Puppet, puppetTextureKey } from '../puppet/Puppet';
import { humanoidSword } from '../puppet/templates/humanoidSword';
import type { RigDef } from '../puppet/types';
import { DamageNumbers } from '../vfx/DamageNumbers';
import { ensureVfxTextures, hitSpark, sparkle } from '../vfx/effects';
import { playUltimateCutIn } from '../vfx/UltimateCutIn';
import { WeaponTrail } from '../vfx/WeaponTrail';
import { enableTapFullscreen } from '../fullscreen';

const HERO = 'aren_valen';
const BASE = `assets/heroes/${HERO}`;
/** Rig-space points on Aren's sword (chibi master px -> rig px: (p - origin) * 0.5). */
const SWORD_TIP: [number, number] = [(45 - 730) * 0.5, (1100 - 1168) * 0.5];
const SWORD_BASE: [number, number] = [(330 - 730) * 0.5, (800 - 1168) * 0.5];
const SHIELD_CENTER: [number, number] = [(1040 - 730) * 0.5, (670 - 1168) * 0.5];
const CHEST: [number, number] = [(710 - 730) * 0.5, (640 - 1168) * 0.5];
/** Display height of a chibi in battle, in game px (safe area is 720 tall). */
const HERO_HEIGHT = 300;

/**
 * Animation Test Lab: one hero and a training dummy, driven by the DOM lab panel.
 * Used to author and tune animations, VFX and hit feel before building real battles.
 */
export class AnimationLabScene extends Phaser.Scene {
  private hero!: Puppet;
  private dummy!: TrainingDummy;
  private trail!: WeaponTrail;
  private numbers!: DamageNumbers;
  private ground!: Phaser.GameObjects.Graphics;
  private speed = 1;
  private loopAnim = false;
  private busy = false;
  private rng = createRng(2026);
  private statusTimer = 0;
  private afterimageTimer = 0;
  private shieldGlow?: Phaser.GameObjects.Image;
  private offBus?: () => void;

  constructor() {
    super('AnimationLab');
  }

  preload(): void {
    this.load.json('rig', `${BASE}/rig.json`);
    // Once the rig JSON arrives, queue its part textures in the same load pass.
    this.load.once('filecomplete-json-rig', () => {
      const rig = this.cache.json.get('rig') as RigDef;
      loadRigTextures(this, rig, BASE);
      if (rig.splash) this.load.image(puppetTextureKey(HERO, rig.splash.texture), `${BASE}/${rig.splash.texture}`);
    });
  }

  create(): void {
    const rig = this.cache.json.get('rig') as RigDef;
    ensureVfxTextures(this);

    this.ground = this.add.graphics().setDepth(-10);
    this.hero = new Puppet(this, 0, 0, rig, humanoidSword);
    const s = HERO_HEIGHT / rig.height;
    this.hero.setScale(s, s); // art faces right, toward the enemy side
    this.hero.play('idle');
    enableTapFullscreen(this, false);
    this.dummy = new TrainingDummy(this, 0, 0);
    this.trail = new WeaponTrail(this);
    this.numbers = new DamageNumbers(this);

    this.hero.onMarker = (m, anim) => this.onMarker(m, anim);
    this.hero.onComplete = (anim) => {
      if (anim === 'death') return;
      if (this.loopAnim && anim !== 'ult_pose') this.hero.play(anim);
      else this.hero.play('idle');
      this.busy = false;
    };

    this.layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.offBus = labBus.onCommand((c) => this.onCommand(c));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
      this.offBus?.();
    });
  }

  override update(_time: number, delta: number): void {
    const d = delta * this.speed;
    this.hero.tick(d);

    const anim = this.hero.animName;
    const t = this.hero.animTime;
    // Trail only on the overhead chop (a raised, still sword with a trail reads as a white block).
    const swinging = anim === 'attack' && t > 0.315 && t < 0.46;
    if (swinging) this.trail.start();
    else this.trail.stop();
    const tip = this.hero.partPointToScene('arm_sword', SWORD_TIP[0], SWORD_TIP[1]);
    const base = this.hero.partPointToScene('arm_sword', SWORD_BASE[0], SWORD_BASE[1]);
    this.trail.update(d, tip, base);

    // Aegis Charge: afterimages during the dash, shield glow while charging.
    const charging = anim === 'skill' && t > 0.2 && t < 0.85;
    if (anim === 'skill' && t > 0.22 && t < 0.46) {
      this.afterimageTimer -= d;
      if (this.afterimageTimer <= 0) {
        this.afterimageTimer = 30;
        this.hero.spawnAfterimage(0x9fd8ff, 0.55, 260);
      }
    }
    if (charging) {
      const sp = this.hero.partPointToScene('arm_shield', SHIELD_CENTER[0], SHIELD_CENTER[1]);
      if (!this.shieldGlow) {
        this.shieldGlow = this.add.image(sp.x, sp.y, 'vfx_glow').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffe68a).setDepth(5);
      }
      const pulse = 1 + 0.12 * Math.sin(this.time.now / 60);
      this.shieldGlow.setPosition(sp.x, sp.y).setScale(4.2 * pulse).setAlpha(0.75);
    } else if (this.shieldGlow) {
      const g = this.shieldGlow;
      this.shieldGlow = undefined;
      this.tweens.add({ targets: g, alpha: 0, scale: 6, duration: 250, onComplete: () => g.destroy() });
    }

    this.statusTimer -= delta;
    if (this.statusTimer <= 0) {
      this.statusTimer = 100;
      labBus.publish({
        anim: anim ?? '-',
        time: t,
        face: this.hero.face,
        fps: Math.round(this.game.loop.actualFps),
        anims: Object.keys(this.hero.anims),
        faces: ['neutral', ...this.hero.rig.faces.map((f) => f.name).filter((n) => n !== 'neutral')],
      });
    }
  }

  private layout(): void {
    const { width: W, height: H } = this.scale;
    const groundY = H * 0.8;
    this.ground.clear();
    this.ground.fillGradientStyle(0x141a3a, 0x141a3a, 0x2c2160, 0x2c2160, 1);
    this.ground.fillRect(0, 0, W, groundY);
    this.ground.fillGradientStyle(0x2b2340, 0x2b2340, 0x15111f, 0x15111f, 1);
    this.ground.fillRect(0, groundY, W, H - groundY);
    this.ground.lineStyle(2, 0xf7d793, 0.35);
    this.ground.lineBetween(0, groundY, W, groundY);
    // Hero and dummy stay inside the centred 1280-wide safe area.
    const safeLeft = (W - 1280) / 2;
    this.hero.setPosition(safeLeft + 1280 * 0.3, groundY);
    this.dummy.setPosition(safeLeft + 1280 * 0.68, groundY);
  }

  private onCommand(c: LabCommand): void {
    switch (c.type) {
      case 'play':
        if (c.anim === 'death') {
          this.hero.play('death');
        } else {
          this.hero.setAlpha(1);
          this.hero.play(c.anim);
        }
        break;
      case 'face':
        this.hero.setFace(c.face);
        break;
      case 'speed':
        this.speed = c.value;
        this.tweens.timeScale = c.value;
        this.time.timeScale = c.value;
        break;
      case 'pivots':
        this.hero.showPivots(c.on);
        break;
      case 'life':
        this.hero.lifeEnabled = c.on;
        break;
      case 'loop':
        this.loopAnim = c.on;
        break;
      case 'ultimate':
        void this.ultimate();
        break;
    }
  }

  private onMarker(marker: string, anim: string): void {
    const chest = this.dummy.chest;
    if (marker === 'hit' && anim === 'attack') {
      const crit = this.rng.chance(0.25);
      this.impact(chest.x, chest.y, crit ? 2 : 1);
      this.numbers.show(chest.x, chest.y - 40, { amount: this.rng.int(820, 980) * (crit ? 1.8 : 1), crit });
    } else if (marker === 'dash') {
      this.dashDust();
    } else if (marker === 'hit' && anim === 'skill') {
      this.shieldBash(chest.x, chest.y);
      this.numbers.show(chest.x, chest.y - 40, { amount: this.rng.int(1500, 1700), crit: true });
    } else if (marker === 'shieldUp') {
      const c = this.hero.partPointToScene('torso', CHEST[0], CHEST[1]);
      this.shieldBubble(c.x, c.y);
      const s = this.hero.partPointToScene('arm_shield', SHIELD_CENTER[0], SHIELD_CENTER[1]);
      sparkle(this, s.x, s.y, this.speed);
    } else if (marker === 'sparkle') {
      sparkle(this, this.hero.x, this.hero.y - HERO_HEIGHT * 0.9, this.speed);
    } else if (marker === 'wave') {
      this.lightWave();
    }
  }

  /** Hit feel: hit-stop, flash, sparks, shake, camera punch. level 1 = normal, 2 = crit, 3 = heavy. */
  private impact(x: number, y: number, level: 1 | 2 | 3): void {
    this.hero.freeze(level === 1 ? 60 : level === 2 ? 90 : 120);
    this.dummy.react(level > 1);
    hitSpark(this, x, y, 0xffe68a, level === 1 ? 14 : 26, this.speed);
    this.cameras.main.shake(level === 1 ? 90 : 170, level === 1 ? 0.004 : 0.01);
    this.cameraPunch(level === 1 ? 1.02 : 1.045);
  }

  /** Quick zoom-in and back: makes hits feel heavier. */
  private cameraPunch(zoom: number): void {
    const cam = this.cameras.main;
    cam.zoomTo(zoom, 60, 'Quad.easeOut', true, (_c: Phaser.Cameras.Scene2D.Camera, p: number) => {
      if (p >= 1) cam.zoomTo(1, 260, 'Quad.easeInOut', true);
    });
  }

  /** Dust kicked up behind the feet when the dash starts. */
  private dashDust(): void {
    const feet = this.hero.partPointToScene('leg_l', (560 - 730) * 0.5, (1160 - 1168) * 0.5);
    const em = this.add.particles(feet.x, feet.y, 'vfx_glow', {
      x: { min: -30, max: 40 },
      y: { min: -6, max: 4 },
      speedX: { min: -320, max: -60 },
      speedY: { min: -110, max: -20 },
      scale: { start: 0.35, end: 1.1 },
      alpha: { start: 0.45, end: 0 },
      lifespan: { min: 300, max: 620 },
      tint: [0xc8b79e, 0x9a8a74, 0xe0d4c0],
      emitting: false,
    });
    em.setDepth(3);
    em.timeScale = this.speed;
    em.explode(22);
    this.time.delayedCall(900, () => em.destroy());
  }

  /** Aegis Charge contact: shield-shaped shockwave, heavy hit, dummy knocked back. */
  private shieldBash(x: number, y: number): void {
    this.impact(x, y, 3);
    this.dummy.knockback(46);
    const add = Phaser.BlendModes.ADD;
    for (let i = 0; i < 2; i++) {
      const ring = this.add.ellipse(x - 50, y, 70, 150).setStrokeStyle(8 - i * 3, i ? 0xffffff : 0xffd34d, 1);
      ring.setBlendMode(add).setDepth(602);
      this.tweens.add({ targets: ring, scaleX: 2.6, scaleY: 1.8, alpha: 0, delay: i * 70, duration: 380, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
    }
    const flash = this.add.image(x - 40, y, 'vfx_glow').setBlendMode(add).setTint(0xfff2b0).setDepth(601).setScale(3);
    this.tweens.add({ targets: flash, scale: 7, alpha: 0, duration: 320, ease: 'Quad.easeOut', onComplete: () => flash.destroy() });
    hitSpark(this, x - 30, y, 0xffd34d, 30, this.speed);
  }

  /** Golden barrier around a character (shield buff). */
  private shieldBubble(x: number, y: number): void {
    const b = this.add.ellipse(x, y, 230, 320, 0xffe68a, 0.07).setStrokeStyle(3, 0xffe68a, 0.8);
    b.setBlendMode(Phaser.BlendModes.ADD).setDepth(400).setScale(0.6);
    const inner = this.add.ellipse(x, y, 200, 290).setStrokeStyle(2, 0xffffff, 0.5).setBlendMode(Phaser.BlendModes.ADD).setDepth(400);
    inner.setScale(0.6);
    this.tweens.add({ targets: [b, inner], scale: 1, duration: 240, ease: 'Back.easeOut' });
    this.tweens.add({ targets: [b, inner], alpha: 0, delay: 700, duration: 400, onComplete: () => (b.destroy(), inner.destroy()) });
  }

  private async ultimate(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const rig = this.hero.rig;
    if (rig.splash) {
      this.hero.lifeEnabled = false;
      await playUltimateCutIn(this, {
        splashKey: puppetTextureKey(HERO, rig.splash.texture),
        ultimateName: 'Valor of Aegis',
        heroName: 'Aren Valen',
        color: 0xffd34d,
        focusY: 0.33,
      });
      this.hero.lifeEnabled = true;
    }
    this.hero.play('ult_pose');
  }

  /**
   * Valor of Aegis impact: a giant glowing ghost of Aren's shield rises, ground shockwaves and a
   * beam of light sweep the enemy side, big damage, and allies receive a golden barrier.
   */
  private lightWave(): void {
    const { width: W, height: H } = this.scale;
    const groundY = this.hero.y;
    const chest = this.dummy.chest;
    const shield = this.hero.partPointToScene('arm_shield', SHIELD_CENTER[0], SHIELD_CENTER[1]);
    const add = Phaser.BlendModes.ADD;

    // 1. Giant glowing shield (the hero's own shield texture, scaled up and additive).
    const ghostKey = puppetTextureKey(HERO, 'parts/arm_shield.png');
    const hs = Math.abs(this.hero.scaleX);
    const ghost = this.add.image(shield.x, shield.y - 30, ghostKey).setBlendMode(add).setDepth(455).setAlpha(0);
    ghost.setTint(0xffe68a).setScale(hs * 1.4);
    this.tweens.add({ targets: ghost, alpha: 0.85, duration: 120 });
    this.tweens.add({
      targets: ghost,
      scaleX: hs * 2.6,
      scaleY: hs * 2.6,
      y: shield.y - 90,
      duration: 700,
      ease: 'Quad.easeOut',
    });
    this.tweens.add({ targets: ghost, alpha: 0, delay: 450, duration: 450, onComplete: () => ghost.destroy() });

    // 2. Ground shockwave rings rolling toward the enemy side.
    for (let i = 0; i < 3; i++) {
      const ring = this.add.ellipse(shield.x, groundY - 6, 90, 26).setStrokeStyle(6 - i * 1.5, i ? 0xffffff : 0xffe68a, 1);
      ring.setBlendMode(add).setDepth(452).setAlpha(0.95);
      this.tweens.add({
        targets: ring,
        scaleX: 16 - i * 3,
        scaleY: 3.4 - i * 0.6,
        alpha: 0,
        delay: i * 90,
        duration: 650,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy(),
      });
    }

    // 3. Soft beam of light sweeping from in front of the shield across the enemy line.
    const beamX = shield.x + 40 * hs;
    const beamY = shield.y + 10;
    const len = W - beamX + 40;
    const glowAt = this.add.image(beamX, beamY, 'vfx_glow').setBlendMode(add).setDepth(452).setTint(0xffe68a).setScale(5).setAlpha(0.9);
    this.tweens.add({ targets: glowAt, scale: 9, alpha: 0, duration: 600, ease: 'Quad.easeOut', onComplete: () => glowAt.destroy() });
    const beams = [
      { h: 260, tint: 0xffd34d, alpha: 0.55 },
      { h: 120, tint: 0xfff2b0, alpha: 0.8 },
      { h: 46, tint: 0xffffff, alpha: 0.95 },
    ].map((b) =>
      this.add
        .image(beamX, beamY, 'vfx_beam')
        .setOrigin(0, 0.5)
        .setBlendMode(add)
        .setDepth(451)
        .setTint(b.tint)
        .setAlpha(b.alpha)
        .setDisplaySize(len, b.h)
        .setData('sy', b.h / 64),
    );
    for (const b of beams) b.scaleX = 0;
    this.tweens.add({ targets: beams, scaleX: len / 64, duration: 240, ease: 'Expo.easeOut' });
    this.tweens.add({
      targets: beams,
      scaleY: 0,
      alpha: 0,
      delay: 300,
      duration: 380,
      ease: 'Quad.easeIn',
      onComplete: () => beams.forEach((b) => b.destroy()),
    });

    // 4. Brief warm glow over the whole screen (kept subtle so the scene doesn't wash out).
    const glow = this.add.rectangle(0, 0, W, H, 0xfff2b0, 0).setOrigin(0).setDepth(440).setBlendMode(add);
    this.tweens.add({ targets: glow, fillAlpha: 0.16, duration: 80, yoyo: true, onComplete: () => glow.destroy() });

    this.time.delayedCall(260, () => {
      this.impact(chest.x, chest.y, 3);
      this.cameras.main.shake(320, 0.014);
      hitSpark(this, chest.x, chest.y, 0xfff2b0, 40, this.speed);
      this.numbers.show(chest.x, chest.y - 60, { amount: this.rng.int(4200, 4600), big: true });
    });
    const c = this.hero.partPointToScene('torso', CHEST[0], CHEST[1]);
    this.shieldBubble(c.x, c.y);
    const s = this.hero.partPointToScene('arm_shield', SHIELD_CENTER[0], SHIELD_CENTER[1]);
    sparkle(this, s.x, s.y, this.speed);
  }
}
