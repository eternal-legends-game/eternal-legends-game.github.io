import { createGame } from './view/game';
import { mountUi } from './ui/mount';
import { GAME_VERSION } from './core/version';
import { routeFromHash } from './core/route';

// Entry point: the Phaser canvas (battle, cinematics) and the DOM UI overlay (menus, HUD)
// are separate layers. Neither owns game state; see docs/TECHNICAL_SPEC.md.
const route = routeFromHash(location.hash);
createGame('game', route);
mountUi(document.getElementById('ui')!, route);

// Dev routing: switching screens by hash simply reloads into the new route.
window.addEventListener('hashchange', () => location.reload());

clearStaleReloadGuard();

console.info(`ETERNAL LEGENDS v${GAME_VERSION}`);

/**
 * The code loaded fine, so reset the stale-cache guard in index.html (allowing it to
 * recover again after a future deploy) and drop its `?r=` cache-buster from the URL.
 */
function clearStaleReloadGuard(): void {
  try {
    sessionStorage.removeItem('el_stale_reload');
  } catch {
    // Storage unavailable (e.g. some private modes): nothing to clear.
  }
  const url = new URL(location.href);
  if (url.searchParams.has('r')) {
    url.searchParams.delete('r');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
}
