// Cuts a hero's chibi master image into rig parts according to a cut.json definition.
//
// Usage: node tools/cut-parts.mjs <heroId> [--debug <dir>]
//   reads  assets-src/heroes/<heroId>/rig/cut.json
//   writes public/assets/heroes/<heroId>/parts/*.png, faces/*.png and rig.json
//
// Each opaque pixel belongs to the first part (in priority order) whose polygons contain it;
// the "default" part takes the rest. "fill" polygons mark hidden areas that are filled by
// diffusing the part's own neighbouring colours, so moving a neighbour never reveals a hole.
import { PNG } from 'pngjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const heroId = process.argv[2];
if (!heroId) throw new Error('Usage: node tools/cut-parts.mjs <heroId> [--debug <dir>]');
const debugIdx = process.argv.indexOf('--debug');
const debugDir = debugIdx > 0 ? process.argv[debugIdx + 1] : null;

const cfgPath = join('assets-src', 'heroes', heroId, 'rig', 'cut.json');
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8').replace(/^﻿/, ''));
const outDir = join('public', 'assets', 'heroes', heroId);
mkdirSync(join(outDir, 'parts'), { recursive: true });
mkdirSync(join(outDir, 'faces'), { recursive: true });

const src = PNG.sync.read(readFileSync(cfg.source));
const W = src.width;
const H = src.height;
const S = cfg.scale;
const [ox, oy] = cfg.origin;

// ---------- geometry ----------
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const inAny = (x, y, polys) => polys.some((p) => inPoly(x + 0.5, y + 0.5, p));
const alphaAt = (x, y) => src.data[(y * W + x) * 4 + 3];

// ---------- ownership ----------
const parts = cfg.parts;
const defaultIdx = parts.findIndex((p) => p.name === cfg.default);
if (defaultIdx < 0) throw new Error(`default part "${cfg.default}" not found`);
const owner = new Int16Array(W * H).fill(-1);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    if (alphaAt(x, y) < 6) continue;
    let o = defaultIdx;
    for (let i = 0; i < parts.length; i++) {
      if (i !== defaultIdx && parts[i].polygons.length && inAny(x, y, parts[i].polygons)) {
        o = i;
        break;
      }
    }
    owner[y * W + x] = o;
  }
}

// ---------- grow: parts with "grow": N absorb lower-priority pixels within N px ----------
// Polygons never hug line art perfectly; growing lets e.g. the sword take its own black
// outline instead of leaving a ghost line on the cape when the sword moves.
for (let i = 0; i < parts.length; i++) {
  const n = parts[i].grow ?? 0;
  for (let step = 0; step < n; step++) {
    const claim = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const k = y * W + x;
        const o = owner[k];
        // Only take pixels from lower-priority parts (later in the list) or the default part.
        if (o < 0 || o === i || (o < i && o !== defaultIdx)) continue;
        if (owner[k - 1] === i || owner[k + 1] === i || owner[k - W] === i || owner[k + W] === i) claim.push(k);
      }
    }
    for (const k of claim) owner[k] = i;
  }
  // "growDark": keep growing, but only into dark line-art or soft anti-aliased edge pixels,
  // so a weapon takes its full outline without dragging along bright background colours.
  const nd = parts[i].growDark ?? 0;
  for (let step = 0; step < nd; step++) {
    const claim = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        const k = y * W + x;
        const o = owner[k];
        if (o < 0 || o === i || (o < i && o !== defaultIdx)) continue;
        const d = src.data;
        const luma = 0.3 * d[k * 4] + 0.59 * d[k * 4 + 1] + 0.11 * d[k * 4 + 2];
        if (luma >= 70 && d[k * 4 + 3] >= 160) continue;
        if (owner[k - 1] === i || owner[k + 1] === i || owner[k - W] === i || owner[k + W] === i) claim.push(k);
      }
    }
    if (!claim.length) break;
    for (const k of claim) owner[k] = i;
  }
}

// ---------- per-part buffers with hole filling ----------
function buildPart(idx) {
  const part = parts[idx];
  const buf = new Uint8ClampedArray(W * H * 4);
  const filled = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    if (owner[i] === idx) {
      buf.set(src.data.subarray(i * 4, i * 4 + 4), i * 4);
      filled[i] = 1;
    }
  }
  let filledCount = 0;
  if (part.fill?.length) {
    const targets = [];
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!filled[i] && alphaAt(x, y) > 20 && inAny(x, y, part.fill)) targets.push(i);
      }
    }
    let pending = targets;
    for (let iter = 0; iter < 2000 && pending.length; iter++) {
      const next = [];
      const updates = [];
      for (const i of pending) {
        const x = i % W;
        const y = (i - x) / W;
        // Average the filled neighbours, ignoring dark line-art pixels when brighter ones
        // exist, so outlines don't smear into the filled area.
        let r = 0, g = 0, b = 0, n = 0;
        let dr = 0, dg = 0, db = 0, dn = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx, ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const j = ny * W + nx;
            if (filled[j] && buf[j * 4 + 3] > 128) {
              const cr = buf[j * 4], cg = buf[j * 4 + 1], cb = buf[j * 4 + 2];
              if (0.3 * cr + 0.59 * cg + 0.11 * cb < 55) { dr += cr; dg += cg; db += cb; dn++; }
              else { r += cr; g += cg; b += cb; n++; }
            }
          }
        }
        if (n) updates.push([i, r / n, g / n, b / n]);
        else if (dn) updates.push([i, dr / dn, dg / dn, db / dn]);
        else next.push(i);
      }
      if (!updates.length) break;
      for (const [i, r, g, b] of updates) {
        buf[i * 4] = r; buf[i * 4 + 1] = g; buf[i * 4 + 2] = b; buf[i * 4 + 3] = 255;
        filled[i] = 1;
      }
      filledCount += updates.length;
      pending = next;
    }
  }
  return { buf, filledCount };
}

// ---------- crop + resample ----------
function alphaBBox(buf, w, h) {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (buf[(y * w + x) * 4 + 3] > 3) {
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  return maxX < 0 ? null : { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** Area-average resample of a sub-rectangle with premultiplied alpha. */
function resample(buf, bw, rect, factor) {
  const dw = Math.max(1, Math.round(rect.w * factor));
  const dh = Math.max(1, Math.round(rect.h * factor));
  const out = new PNG({ width: dw, height: dh });
  const fx = rect.w / dw, fy = rect.h / dh;
  for (let y = 0; y < dh; y++) {
    const sy0 = rect.y + y * fy, sy1 = sy0 + fy;
    for (let x = 0; x < dw; x++) {
      const sx0 = rect.x + x * fx, sx1 = sx0 + fx;
      let r = 0, g = 0, b = 0, a = 0, wsum = 0;
      for (let sy = Math.floor(sy0); sy < Math.ceil(sy1); sy++) {
        const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
        for (let sx = Math.floor(sx0); sx < Math.ceil(sx1); sx++) {
          const wx = Math.min(sx + 1, sx1) - Math.max(sx, sx0);
          const wgt = wx * wy;
          const k = (sy * bw + sx) * 4;
          const al = buf[k + 3] / 255;
          r += buf[k] * al * wgt; g += buf[k + 1] * al * wgt; b += buf[k + 2] * al * wgt;
          a += al * wgt; wsum += wgt;
        }
      }
      const d = (y * dw + x) * 4;
      if (a > 0) {
        out.data[d] = r / a; out.data[d + 1] = g / a; out.data[d + 2] = b / a;
        out.data[d + 3] = (a / wsum) * 255;
      }
    }
  }
  return out;
}

// ---------- parts ----------
const rigParts = [];
const partBuffers = {};
for (let i = 0; i < parts.length; i++) {
  const p = parts[i];
  const { buf, filledCount } = buildPart(i);
  partBuffers[p.name] = buf;
  const bb = alphaBBox(buf, W, H);
  if (!bb) throw new Error(`part ${p.name} is empty`);
  // Align the crop to the scale grid so parts re-assemble without sub-pixel seams.
  const step = Math.round(1 / S);
  const rect = {
    x: Math.floor(bb.x / step) * step,
    y: Math.floor(bb.y / step) * step,
  };
  rect.w = Math.min(W - rect.x, Math.ceil((bb.x + bb.w - rect.x) / step) * step);
  rect.h = Math.min(H - rect.y, Math.ceil((bb.y + bb.h - rect.y) / step) * step);
  const png = resample(buf, W, rect, S);
  const file = `parts/${p.name}.png`;
  writeFileSync(join(outDir, file), PNG.sync.write(png));
  rigParts.push({
    name: p.name,
    texture: file,
    parent: p.parent,
    z: p.z,
    // All rig coordinates are in game pixels (after scaling), relative to the origin (feet).
    pivot: [(p.pivot[0] - ox) * S, (p.pivot[1] - oy) * S],
    image: [(rect.x - ox) * S, (rect.y - oy) * S],
    size: [png.width, png.height],
  });
  console.log(`${p.name.padEnd(11)} ${png.width}x${png.height}  filled ${filledCount} hidden px`);
}

// ---------- faces (expression heads aligned to the master head) ----------
const faceDefs = [];
if (cfg.faces) {
  const fsrc = PNG.sync.read(readFileSync(cfg.faces.source));
  const colW = Math.floor(fsrc.width / cfg.faces.columns);
  const headBB = alphaBBox(partBuffers.head, W, H);
  cfg.faces.names.forEach((name, c) => {
    const col = { x: c * colW, y: 0, w: colW, h: fsrc.height };
    const colBuf = new Uint8ClampedArray(col.w * col.h * 4);
    for (let y = 0; y < col.h; y++) {
      for (let x = 0; x < col.w; x++) {
        const s = (y * fsrc.width + col.x + x) * 4;
        colBuf.set(fsrc.data.subarray(s, s + 4), (y * col.w + x) * 4);
      }
    }
    const fb = alphaBBox(colBuf, col.w, col.h);
    // Match the face's hair width/top to the master head's hair width/top.
    const k = headBB.w / fb.w;
    const png = resample(colBuf, col.w, fb, k * S);
    const file = `faces/${name}.png`;
    writeFileSync(join(outDir, file), PNG.sync.write(png));
    faceDefs.push({
      name,
      texture: file,
      image: [(headBB.x - ox) * S, (headBB.y - oy) * S],
      size: [png.width, png.height],
    });
    console.log(`face ${name.padEnd(9)} ${png.width}x${png.height}  (scale ${(k * S).toFixed(3)})`);
  });
}

// ---------- splash art (for Ultimate cut-ins, hero page) ----------
let splashDef = null;
if (cfg.splash) {
  const sp = PNG.sync.read(readFileSync(cfg.splash.source));
  const k = Math.min(1, cfg.splash.width / sp.width);
  const png = resample(sp.data, sp.width, { x: 0, y: 0, w: sp.width, h: sp.height }, k);
  writeFileSync(join(outDir, 'splash.png'), PNG.sync.write(png));
  splashDef = { texture: 'splash.png', size: [png.width, png.height] };
  console.log(`splash      ${png.width}x${png.height}`);
}

const rig = {
  hero: heroId,
  splash: splashDef,
  generatedFrom: cfgPath,
  scale: S,
  height: Math.round((oy - alphaBBox(src.data, W, H).y) * S),
  parts: rigParts,
  faces: faceDefs,
};
writeFileSync(join(outDir, 'rig.json'), JSON.stringify(rig, null, 2));
console.log(`wrote ${join(outDir, 'rig.json')}`);

// ---------- debug: ownership map ----------
if (debugDir) {
  const colors = [[255, 80, 80], [80, 200, 80], [80, 120, 255], [255, 200, 0], [200, 0, 255], [0, 220, 220], [255, 140, 0], [160, 160, 160]];
  const dbg = new PNG({ width: W, height: H });
  for (let i = 0; i < W * H; i++) {
    const o = owner[i];
    if (o < 0) { dbg.data[i * 4 + 3] = 0; continue; }
    const c = colors[o % colors.length];
    for (let k = 0; k < 3; k++) dbg.data[i * 4 + k] = src.data[i * 4 + k] * 0.45 + c[k] * 0.55;
    dbg.data[i * 4 + 3] = 255;
  }
  writeFileSync(join(debugDir, `${heroId}_owners.png`), PNG.sync.write(dbg));
  console.log('legend:', parts.map((p, i) => `${p.name}=${colors[i % colors.length].join(',')}`).join('  '));
}
