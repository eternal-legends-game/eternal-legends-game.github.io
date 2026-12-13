import { useEffect, useState } from 'preact/hooks';
import { GAME_VERSION } from '../core/version';
import { routeFromHash } from '../core/route';
import { LabPanel } from './lab/LabPanel';

/**
 * Root of the DOM UI layer (menus, dialogs, battle HUD).
 * Phase 1: title link to the Animation Test Lab, the Lab panel, version tag, rotate overlay.
 * Follows the URL hash so screens switch without a page reload.
 */
export function App() {
  const [route, setRoute] = useState(() => routeFromHash(location.hash));
  useEffect(() => {
    const onHash = () => setRoute(routeFromHash(location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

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
