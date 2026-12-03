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
  const bands = [[0, '#79C6F1'], [12, '#8FD1F5'], [24, '#A8DCF8'], [34, '#C3E8FB']];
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
    if (d <= r - 1) set(sx + x, sy + y, '#FFE680');
    else if (d <= r) set(sx + x, sy + y, '#FFC93C');
  }
  [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => {
    const len = dx && dy ? 6 : 8;
    for (let k = len; k <= len + 1; k++) set(sx + dx * k, sy + dy * k, '#FFD95A');
  });

  // Rolling back hills
  for (let x = 0; x < W; x++) {
    const top = 35 + Math.round(2 * Math.sin(x / 9) + 1.5 * Math.sin(x / 4.3 + 1));
    for (let y = top; y < H; y++) set(x, y, y === top ? '#B9E58C' : '#A6DB7A');
  }

  // Trees standing on the back hills
  const tree = (cx, base, rad) => {
    for (let y = base - 3; y <= base; y++) { set(cx, y, '#8B5A2B'); set(cx + 1, y, '#734A22'); }
    const cy = base - 3 - rad;
    for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad + 1; x++) {
      if (x * x + y * y <= rad * rad + rad) {
        const light = x + y < -rad / 2;
        set(cx + x, cy + y, light ? '#5CBF4F' : (x + y > rad ? '#2F7F33' : '#3E9A3E'));
      }
    }
  };
  [[8, 40, 4], [24, 41, 5], [44, 40, 3], [63, 41, 5], [86, 40, 4], [99, 41, 3], [121, 40, 5]].forEach(t => tree(...t));

  // Front grass with a highlight edge and darker tufts
  for (let x = 0; x < W; x++) {
    const top = 43 + Math.round(Math.sin(x / 7));
    for (let y = top; y < H; y++) set(x, y, y === top ? '#8AD65C' : '#6CC24A');
    if (rand() < 0.18) set(x, top - 1, '#6CC24A');
    if (rand() < 0.12) set(x, top + 2, '#4FA83A');
  }
  // A few flowers
  for (let i = 0; i < 10; i++) {
    const x = Math.floor(rand() * W), y = 45 + Math.floor(rand() * 2);
    set(x, y, ['#FFFFFF', '#F7A0C1', '#FFE680'][i % 3]);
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
], { W: '#FFFFFF', S: '#E1F0FA' });

// ---------- Bird sprite: two flap frames side by side (14 x 4) ----------
const BIRD = fromRows([
  'B.....B.......',
  'BB...BB..BDB..',
  '.BBDBB..BB.BB.',
  '...D...B.....B',
], { B: '#2F6FD8', D: '#1E4FA3' });

const outDir = path.join(__dirname, '..', 'site', 'images', 'scene');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'sky.svg'), scene());
fs.writeFileSync(path.join(outDir, 'cloud.svg'), toSvg(CLOUD).replace(' preserveAspectRatio="xMaxYMax slice"', ''));
fs.writeFileSync(path.join(outDir, 'bird.svg'), toSvg(BIRD).replace(' preserveAspectRatio="xMaxYMax slice"', ''));
console.log('wrote site/images/scene/{sky,cloud,bird}.svg');
