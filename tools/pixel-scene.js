// Generates the pixel-art sunny-day scene for the idea generator box.
// Run: node tools/pixel-scene.js   (writes site/images/scene/*.svg)
const fs = require('fs');
const path = require('path');

// Tiny seeded random so the scene comes out the same every time.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function makeGrid(w, h) {
  return Array.from({ length: h }, () => Array(w).fill(null));
}
// Turn a grid of colors into an SVG, merging horizontal runs of the same color.
function toSvg(grid) {
  const h = grid.length, w = grid[0].length;
  let rects = '';
  grid.forEach((row, y) => {
    let x = 0;
    while (x < w) {
      const c = row[x];
      let run = 1;
      while (x + run < w && row[x + run] === c) run++;
      if (c) rects += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${c}"/>`;
      x += run;
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMaxYMax slice" shape-rendering="crispEdges">${rects}</svg>\n`;
}
function fromRows(rows, palette) {
  return rows.map(r => [...r].map(ch => palette[ch] || null));
}

// ---------- Scene: sky, sun, hills, ground, trees (128 x 48) ----------
function scene() {
  const W = 128, H = 48;
  const g = makeGrid(W, H);
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };

  // Sky in soft bands, with a checkerboard row between bands for a dithered pixel gradient
  const bands = [[0, '#F6BFE4'], [12, '#F9CDEC'], [24, '#FBDAF1'], [34, '#FDE8F6']];
  for (let y = 0; y < H; y++) {
    let i = bands.length - 1;
    while (bands[i][0] > y) i--;
    for (let x = 0; x < W; x++) {
      const nextStart = bands[i + 1] && bands[i + 1][0];
      const dither = nextStart && y === nextStart - 1 && (x + y) % 2 === 0;
      set(x, y, dither ? bands[i + 1][1] : bands[i][1]);
    }
  }

  // Sun with a warm rim and little rays
  const sx = 108, sy = 11, r = 6;
  for (let y = -r - 3; y <= r + 3; y++) for (let x = -r - 3; x <= r + 3; x++) {
    const d = Math.sqrt(x * x + y * y);
    if (d <= r - 1) set(sx + x, sy + y, '#FFF2D4');
    else if (d <= r) set(sx + x, sy + y, '#FFCF8A');
  }
  [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => {
    const len = dx && dy ? 6 : 8;
    for (let k = len; k <= len + 1; k++) set(sx + dx * k, sy + dy * k, '#FFE0A6');
  });

  // Rolling back hills
  for (let x = 0; x < W; x++) {
    const top = 35 + Math.round(2 * Math.sin(x / 9) + 1.5 * Math.sin(x / 4.3 + 1));
    for (let y = top; y < H; y++) set(x, y, y === top ? '#F9CFEC' : '#F3B3E1');
  }

  // Trees standing on the back hills
  const tree = (cx, base, rad) => {
    for (let y = base - 3; y <= base; y++) { set(cx, y, '#B07FB6'); set(cx + 1, y, '#95689F'); }
    const cy = base - 3 - rad;
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad + 1; x++) {
      if (x * x + y * y <= rad * rad + rad) {
        const light = x + y < -rad / 2;
        set(cx + x, cy + y, light ? '#DC90D9' : (x + y > rad ? '#A98AE2' : '#C7A3F0'));
      }
    }
  };
  [[8, 40, 4], [24, 41, 5], [44, 40, 3], [63, 41, 5], [86, 40, 4], [99, 41, 3], [121, 40, 5]].forEach(t => tree(...t));

  // Front grass with a highlight edge and darker tufts
  for (let x = 0; x < W; x++) {
    const top = 43 + Math.round(Math.sin(x / 7));
    for (let y = top; y < H; y++) set(x, y, y === top ? '#EEA3DA' : '#E594D5');
    if (rand() < 0.18) set(x, top - 1, '#E594D5');
    if (rand() < 0.12) set(x, top + 2, '#CC86D8');
  }
  // A few flowers
  for (let i = 0; i < 10; i++) {
    const x = Math.floor(rand() * W), y = 45 + Math.floor(rand() * 2);
    set(x, y, ['#FFFFFF', '#9BEFFF', '#FFF2D4'][i % 3]);
  }
  return toSvg(g);
}

// ---------- Cloud (16 x 6) ----------
const CLOUD = fromRows([
  '.....WWWW.......',
  '...WWWWWWWW.WW..',
  '.WWWWWWWWWWWWWW.',
  'WWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWW',
  '.SSSSSSSSSSSSSS.',
], { W: '#FFFFFF', S: '#F4E1FA' });

// ---------- Bird sprite: two flap frames side by side (14 x 4) ----------
const BIRD = fromRows([
  'B.....B.......',
  'BB...BB..BDB..',
  '.BBDBB..BB.BB.',
  '...D...B.....B',
], { B: '#E58BCB', D: '#C96CB3' });

const outDir = path.join(__dirname, '..', 'site', 'images', 'scene');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'sky.svg'), scene());
fs.writeFileSync(path.join(outDir, 'cloud.svg'), toSvg(CLOUD).replace(' preserveAspectRatio="xMaxYMax slice"', ''));
fs.writeFileSync(path.join(outDir, 'bird.svg'), toSvg(BIRD).replace(' preserveAspectRatio="xMaxYMax slice"', ''));
console.log('wrote site/images/scene/{sky,cloud,bird}.svg');
