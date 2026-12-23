/* Bag 1: the touring bike.
   A brick is [piece, colour, x, y, z, options]. x and z count studs, y counts plates (three plates to a brick).
   Things that do not sit on the grid, like a frame, are placed by hand with W() turning studs of height into plates. */
(function (root) {
  'use strict';
  const W = y => y / 0.4;
  const HUB = [4.6, 4.05, 6.5];                         // rear axle: everything on the bike is measured from here
  const at = (x, y, z = 0) => [HUB[0] + x, W(HUB[1] + y), HUB[2] + z];
  const bar = (colour, a, b, r, o) => ['bar', colour, ...at(...a), { to: [b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0)], r, ...o }];

  // the frame, in studs, measured off a real touring bike with 700c wheels
  const BB = [4.05, -0.6], FRONT = [9.75, 0], SEAT = [2.62, 4.1], CROWN = [8.3, 3.4], HEAD = [7.86, 4.72];
  const bothSides = f => [f(1), f(-1)];
  const pine = (x, z, s = 1) => [
    ['round 1x1', 'brown', x, 2, z, { h: 2 }],
    ['cone 1x1', 'darkgreen', x, 4, z, { h: 4 * s, r: 1.35 * s, top: 0.6 * s, stud: false }],
    ['cone 1x1', 'darkgreen', x, 4 + 3.6 * s, z, { h: 3.6 * s, r: 1.08 * s, top: 0.42 * s, stud: false }],
    ['cone 1x1', 'darkgreen', x, 4 + 6.8 * s, z, { h: 4.4 * s, r: 0.78 * s, top: 0.05, stud: false }]
  ];
  // one pannier: a box, a rolled-over lid, a reflector
  const bag = (x, y, z, w, h, side) => [
    [`tile ${w}x1`, 'blue', ...at(x, y, side > 0 ? z : -z - 1), { h: h }],
    ['custom', 'navy', ...at(x, y + h * 0.4, side > 0 ? z : -z - 1), {
      key: ` lid${w}`, draw(m, { nextGroup }) {
        const g = nextGroup(), p = [[-0.06, 0], [-0.06, 0.18]], n = 8;
        for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI; p.push([0.5 + 0.56 * Math.cos(a), 0.2 + 0.4 * Math.sin(a)]); }
        p.push([1.06, 0]);
        const N = p.length;
        m.face(p.map(([q, y]) => [w, y, q]), 0); m.face(p.map(([q, y]) => [0, y, q]).reverse(), 0);
        for (let i = 0; i < N; i++) { const a = p[(i + 1) % N], b = p[i]; m.face([[0, a[1], a[0]], [w, a[1], a[0]], [w, b[1], b[0]], [0, b[1], b[0]]], i >= 2 && i < 2 + n ? g : 0); }
      }
    }]
  ];
  const reflector = (x, y, z) => ['custom', 'white', ...at(x, y, z), {
    key: ' reflector', draw(m) {
      const e = [[0, 0], [0.9, 0], [0.45, 0.78]], d = 0.12;
      m.face(e.map(([a, b]) => [a, b, d])); e.forEach((a, i) => { const b = e[(i + 1) % 3]; m.face([[a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], d], [a[0], a[1], d]]); });
    }
  }];

  const steps = [
    { say: 'Start with the road. There is a lot of it.', bricks: [
      ['plate 10x11', 'dark', 0, 0, 0], ['plate 10x11', 'dark', 10, 0, 0]
    ] },
    { say: 'Tarmac in the middle, grass at the edges.', bricks: [
      ['plate 10x3', 'green', 0, 1, 0], ['plate 10x3', 'green', 10, 1, 0],
      ['tile 5x7', 'road', 0, 1, 3], ['tile 5x7', 'road', 5, 1, 3], ['tile 5x7', 'road', 10, 1, 3], ['tile 5x7', 'road', 15, 1, 3],
      ['plate 10x1', 'green', 0, 1, 10], ['plate 10x1', 'green', 10, 1, 10]
    ] }
  ];
  const Y = 2;                                          // top of the road, in plates
  steps.push({ say: 'Paint. Stay to the right of the yellow line.', bricks: [
    ...[0.4, 4.4, 8.4, 12.4, 16.4].map(x => ['tile 3x1', 'yellow', x, Y, 3.4, { h: 0.12, key: ' paint3' }]).map(b => ['custom', 'yellow', b[2], Y, 3.5, { key: ' dash', tag: 'dash', draw(m) { m.box(0, 0, 0, 3, 0.05, 0.35); } }]),
    ['custom', 'white', 0, Y, 9.1, { key: ' edge', draw(m) { m.box(0, 0, 0, 10, 0.05, 0.35); } }], ['custom', 'white', 10, Y, 9.1, { key: ' edge', draw(m) { m.box(0, 0, 0, 10, 0.05, 0.35); } }],
    ['round 1x1', 'pink', 8, 2, 10], ['round 1x1', 'yellow', 14, 2, 10], ['round 1x1', 'white', 17, 2, 10]
  ] });
  steps.push({ say: 'Two trees and a milestone.', bricks: [
    ...pine(17.6, 0.9, 1.15), ...pine(14.8, 0.6, 0.85),
    ['custom', 'white', 0.9, Y, 10.1, { key: ' milestone', draw(m, { nextGroup }) {
      const g = nextGroup(), w = 3.3, h = 1.25, p = [[0, 0], [w, 0], [w, h]], n = 14, d = 0.75;
      for (let i = 1; i <= n; i++) { const a = i / n * Math.PI; p.push([w / 2 + w / 2 * Math.cos(a), h + 0.7 * Math.sin(a)]); }
      m.face(p.map(([x, y]) => [x, y, d])); m.face(p.map(([x, y]) => [x, y, 0]).reverse());
      p.forEach((a, i) => { const b = p[(i + 1) % p.length]; m.face([[a[0], a[1], d], [a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], d]], i >= 2 && i < 2 + n ? g : 0); });
      const t = root.Parts.letters('6,200', 0.78); for (const s of t.strokes) m.stroke(s.map(([x, y]) => [w / 2 - t.width / 2 + x, y + 0.55, d + 0.005]), 0.13, 'black', [0, 0, 1]);
    } }]
  ] });

  const wheel = x => [['tyre 6.5', 'black', ...at(x, 0), { r: 0.3, from: [-9, 0, 0] }], ['rim 5.4', 'silver', ...at(x, 0), { spokes: 16, from: [-9, 0, 0], tag: 'wheel' }]];
  steps.push({ say: 'Two wheels. They roll in from the left.', from: [-9, 0, 0], bricks: [...wheel(0), ...wheel(FRONT[0])] });

  const F = 'red';
  steps.push({ say: 'The front triangle.', bricks: [
    bar(F, BB, SEAT, 0.19), bar(F, [2.66, 3.95], [7.95, 4.35], 0.19), bar(F, BB, [8.12, 3.85], 0.22),
    bar(F, CROWN, HEAD, 0.29), ['custom', 'dark', ...at(BB[0], BB[1]), { key: ' bb', draw(m) { m.tube([[0, 0, -0.45], [0, 0, 0.45]], 0.34, { seg: 18 }); } }]
  ] });
  steps.push({ say: 'Now the bits that go round the wheels.', bricks: [
    ...bothSides(s => bar(F, [BB[0], BB[1], 0.32 * s], [0, 0, 0.48 * s], 0.13, { kind: 'chain stay' })), ...bothSides(s => bar(F, [2.6, 3.8, 0.2 * s], [0, 0, 0.48 * s], 0.12, { kind: 'seat stay' })),
    ...bothSides(s => ['hose', F, ...at(CROWN[0], CROWN[1], 0.1 * s), { path: [[0, 0, 0], [0.18, -0.35, 0.3 * s], [0.75, -1.9, 0.38 * s], [FRONT[0] - CROWN[0], FRONT[1] - CROWN[1], 0.38 * s]], r: 0.14, kind: 'fork' }]),
    bar('dark', [BB[0] - 0.4, BB[1], -0.5], [BB[0] - 1.6, -3.22, -2.1], 0.1)
  ] });
  steps.push({ say: 'Somewhere to sit, something to hold, something to push.', bricks: [
    bar('silver', SEAT, [2.27, 5.35], 0.13),
    ['custom', 'cocoa', ...at(1.0, 5.35), { key: ' saddle', draw(m, { nextGroup }) {
      const g = nextGroup(), k = [[0, 0.72], [0.35, 0.78], [0.9, 0.6], [1.5, 0.3], [2.1, 0.2], [2.6, 0.16]], top = i => 0.42 - 0.1 * Math.sin(k[i][0] * 1.3);
      for (let i = 0; i < k.length - 1; i++) { const [x0, w0] = k[i], [x1, w1] = k[i + 1], a = top(i), b = top(i + 1);
        m.face([[x0, a, w0], [x1, b, w1], [x1, b, -w1], [x0, a, -w0]], g);
        m.face([[x0, 0.1, w0], [x1, 0.1, w1], [x1, b, w1], [x0, a, w0]], g + 0.1); m.face([[x1, 0.1, -w1], [x0, 0.1, -w0], [x0, a, -w0], [x1, b, -w1]], g + 0.2); }
      m.face([[0, 0.1, -0.72], [0, 0.1, 0.72], [0, top(0), 0.72], [0, top(0), -0.72]]); const l = k.length - 1; m.face([[k[l][0], 0.1, k[l][1]], [k[l][0], 0.1, -k[l][1]], [k[l][0], top(l), -k[l][1]], [k[l][0], top(l), k[l][1]]]);
    } }],
    ['hose', 'silver', ...at(HEAD[0], HEAD[1]), { path: [[0, 0, 0], [-0.12, 0.42, 0], [0.3, 0.75, 0], [0.85, 0.85, 0]], r: 0.14 }],
    ['hose', 'black', ...at(HEAD[0] + 0.85, HEAD[1] + 0.85), { path: [[0.2, -1.4, 1.6], [0.85, -1.3, 1.6], [1.08, -0.72, 1.6], [0.8, -0.1, 1.6], [0.2, 0.03, 1.5], [0, 0, 1.05], [0, 0, 0], [0, 0, -1.05], [0.2, 0.03, -1.5], [0.8, -0.1, -1.6], [1.08, -0.72, -1.6], [0.85, -1.3, -1.6], [0.2, -1.4, -1.6]], r: 0.15, bend: 5 }],
    ...bothSides(s => ['hose', 'dark', ...at(HEAD[0] + 1.62, HEAD[1] + 0.8, 1.6 * s), { path: [[0, 0, 0], [0.38, 0.14, 0], [0.52, 0.42, 0]], r: 0.17 }]), ...bothSides(s => bar('silver', [HEAD[0] + 2.02, HEAD[1] + 0.9, 1.6 * s], [HEAD[0] + 2.1, HEAD[1] - 0.2, 1.6 * s], 0.06)),
    ['gear 2.1', 'dark', ...at(BB[0], BB[1], 0.6), { teeth: 18, tag: 'crank' }], ['gear 1.1', 'dark', ...at(0, 0, 0.6), { teeth: 11, tag: 'cog' }],
    bar('black', [BB[0] - 0.1, BB[1] + 1.02, 0.6], [0, 0.55, 0.6], 0.05), bar('black', [BB[0] - 0.1, BB[1] - 1.02, 0.6], [0, -0.55, 0.6], 0.05),
    bar('silver', [BB[0], BB[1], 0.8], [BB[0] + 1.35, BB[1] - 0.85, 0.85], 0.12, { tag: 'crank', kind: 'crank arm' }), bar('silver', [BB[0], BB[1], -0.6], [BB[0] - 1.35, BB[1] + 0.85, -0.65], 0.12, { tag: 'crank', kind: 'crank arm' }),
    ['tile 1x1', 'black', ...at(BB[0] + 0.85, BB[1] - 1.02, 0.95), { h: 0.7, tag: 'pedal' }], ['tile 1x1', 'black', ...at(BB[0] - 1.85, BB[1] + 0.72, -1.75), { h: 0.7, tag: 'pedal' }]
  ] });
  steps.push({ say: 'A rack, and four bags. Everything you own goes in these.', bricks: [
    ...bothSides(s => bar('dark', [0.1, 0.1, 0.62 * s], [0.2, 3.7, 0.62 * s], 0.08)), ...bothSides(s => bar('dark', [0.1, 0.1, 0.62 * s], [-1.6, 3.7, 0.62 * s], 0.08)),
    ['tile 4x2', 'dark', ...at(-2.1, 3.66, -1), { h: 0.6 }],
    ...bag(-2, 0.1, 0.72, 3, 8.2, -1), ...bag(-2, 0.1, 0.72, 3, 8.2, 1), reflector(-1.55, 0.55, 1.72),
    ...bag(8.7, -1.35, 0.6, 2, 6, -1), ...bag(8.7, -1.35, 0.6, 2, 6, 1), reflector(9.25, -0.95, 1.6)
  ] });
  steps.push({ say: 'Tent, water, rain jacket. Strap it all down.', bricks: [
    ['custom', 'silver', ...at(-1.05, 4.55), { paint: 'black', key: ' tent', draw(m) {
      m.tube([[0, 0, -1.9], [0, 0, 1.9]], 0.66, { seg: 26 }); for (const z of [-1.1, 1.1]) m.tube([[0, 0, z - 0.14], [0, 0, z + 0.14]], 0.7, { seg: 26, c: 1 });
      const s = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * 12, r = 0.08 + i / 30 * 0.46; s.push([r * Math.cos(a), r * Math.sin(a), 1.91]); } m.stroke(s, 0.05, 'dark', [0, 0, 1]);
    } }],
    ['tile 2x2', 'neon', ...at(-0.35, 3.9, -1), { h: 1.4 }], ['curve 2x1', 'orange', ...at(-0.35, 4.46, 0), { h: 2.4 }], ['curve 2x1', 'orange', ...at(-0.35, 4.46, -1), { h: 2.4, turn: 2 }],
    ['custom', 'sky', ...at(5.35, 1.0), { rot: [0, 0, -44], paint: 'white', key: ' bottle', draw(m) { m.lathe([[0, 0], [0.4, 0], [0.4, 1.35], [0.24, 1.6]], { seg: 20 }); m.lathe([[0.24, 1.6, 1], [0.24, 1.85, 1], [0, 1.85, 1]], { seg: 20 }); } }]
  ] });
  steps.push({ say: 'One bagel. It is structural.', bricks: [
    ['hoop', 'crust', ...at(-1.02, 5.2, 0.1), { R: 0.46, r: 0.24, squash: 0.85, rot: [38, 20, 0] }]
  ] });

  (root.Models = root.Models || {}).bike = { title: 'The touring bike', view: { yaw: 24, pitch: 24 }, steps, hub: HUB, bb: [HUB[0] + BB[0], HUB[1] + BB[1], HUB[2]] };
})(typeof globalThis !== 'undefined' ? globalThis : this);
