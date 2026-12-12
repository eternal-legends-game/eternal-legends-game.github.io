import { GAME_VERSION } from '../core/version';

/**
 * Root of the DOM UI layer (menus, dialogs, battle HUD).
 * Phase 0: only a version tag and the portrait "rotate your device" overlay.
 */
export function App() {
  return (
    <>
      <div class="version-tag">v{GAME_VERSION}</div>
      <div class="rotate-overlay" role="alert">
        <div class="rotate-icon" aria-hidden="true">⟳</div>
        <p>Please rotate your device to landscape</p>
        <p class="rotate-sub">Sila pusingkan peranti ke mod landskap</p>
      </div>
    </>
  );
}
