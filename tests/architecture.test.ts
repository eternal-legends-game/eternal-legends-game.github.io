import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Enforces the layer rule from docs/TECHNICAL_SPEC.md:
 * game logic (core, content, sim, systems, save, session) must never import
 * rendering (Phaser), the DOM UI framework (Preact) or the view/ui layers.
 */
const SRC = fileURLToPath(new URL('../src', import.meta.url));
const PURE_LAYERS = ['core', 'content', 'sim', 'systems', 'save', 'session'];
const FORBIDDEN = [/^phaser(\/|$)/, /^preact(\/|$)/, /(^|\/)view(\/|$)/, /(^|\/)ui(\/|$)/];

function listTsFiles(dir: string): string[] {
  let out: string[] = [];
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out = out.concat(listTsFiles(p));
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

function importsOf(file: string): string[] {
  const src = readFileSync(file, 'utf8');
  const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  const found: string[] = [];
  for (const m of src.matchAll(re)) found.push((m[1] ?? m[2])!);
  return found;
}

describe('architecture: pure layers stay pure', () => {
  for (const layer of PURE_LAYERS) {
    it(`src/${layer} does not import Phaser, Preact, view or ui`, () => {
      const violations: string[] = [];
      for (const file of listTsFiles(join(SRC, layer))) {
        for (const spec of importsOf(file)) {
          if (FORBIDDEN.some((re) => re.test(spec))) {
            violations.push(`${relative(SRC, file)} imports "${spec}"`);
          }
        }
      }
      expect(violations).toEqual([]);
    });
  }
});
