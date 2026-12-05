// Hand-drawn doodle clouds used as button backgrounds.
// Run: node tools/cloud-buttons.js   (writes site/images/art/cloud-{s,m,l}[-pink].svg)
// Each cloud is sketched point by point: big puffs on top, a round puff at each end,
// small flat bumps along the bottom. Short, medium and long versions fit different buttons.
const fs = require('fs');
const path = require('path');

const CLOUDS = {
  s: [220, 'M32,80 C8,82 6,50 28,48 C24,16 80,4 90,26 C98,0 166,0 170,34 C214,34 216,80 186,78 ' +
            'C182,96 118,98 110,84 C102,98 36,96 32,80'],
  m: [340, 'M40,82 C12,84 6,56 28,50 C22,26 56,18 70,30 C78,2 140,0 150,24 C158,2 234,0 240,26 ' +
            'C252,8 294,12 296,42 C334,40 334,82 300,80 C296,96 228,98 220,84 C214,98 138,98 130,84 ' +
            'C124,98 46,96 40,82'],
  l: [500, 'M44,82 C14,84 8,52 32,48 C28,24 72,14 84,30 C92,2 160,0 170,24 C182,0 272,0 280,22 ' +
            'C288,2 362,2 370,26 C380,8 432,12 436,40 C478,40 480,84 446,80 C442,98 358,98 350,86 ' +
            'C342,98 258,98 250,84 C242,98 158,98 150,86 C142,98 50,96 44,82']
};

// Fill and line are separate so the marker line can stay the same thickness on any width.
const svg = (W, d, fill, line) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 100" preserveAspectRatio="none">` +
  `<path d="${d} Z" fill="${fill}"/>` +
  `<path d="${d}" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>` +
  `</svg>\n`;

const out = path.join(__dirname, '..', 'site', 'images', 'art');
for (const [name, [W, d]] of Object.entries(CLOUDS)) {
  fs.writeFileSync(path.join(out, `cloud-${name}.svg`), svg(W, d, '#FFFFFF', '#F27BB0'));
  fs.writeFileSync(path.join(out, `cloud-${name}-pink.svg`), svg(W, d, '#F7A0C1', '#E0558F'));
}
console.log('wrote site/images/art/cloud-{s,m,l}[-pink].svg');
