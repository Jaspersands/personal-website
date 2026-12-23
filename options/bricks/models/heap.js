/* What was left in the box: a wall with an odd hole in it, and 966 pieces that will not fill it. */
(function (root) {
  'use strict';
  const { earcut, coarse } = root.Parts, W = y => y / 0.4, COUNT = 966;
  let seed = 21838; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

  /* the hole, as two edges that run from its left corner to its right corner */
  const round = (cx, cy, r, a0, a1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const over = [[-2.5, 4.4], [-2.5, 5.3], [-1.7, 5.3], [-1.7, 5.75], [-0.95, 5.75], [-0.95, 5.3], [0.1, 5.3], [0.9, 6.3], ...round(1.35, 5.15, 1.15, 90, 0)];
  const under = [[-2.5, 4.4], [-1.85, 4.0], [-2.5, 3.55], [-1.85, 3.1], [-0.75, 3.1], [-0.75, 3.75], [0.15, 3.75], [0.15, 3.1], ...round(1.05, 4.55, 1.45, -90, -4)];
  over.push([2.5, 4.4]); under.push([2.5, 4.4]);
  const MID = 12, BIG = 1.55; for (const q of [...over, ...under]) { q[0] *= BIG; q[1] = MID + (q[1] - 4.65) * BIG; }   // high enough to see over the heap
  const slab = (key, pts) => ['custom', 'white', 0, 0, -1, { key, draw(m, { nextGroup }) {      // a flat piece standing up, one stud thick
    const n = pts.length, t = earcut(pts), z = 1; let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
    const p = area > 0 ? pts : pts.slice().reverse(), T = area > 0 ? t : earcut(p);
    m.face(p.map(([x, y]) => [x, y, z]), 0, 0, T); m.face(p.map(([x, y]) => [x, y, 0]).reverse(), 0, 0, T.map(k => k.map(i => n - 1 - i).reverse()));
    const way = i => { const a = p[(i + n) % n], b = p[(i + 1) % n]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }, bend = i => Math.abs(Math.atan2(Math.sin(way(i) - way(i - 1)), Math.cos(way(i) - way(i - 1)))) < 0.4; let g = nextGroup();
    p.forEach((a, i) => { const b = p[(i + 1) % n]; if (!bend(i)) g = nextGroup(); m.face([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], z], [a[0], a[1], z]], g); });      // small bends are one curved side
  } }];
  const ring = [...over, ...under.slice(0, -1).reverse()], dashes = [];
  { let left = 0, on = true, L = 0.5; const mx = 0, my = MID, out = ring.map(([x, y]) => { const d = Math.hypot(x - mx, y - my); return [x + (x - mx) / d * 0.36, y + (y - my) / d * 0.36]; }); let run = [out[0]];
    for (let i = 0; i < out.length; i++) { let a = out[i]; const b = out[(i + 1) % out.length]; for (;;) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), need = L - left; if (l < need) { left += l; run.push(b); break; } a = [a[0] + (b[0] - a[0]) * need / l, a[1] + (b[1] - a[1]) * need / l]; run.push(a); if (on) dashes.push(run); on = !on; run = [a]; left = 0; } } }
  const line = ['custom', 'white', 0, 0, 0, { key: ' dashes', draw(m) { m.face([[-5, 8.4, 0.001], [-4.99, 8.4, 0.001], [-4.99, 8.41, 0.001]], 0, 0, null, true); for (const d of dashes) m.stroke(d.map(([x, y]) => [x, y, 0.004]), 0.2, 'magenta', [0, 0, 1]); } }];

  const wall = [], ROWS = 14, HALF = 9, H0 = over[0][1];
  for (let y = 0; y < ROWS; y++) {
    let x = -HALF; const hole = y >= 7 && y < 13, cuts = y % 2 ? [2, 4, 4, 4, 4] : [4, 4, 4, 4, 2];
    for (const w of cuts) { for (const [a, b] of hole ? [[x, Math.min(x + w, -5)], [Math.max(x, 5), x + w]] : [[x, x + w]]) if (b - a > 0) wall.push([`brick ${b - a}x1`, (a * 7 + y * 5) % 3 ? 'white' : 'pale', a, y * 3, -1]); x += w; }
  }
  wall.push(slab(' over', [[-5, H0], ...over, [5, H0], [5, 15.6], [-5, 15.6]]), slab(' under', [[-5, H0], ...under, [5, H0], [5, 8.4], [-5, 8.4]]), line);

  /* the pieces. how many of each, roughly the mix you find at the bottom of any drawer */
  const KINDS = [['brick 1x1', 7], ['brick 2x1', 11], ['brick 3x1', 4], ['brick 4x1', 4], ['brick 2x2', 11], ['brick 3x2', 5], ['brick 4x2', 4], ['plate 1x1', 6], ['plate 2x1', 10], ['plate 2x2', 7], ['plate 3x1', 4], ['plate 4x1', 3], ['plate 3x2', 4], ['tile 1x1', 3], ['tile 2x1', 5], ['tile 2x2', 3], ['round 1x1', 8], ['round 1x1', 4, { h: 3 }], ['round 2x2', 3, { h: 2 }], ['cone 1x1', 4], ['cone 2x2', 1], ['dome 2x2', 1], ['slope 1x2', 5], ['slope 2x2', 5], ['cheese 1x1', 6], ['curve 2x2', 3], ['curve 1x2', 3], ['arch 4x1', 2], ['ball 1.1', 1.5], ['gear 1.9', 1.5, { teeth: 12, w: 0.35 }], ['under 1x2', 2], ['bar', 2, { to: [2.4, 0, 0], r: 0.16, seg: 8 }]];
  const PAINT = ['red', 'red', 'yellow', 'yellow', 'azure', 'azure', 'blue', 'green', 'green', 'white', 'white', 'coral', 'lilac', 'teal', 'magenta', 'lime', 'navy', 'pink', 'dark', 'black', 'tan', 'purple', 'sky', 'darkgreen', 'brown', 'butter', 'mint'];
  const total = KINDS.reduce((s, k) => s + k[1], 0), loose = [];
  /* and a few things from the other bags */
  const odd = [
    ['custom', 'green', 0, 0, 0, { key: ' basil', draw(m, { nextGroup }) { const g = nextGroup(), n = 8, w = i => 0.8 * Math.pow(Math.sin(Math.pow(i / n, 0.8) * Math.PI), 0.8), y = i => 0.3 * Math.sin(i / n * Math.PI);
      for (let i = 0; i < n; i++) { const a = i / n * 2.4, b = (i + 1) / n * 2.4; for (const s of [1, -1]) { const q = [[a, y(i), 0], [a, y(i) + 0.14, s * w(i)], [b, y(i + 1) + 0.14, s * w(i + 1)], [b, y(i + 1), 0]]; m.face(s > 0 ? q : q.slice().reverse(), g + (s > 0 ? 0 : 0.5)); m.face((s > 0 ? q.slice().reverse() : q).map(([x, u, z]) => [x, u - 0.05, z]), g + (s > 0 ? 0.25 : 0.75)); } } } }],
    ['hoop', 'crust', 0, 0, 0, { R: 0.62, r: 0.3, squash: 0.8, seg: 20 }], ['custom', 'red', 0, 0, 0, { paint: 'coral', key: ' slice', draw(m) { m.lathe([[0, 0], [0.9, 0], [0.98, 0.26], [0.86, 0.3], [0, 0.24]], { seg: 18 }); } }], ['check', 'azure', 0, 0, 0, { h: 1 }], ['check', 'white', 0, 0, 0, { h: 1 }]
  ];
  for (let i = 0; i < COUNT; i++) {
    let k = rnd() * total, j = 0; while (k > KINDS[j][1] && j < KINDS.length - 1) k -= KINDS[j++][1];
    const o = i % 60 === 7 ? odd[(i - 7) / 60 % odd.length | 0] : [KINDS[j][0], PAINT[Math.floor(rnd() * PAINT.length)], 0, 0, 0, KINDS[j][2]];
    loose.push([o[0], o[1], 0, 0, 0, { ...o[5], tag: 'loose' }]);
  }
  (root.Models = root.Models || {}).heap = { title: 'Leftovers', view: { yaw: 20, pitch: 30 }, box: { lo: [-10.2, 0, -1], hi: [10.2, 17, 13] }, count: COUNT, hole: [0, MID, 0], coarse, steps: [{ say: '', bricks: [...wall, ...loose, ['brick 2x1', 'red', 0, 0, 0, { tag: 'spare' }]], remove: ['loose', 'spare'] }] };   // spare: see leftOver in booklet.js
})(typeof globalThis !== 'undefined' ? globalThis : this);
