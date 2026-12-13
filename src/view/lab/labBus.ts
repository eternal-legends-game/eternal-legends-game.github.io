/**
 * Tiny command/state bridge between the DOM Lab panel (Preact) and the Animation Lab scene.
 * No Phaser import, so the UI layer can use it freely.
 */
export type LabCommand =
  | { type: 'play'; anim: string }
  | { type: 'face'; face: string }
  | { type: 'speed'; value: number }
  | { type: 'pivots'; on: boolean }
  | { type: 'life'; on: boolean }
  | { type: 'loop'; on: boolean }
  | { type: 'ultimate' };

export interface LabStatus {
  anim: string;
  time: number;
  face: string;
  fps: number;
  anims: string[];
  faces: string[];
}

type Listener<T> = (v: T) => void;

class Bus {
  private cmd: Listener<LabCommand>[] = [];
  private status: Listener<LabStatus>[] = [];

  send(c: LabCommand): void {
    for (const l of this.cmd) l(c);
  }
  onCommand(l: Listener<LabCommand>): () => void {
    this.cmd.push(l);
    return () => (this.cmd = this.cmd.filter((x) => x !== l));
  }
  publish(s: LabStatus): void {
    for (const l of this.status) l(s);
  }
  onStatus(l: Listener<LabStatus>): () => void {
    this.status.push(l);
    return () => (this.status = this.status.filter((x) => x !== l));
  }
}

export const labBus = new Bus();
