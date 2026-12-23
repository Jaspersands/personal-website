/* Previous builds: a flight of six plinths, one job on each. The top one is empty. */
(function (root) {
  'use strict';
  const { letters, rounded } = root.Parts, W = y => y / 0.4;
  const LIFT = 4;                                       // plates per plinth
  const PLACE = [[0, 6], [6, 6], [12, 6], [12, 0], [6, 0], [0, 0]], YEARS = ['2020', '2020', '2023', '2024', '2026', '2027'];
  const COLOURS = ['yellow', 'coral', 'azure', 'lilac', 'lime', 'white'];
  const top = i => 1 + LIFT * (i + 1);                  // in plates
  const on = (i, list) => list.map(([n, c, x, y, z, o]) => [n, c, PLACE[i][0] + x, top(i) + W(y), PLACE[i][1] + z, { ...o, tag: 'job ' + i }]);

  const plinth = i => {
    const [x, z] = PLACE[i], h = LIFT * (i + 1), out = [];
    for (let k = 0; k * LIFT < h; k++) out.push(['tile 6x6', COLOURS[i], x, 1 + k * LIFT, z, { h: LIFT, tag: 'plinth ' + i }]);
    out.push(['custom', COLOURS[i], x, top(i), z, { key: ' year ' + YEARS[i] + i, tag: 'plinth ' + i, draw(m) {      // the year, printed on the front of the top brick
      const t = letters(YEARS[i], 0.98); m.face([[3, -0.8, 6.004], [3.01, -0.8, 6.004], [3.01, -0.79, 6.004]], 0, 0, null, true);
      if (i === 3) for (const s of t.strokes) m.stroke(s.map(([u, v]) => [6.008, -1.29 + v, 3 + t.width / 2 - u]), 0.15, 'black', [1, 0, 0]);     // the suitcase stands in front of this one, so it goes on the side
      else for (const s of t.strokes) m.stroke(s.map(([u, v]) => [3 - t.width / 2 + u, -1.29 + v, 6.008]), 0.15, 'black', [0, 0, 1]);
    } }]);
    return out;
  };

  /* tilt a flat drawing up like a page on an easel */
  const lean = (deg, y, z) => { const a = deg * Math.PI / 180; return ([u, v, w]) => [u, y + v * Math.cos(a) + w * Math.sin(a), z - v * Math.sin(a) + w * Math.cos(a)]; };
  function slab(m, pts, t, put, c = 0) {                // pts: outline in u,v, counter-clockwise. t: thickness
    const n = pts.length, f = pts.map(([u, v]) => put([u, v, t])), b = pts.map(([u, v]) => put([u, v, 0]));
    m.face(f, 0, c); m.face(b.slice().reverse(), 0, c);
    pts.forEach((p, i) => { const j = (i + 1) % n; m.face([b[i], b[j], f[j], f[i]], p[2] || 0, c); });
  }
  const sheet = (w, h, r, x = 0, y = 0) => rounded(w, h, r, x, y, 6);

  const laptop = [
    ['custom', 'dark', 0.6, 0, 1.6, { key: ' laptop', paint: 'black', draw(m) {
      m.extrude(sheet(4.8, 3.3, 0.35), 0, 0.28);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) m.box(0.42 + c * 0.45, 0.28, 0.35 + r * 0.42, 0.78 + c * 0.45, 0.36, 0.68 + r * 0.42, 1);
      m.box(1.7, 0.28, 2.25, 3.1, 0.3, 2.95, 1);
    } }],
    ['custom', 'dark', 0.6, 0, 1.6, { key: ' screen', paint: 'sky', draw(m) {
      const put = lean(16, 0.2, 0.16); slab(m, sheet(4.8, 3.2, 0.3), 0.2, put); slab(m, [[0.25, 0.25], [4.55, 0.25], [4.55, 2.95], [0.25, 2.95]], 0.23, put, 1);
    } }],
    ['custom', 'green', 0.6, 0, 1.6, { key: ' blocks', paint: 'brown', draw(m) {   // homework
      const put = lean(16, 0.2, 0.16), b = 0.43;
      [2, 1, 1, 3, 3, 2, 1, 1, 2, 2].forEach((h, i) => { for (let k = 0; k < h; k++) slab(m, [[0.25 + i * b, 0.25 + k * b], [0.25 + (i + 1) * b, 0.25 + k * b], [0.25 + (i + 1) * b, 0.25 + (k + 1) * b], [0.25 + i * b, 0.25 + (k + 1) * b]], 0.3, put, k === h - 1 ? 0 : 1); });
    } }]
  ];

  const BUG = [0, -152, 0];
  const bug = [
    ['custom', 'black', 3.0, 0, 2.85, { key: ' legs', rot: BUG, draw(m) {
      for (const s of [1, -1]) for (const x of [-1.1, 0.05, 1.15]) m.tube([[x, 0.62, s * 1.1], [x + (x > 1 ? 0.25 : x < 0 ? -0.25 : 0), 0.78, s * 1.95], [x + (x > 1 ? 0.45 : x < 0 ? -0.45 : 0), 0.04, s * 2.3]], 0.11, { seg: 8 });
      m.lathe([[1.75, 0.3], [1.9, 0.55]], { seg: 32 });
    } }],
    ['custom', 'red', 3.0, 0, 2.85, { key: ' shell', rot: BUG, paint: 'black', draw(m, { nextGroup }) {
      const R = 1.95, H = 1.75, n = 12, v = 8;
      for (const s of [1, -1]) { const g = nextGroup(), P = (i, j) => { const a = i / n * Math.PI, b = j / v * Math.PI / 2; return [R * 1.12 * Math.cos(b) * Math.cos(a), 0.5 + H * Math.sin(b), s * R * Math.cos(b) * Math.sin(a)]; };
        for (let i = 0; i < n; i++) for (let j = 0; j < v; j++) { const q = j === v - 1 ? [P(i, j), P(i + 1, j), P(0, v)] : [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]; m.face(s > 0 ? q.reverse() : q, g); }
      }
      const spot = (a, b, r) => { const p = [R * 1.12 * Math.cos(b) * Math.cos(a), 0.5 + H * Math.sin(b), R * Math.cos(b) * Math.sin(a)], k = [p[0] / (R * 1.12) ** 2, (p[1] - 0.5) / H ** 2, p[2] / R ** 2], l = Math.hypot(...k), N = k.map(x => x / l);
        const u0 = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], c = (A, B) => [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], nn = A => { const q = Math.hypot(...A); return A.map(x => x / q); }, U = nn(c(u0, N)), V = c(N, U);
        m.face(Array.from({ length: 14 }, (_, i) => { const t = i / 14 * Math.PI * 2; return p.map((x, k2) => x + N[k2] * 0.035 + r * (U[k2] * Math.cos(t) + V[k2] * Math.sin(t))); }), 0, 1); };
      for (const s of [1, -1]) { spot(s * 0.75, 0.5, 0.34); spot(s * 1.75, 0.45, 0.38); spot(s * 1.2, 1.02, 0.3); spot(s * 2.55, 0.75, 0.32); }
    } }],
    ['custom', 'black', 3.0, 0, 2.85, { key: ' bughead', rot: BUG, paint: 'white', draw(m) {
      const X = 1.95; m.lathe([[0, 0.35], [0.6, 0.42], [0.98, 0.72], [1.02, 1.0], [0.8, 1.4], [0.4, 1.6], [0, 1.64]], { seg: 26, smooth: true, cx: X });
      for (const s of [1, -1]) { m.tube([[X + 0.3, 1.4, s * 0.35], [X + 0.75, 2.05, s * 0.7], [X + 1.0, 2.2, s * 0.95]], 0.07, { seg: 7 }); m.tube([[X + 0.6, 1.12, s * 0.4], [X + 0.95, 1.2, s * 0.56]], 0.29, { seg: 16, c: 1 }); m.lathe([[0.1, 0], [0.1, 0.01], [0, 0.01]], { seg: 6, cx: X, cz: 0 }); }
    } }]
  ];

  const suitcase = [
    ['custom', 'teal', 0.7, 0, 2.2, { key: ' case', paint: 'gold', draw(m) {
      const put = ([u, v, w]) => [u, v + 0.16, w]; slab(m, sheet(4.6, 3.1, 0.42), 1.7, put);
      for (const x of [0.75, 3.55]) { m.box(x, 0.11, -0.05, x + 0.34, 3.31, 1.75, 1); }
      for (const [x, y] of [[0, 0.12], [4.15, 0.12]]) for (const z of [0, 1.35]) m.box(x + 0.05, 0, z, x + 0.42, 0.3, z + 0.35, 1);
    } }],
    ['custom', 'black', 0.7, 0, 2.2, { key: ' grip', draw(m) { m.tube(root.Parts.smoothPath([[1.65, 3.2, 0.85], [1.72, 3.72, 0.85], [2.3, 3.86, 0.85], [2.88, 3.72, 0.85], [2.95, 3.2, 0.85]], 5), 0.13, { seg: 9 }); } }],
    ['custom', 'orange', 0.7, 0, 2.2, { key: ' stickers', paint: 'white', draw(m) {
      const disc = (x, y, r, c, z) => m.face(Array.from({ length: 22 }, (_, i) => [x + r * Math.cos(i / 22 * 6.2832), y + r * Math.sin(i / 22 * 6.2832), z]), 0, c);
      disc(1.85, 2.2, 0.5, 0, 1.73); disc(1.85, 2.2, 0.26, 1, 1.74); m.face([[2.2, 0.55, 1.73], [3.35, 0.75, 1.73], [3.2, 1.6, 1.73], [2.05, 1.4, 1.73]], 0, 1);
      m.stroke([[2.35, 0.9, 1.745], [2.68, 1.2, 1.745], [2.85, 1.02, 1.745], [3.1, 1.32, 1.745]], 0.09, 'azure', [0, 0, 1]);
    } }]
  ];

  const card = [
    ['tile 5x2', 'dark', 0.5, 0, 1.6, { h: 1 }],
    ['custom', 'blue', 0.75, 0.3, 2.3, { key: ' card', paint: 'gold', draw(m) {
      const put = lean(13, 0, 0.4); slab(m, sheet(4.5, 2.9, 0.34), 0.2, put); slab(m, sheet(0.85, 0.66, 0.12, 0.5, 1.35), 0.24, put, 1);
      const N = [0, Math.sin(13 * Math.PI / 180), Math.cos(13 * Math.PI / 180)];
      for (let g = 0; g < 4; g++) m.stroke([put([0.5 + g * 0.95, 0.85, 0.208]), put([1.1 + g * 0.95, 0.85, 0.208])], 0.17, 'white', N);
      m.stroke([put([0.5, 0.42, 0.208]), put([1.9, 0.42, 0.208])], 0.12, 'sky', N); m.stroke([put([3.0, 2.3, 0.208]), put([4.0, 2.3, 0.208])], 0.26, 'white', N);
    } }],
    ['round 1x1', 'dark', 4.7, 0, 0.6, { h: 1, studs: false }], ['custom', 'lamp', 5.2, 0.4, 1.1, { key: ' siren', draw(m) { m.lathe([[0.42, 0], [0.42, 0.55], [0.34, 0.82], [0.18, 0.95], [0, 0.98]], { seg: 22, smooth: true }); } }]
  ];

  const dish = [
    ['round 4x4', 'dark', 1, 0, 0.6, { h: 1, studs: false, r: 1.7 }], ['cone 2x2', 'pale', 2, 0.4, 1.6, { h: 4, top: 0.55, stud: false }],
    ['custom', 'white', 3, 2.35, 2.6, { key: ' dish', paint: 'red', draw(m) {
      const S = new root.Parts.Shape(), n = 9, R = 2.15, D = 0.85, out = [], inn = [];
      for (let i = 0; i <= n; i++) { const r = R * i / n; out.push([r, D * (r / R) ** 2]); inn.push([r, 0.13 + D * (r / R) ** 2 * 0.98]); }
      S.lathe([...out, ...inn.reverse()].map((p, i) => [Math.max(p[0], 0), p[1]]), { seg: 40, smooth: true });
      const a = 40 * Math.PI / 180, k = 78 * Math.PI / 180;    // tip it back, then swing it round
      const go = ([x, y, z]) => { const y1 = y * Math.cos(a) - z * Math.sin(a), z1 = y * Math.sin(a) + z * Math.cos(a); return [x * Math.cos(k) + z1 * Math.sin(k), y1 + 0.55, -x * Math.sin(k) + z1 * Math.cos(k)]; };
      for (const f of S.faces) m.faces.push({ ...f, v: f.v.map(go) });
      const T = new root.Parts.Shape(); T.tube([[0, 0.8, 2.05], [0, 1.5, 1.3], [0, 1.85, 0.35]], 0.1, { seg: 8, c: 1 }); T.tube([[0, 1.62, 0.12], [0, 2.2, 0.0]], [0.36, 0.24], { seg: 16, c: 1 });
      for (const f of T.faces) m.faces.push({ ...f, v: f.v.map(go) });
    } }]
  ];

  const gap = [['custom', 'yellow', 1.2, 0, 2.6, { key: ' free', draw(m) {
    const t = letters('?', 1.5); const put = lean(12, 0.05, 0.4); slab(m, sheet(3.6, 2.7, 0.25), 0.18, put); const N = [0, Math.sin(12 * Math.PI / 180), Math.cos(12 * Math.PI / 180)];
    for (const s of t.strokes) m.stroke(s.map(([u, v]) => put([1.8 - t.width / 2 + u, 0.6 + v, 0.188])), 0.27, 'black', N);
    m.tube([[1.8, 1.9, -0.05], [1.8, 0.02, -1.3]], 0.09, { seg: 7 });
  } }]];

  const steps = [
    { say: 'Six plinths, each one higher than the last.', bricks: [['plate 9x12', 'dark', 0, 0, 0], ['plate 9x12', 'dark', 9, 0, 0], ...[0, 1, 2, 3, 4, 5].flatMap(plinth)] },
    { say: 'Sparkiverse, 2020. Taught kids to code.', bricks: on(0, laptop) },
    { say: 'Bugcrowd, summer 2020. Some of the bugs were real.', bricks: on(1, bug) },
    { say: 'Mindtrip, summer 2023. Tools for a travel startup.', bricks: on(2, suitcase) },
    { say: 'Highnote, summer 2024. Payment cards and more than 100 alarms.', bricks: on(3, card) },
    { say: 'Smack Technologies, summer 2026. Sensors that do not exist, simulated properly.', bricks: on(4, dish) },
    { say: 'One space left at the top. It is free from July 2027.', bricks: on(5, gap) }
  ];
  (root.Models = root.Models || {}).previous = { title: 'Previous builds', view: { yaw: 26, pitch: 27 }, steps };
})(typeof globalThis !== 'undefined' ? globalThis : this);
