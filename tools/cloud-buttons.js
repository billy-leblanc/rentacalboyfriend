// Billy's clouds, the way he draws them on paper: round bumps all the way around (bottom too),
// and every bump ends in a little hook that curls inward where it meets the next one.
// Run: node tools/cloud-buttons.js   (writes site/images/art/cloud-{s,m,l}[-pink].svg)
//
// Secret: the clouds are golden. Small is φ wide by 1 tall, medium φ², long φ³.
const fs = require('fs');
const path = require('path');

const PHI = (1 + Math.sqrt(5)) / 2;
const H = 100;

// A tiny seeded random, so the wobble is the same every time we regenerate.
function rng(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

function cloud(W, topBumps, bottomBumps, seed) {
  const rand = rng(seed);
  const wob = (n) => (rand() - 0.5) * 2 * n;
  const L = 22, R = W - 22; // where the end bumps start
  const TOP = 36, BOT = 76; // joint lines; bumps puff out from here

  // Joints, clockwise from the top-left (y grows downward in SVG).
  const joints = [];
  for (let i = 0; i <= topBumps; i++) {
    const x = L + ((R - L) * i) / topBumps + (i && i < topBumps ? wob(5) : 0);
    joints.push([x, TOP + wob(4)]);
  }
  for (let i = 0; i <= bottomBumps; i++) {
    const x = R - 2 - ((R - L - 4) * i) / bottomBumps + (i && i < bottomBumps ? wob(5) : 0);
    joints.push([x, BOT + wob(2)]);
  }

  const pts = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  let fill = `M${pts(joints[0])}`;
  let line = '';

  for (let i = 0; i < joints.length; i++) {
    const P = joints[i];
    const Q = joints[(i + 1) % joints.length];
    const len = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    const d = [(Q[0] - P[0]) / len, (Q[1] - P[1]) / len];
    const out = [d[1], -d[0]]; // outward normal for a clockwise loop
    // How far this bump puffs out: big round puffs on top, rounder ends, flatter bottom.
    const isEnd = i === topBumps || i === joints.length - 1;
    const isTop = i < topBumps;
    const k = (isEnd ? 24 : isTop ? Math.min(34, len * 0.62) : Math.min(23, len * 0.42)) * (1 + wob(0.14));
    const c1 = add(add(P, out, k), d, -len * 0.06);
    const c2 = add(add(Q, out, k), d, len * 0.06);
    fill += ` C${pts(c1)} ${pts(c2)} ${pts(Q)}`;

    // The pen: puff out, land on the joint, and keep going a little so the line curls in
    // under its own bump (Billy's hook).
    const inn = [-out[0], -out[1]];
    const tailCtrl = add(Q, inn, 5);
    const tail = add(add(Q, inn, 5), d, -4.5);
    line += `M${pts(P)} C${pts(c1)} ${pts(c2)} ${pts(Q)} Q${pts(tailCtrl)} ${pts(tail)} `;
  }
  return { W: Math.round(W), fill: fill + ' Z', line: line.trim() };
}

const CLOUDS = {
  s: cloud(H * PHI, 3, 2, 7),
  m: cloud(H * PHI * PHI, 4, 3, 11),
  l: cloud(H * PHI ** 3, 6, 4, 23)
};

// Fill and line are separate so the marker line stays the same thickness at any button size.
const svg = ({ W, fill, line }, paper, ink) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${W + 4} ${H + 4}" preserveAspectRatio="none">` +
  `<path d="${fill}" fill="${paper}"/>` +
  `<path d="${line}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>` +
  `</svg>\n`;

const outDir = path.join(__dirname, '..', 'site', 'images', 'art');
for (const [name, c] of Object.entries(CLOUDS)) {
  fs.writeFileSync(path.join(outDir, `cloud-${name}.svg`), svg(c, '#FFFFFF', '#E0558F'));
  fs.writeFileSync(path.join(outDir, `cloud-${name}-pink.svg`), svg(c, '#F7A0C1', '#C93D7A'));
}
console.log('wrote site/images/art/cloud-{s,m,l}[-pink].svg');
