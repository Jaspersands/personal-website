/* Small builds for the reading pages: one picture each, a handful of bricks. */
(function (root) {
  'use strict';
  const { letters, rounded } = root.Parts, W = y => y / 0.4;
  const text = (t, size, colour, w = 0.16) => (m, x, y, z, up) => { const L = letters(t, size); for (const s of L.strokes) m.stroke(s.map(([a, b]) => up ? [x - L.width / 2 + a, y + b, z] : [x - L.width / 2 + a, y, z - b]), size * w, colour, up ? [0, 0, 1] : [0, 1, 0]); };
  const tyre = (x, z, r = 1.7, w = 0.5) => [['custom', 'black', x, 0, z, { key: ` slick ${r} ${w}`, paint: 'silver', draw(m) {
    const R = r / 2, T = new root.Parts.Shape(); T.lathe([[0, -w / 2], [R * 0.5, -w / 2], [R * 0.5, -w / 2 - 0.03], [R * 0.92, -w / 2], [R, -w / 2 + 0.1], [R, w / 2 - 0.1], [R * 0.92, w / 2], [R * 0.5, w / 2 + 0.03]], { seg: 26 }); T.lathe([[R * 0.5, w / 2 - 0.05, 1], [0.12, w / 2 - 0.05, 1], [0.12, w / 2 + 0.06, 1], [0, w / 2 + 0.06, 1]], { seg: 20 });
    for (const f of T.faces) m.faces.push({ ...f, v: f.v.map(([a, b, c]) => [a, R - c, b]) });
  } }]];

  const minis = {
    /* five gates in a row */
    qwordle: { yaw: 28, pitch: 40, bricks: [
      ['plate 11x3', 'navy', 0, 0, 0],
      ...['green', 'grey', 'yellow', 'green', 'grey'].map((c, i) => ['custom', c, 0.35 + i * 2.1, 1, 0.45, { key: ' tile ' + i, draw(m) {
        m.extrude(rounded(1.9, 2.1, 0.2), 0, 0.5); text(['H', 'T', 'S', '=', '?'][i], 1.1, 'white', 0.19)(m, 0.95, 0.506, 1.6);
      } }])
    ] },
    /* fast, and no favourite driver */
    racer: { yaw: 32, pitch: 24, bricks: [
      ['custom', 'orange', 0, 0, 0, { key: ' tub', draw(m) {
        m.extrude([[0, 1.15], [1.2, 0.85], [4.6, 0.75], [8.2, 1.15], [8.2, 1.85], [4.6, 2.25], [1.2, 2.15], [0, 1.85]], 0.28, 0.85); m.extrude([[0.7, 1.15], [3.9, 1.0], [3.9, 2.0], [0.7, 1.85]], 0.85, 1.5);
        m.extrude([[1.4, 0.35], [4.3, 0.3], [4.3, 2.7], [1.4, 2.65]], 0.22, 0.75);
      } }],
      ['custom', 'white', 0, 0, 0, { key: ' wings', draw(m) { m.box(7.9, 0.2, 0.1, 8.8, 0.36, 2.9); m.box(8.0, 0.2, 0.02, 8.8, 0.62, 0.12); m.box(8.0, 0.2, 2.88, 8.8, 0.62, 2.98); m.box(-0.5, 1.65, 0.35, 0.45, 1.82, 2.65); m.box(-0.55, 1.05, 0.28, 0.55, 1.95, 0.38); m.box(-0.55, 1.05, 2.62, 0.55, 1.95, 2.72); } }],
      ['ball 1.05', 'azure', 4.55, W(1.25), 1.5], ['custom', 'black', 0, 0, 0, { key: ' halo', draw(m) { m.tube([[4.2, 0.85, 1.5], [5.7, 0.8, 1.5]], 0.16, { seg: 8 }); } }],
      ...tyre(1.0, 0.02, 1.75, 0.75), ...tyre(1.0, 2.98, 1.75, 0.75), ...tyre(6.7, 0.05, 1.6, 0.6), ...tyre(6.7, 2.95, 1.6, 0.6)
    ] },
    /* the same thing with more climbing */
    climb: { yaw: 24, pitch: 30, bricks: [
      ['plate 9x5', 'green', 0, 0, 0, {}],
      ['cone 6x6', 'lime', 0.2, 1, -0.4, { h: 10, top: 0.35, stud: false, r: 2.6 }], ['custom', 'white', 3.2, 1, 2.6, { key: ' snow', draw(m) { m.lathe([[0.98, 2.88], [1.05, 2.86], [0.4, 4.1], [0, 4.12]], { seg: 32 }); } }],
      ['cone 4x4', 'green', 4.6, 1, 0.4, { h: 6, top: 0.3, stud: false, r: 1.9 }],
      ['custom', 'white', 3.2, 1, 2.6, { key: ' road up', draw(m) { const p = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = -2.9 + t * 8.4, r = 2.66 - t * 1.66, y = t * 2.9; p.push([r * Math.cos(a), y + 0.02, r * Math.sin(a)]); } m.tube(p, 0.15, { seg: 6 }); } }],
      ['custom', 'red', 3.2, W(4.4), 2.6, { key: ' flag', paint: 'black', draw(m) { m.tube([[0, 0, 0], [0, 1.6, 0]], 0.07, { seg: 6, c: 1 }); m.face([[0.05, 1.55, 0], [0.05, 0.85, 0], [1.2, 1.2, 0]]); m.face([[0.05, 1.55, -0.02], [1.2, 1.2, -0.02], [0.05, 0.85, -0.02]]); } }]
    ] },
    /* a rack of letters */
    tiles: { yaw: 22, pitch: 26, bricks: [
      ['custom', 'brown', 0, 0, 0, { key: ' rack', draw(m) { const p = [[0, 0], [2.4, 0], [2.4, 0.6], [1.75, 0.6], [1.6, 0.35], [0.8, 1.3], [0, 1.3]], L = 10.6; m.face(p.map(([z, y]) => [0, y, z])); m.face(p.map(([z, y]) => [L, y, z]).reverse()); p.forEach((a, i) => { const b = p[(i + 1) % p.length]; m.face([[0, a[1], a[0]], [L, a[1], a[0]], [L, b[1], b[0]], [0, b[1], b[0]]]); }); } }],
      ...[...'JASPER'].map((ch, i) => ['custom', 'butter', 0.35 + i * 1.66, 0, 0, { key: ' letter ' + ch, draw(m) {
        const a = 20 * Math.PI / 180, put = ([u, v, w]) => [u, 0.42 + v * Math.cos(a) + w * Math.sin(a), 1.62 - v * Math.sin(a) + w * Math.cos(a)], pts = rounded(1.56, 1.7, 0.16), n = pts.length, t = 0.32;
        m.face(pts.map(([u, v]) => put([u, v, t]))); m.face(pts.map(([u, v]) => put([u, v, 0])).reverse()); pts.forEach((p, k) => { const j = (k + 1) % n, q = pts[j]; m.face([put([p[0], p[1], 0]), put([q[0], q[1], 0]), put([q[0], q[1], t]), put([p[0], p[1], t])], p[2]); });
        const L = letters(ch, 0.95), N = [0, Math.sin(a), Math.cos(a)]; for (const s of L.strokes) m.stroke(s.map(([x, y]) => put([0.78 - L.width / 2 + x, 0.4 + y, t + 0.005])), 0.17, 'black', N);
      } }])
    ] },
    /* a podium with only one place on it */
    podium: { yaw: 26, pitch: 24, bricks: [
      ['custom', 'white', 0, 0, 0, { key: ' box1', draw(m) { m.box(0, 0, 0, 4, 2.4, 3); text('1', 1.5, 'black', 0.2)(m, 2, 0.45, 3.004, true); } }],
      ['custom', 'gold', 2, 6, 1.5, { key: ' cup', draw(m, { nextGroup }) { m.lathe([[0.8, 0], [0.8, 0.28], [0.22, 0.42], [0.2, 0.9], [0.55, 1.1], [1.0, 1.6], [1.12, 2.5], [1.2, 2.5], [1.2, 2.62], [1.02, 2.62], [0.85, 1.7], [0, 1.35]], { seg: 32 }); for (const s of [1, -1]) m.tube(root.Parts.smoothPath([[s * 1.08, 2.25, 0], [s * 1.75, 2.35, 0], [s * 1.8, 1.7, 0], [s * 0.92, 1.4, 0]], 6), 0.13, { seg: 8 }); } }],
      ['round 1x1', 'red', -1.4, 0, 2.2], ['round 1x1', 'yellow', 4.6, 0, 2.6], ['round 1x1', 'azure', -0.9, 0, 3.6], ['round 1x1', 'green', 5.1, 0, 0.9], ['round 1x1', 'pink', 1.1, 0, 3.7]
    ] },
    /* a chip with a price on it */
    price: { yaw: 30, pitch: 34, bricks: [
      ['custom', 'darkgreen', 0, 0, 0, { key: ' board', paint: 'gold', draw(m) { m.extrude(rounded(5, 5, 0.3), 0, 0.3); for (let i = 0; i < 6; i++) for (const [x, z, w, d] of [[0.75 + i * 0.62, 0.15, 0.3, 0.6], [0.75 + i * 0.62, 4.25, 0.3, 0.6], [0.15, 0.75 + i * 0.62, 0.6, 0.3], [4.25, 0.75 + i * 0.62, 0.6, 0.3]]) m.box(x, 0.3, z, x + w, 0.36, z + d, 1); } }],
      ['custom', 'black', 1, 0.75, 1, { key: ' die', draw(m) { m.extrude(rounded(3, 3, 0.15), 0, 0.5); } }],
      ['custom', 'yellow', 1.7, 2, 3.0, { key: ' tag', draw(m) { const p = [[0, 0.5], [0.9, 0], [4.2, 0], [4.2, 2.3], [0.9, 2.3], [0, 1.8]]; m.extrude(p, 0, 0.16); text('$', 1.45, 'black', 0.15)(m, 2.55, 0.166, 1.85); m.stroke([[0.55, 0.166, 1.15], [0.56, 0.166, 1.15]], 0.34, 'black'); } }]
    ] },
    /* JaspersCoolDirt */
    dirt: { yaw: 30, pitch: 28, bricks: [
      ['plate 6x5', 'green', 0, 0, 0], ['brick 4x3', 'brown', 1, 1, 1, { h: 2 }], ['slope 4x1', 'brown', 1, 1, 4, { h: 2 }], ['slope 3x1', 'brown', 5, 1, 1, { h: 2, turn: 1 }], ['slope 3x1', 'brown', 0, 1, 1, { h: 2, turn: 3 }], ['brick 2x2', 'cocoa', 2, 3, 1, { h: 2 }], ['slope 2x1', 'cocoa', 4, 3, 1, { h: 2, turn: 1 }], ['round 1x1', 'brown', 2.2, 5, 1.6], ['round 1x1', 'brown', 5.2, 1, 4.1], ['cheese 1x1', 'cocoa', 0, 1, 4]
    ] },
    /* one big brick, and the same brick 39 times smaller */
    squash: { yaw: 32, pitch: 28, bricks: [['brick 4x4', 'azure', 0, 0, 0, { h: 6 }], ['brick 1x1', 'azure', 5.6, 0, 3, { h: 2 }]] },
    /* one plain brick */
    first: { yaw: 32, pitch: 28, bricks: [['brick 2x2', 'grey', 0, 0, 0]] },
    /* a wall with a hole in it */
    gap: { yaw: 28, pitch: 16, bricks: [
      ['brick 2x2', 'azure', 0, 0, 0], ['brick 4x2', 'yellow', 2, 0, 0], ['brick 2x2', 'green', 6, 0, 0],
      ['brick 3x2', 'red', 0, 3, 0], ['brick 3x2', 'white', 5, 3, 0],
      ['brick 2x2', 'orange', 0, 6, 0], ['brick 4x2', 'lilac', 2, 6, 0], ['brick 2x2', 'teal', 6, 6, 0]
    ] },
    /* for the notes page */
    typewriter: { yaw: 28, pitch: 30, bricks: [
      ['custom', 'teal', 0, 0, 0, { key: ' body', draw(m) {
        const p = [[0, 0], [5.4, 0], [5.4, 0.5], [2.6, 1.5], [2.1, 2.3], [0, 2.3]], L = 7, n = p.length; m.face(p.map(([z, y]) => [0, y, z])); m.face(p.map(([z, y]) => [L, y, z]).reverse()); p.forEach((a, i) => { const b = p[(i + 1) % n]; m.face([[0, a[1], a[0]], [L, a[1], a[0]], [L, b[1], b[0]], [0, b[1], b[0]]]); });
      } }],
      ['custom', 'black', 0, 0, 0, { key: ' roller', draw(m) { m.tube([[-0.75, 2.55, 0.9], [7.75, 2.55, 0.9]], 0.52, { seg: 20 }); m.tube([[-1.05, 2.55, 0.9], [-0.7, 2.55, 0.9]], 0.36, { seg: 16 }); m.tube([[7.7, 2.55, 0.9], [8.05, 2.55, 0.9]], 0.36, { seg: 16 }); } }],
      ['custom', 'white', 0, 0, 0, { key: ' sheet', draw(m) {
        const a = [[1.3, 2.7, 1.45], [5.7, 2.7, 1.45], [5.7, 5.9, 0.35], [1.3, 5.9, 0.35]]; m.face(a); m.face(a.map(([x, y, z]) => [x, y, z - 0.06]).reverse()); const N = [0, 0.325, 0.946], at = (u, v) => [1.3 + u, 2.7 + v, 1.45 - v * 0.344 + 0.01];
        [[0.4, 3.9], [0.4, 3.4], [0.4, 3.9], [0.4, 1.7]].forEach(([u, w], i) => m.stroke([at(u, 2.7 - i * 0.55), at(w, 2.7 - i * 0.55)], 0.15, i === 0 ? 'black' : 'grey', N));
      } }],
      ['custom', 'white', 0, 0, 0, { key: ' keys', draw(m) { for (let r = 0; r < 3; r++) for (let c = 0; c < 8 - (r === 2 ? 2 : 0); c++) { const z = 3.05 + r * 0.72, y = 1.5 - (z - 2.6) * 0.357, x = 0.72 + c * 0.76 + (r === 1 ? 0.18 : r === 2 ? 0.8 : 0); m.lathe([[0.27, y - 0.1], [0.27, y + 0.22], [0, y + 0.22]], { seg: 14, cx: x, cz: z }); } } }]
    ] },
    /* the trick in the paper: five copies, or two */
    squares: { yaw: 24, pitch: 42, bricks: [
      ['tile 19x6', 'navy', 0, 0, 0, { h: 1 }],
      ...[0, 1, 2, 3, 4].map(i => ['brick 1x1', 'white', 1 + i * 1.65, 1, 2.6]),
      ['brick 1x1', 'magenta', 12.2, 1, 2.6], ['brick 2x2', 'magenta', 14.6, 1, 2.1]
    ] },
    /* it fits nowhere */
    odd: { yaw: 32, pitch: 28, bricks: [['brick 2x1', 'teal', 0, 0, 0], ['slope 1x2', 'teal', 2, 0, 0, { turn: 1 }], ['round 1x1', 'red', 0, 3, 0, { h: 2 }], ['under 1x2', 'teal', 0, -3, 0, { turn: 3 }]] }
  };
  (root.Models = root.Models || {}).minis = minis;
})(typeof globalThis !== 'undefined' ? globalThis : this);
