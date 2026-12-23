// Draws four small pictures into img/, with their letters as outlines so that they look the same everywhere.
// They are finished, so this only has to run again to change one: npm install opentype.js, then node drawings.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { SITE } from './where.mjs';
const beside = new URL('../node/', import.meta.url);
const require = createRequire(fs.existsSync(beside) ? beside : import.meta.url);
const opentype = require('opentype.js');
const serif = opentype.loadSync('/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'), bold = opentype.loadSync('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf');
const text = (font, s, x, y, size, fill, anchor = 'start') => { const w = font.getAdvanceWidth(s, size); const px = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x; return { w, x: px, svg: `<path fill="${fill}" d="${font.getPath(s, px, y, size).toPathData(1)}"/>` }; };

function swapSVG() { // Jasper Sands, Sasper Jands, and what happened in between
  const W = 440, H = 300, size = 62, red = '#b3261c', blue = '#2a5ab8', ink = '#202122';
  const J = 'J', S = 'S', a = 'asper', b = 'ands', gap = 17; let out = '';
  const line = (y, i1, c1, i2, c2) => {
    const w1 = serif.getAdvanceWidth(i1, size), wa = serif.getAdvanceWidth(a, size), w2 = serif.getAdvanceWidth(i2, size), wb = serif.getAdvanceWidth(b, size), all = w1 + wa + gap + w2 + wb; let x = (W - all) / 2;
    const p1 = x + w1 / 2; out += text(serif, i1, x, y, size, c1).svg; x += w1; out += text(serif, a, x, y, size, ink).svg; x += wa + gap; const p2 = x + w2 / 2; out += text(serif, i2, x, y, size, c2).svg; x += w2; out += text(serif, b, x, y, size, ink).svg; return [p1, p2];
  };
  const [t1, t2] = line(92, J, red, S, blue), [b1, b2] = line(252, S, blue, J, red);
  const arrow = (x1, x2, c, up) => `<path fill="none" stroke="#fff" stroke-width="11" d="M${x1.toFixed(1)} 110C${x1.toFixed(1)} 156 ${x2.toFixed(1)} 138 ${x2.toFixed(1)} 190"/><path fill="none" stroke="${c}" stroke-width="3.500" d="M${x1.toFixed(1)} 110C${x1.toFixed(1)} 156 ${x2.toFixed(1)} 138 ${x2.toFixed(1)} 188"/><path fill="${c}" d="M${(x2 - 7.5).toFixed(1)} 185h15l-7.500 13z"/>`;
  out += arrow(t1, b2, red) + arrow(t2, b1, blue);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path fill="#fff" d="M0 0h${W}v${H}H0z"/>${out}</svg>`;
}
function crossesSVG() {
  let d = ''; for (let r = 0; r < 12; r++) for (let c = 0; c < 16; c++) { const x = 20 + c * 24, y = 18 + r * 24; d += `M${x - 6} ${y - 6}l12 12m0-12l-12 12`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="600" height="450"><path fill="#fff" d="M0 0h400v300H0z"/><path fill="none" stroke="#202122" stroke-width="2.600" stroke-linecap="round" d="${d}"/></svg>`;
}
function dotsSVG() { // 143 as the only rectangle it makes
  let d = ''; for (let r = 0; r < 11; r++) for (let c = 0; c < 13; c++) d += `<circle cx="${40 + c * 40}" cy="${40 + r * 40}" r="10"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 480" width="560" height="480"><path fill="#fff" d="M0 0h560v480H0z"/><g fill="#202122">${d}</g></svg>`;
}
function qwordleSVG() {
  const G = [['H', '#538d4e'], ['T', '#787c7e'], ['X', '#b59f3b'], ['S', '#787c7e'], ['Z', '#538d4e']], box = 58, gap = 14, x0 = (400 - 5 * box - 4 * gap) / 2;
  const row = (y, g) => `<path stroke="#202122" stroke-width="3" d="M8 ${y + box / 2}H392"/>` + g.map(([l, c], i) => `<path fill="${c}" d="M${x0 + i * (box + gap)} ${y}h${box}v${box}h-${box}z"/>` + text(bold, l, x0 + i * (box + gap) + box / 2, y + 42, 36, '#fff', 'middle').svg).join('');
  const win = ['H', 'X', 'Y', 'X', 'Z'].map(l => [l, '#538d4e']);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="600" height="300"><path fill="#fff" d="M0 0h400v200H0z"/>${row(28, G)}${row(114, win)}</svg>`;
}
for (const [name, svg] of Object.entries({ 'sasper-jands': swapSVG(), crosses: crossesSVG(), qwordle: qwordleSVG(), 'number-143': dotsSVG() })) fs.writeFileSync(`${SITE}img/${name}.svg`, svg + '\n');
