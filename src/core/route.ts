/** Top-level screens selectable by URL hash during development. */
export type Route = 'title' | 'lab';

export function routeFromHash(hash: string): Route {
  return hash === '#lab' ? 'lab' : 'title';
}
