// Generates the pixel-art avatars for sample profiles.
// Run: node tools/pixel-avatars.js   (writes site/images/samples/*.svg)
const fs = require('fs');
const path = require('path');

// 16x16 face. S skin, s skin shadow, W eye white, E iris, B brow, M mouth, T shirt, . background
const FACE = [
  '................',
  '................',
  '................',
  '....SSSSSSSS....',
  '...SSSSSSSSSS...',
  '...SSSSSSSSSS...',
  '...SBBSSSSBBS...',
  '..sSWESSSSEWSs..',
  '..sSSSSSSSSSSs..',
  '...SSSSssSSSS...',
  '...SSMSSSSMSS...',
  '....SSMMMMSS....',
  '.....sSSSSs.....',
  '...TTTTssTTTT...',
  '..TTTTTTTTTTTT..',
  '.TTTTTTTTTTTTTT.',
];

// Hair overlays: H paints hair, '.' leaves the face as is. Rows not listed are unchanged.
const HAIR = {
  short: { 2: '....HHHHHHHH....', 3: '...HHHHHHHHHH...', 4: '...HHHHHHHHHH...', 5: '...H........H...' },
  swoop: { 1: '.....HHHHHHH....', 2: '...HHHHHHHHHH...', 3: '..HHHHHHHHHHHH..', 4: '..HHHHHHH...HH..', 5: '..HH.........H..' },
  curly: { 0: '.....HH.HH......', 1: '...HHHHHHHHHH...', 2: '..HHHHHHHHHHHH..', 3: '..HHHHHHHHHHHH..', 4: '..HHHHHHHHHHHH..', 5: '..HH........HH..', 6: '..H..........H..' },
  buzz:  { 2: '.....HHHHHH.....', 3: '....HHHHHHHH....' },
  long:  { 1: '....HHHHHHHH....', 2: '...HHHHHHHHHH...', 3: '..HHHHHHHHHHHH..', 4: '..HHHHHHHHHHHH..', 5: '..HH........HH..', 6: '..HH........HH..', 7: '..H..........H..', 8: '..H..........H..' },
};
const GLASSES = { 7: '...G..GGGG..G...' };

const HAIR_COLORS = { Black: '#2b2118', Brown: '#6b4423', Blonde: '#e8c35a', Red: '#b5482a' };
const EYE_COLORS = { Brown: '#5a3a1a', Blue: '#3d7fd6', Green: '#3fa34d', Hazel: '#8e7a3a' };

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * f));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

function avatar({ skin, hair, eyes, style, shirt, bg, glasses }) {
  const grid = FACE.map(r => r.split(''));
  const overlays = [HAIR[style], glasses ? GLASSES : {}];
  for (const overlay of overlays) {
    for (const [row, line] of Object.entries(overlay)) {
      if (line.length !== 16) throw new Error(`bad overlay row ${row}`);
      [...line].forEach((ch, col) => { if (ch !== '.') grid[row][col] = ch; });
    }
  }
  const palette = {
    '.': bg, S: skin, s: shade(skin, 0.85), W: '#ffffff', E: EYE_COLORS[eyes],
    B: shade(HAIR_COLORS[hair], 0.75), M: '#c0605a', T: shirt, H: HAIR_COLORS[hair], G: '#3a3a4a',
  };
  let rects = '';
  grid.forEach((row, y) => {
    if (row.length !== 16) throw new Error(`bad face row ${y}`);
    row.forEach((ch, x) => { rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${palette[ch]}"/>`; });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="512" height="512" shape-rendering="crispEdges">${rects}</svg>\n`;
}

const SAMPLES = {
  jordan: { skin: '#e0ac7e', hair: 'Brown',  eyes: 'Brown', style: 'short', shirt: '#2F2459', bg: '#EBE0FB' },
  marcus: { skin: '#8d5524', hair: 'Black',  eyes: 'Brown', style: 'buzz',  shirt: '#2f2f3a', bg: '#FDE6F2' },
  ethan:  { skin: '#f1c9a5', hair: 'Blonde', eyes: 'Blue',  style: 'swoop', shirt: '#6CC7A8', bg: '#E6E9FD' },
  leo:    { skin: '#c68642', hair: 'Brown',  eyes: 'Green', style: 'curly', shirt: '#EE7DB7', bg: '#FFEDDA', glasses: true },
  sam:    { skin: '#ffdbb4', hair: 'Red',    eyes: 'Hazel', style: 'long',  shirt: '#A47EE0', bg: '#DFF4EC' },
  tyler:  { skin: '#f5d0b0', hair: 'Blonde', eyes: 'Green', style: 'swoop', shirt: '#F2B45A', bg: '#FDE6F2' },
};

const outDir = path.join(__dirname, '..', 'site', 'images', 'samples');
fs.mkdirSync(outDir, { recursive: true });
for (const [name, opts] of Object.entries(SAMPLES)) {
  fs.writeFileSync(path.join(outDir, `${name}.svg`), avatar(opts));
  console.log(`wrote site/images/samples/${name}.svg`);
}
