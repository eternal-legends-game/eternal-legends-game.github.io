import { render } from 'preact';
import { App } from './App';
import type { Route } from '../core/route';

export function mountUi(root: HTMLElement, route: Route): void {
  render(<App route={route} />, root);
}
