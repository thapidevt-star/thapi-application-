
const fs = require('node:fs');
const path = require('node:path');
const { PNG } = require('pngjs');

const SIZE = 96;
const MARGIN = 6;

const root = path.join(__dirname, '..');
const source = path.join(root, 'assets', 'images', 'android-icon-monochrome.png');
const target = path.join(root, 'assets', 'images', 'notification-icon.png');

const src = PNG.sync.read(fs.readFileSync(source));
const alphaAt = (x, y) => src.data[(src.width * y + x) * 4 + 3];

let minX = src.width;
let minY = src.height;
let maxX = -1;
let maxY = -1;
for (let y = 0; y < src.height; y += 1) {
  for (let x = 0; x < src.width; x += 1) {
    if (alphaAt(x, y) > 8) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
}
if (maxX < 0) throw new Error(`${source} is fully transparent — nothing to derive.`);

const side = Math.max(maxX - minX + 1, maxY - minY + 1);
const originX = minX - Math.floor((side - (maxX - minX + 1)) / 2);
const originY = minY - Math.floor((side - (maxY - minY + 1)) / 2);

const out = new PNG({ width: SIZE, height: SIZE });
const inner = SIZE - MARGIN * 2;
const step = side / inner;

for (let y = 0; y < SIZE; y += 1) {
  for (let x = 0; x < SIZE; x += 1) {
    const index = (SIZE * y + x) * 4;
    let alpha = 0;

    if (x >= MARGIN && x < MARGIN + inner && y >= MARGIN && y < MARGIN + inner) {
      const fromX = originX + (x - MARGIN) * step;
      const fromY = originY + (y - MARGIN) * step;
      let total = 0;
      let count = 0;
      for (let sy = Math.floor(fromY); sy < Math.ceil(fromY + step); sy += 1) {
        for (let sx = Math.floor(fromX); sx < Math.ceil(fromX + step); sx += 1) {
          if (sx < 0 || sy < 0 || sx >= src.width || sy >= src.height) continue;
          total += alphaAt(sx, sy);
          count += 1;
        }
      }
      alpha = count > 0 ? Math.round(total / count) : 0;
    }

    out.data[index] = 255;
    out.data[index + 1] = 255;
    out.data[index + 2] = 255;
    out.data[index + 3] = alpha;
  }
}

fs.writeFileSync(target, PNG.sync.write(out));
console.log(`wrote ${path.relative(root, target)} (${SIZE}x${SIZE})`);
