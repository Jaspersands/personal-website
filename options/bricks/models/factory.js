/* Bag 5: the factory. Takes in ordinary bricks, puts out magic ones. */
(function (root) {
  'use strict';
  const { letters } = root.Parts, W = y => y / 0.4;
  const text = (t, size, x, y, z, colour, w) => ['custom', 'white', x, y, z, { key: ' sign ' + t, draw(m) {
    const L = letters(t, size), pad = size * 0.32, H = size * 1.62; m.box(0, 0, 0, L.width + 2 * pad, H, 0.3);
    for (const s of L.strokes) m.stroke(s.map(([a, b]) => [a + pad, b + size * 0.31, 0.304]), w || size * 0.17, colour, [0, 0, 1]);
  } }];
  const steps = [];
  steps.push({ say: 'A nice flat yard.', bricks: [['plate 10x12', 'dark', 0, 0, 0], ['plate 10x12', 'dark', 10, 0, 0], ['tile 10x5', 'road', 0, 1, 7], ['tile 10x5', 'road', 10, 1, 7], ['plate 5x7', 'green', 15, 1, 0]] });

  /* walls in running bond, two reds so the courses show */
  const c = i => ((i * 7) % 5 < 2 ? 'darkred' : 'red');
  const course = (y, z, full) => (y % 2 ? [[0, 2], [2, 4], [6, 4], [10, full ? 2 : 1]] : [[0, 4], [4, 4], [8, full ? 4 : 3]]).map(([x, w], i) => [`brick ${w}x1`, c(i + y * 3 + z), x, 1 + y * 3, z]);
  const end = (y, x) => (y % 2 ? [[1, 2], [3, 3]] : [[1, 3], [4, 2]]).map(([z, d], i) => [`brick 1x${d}`, c(i + y * 2 + x), x, 1 + y * 3, z]);
  steps.push({ say: 'Brick walls, made of bricks.', bricks: [0, 1].flatMap(y => [...course(y, 0, true), ...end(y, 0), ...course(y, 6, true), ...end(y, 11)]) });
  const pane = (x, w) => ['custom', 'glass', x, 7, 6.2, { key: ' pane' + w, paint: 'white', draw(m) {
    m.box(0, 0, 0, w, 2.4, 0.62); const f = 0.13, z = 0.62;
    for (let i = 0; i <= w; i++) m.box(Math.max(0, i - f / 2), 0, z, Math.min(w, i + f / 2), 2.4, z + 0.1, 1);
    for (const y of [0, 1.13, 2.27]) m.box(0, y, z, w, y + f, z + 0.12, 1);
  } }];
  steps.push({ say: 'Big windows, for looking busy in.', bricks: [
    pane(1, 4), pane(7, 4), ...[2, 3].flatMap(y => [...course(y, 0, true), ...end(y, 0), ...end(y, 11), ['brick 1x1', c(y), 0, 1 + y * 3, 6], ['brick 2x1', c(y + 3), 5, 1 + y * 3, 6], ['brick 1x1', c(y + 1), 11, 1 + y * 3, 6]])
  ] });
  steps.push({ say: 'White trim. It’s a respectable factory.', bricks: [['tile 6x1', 'pale', 0, 13, 6], ['tile 6x1', 'pale', 6, 13, 6], ['tile 1x6', 'pale', 11, 13, 0]] });
  const tooth = x => [
    ['slope 6x4', 'dark', x, 13, 0, { turn: 3, h: 5, flat: 0.12, lip: 0.2 }],
    ['custom', 'glass', x + 4, 13.4, 0.35, { key: ' skylight', paint: 'white', draw(m) { m.box(0, 0, 0, 0.12, 1.55, 5.3); for (let i = 0; i <= 5; i++) m.box(0.12, 0, i * 1.03, 0.2, 1.55, i * 1.03 + 0.13, 1); m.box(0.12, 0, 0, 0.22, 0.13, 5.28, 1); m.box(0.12, 1.42, 0, 0.22, 1.55, 5.28, 1); } }]
  ];
  steps.push({ say: 'A saw-tooth roof, so it looks like a factory on maps.', times: 3, bricks: [...tooth(-0.1), ...tooth(3.9), ...tooth(7.9)] });
  const stack = []; for (let i = 0; i < 9; i++) stack.push(['round 2x2', i === 6 || i === 8 ? 'white' : 'red', 13, 4 + i * 3, 2, { h: 3 }]);
  steps.push({ say: 'Chimney.', bricks: [['brick 4x4', 'darkred', 12, 1, 1], ...stack, ['custom', 'black', 14, 31, 3, { key: ' cap', draw(m) { m.lathe([[0.62, 0], [1.16, 0], [1.16, 0.35], [0.8, 0.35], [0.8, 0.2], [0, 0.2]], { seg: 32 }); } }]] });

  /* the line: a belt from the shed on the left to the crate on the right */
  const belt = ['custom', 'black', 3, 2, 8.2, { key: ' belt', paint: 'silver', draw(m, { nextGroup }) {
    const g = nextGroup(), L = 11.4, r = 0.42, y = 1.1, p = [], n = 9, d = 2.2;
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p.push([L + r * Math.cos(a), y + r * Math.sin(a), g]); }
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI; p.push([r * Math.cos(a), y + r * Math.sin(a), g]); }
    m.face(p.map(([x, y]) => [x, y, d])); m.face(p.map(([x, y]) => [x, y, 0]).reverse());
    p.forEach((a, i) => { const b = p[(i + 1) % p.length], flat = i === n || i === 2 * n + 1; m.face([[a[0], a[1], d], [a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], d]], flat ? 0 : g); });
    for (let i = 0; i < 9; i++) m.tube([[0.35 + i * 1.34, y, d], [0.35 + i * 1.34, y, d + 0.12]], 0.25, { seg: 14, c: 1 });
    for (const x of [1.2, 5.7, 10.2]) { m.box(x - 0.18, 0, 0.1, x + 0.18, y - 0.3, 0.4, 1); m.box(x - 0.18, 0, d - 0.4, x + 0.18, y - 0.3, d - 0.1, 1); }
  } }];
  steps.push({ say: 'The line. Black belt, nine rollers.', bricks: [belt] });
  steps.push({ say: 'A shed. Bricks come out of it, and that’s all anyone knows.', bricks: [
    ['brick 4x1', 'yellow', 0, 2, 7, { h: 8 }], ['brick 4x1', 'yellow', 0, 2, 10.4, { h: 8 }], ['brick 1x2', 'yellow', 0, 2, 8, { h: 8 }], ['brick 1x1', 'yellow', 0, 2, 9.7, { h: 8 }],
    ['custom', 'black', 3.55, 2.2, 8, { key: ' mouth', draw(m) { m.box(0, 0, 0, 0.1, 3.0, 2.4); } }], ['tile 4x5', 'dark', 0, 10, 6.9], ['round 1x1', 'lamp', 3, 11, 7, { h: 2 }]
  ] });
  steps.push({ say: 'A sign with a number on it. Hold that thought.', bricks: [text('143', 1.3, 4.35, 14, 6.35, 'black', 0.24)] });
  const SPOTS = [0, 1, 2, 3, 4].map(i => 4.6 + i * 2.05);
  const magic = (x, i) => ['brick 1x1', 'magenta', x, W(0.8 + 1.1 + 0.42), 8.8, { tag: 'magic ' + i }];
  steps.push({ say: 'Magic bricks, one at a time.', bricks: SPOTS.map(magic) });
  steps.push({ say: 'And a crate to catch them.', bricks: [
    ['custom', 'nougat', 15.2, 2, 7.6, { key: ' crate', draw(m) {
      const w = 3.6, d = 3.4, h = 1.5, t = 0.22; m.box(0, 0, 0, w, 0.15, d);
      for (const y of [0.1, 0.62, 1.14]) { m.box(0, y, d - t, w, y + 0.4, d); m.box(0, y, 0, w, y + 0.4, t); m.box(w - t, y, t, w, y + 0.4, d - t); m.box(0, y, t, t, y + 0.4, d - t); }
      for (const [x, z] of [[0, d], [w - 0.4, d]]) m.box(x, 0, z, x + 0.4, h + 0.08, z + 0.1);
    } }],
    ...[[15.9, 0, 8.0, 8, 0], [17.2, 0, 8.1, -14, 0], [16.1, 0, 9.3, -10, 0], [17.3, 0, 9.4, 20, 0], [16.5, 1.05, 8.5, 35, 12]].map(([x, y, z, a, t], i) => ['brick 1x1', 'magenta', x, W(0.95 + y), z, { rot: [t, a, t], tag: 'made', at: i }]).map(b => { delete b[5].at; return b; }),
    ['ball 2', 'white', 14.2, W(13.0), 3, { tag: 'smoke', squash: 0.92 }], ['ball 2.8', 'white', 15.6, W(14.2), 2.8, { tag: 'smoke', squash: 0.9 }], ['ball 3.4', 'white', 17.8, W(14.7), 2.6, { tag: 'smoke', squash: 0.85 }]
  ] });
  (root.Models = root.Models || {}).factory = { title: 'The factory', view: { yaw: 28, pitch: 26 }, steps, belt: { y: 0.8 + 1.1 + 0.42, z: 8.8, x0: 3, x1: 14.6 } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
