import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { AnimationLabScene } from './scenes/AnimationLabScene';
import { VIEW_HEIGHT, VIEW_WIDTH } from './constants';
import type { Route } from '../core/route';

export function createGame(parentId: string, route: Route = 'title'): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO, // WebGL, with Canvas fallback
    parent: parentId,
    width: VIEW_WIDTH,
    height: VIEW_HEIGHT,
    backgroundColor: '#0b1026',
    scale: {
      // EXPAND: keep the 1280x720 safe area visible and grow the game area to fill any extra
      // screen space (e.g. 20:9 phones), so there are no black bars.
      mode: Phaser.Scale.EXPAND,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      // Fullscreen the whole page so the DOM UI overlay stays visible above the canvas.
      fullscreenTarget: document.body,
    },
    render: {
      antialias: true,
      powerPreference: 'high-performance',
    },
    scene: route === 'lab' ? [AnimationLabScene] : [BootScene],
  });
}
