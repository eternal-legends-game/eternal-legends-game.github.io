import { GAME_VERSION } from '../core/version';
import type { Route } from '../core/route';
import { LabPanel } from './lab/LabPanel';

/**
 * Root of the DOM UI layer (menus, dialogs, battle HUD).
 * Phase 1: title link to the Animation Test Lab, the Lab panel, version tag, rotate overlay.
 */
export function App({ route }: { route: Route }) {
  return (
    <>
      {route === 'title' && (
        <a class="title-link" href="#lab">
          Animation Test Lab →
        </a>
      )}
      {route === 'lab' && (
        <>
          <LabPanel />
          <a class="back-link" href="#">
            ← Title
          </a>
        </>
      )}
      <div class="version-tag">v{GAME_VERSION}</div>
      <div class="rotate-overlay" role="alert">
        <div class="rotate-icon" aria-hidden="true">⟳</div>
        <p>Please rotate your device to landscape</p>
        <p class="rotate-sub">Sila pusingkan peranti ke mod landskap</p>
      </div>
    </>
  );
}
