// Dev helper: overlay a coordinate grid on an image so part regions can be measured.
// Usage: node tools/grid.mjs <in.png> <out.png> [step=50] [crop x,y,w,h] [scale]
import { PNG } from 'pngjs';
import { readFileSync, writeFileSync } from 'node:fs';

const [, , inPath, outPath, stepArg = '50', cropArg, scaleArg = '1'] = process.argv;
const src = PNG.sync.read(readFileSync(inPath));
const step = Number(stepArg);
const [cx, cy, cw, ch] = cropArg ? cropArg.split(',').map(Number) : [0, 0, src.width, src.height];
const scale = Number(scaleArg);
const W = Math.round(cw * scale);
const H = Math.round(ch * scale);
const out = new PNG({ width: W, height: H });

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const sx = Math.min(src.width - 1, cx + Math.floor(x / scale));
    const sy = Math.min(src.height - 1, cy + Math.floor(y / scale));
    const si = (sy * src.width + sx) * 4;
    const di = (y * W + x) * 4;
    // Composite over a light checker so transparency is visible.
    const a = src.data[si + 3] / 255;
    const bg = ((sx >> 4) + (sy >> 4)) % 2 ? 235 : 210;
    let r = src.data[si] * a + bg * (1 - a);
    let g = src.data[si + 1] * a + bg * (1 - a);
    let b = src.data[si + 2] * a + bg * (1 - a);
    const onMajor = sx % (step * 2) === 0 || sy % (step * 2) === 0;
    const onMinor = sx % step === 0 || sy % step === 0;
    if (onMajor) [r, g, b] = [255, 0, 0];
    else if (onMinor) [r, g, b] = [0, 160, 255];
    out.data[di] = r;
    out.data[di + 1] = g;
    out.data[di + 2] = b;
    out.data[di + 3] = 255;
  }
}
writeFileSync(outPath, PNG.sync.write(out));

// Alpha bounding box for reference.
let minX = src.width, minY = src.height, maxX = 0, maxY = 0;
for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) {
  if (src.data[(y * src.width + x) * 4 + 3] > 20) {
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
}
console.log(`size ${src.width}x${src.height}  opaque bbox x ${minX}-${maxX}, y ${minY}-${maxY}`);
