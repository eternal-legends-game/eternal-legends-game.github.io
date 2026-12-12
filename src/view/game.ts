import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { VIEW_HEIGHT, VIEW_WIDTH } from './constants';

export function createGame(parentId: string): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO, // WebGL, with Canvas fallback
    parent: parentId,
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    backgroundColor: '#0b1026',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    render: {
      antialias: true,
      powerPreference: 'high-performance',
    },
    scene: [BootScene],
  });
}
