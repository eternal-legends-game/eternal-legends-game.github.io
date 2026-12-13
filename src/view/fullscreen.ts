import Phaser from 'phaser';

/**
 * Touch devices: tapping the canvas enters fullscreen (hides the browser address bar).
 * Works on Android Chrome; iPhone Safari doesn't allow fullscreen for web pages (solved later
 * by installing the game as a PWA). Fullscreen survives in-app scene switches because routes
 * change scenes without reloading the page. Listeners are removed when the scene shuts down.
 */
export function enableTapFullscreen(scene: Phaser.Scene, showHint: boolean): void {
  const device = scene.sys.game.device;
  if (!device.fullscreen.available || !device.input.touch) return;

  let hint: Phaser.GameObjects.Text | undefined;
  const place = () => hint?.setPosition(scene.scale.width / 2, scene.scale.height - 40);
  if (showHint) {
    hint = scene.add
      .text(0, 0, 'Tap to play fullscreen', { fontFamily: 'system-ui, sans-serif', fontSize: '20px', color: '#f7d793' })
      .setOrigin(0.5)
      .setAlpha(0.85)
      .setDepth(1000)
      .setVisible(!scene.scale.isFullscreen);
    scene.tweens.add({ targets: hint, alpha: 0.35, duration: 900, yoyo: true, repeat: -1 });
    place();
  }

  const onUp = () => {
    if (!scene.scale.isFullscreen) scene.scale.startFullscreen();
  };
  const onEnter = () => hint?.setVisible(false);
  const onLeave = () => hint?.setVisible(true);
  scene.input.on(Phaser.Input.Events.POINTER_UP, onUp);
  scene.scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, onEnter);
  scene.scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, onLeave);
  scene.scale.on(Phaser.Scale.Events.RESIZE, place);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.input.off(Phaser.Input.Events.POINTER_UP, onUp);
    scene.scale.off(Phaser.Scale.Events.ENTER_FULLSCREEN, onEnter);
    scene.scale.off(Phaser.Scale.Events.LEAVE_FULLSCREEN, onLeave);
    scene.scale.off(Phaser.Scale.Events.RESIZE, place);
  });
}
