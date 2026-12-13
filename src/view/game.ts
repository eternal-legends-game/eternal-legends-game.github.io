import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { AnimationLabScene } from './scenes/AnimationLabScene';
import { VIEW_HEIGHT, VIEW_WIDTH } from './constants';
import type { Route } from '../core/route';

const SCENE_FOR_ROUTE: Record<Route, string> = { title: 'Boot', lab: 'AnimationLab' };

export function createGame(parentId: string, route: Route = 'title'): Phaser.Game {
  // Every scene is registered; only the current route's scene auto-starts (first in the list).
  const scenes = route === 'lab' ? [AnimationLabScene, BootScene] : [BootScene, AnimationLabScene];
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
    scene: scenes,
  });
}

/**
 * Switch screens in place (no page reload), so fullscreen and loaded assets survive.
 * Safe to call before the game has finished booting.
 */
export function switchRoute(game: Phaser.Game, route: Route): void {
  const go = () => {
    const target = SCENE_FOR_ROUTE[route];
    for (const s of game.scene.getScenes(true)) if (s.scene.key !== target) game.scene.stop(s.scene.key);
    if (!game.scene.isActive(target)) game.scene.start(target);
  };
  if (game.isBooted) go();
  else game.events.once(Phaser.Core.Events.READY, go);
}
