import { createGame } from './view/game';
import { mountUi } from './ui/mount';
import { GAME_VERSION } from './core/version';

// Entry point: the Phaser canvas (battle, cinematics) and the DOM UI overlay (menus, HUD)
// are separate layers. Neither owns game state; see docs/TECHNICAL_SPEC.md.
createGame('game');
mountUi(document.getElementById('ui')!);

console.info(`ETERNAL LEGENDS v${GAME_VERSION}`);
