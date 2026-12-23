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

/* ---- career timeline, in the style of an old encyclopedia ---- */
export function timeline() {
  const A = 2020, B = 2028, at = (y, m) => y + (m - 1) / 12;
  // name, kind, [from year, month] to [year, month] (the end of that month)
  const rows = [
    ['WashU', 'c1', [2021, 8], [2025, 5]], ['DIS Copenhagen', 'c1', [2024, 1], [2024, 5]], ['Columbia', 'c1', [2025, 9], [2027, 5]],
    ['Foster Care Database', 'c2', [2024, 9], [2025, 5]], ['Computer Vision & AI Lab', 'c2', [2024, 9], [2025, 6]], ['CRIS Lab', 'c2', [2025, 5], [2025, 12]], ['Desdr', 'c2', [2025, 9], [2025, 12]], ['Cidon Lab', 'c2', [2025, 9], [2026, 6]], ['Diraq and UNSW', 'c2', [2026, 9], [2027, 5]],
    ['Sparkiverse', 'c3', [2020, 1], [2020, 7]], ['Bugcrowd', 'c3', [2020, 5], [2020, 7]], ['Mindtrip', 'c3', [2023, 5], [2023, 7]], ['Highnote', 'c3', [2024, 5], [2024, 7]], ['Smack', 'c3', [2026, 5], [2026, 8]], ['Vacant', 'c4', [2027, 7], [2027, 12]],
  ];
  const years = Array.from({ length: B - A }, (_, i) => A + i);
  return `<figure class="fig fig-timeline" data-figure="timeline">
  <div class="fig-stage"><div class="tl" role="img" aria-label="Timeline from 2020 to 2027. Studies: WashU from August 2021 to May 2025, with a spring in Copenhagen in 2024, then Columbia from September 2025 to May 2027. Six research groups from September 2024 on, overlapping. Jobs: Sparkiverse and Bugcrowd in 2020, Mindtrip in the summer of 2023, Highnote in the summer of 2024, Smack in the summer of 2026. From July 2027 the last row is empty and marked vacant.">
    <div class="tl-head" aria-hidden="true"><span class="tl-name"></span><div class="tl-years">${years.map(y => `<span>${y}</span>`).join('')}</div></div>
    ${rows.map(([n, c, a, b]) => { const s = at(...a), e = at(...b) + 1 / 12; return `<div class="tl-row" aria-hidden="true"><span class="tl-name">${n}</span><span class="tl-track"><i class="${c}" style="left:${f((s - A) / (B - A) * 100)}%;width:${f((e - s) / (B - A) * 100)}%"></i></span></div>`; }).join('\n    ')}
  </div></div>
  <ul class="legend"><li><span class="key c1"></span> Studies</li><li><span class="key c2"></span> Research</li><li><span class="key c3"></span> Jobs</li><li><span class="key c4"></span> Open</li></ul>
  <figcaption><b>Figure 1.</b> Everything at once. The period from September 2024 to May 2025 has been checked and is not a printing error.</figcaption>
</figure>`;
}

/* ---- threshold chart: the measured points shown on jaspersands.com ---- */
export const THR = { p: [2, 2.5, 2.8, 3, 3.3, 3.6, 4, 5], d3: [108.8, 92.2, 85.2, 79.3, 74.4, 68.4, 63.5, 48.8], d5: [119.1, 98.6, 88.1, 79.7, 71.2, 65.0, 53.8, 37.0], d7: [140.8, 112.2, 96.3, 86.0, 73.9, 62.6, 50.8, 29.2] };
for (const k of ['d3', 'd5', 'd7']) THR[k] = THR[k].map(y => +(10 ** ((160 - y) / 87.05)).toFixed(2)); // heights on that chart back to percent
export function threshold() {
  const X = p => 46 + (p - 2) / 3 * 326, Y = v => 232 - Math.log10(v) * 140;
  const L = v => v.map((y, i) => (i ? 'L' : 'M') + f(X(THR.p[i]), 1) + ' ' + f(Y(y), 1)).join(''), dots = (v, c) => v.map((y, i) => `<circle class="${c}" cx="${f(X(THR.p[i]), 1)}" cy="${f(Y(y), 1)}" r="4"/>`).join('');
  return `<figure class="fig fig-thr" data-figure="threshold">
  <div class="fig-stage"><p class="chart-title">How often the good qubit is lost</p>
  <svg class="chart" viewBox="0 18 392 268" role="img" aria-label="Line chart on a logarithmic scale. Below about 3.2 percent noise the 7 by 7 patch loses its qubit least often and the 3 by 3 patch most often. Above it the order is reversed.">
    ${[1, 3, 10, 30].map(v => `<path class="grid" d="M46 ${f(Y(v), 1)}H372"/><text class="tick" x="38" y="${f(Y(v) + 5, 1)}" text-anchor="end">${v}%</text>`).join('')}
    <path class="ref" d="M${f(X(3.2), 1)} 26V232"/><text class="ref-label" x="${f(X(3.2) + 8, 1)}" y="224">Threshold: 3.2%</text>
    <path class="t3" d="${L(THR.d3)}"/><path class="t5" d="${L(THR.d5)}"/><path class="t7" d="${L(THR.d7)}"/>${dots(THR.d3, 't3')}${dots(THR.d5, 't5')}${dots(THR.d7, 't7')}
    ${[2, 3, 4, 5].map(p => `<text class="tick" x="${f(X(p), 1)}" y="254" text-anchor="middle">${p}%</text>`).join('')}
    <text class="tick" x="209" y="277" text-anchor="middle">Noise</text>
    <g class="cursor"></g>
  </svg></div>
  <ul class="legend"><li><span class="key t3"></span> 3 × 3 patch</li><li><span class="key t5"></span> 5 × 5</li><li><span class="key t7"></span> 7 × 7</li></ul>
  <figcaption><b>Figure 1.</b> Three sizes of [[Surface code]] on the simulator, 20,000 tries for each point, with exact matching. Left of the line, bigger is better. Right of it, bigger is worse.</figcaption>
</figure>`.replace('[[Surface code]]', '<a href="#surface-code">surface code</a>');
}

/* ---- the gross code: a bivariate bicycle code on a 12 by 6 torus, drawn the way its authors draw it ---- */
export const GROSS = (() => {
  const l = 12, m = 6, W = 2 * l, H = 2 * m, mod = (a, n) => ((a % n) + n) % n;
  const at = (kind, i, j) => { i = mod(i, l); j = mod(j, m); const [x, y] = { X: [2 * i, 2 * j], L: [2 * i, 2 * j - 3], R: [2 * i - 3, 2 * j], Z: [2 * i - 3, 2 * j - 3] }[kind]; return mod(x, W) + W * mod(y, H); };
  const checks = [], A = [[3, 0], [0, 1], [0, 2]], B = [[0, 3], [1, 0], [2, 0]]; // A = x³ + y + y², B = y³ + x + x²
  for (let i = 0; i < l; i++) for (let j = 0; j < m; j++) {
    checks.push({ t: 'X', n: at('X', i, j), q: [...A.map(([a, b]) => at('L', i + a, j + b)), ...B.map(([a, b]) => at('R', i + a, j + b))] });
    checks.push({ t: 'Z', n: at('Z', i, j), q: [...B.map(([a, b]) => at('L', i - a, j - b)), ...A.map(([a, b]) => at('R', i - a, j - b))] });
  }
  // is it really a [[144, 12, ...]] code? X and Z checks must overlap in an even number of qubits, and the rank must leave 12
  const rank = rows => { const piv = []; let r = 0; for (let v of rows) { for (const [p, w] of piv) if (v >> p & 1n) v ^= w; if (v) { const p = BigInt(v.toString(2).length - 1); for (const q of piv) if (q[1] >> p & 1n) q[1] ^= v; piv.push([p, v]); r++; } } return r; };
  const bits = t => checks.filter(c => c.t === t).map(c => c.q.reduce((s, q) => s ^ (1n << BigInt(q)), 0n));
  const X = bits('X'), Z = bits('Z'), qubits = new Set(checks.flatMap(c => c.q));
  for (const a of X) for (const b of Z) if ([...(a & b).toString(2)].filter(c => c === '1').length % 2) throw new Error('gross code: checks do not commute');
  if (qubits.size !== 144 || 144 - rank(X) - rank(Z) !== 12) throw new Error('gross code: wrong size');
  return { W, H, checks, qubits: [...qubits].sort((a, b) => a - b) };
})();
const grossWires = (from, tos) => { const { W, H } = GROSS, x = from % W, y = from / W | 0; let d = ''; for (const q of tos) { let dx = q % W - x, dy = (q / W | 0) - y; if (dx > W / 2) dx -= W; if (dx < -W / 2) dx += W; if (dy > H / 2) dy -= H; if (dy < -H / 2) dy += H; for (const ox of [0, x + dx < 0 ? W : x + dx >= W ? -W : null]) for (const oy of [0, y + dy < 0 ? H : y + dy >= H ? -H : null]) if (ox !== null && oy !== null) d += `M${x + ox} ${y + oy}l${dx} ${dy}`; } return d; };
export function gross() {
  const { W, H, checks, qubits } = GROSS, c = checks[54];
  return `<figure class="fig fig-gross" data-figure="gross" data-wires="${checks.map(k => [k.t === 'X' ? 0 : 1, k.n, ...k.q].join(' ')).join()}">
  <div class="fig-stage"><svg class="gross" viewBox="-.7 -.7 ${W + .4} ${H + .4}" role="img" aria-label="A grid of 144 dots, which are qubits, and 144 squares, which are checks. One check is joined by lines to its six qubits: four are next to it and two are several steps away.">
    <g class="g-tiles">${checks.map(k => `<rect class="tile ${k.t.toLowerCase()}" x="${k.n % W - .5}" y="${(k.n / W | 0) - .5}" width="1" height="1"/>`).join('')}</g>
    <g class="g-dots">${qubits.map(q => `<circle class="qubit" cx="${q % W}" cy="${q / W | 0}" r=".2"/>`).join('')}</g>
    <path class="wire" d="${grossWires(c.n, c.q)}"/><g class="g-ends">${c.q.map(q => `<circle cx="${q % W}" cy="${q / W | 0}" r=".32"/>`).join('')}<circle class="hub" cx="${c.n % W}" cy="${c.n / W | 0}" r=".32"/></g>
  </svg></div>
  <figcaption><b>Figure 1.</b> The gross code: 144 qubits (dots) and 144 checks (squares). The grid wraps around, so that a wire leaving on the right comes back on the left. The wiring is the published one.</figcaption>
</figure>`;
}
export function grossSVG() {
  const { W, H, checks, qubits } = GROSS, c = checks[54];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 -.7 13 12.4" width="520" height="496"><path fill="#fff" d="M0-1h26v15H0z"/>${checks.map(k => `<path fill="${k.t === 'X' ? '#cfe0f7' : '#f8d5d0'}" d="M${k.n % W - .5} ${(k.n / W | 0) - .5}h.96v.96h-.96z"/>`).join('')}${qubits.map(q => `<circle cx="${q % W}" cy="${q / W | 0}" r=".2" fill="#202122"/>`).join('')}<path d="${grossWires(c.n, c.q)}" stroke="#3366cc" stroke-width=".22" fill="none"/>${[c.n, ...c.q].map(q => `<circle cx="${q % W}" cy="${q / W | 0}" r=".36" fill="#3366cc"/>`).join('')}</svg>`;
}

/* ---- surprise: a tiny model that has read only this encyclopedia ---- */
export function surprise() {
  return `<figure class="fig fig-surprise" data-figure="surprise">
  <div class="fig-stage"><p class="sur-letters" aria-label="An example sentence. Letters that are hard to guess are bluer.">${[...'Jasper Sands is a computer scientist'].map((c, i) => `<span style="--b:${[9, 3, 2, 1, 0, 0, 1, 2, 1, 0, 0, 0, 0, 5, 1, 0, 4, 1, 6, 2, 1, 0, 0, 0, 0, 0, 0, 5, 3, 1, 0, 0, 0, 0, 0, 0][i] / 10}">${c}</span>`).join('')}</p></div>
  <figcaption><b>Figure 1.</b> The bluer the letter, the bigger the surprise, and the more bits it costs to store.</figcaption>
</figure>`;
}
export function surpriseSVG() {
  const b = [6, 2, 1, 0, 0, 1, 4, 1, 0, 0, 5, 2, 0, 0, 1, 7, 1, 0];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="600" height="450"><path fill="#fff" d="M0 0h400v300H0z"/><path d="M26 236H374" stroke="#a2a9b1" stroke-width="3"/>${b.map((v, i) => `<path fill="#3366cc" d="M${30 + i * 19} ${230 - v * 26 - 5}h13V230h-13z"/>`).join('')}</svg>`;
}

/* ---- hyperbolic disk ---- */
export function diskTree(depth = 7, R = 100) {
  // the same tree the live figure draws: three branches at every fork, every step the same length in curved space
  const L = 1.25, t = Math.tanh(L / 2), mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], conj = a => [a[0], -a[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], div = (a, b) => { const n = b[0] ** 2 + b[1] ** 2, c = mul(a, conj(b)); return [c[0] / n, c[1] / n]; };
  const comp = (A, B) => [add(mul(A[0], B[0]), mul(A[1], conj(B[1]))), add(mul(A[0], B[1]), mul(A[1], conj(B[0])))], app = (M, z) => div(add(mul(M[0], z), M[1]), add(mul(conj(M[1]), z), conj(M[0])));
  const rot = g => [[Math.cos(g / 2), Math.sin(g / 2)], [0, 0]], c = Math.cosh(L / 2), s = Math.sinh(L / 2), T = [[c, 0], [s, 0]], step = k => comp(comp(rot(2 * Math.PI * k / 3), T), rot(Math.PI));
  const out = []; const go = (F, d, hue) => { const ks = d === 0 ? [0, 1, 2] : [1, 2]; for (const k of ks) { const g = 2 * Math.PI * k / 3, P = [0, .35, .7, 1].map(u => { const r = Math.tanh(u * L / 2); return app(F, [r * Math.cos(g), r * Math.sin(g)]); }); const h = d === 0 ? [218, 8, 42][k] : hue + (k === 1 ? 9 : -9); out.push({ p: P.map(z => z.map(v => v * R)), d, h }); if (d + 1 < depth) go(comp(F, step(k)), d + 1, h); } };
  go(rot(Math.PI / 2 * 1), 0, 0); return out;
}
const diskPaths = (depth, w) => diskTree(depth).map(e => { const m = e.p[2], k = 1 - (m[0] ** 2 + m[1] ** 2) / 1e4; return `<path stroke="hsl(${e.h} 62% 47%)" stroke-width="${f(Math.max(.25, w * k))}" d="M${e.p.map(z => f(z[0], 1) + ' ' + f(z[1], 1)).join('L')}"/>`; }).join('');
export function disk() {
  return `<figure class="fig fig-disk" data-figure="disk">
  <div class="fig-stage"><div class="disk"><svg viewBox="-103 -103 206 206" role="img" aria-label="A round window filled with a tree. Each branch splits in two, again and again, getting smaller toward the edge."><circle class="rim" r="100"/><g fill="none" stroke-linecap="round">${diskPaths(6, 5)}</g></svg></div></div>
  <div class="fig-side"><p class="fig-readout">Every branch here is the same length. They only look smaller toward the edge, as lamps do along a street.</p></div>
  <figcaption><b>Figure 1.</b> A tree in hyperbolic space. It is not a family tree of anything in particular.</figcaption>
</figure>`;
}
export function diskSVG() { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208" width="520" height="520"><path fill="#fff" d="M-104-104h208v208h-208z"/><circle r="100" fill="#f8f9fa" stroke="#a2a9b1" stroke-width="1.500"/><g fill="none" stroke-linecap="round">${diskPaths(6, 6)}</g></svg>`; }

/* ---- main page: Figure 1 of the surface code, and a small chart ---- */
export const patchmain = () => patch().replace('data-figure="patch"', 'data-figure="patch" data-front="yes"').replace(/<figcaption>[\s\S]*<\/figcaption>/, '<figcaption>A <a href="#surface-code">surface code</a>: 49 qubits (dots) and 48 checks (tiles). Select a qubit to break it.</figcaption>');
export const ftthumb = () => `<a class="float" href="#ft-algorithms"><img class="border" src="img/ft.svg" width="180" height="135" alt="A chart of two rising curves"></a>`;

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
  ['2026-09-17', 'The first essay appears at [[Sasper Jands]].'],
  ['2026-09-18', 'The [[Gymnastics and triathlon|rings]] photograph is restored to the website.'],
  ['2026-10-30', 'The website links to [[ft-algorithms]] on PyPI.'],
  ['2026-11-12', '[[Q-Search]] is counted, and stands at 0–966.'],
  ['2026-12-14', 'Muhammad Imran and Jasper Sands post "[[Polynomial sequences and hidden subgroups in nilpotent groups]]" to arXiv.'],
];
