// The drawn figures, as plain HTML and SVG. figures.js on the site brings some of them to life.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import { SITE } from './where.mjs';
const QEC = require(SITE + 'qec/engine.js'), QECSessions = require(SITE + 'qec/sessions.js');
const eng = await QEC.load(new Uint8Array(fs.readFileSync(SITE + 'qec/stabilizer_qec.wasm')).buffer);
const f = (n, p = 2) => String(+n.toFixed(p));

/* ---- surface code patch ---- */
export function tilePath(t, d) {
  const { x, y } = t, m = 2 * d;
  if (y === 0) return `M${x - 1} 1A1 1 0 0 1 ${x + 1} 1Z`;
  if (y === m) return `M${x - 1} ${m - 1}A1 1 0 0 0 ${x + 1} ${m - 1}Z`;
  if (x === 0) return `M1 ${y - 1}A1 1 0 0 0 1 ${y + 1}Z`;
  if (x === m) return `M${m - 1} ${y - 1}A1 1 0 0 1 ${m - 1} ${y + 1}Z`;
  return `M${x - 1} ${y - 1}h2v2h-2Z`;
}
export function patchParts(d) {
  const s = QECSessions.create(eng.rawExports, d);
  const out = { d, qubits: s.qubits, stabs: s.stabs };
  s.free(); return out;
}
export function litChecks(d, errors) {
  const s = QECSessions.create(eng.rawExports, d);
  for (const [q, p] of errors) s.toggle(q, p);
  const syn = [...s.syndrome()]; s.free(); return syn;
}
export function patch() {
  const d = 7, p = patchParts(d);
  const tiles = p.stabs.map(t => `<path class="tile ${t.type.toLowerCase()}" d="${tilePath(t, d)}"/>`).join('');
  const dots = p.qubits.map(q => `<circle class="qubit" cx="${q.x}" cy="${q.y}" r=".32"/>`).join('');
  return `<figure class="fig fig-patch" data-figure="patch">
  <div class="fig-stage"><svg class="patch" viewBox="-.35 -.35 14.7 14.7" role="img" aria-label="A square patch of surface code: 49 qubits drawn as dots in seven rows of seven, with 48 checks drawn as a checkerboard of blue and red tiles between them.">
    <g class="tiles">${tiles}</g>
    <g class="marks"></g>
    <g class="qubits">${dots}</g>
  </svg></div>
  <p class="fig-status">This figure can only be broken with JavaScript.</p>
  <figcaption><b>Figure 1.</b> A patch of surface code with 49 qubits (dots) and 48 checks (tiles). Select a qubit to break it.</figcaption>
</figure>`;
}
export function patchSVG() { // still picture for the infobox and previews
  const d = 7, p = patchParts(d), errs = [[22, 'X'], [23, 'X'], [24, 'X']], syn = litChecks(d, errs), bad = new Set(errs.map(e => e[0]));
  const tiles = p.stabs.map((t, i) => `<path fill="${syn[i] ? (t.type === 'X' ? '#3366cc' : '#d73333') : t.type === 'X' ? '#cfe0f7' : '#f8d5d0'}" d="${tilePath(t, d)}"/>`).join('');
  const dots = p.qubits.map((q, i) => bad.has(i) ? `<circle cx="${q.x}" cy="${q.y}" r=".46" fill="#202122"/>` : `<circle cx="${q.x}" cy="${q.y}" r=".3" fill="#fff" stroke="#202122" stroke-width=".1"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-.7 -.7 15.4 15.4" width="616" height="616"><path fill="#fff" d="M-1-1h17v17H-1z"/>${tiles}${dots}</svg>`;
}

/* ---- star polygons ---- */
export const pt = (i, n, r, c = 0) => { const a = 2 * Math.PI * i / n - Math.PI / 2; return [c + r * Math.cos(a), c + r * Math.sin(a)]; };
export function starPath(p, k, r) { let s = ''; for (let i = 0; i <= p; i++) { const [x, y] = pt((i * k) % p, p, r); s += (i ? 'L' : 'M') + f(x) + ' ' + f(y); } return s + 'Z'; }
export function star() {
  const p = 11, k = 4, R = 100;
  const order = Array.from({ length: p }, (_, i) => (i * k) % p);
  const dots = Array.from({ length: p }, (_, i) => { const [x, y] = pt(i, p, R), [a, b] = pt(i, p, R + 19); return `<circle class="dot" cx="${f(x)}" cy="${f(y)}" r="5"/><text x="${f(a)}" y="${f(b + 5)}">${i}</text>`; }).join('');
  return `<figure class="fig fig-star" data-figure="star">
  <div class="fig-stage"><svg viewBox="-132 -132 264 264" role="img" aria-label="Eleven dots on a circle, joined in steps of four to make an eleven-pointed star."><path class="star" d="${starPath(p, k, R)}"/><g class="dots">${dots}</g></svg></div>
  <div class="fig-side"><p class="fig-readout">Eleven values, visited in steps of 4: <span class="order">${order.join(', ')}</span></p></div>
  <figcaption><b>Figure 1.</b> Stretching. Counting in steps of <i>θ</i> visits every value once and in a different order. No value is missed, which is what keeps the secret intact.</figcaption>
</figure>`;
}
export function starSVG(p = 11, k = 4) {
  const dots = Array.from({ length: p }, (_, i) => { const [x, y] = pt(i, p, 100); return `<circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#202122"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-124 -124 248 248" width="496" height="496"><path fill="#fff" d="M-124-124h248v248h-248z"/><path d="${starPath(p, k, 100)}" fill="#3366cc" fill-opacity=".1" fill-rule="evenodd" stroke="#3366cc" stroke-width="2.4" stroke-linejoin="round"/>${dots}</svg>`;
}
export function starthumb() {
  return `<figure class="news-img"><a href="#polynomial-sequences"><img src="img/star.svg" width="124" height="124" alt="An eleven-pointed star made by joining eleven dots on a circle in steps of four"></a><figcaption>Eleven dots, in a different order</figcaption></figure>`;
}

/* ---- zero from ones ---- */
export function zero() {
  const p = 5, R = 100;
  const dots = Array.from({ length: p }, (_, i) => { const [x, y] = pt(i, p, R), [a, b] = pt(i, p, R + 20); return `<circle class="dot${i ? '' : ' home'}" cx="${f(x)}" cy="${f(y)}" r="${i ? 5 : 8}"/><text x="${f(a)}" y="${f(b + 5)}">${i}</text>`; }).join('');
  return `<figure class="fig fig-zero" data-figure="zero">
  <div class="fig-stage"><svg viewBox="-132 -132 264 264" role="img" aria-label="A clock face with five hours, 0 to 4. The hand has gone from 0 to 1, and from 1 all the way round to 0."><circle class="rim" r="${R}"/><path class="hop" d="${hop(0, 1, p)}"/><path class="hop" d="${hop(1, 5, p)}"/><g class="dots">${dots}</g></svg></div>
  <div class="fig-side"><p class="fig-readout">Modulo 5: 1<sup>2</sup> + 2<sup>2</sup> = 5, which is zero. Two copies.</p></div>
  <figcaption><b>Figure 2.</b> Making zero out of ones, on a clock with <i>p</i> hours. Each press uses up one copy.</figcaption>
</figure>`;
}
// an arc outside or inside the dial from hour a to hour b (b may be more than p: it goes round)
export function hop(a, b, p, r = 100) {
  const span = (b - a) / p;
  const at = (hour, rr) => { const g = 2 * Math.PI * hour / p - Math.PI / 2; return f(rr * Math.cos(g), 1) + ' ' + f(rr * Math.sin(g), 1); };
  if (span <= .5) return `M${at(a, r - 4)}Q${at((a + b) / 2, (r - 4) * Math.cos(Math.PI * span) - Math.min(26, 6 + 80 * span))} ${at(b, r - 4)}`;
  const n = Math.ceil(span * 72);
  return Array.from({ length: n + 1 }, (_, i) => (i ? 'L' : 'M') + at(a + (b - a) * i / n, r - 4 - 26 * Math.sin(Math.PI * i / n))).join('');
}

/* ---- Q-Search crosses ---- */
export function crosses() {
  return `<figure class="fig fig-crosses" data-figure="crosses">
  <div class="fig-stage"><svg viewBox="0 0 420 230" role="img" aria-label="A grid of 966 small crosses, 42 across and 23 down, one for each idea ruled out."><defs><pattern id="cross" width="10" height="10" patternUnits="userSpaceOnUse"><path class="x" d="M2.700 2.700l4.600 4.600M7.300 2.700l-4.600 4.600"/></pattern></defs><rect class="field" width="420" height="230" fill="url(#cross)"/></svg></div>
  <ul class="legend"><li><svg viewBox="0 0 10 10" aria-hidden="true"><path class="x" d="M2 2l6 6M8 2l-6 6"/></svg> Ruled out (966)</li><li><svg viewBox="0 0 10 10" aria-hidden="true"><circle class="win" cx="5" cy="5" r="4"/></svg> Breakthrough (0)</li></ul>
  <figcaption><b>Figure 1.</b> Ideas tested by Q-Search up to 12 November 2026. Each mark is one idea.</figcaption>
</figure>`;
}

/* ---- ft-algorithms chart ---- */
export const FT = { d: [9, 11, 13, 15, 17, 19], a: [.006, .288, .703, .775, .794, .790], b: [.003, .222, .549, .607, .612, null], ideal: .79 };
export function ftchart() {
  const X = i => 46 + i * 62, Y = v => 232 - v * 230;
  const line = v => v.map((y, i) => y == null ? '' : (i ? 'L' : 'M') + X(i) + ' ' + f(Y(y), 1)).join('');
  const dots = (v, c) => v.map((y, i) => y == null ? '' : `<circle class="${c}" cx="${X(i)}" cy="${f(Y(y), 1)}" r="4.500"/>`).join('');
  const grid = [0, .2, .4, .6, .8].map(v => `<path class="grid" d="M46 ${f(Y(v), 1)}H372"/><text class="tick" x="38" y="${f(Y(v) + 5, 1)}" text-anchor="end">${v === 0 ? '0' : v.toFixed(1)}</text>`).join('');
  const rows = FT.d.map((d, i) => `<tr><th scope="row">${d}</th><td>${FT.a[i].toFixed(3)}</td><td>${FT.b[i] == null ? 'not run' : FT.b[i].toFixed(3)}</td></tr>`).join('');
  return `<figure class="fig fig-ft" data-figure="ft">
  <div class="fig-stage"><p class="chart-title">Share of runs that land on a right answer</p>
  <svg class="chart" viewBox="0 18 392 268" role="img" aria-label="Line chart. As the code distance goes from 9 to 19, the share of runs that land on a right answer rises from almost nothing to 0.79 with cultivated magic states, the same as a perfect machine, and to 0.61 with injected ones.">
    ${grid}
    <path class="ref" d="M46 ${f(Y(.79), 1)}H372"/><text class="ref-label" x="52" y="${f(Y(.79) - 9, 1)}">A perfect machine: 0.79</text>
    <path class="s2" d="${line(FT.b)}"/><path class="s1" d="${line(FT.a)}"/>${dots(FT.b, 's2')}${dots(FT.a, 's1')}
    ${FT.d.map((d, i) => `<text class="tick" x="${X(i)}" y="254" text-anchor="middle">${d}</text>`).join('')}
    <text class="tick" x="209" y="277" text-anchor="middle">Code distance</text>
    <g class="cursor"></g>
  </svg></div>
  <ul class="legend"><li><span class="key s1"></span> Cultivated magic states</li><li><span class="key s2"></span> Injected magic states</li></ul>
  <figcaption><b>Figure 1.</b> Shor's algorithm factoring 35 at 0.1% noise.</figcaption>
  <details class="fig-data"><summary>Show the numbers</summary><table class="wikitable"><thead><tr><th scope="col">Distance</th><th scope="col">Cultivated</th><th scope="col">Injected</th></tr></thead><tbody>${rows}</tbody></table></details>
</figure>`;
}
export function ftSVG() {
  const X = i => 40 + i * 64, Y = v => 270 - v * 270, L = v => v.map((y, i) => y == null ? '' : (i ? 'L' : 'M') + X(i) + ' ' + f(Y(y), 1)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="600" height="450"><path fill="#fff" d="M0 0h400v300H0z"/><path d="M24 270H376M24 216H376M24 162H376M24 108H376M24 54H376" stroke="#eaecf0" stroke-width="2"/><path d="${L(FT.b)}" fill="none" stroke="#c4572e" stroke-width="5" stroke-linejoin="round"/><path d="${L(FT.a)}" fill="none" stroke="#3366cc" stroke-width="5" stroke-linejoin="round"/>${FT.a.map((y, i) => `<circle cx="${X(i)}" cy="${f(Y(y), 1)}" r="8" fill="#3366cc"/>`).join('')}</svg>`;
}

/* ---- trials ---- */
export function trials() {
  // at least 600,000 patches each, run once with the same decoder (gen/trials.cjs); the 3 x 3 row also agrees with going through all 512 patterns
  return `<figure class="fig fig-trials" data-figure="trials">
  <div class="fig-stage"><table class="wikitable trials-static"><caption>How often SyndromeBot gets it wrong</caption><thead><tr><th scope="col">Patch</th><th scope="col" class="num">5% noise</th><th scope="col" class="num">15% noise</th></tr></thead><tbody><tr><th scope="row">3 × 3</th><td class="num">3.7%</td><td class="num">21.7%</td></tr><tr><th scope="row">5 × 5</th><td class="num">2.5%</td><td class="num">25.9%</td></tr><tr><th scope="row">7 × 7</th><td class="num">1.6%</td><td class="num">29.2%</td></tr></tbody></table></div>
  <figcaption><b>Figure 2.</b> The same decoder on a great many broken patches of three sizes. Each qubit is flipped with the chance shown.</figcaption>
</figure>`;
}

/* ---- diet timeline ---- */
export function timeline() {
  const cols = ['Under one', 'Childhood', 'School', 'College'];
  // start and length in quarters of the chart; Sour Patch is two bicycle trips in high school
  const rows = [['Bread', [[0, 4]], 'c1'], ['Ketchup', [[1, 1.8]], 'c2 fade'], ['Pizza', [[1.4, 2.6]], 'c3'], ['Sour Patch', [[2.62, .08], [2.84, .08]], 'c4'], ['Everything else', [[3, 1]], 'c5']];
  return `<figure class="fig fig-timeline" data-figure="timeline">
  <div class="fig-stage"><div class="tl" role="img" aria-label="Timeline, ending with college. Bread runs all the way from before the age of one. Ketchup starts in childhood and fades out at an unknown date. Pizza starts in childhood and runs to the end. Sour Patch Kids are two short marks during school. Everything else starts in college.">
    <div class="tl-head" aria-hidden="true">${cols.map(c => `<span>${c}</span>`).join('')}</div>
    ${rows.map(([n, bars, c]) => `<div class="tl-row" aria-hidden="true"><span class="tl-name">${n}</span>${bars.map(([s, w]) => `<i class="${c}" style="left:${f(s * 25)}%;width:${f(w * 25)}%"></i>`).join('')}</div>`).join('\n    ')}
  </div></div>
  <figcaption>Staples of the diet of Jasper Sands, by stage of life, to the end of college. Not to scale. The two marks in the Sour Patch row are two bicycle trips. The end of the Ketchup period is not recorded.</figcaption>
</figure>`;
}

/* ---- miles ---- */
export function miles() {
  const T = [['2018', 'Amsterdam to Barcelona', 1500], ['2019', 'Savannah to Los Angeles', 3200], ['2021', 'Montana', 1000], ['2025', 'Jasper to Banff', 500]];
  return `<figure class="fig fig-miles" data-figure="miles">
  <div class="fig-stage"><p class="chart-title">Miles ridden</p><ol class="bars">${T.map(([y, n, m]) => `<li><span class="bar-name">${n} <span class="bar-year">(${y})</span></span><span class="bar" style="width:calc((100% - 4.6em) * ${f(m / 3200, 4)})"></span><span class="bar-num">${m.toLocaleString('en-US')}</span></li>`).join('')}</ol></div>
  <figcaption>Length of each tour. The total is 6,200 miles. Every mile was ridden with the tent.</figcaption>
</figure>`;
}

/* ---- charge-stability map ---- */
export function csm() {
  return `<figure class="fig fig-csm" data-figure="csm">
  <div class="fig-stage"><div class="csm-map"><img src="img/csm-map.png" width="128" height="128" alt="A synthetic charge-stability map: five bright, nearly vertical stripes on a dark purple background, with a honeycomb of fainter lines above them" loading="lazy"></div></div>
  <div class="fig-side"><p class="fig-readout">This map has five stripes, and so five electrons. The neural network counts 5. The older method counts 6.</p></div>
  <figcaption><b>Figure 1.</b> A charge-stability map. This one is synthetic: a program drew it, stripes and noise included. The network is Sands's small copy of one by <a class="ext" href="https://arxiv.org/abs/2607.20871" target="_blank" rel="noopener">Vallabhapurapu and others</a>.</figcaption>
</figure>`;
}

/* ---- on this day: every dated event the encyclopedia has ---- */
export const EVENTS = [
  ['2026-06-23', 'The website of Jasper Sands is first committed, and a file called CNAME is [[Talk:Jasper Sands#Edit warring on CNAME|created four times and deleted three]].'],
  ['2026-06-24', 'The website changes "Lego builds" to "Legos".'],
  ['2026-08-17', 'The website is rebuilt.'],
  ['2026-08-18', 'The website\'s AI-generated placeholder images are removed.'],
  ['2026-08-20', 'A PDF on compression is relabeled "a write-up, not a paper".'],
  ['2026-08-24', 'A résumé is repaired so that machines can read it.'],
  ['2026-09-17', '[[Sasper Jands]] publishes "[[Memoir of a reformed picky eater]]", and then the photographs.'],
  ['2026-09-18', 'The [[Gymnastics and triathlon|rings]] photograph is restored to the website.'],
  ['2026-10-30', 'The website links to [[ft-algorithms]] on PyPI.'],
  ['2026-11-12', '[[Q-Search]] is counted, and stands at 0–966.'],
  ['2026-12-04', '"[[Humanity was never the goal]]" is published, with 25 footnotes.'],
  ['2026-12-05', '"I hereby announce this day December 5th as #HomoErectusRemembranceDay" (Sands, in the third [[Humanity was never the goal|footnote]]).'],
  ['2026-12-14', 'Muhammad Imran and Jasper Sands post "[[Polynomial sequences and hidden subgroups in nilpotent groups]]" to arXiv.'],
];
