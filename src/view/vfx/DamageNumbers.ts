import Phaser from 'phaser';

export interface DamagePopup {
  amount: number;
  crit?: boolean;
  heal?: boolean;
  /** Extra emphasis for ultimates. */
  big?: boolean;
}

/** Pooled floating damage numbers: pop, arc upward, fade. */
export class DamageNumbers {
  private readonly pool: Phaser.GameObjects.Text[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  show(x: number, y: number, p: DamagePopup): void {
    const t = this.pool.pop() ?? this.scene.add.text(0, 0, '', {}).setOrigin(0.5).setDepth(900);
    const size = p.big ? 64 : p.crit ? 46 : 34;
    t.setStyle({
      fontFamily: 'Georgia, "Times New Roman", serif',
      fontStyle: 'bold',
      fontSize: `${size}px`,
      color: p.heal ? '#7dffa0' : p.crit || p.big ? '#ffe68a' : '#ffffff',
      stroke: p.heal ? '#0b4d22' : p.crit || p.big ? '#8a3b00' : '#1e2230',
      strokeThickness: p.big ? 10 : 7,
    });
    t.setText(`${Math.round(p.amount).toLocaleString()}${p.crit ? '!' : ''}`);
    t.setPosition(x + Phaser.Math.Between(-18, 18), y).setAlpha(1).setScale(0.4).setVisible(true).setActive(true);

    const drift = Phaser.Math.Between(-40, 40);
    this.scene.tweens.add({ targets: t, scale: p.big ? 1.25 : 1.1, duration: 120, ease: 'Back.easeOut' });
    this.scene.tweens.add({
      targets: t,
      x: t.x + drift,
      y: y - (p.big ? 150 : 100),
      duration: 900,
      ease: 'Quad.easeOut',
    });
    this.scene.tweens.add({
      targets: t,
      alpha: 0,
      delay: 550,
      duration: 400,
      onComplete: () => {
        t.setVisible(false).setActive(false);
        this.pool.push(t);
      },
    });
  }
}
