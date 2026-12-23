/* drawing helpers for the card fronts. Card space is 350 x 490. */
const r1 = n => { const s = (Math.round(n * 10) / 10).toString(); return s.replace(/^(-?)0\./, '$1.'); };
const FONT = { race: 'f-race', anton: 'f-anton', grad: 'f-grad', script: 'f-script', slab: 'f-slab', bungee: 'f-bungee', shrik: 'f-shrik', a: 'f-a', ac: 'f-ac', ax: 'f-ax' };
const attrs = o => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => ` ${k}="${v}"`).join('');
/* lettering with any number of outlines, back to front: layers = [{s:stroke,w:width,dx,dy}, ..., {f:fill}] */
function T(str, x, y, size, font, layers, o = {}) {
  if (typeof layers === 'string') layers = [{ f: layers }];
  const base = { x: r1(x), y: r1(y), 'font-size': size, 'text-anchor': o.anchor, textLength: o.len, lengthAdjust: o.len ? 'spacingAndGlyphs' : undefined, 'letter-spacing': o.ls };
  const t = layers.map((l, i) => {
    const a = { ...base }; if (l.dx) a.x = r1(x + l.dx); if (l.dy) a.y = r1(y + l.dy);
    if (l.s) { a.fill = l.f || l.s; a.stroke = l.s; a['stroke-width'] = l.w; a['stroke-linejoin'] = l.j || 'round'; } else a.fill = l.f;
    return `<text${attrs(a)}>${str}</text>`;
  }).join('');
  return `<g class="${FONT[font]}"${attrs({ transform: o.tf, id: o.id })}>${t}</g>`;
}
/* a word drawn as a shape: the outline once, then the same stack of layers as above */
const LETTERS = require('./letters.cjs');
const W = (word, layers, tf) => `<defs><path id="w-${word.toLowerCase()}" d="${LETTERS[word]}"/></defs><g${attrs({ transform: tf })}>${layers.map(l => `<use href="#w-${word.toLowerCase()}"${attrs(l.s ? { x: l.dx, y: l.dy, fill: l.f || l.s, stroke: l.s, 'stroke-width': l.w, 'stroke-linejoin': 'round' } : { x: l.dx, y: l.dy, fill: l.f })}/>`).join('')}</g>`;
/* solid block shadow: the same word stepped back n times */
const extrude = (dx, dy, n, color, w = 0) => Array.from({ length: n }, (_, i) => { const k = (n - i) / n; return w ? { s: color, w, dx: dx * k, dy: dy * k } : { f: color, dx: dx * k, dy: dy * k }; });
function burst(cx, cy, R, r, n, rot = 0, wob = 0) {
  let d = ''; for (let i = 0; i < 2 * n; i++) { const a = rot + i * Math.PI / n, q = (i % 2 ? r : R) * (1 + wob * Math.sin(i * 7.3)); d += (i ? 'L' : 'M') + r1(cx + q * Math.sin(a)) + ' ' + r1(cy - q * Math.cos(a)); } return d + 'Z';
}
function dots(x, y, w, h, p, fn) { // halftone: rows offset by half a pitch, radius from fn(u,v) in 0..1
  let d = '', j = 0; for (let yy = y; yy <= y + h; yy += p * .5, j++) for (let xx = x + (j % 2 ? p / 2 : 0); xx <= x + w; xx += p) { const q = fn((xx - x) / w, (yy - y) / h) * p * .5; if (q < .35) continue; const s = r1(q); d += `M${r1(xx - q)} ${r1(yy)}a${s} ${s} 0 1 0 ${r1(2 * q)} 0a${s} ${s} 0 1 0 ${r1(-2 * q)} 0`; } return d;
}
const stripes = (x, y, w, h, step, lean) => { let d = ''; for (let i = -Math.abs(lean); i < w + Math.abs(lean); i += step) d += `M${r1(x + i)} ${y}l${lean} ${h}`; return d; };
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function confetti(x, y, w, h, n, seed, s = 5) { // little triangles and bars, one path per kind
  const r = seeded(seed); let a = '', b = ''; for (let i = 0; i < n; i++) { const cx = x + r() * w, cy = y + r() * h, t = r() * 6.28, q = s * (.6 + r() * .8), P = k => r1(cx + q * Math.cos(t + k)) + ' ' + r1(cy + q * Math.sin(t + k)); if (r() < .6) a += `M${P(0)}L${P(2.1)}L${P(4.2)}Z`; else b += `M${P(0)}L${P(3.14)}`; } return [a, b];
}
const pct = (v, t) => (Math.round(v / t * 1e5) / 1e3) + '%';
const box = (x, y, w, h) => `left:${pct(x, 350)};top:${pct(y, 490)};width:${pct(w, 350)};height:${pct(h, 490)}`;
const photo = (src, alt, x, y, w, h, pw, ph, extra = '') => `<img class="photo" src="img/${src}" alt="${alt}" width="${pw}" height="${ph}" loading="lazy" decoding="async" style="${box(x, y, w, h)}${extra}">`;
const svg = (inner, cls = '') => `<svg class="art${cls ? ' ' + cls : ''}" viewBox="0 0 350 490" aria-hidden="true" focusable="false">${inner}</svg>`;
const logo = (x, y, w) => `<use href="#sandlot" x="${x}" y="${y}" width="${w}" height="${r1(w * 60 / 64)}"/>`;
module.exports = { r1, T, W, extrude, burst, dots, stripes, confetti, seeded, box, photo, svg, logo, attrs, pct };
