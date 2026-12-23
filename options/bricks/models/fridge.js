/* Bag 4: the golden fridge. A dilution refrigerator hangs from its frame, so this one is built from the top down. */
(function (root) {
  'use strict';
  const RAD = Math.PI / 180, up = [0, -5, 0], X = 7, Z = 4;   // the middle of everything
  const W = y => y / 0.4;
  const disc = (y, r, colour = 'gold', h = 0.34, bolts = Math.round(r * 5)) => ['custom', colour, X, W(y), Z, { from: up, key: ` stage ${r} ${h}`, draw(m) {
    m.lathe([[0, 0], [r, 0], [r, h], [0, h]], { seg: 64 });
    for (let i = 0; i < bolts; i++) { const a = (i + 0.5) / bolts * Math.PI * 2; m.lathe([[0.1, h], [0.1, h + 0.09], [0, h + 0.09]], { seg: 8, cx: (r - 0.24) * Math.cos(a), cz: (r - 0.24) * Math.sin(a) }); }
    for (let i = 0; i < 5; i++) { const a = (i * 72 + 20) * RAD, c = []; for (let j = 0; j <= 14; j++) c.push([r * 0.62 * Math.cos(a) + 0.2 * Math.cos(j / 14 * 6.2832), h + 0.004, r * 0.62 * Math.sin(a) + 0.2 * Math.sin(j / 14 * 6.2832)]); m.stroke(c, 0.07, 'cocoa'); }
  } }];
  const post = (r, deg, y0, y1, colour = 'silver', t = 0.09) => ['bar', colour, X + r * Math.cos(deg * RAD), W(y0), Z - r * Math.sin(deg * RAD), { to: [0, y1 - y0, 0], r: t, seg: 10, from: up }];
  const posts = (r, y0, y1, n, off, c, t) => Array.from({ length: n }, (_, i) => post(r, off + i * 360 / n, y0, y1, c, t));
  const can = (x, z, y0, y1, r, colour) => ['custom', colour, X + x, W(y0), Z + z, { from: up, key: ` can ${r} ${(y1 - y0).toFixed(2)}`, draw(m) { m.lathe([[0, 0], [r, 0], [r, y1 - y0], [0, y1 - y0]], { seg: r > 0.6 ? 32 : 20 }); } }];
  /* a bundle of cables with the slack loop every real one has */
  const loom = (deg, r0, r1, y0, y1, n, colour, s = 1) => Array.from({ length: n }, (_, i) => {
    const a = (deg + (i - (n - 1) / 2) * 5.5) * RAD, h = y1 - y0, P = (r, y) => [r * Math.cos(a), y, -r * Math.sin(a)], o = P(r0, y0);
    const path = [P(r0, y0), P(r0 + 0.05, y0 + h * 0.2), P(r1 + 0.55 * s, y0 + h * 0.36), P(r1 + 0.62 * s, y0 + h * 0.6), P(r0 - 0.05, y0 + h * 0.66), P(r0 - 0.1, y0 + h * 0.44), P(r1 + 0.1, y0 + h * 0.4), P(r1, y0 + h * 0.8), P(r1, y1)].map(p => p.map((v, k) => v - o[k]));
    return ['hose', colour, X + o[0], W(o[1]), Z + o[2], { path, r: 0.055, bend: 6, seg: 7, from: up, kind: colour + ' cable' }];
  });
  // heights of the five stages, top to bottom, and how wide each one is
  const Y = [15.6, 13.2, 10.5, 8.3, 6.5, 4.8], R = [4.0, 3.55, 3.15, 2.75, 2.4, 2.05];

  const steps = [
    { say: 'Two feet. It hangs, so it needs something to hang from.', bricks: [
      ['brick 2x7', 'white', 0, 0, 0.5, { h: 2 }], ['brick 2x7', 'white', 12, 0, 0.5, { h: 2 }], ['slope 2x2', 'white', 0, 0, 7.5, { h: 2 }], ['slope 2x2', 'white', 12, 0, 7.5, { h: 2 }]
    ] },
    { say: 'Two legs, taller than you think.', bricks: [0, 1, 2, 3].flatMap(i => [['brick 2x2', i % 2 ? 'pale' : 'white', 0, 2 + i * 9, 3, { h: 9 }], ['brick 2x2', i % 2 ? 'pale' : 'white', 12, 2 + i * 9, 3, { h: 9 }]]) },
    { say: 'A beam across the top.', bricks: [['brick 7x4', 'white', 0, 38, 2, { h: 3 }], ['brick 7x4', 'white', 7, 38, 2, { h: 3 }], ['tile 4x4', 'pale', 5, 41, 2]] },
    { say: 'Pump, pipe, one red button. Do not press the button.', bricks: [
      ['round 2x2', 'dark', 6, 42, 3, { h: 3 }], ['round 2x2', 'silver', 6, 45, 3, { h: 2 }], ['round 1x1', 'dark', 3, 41, 3, { h: 3 }], ['round 1x1', 'dark', 11, 41, 3, { h: 3 }], ['round 1x1', 'red', 11, 41, 4, { h: 2, tag: 'button' }],
      ['hose', 'dark', 6.4, 44, 4, { path: [[0, 0, 0], [-1.2, 0.2, 0], [-2.4, 0.6, -0.3], [-2.9, -0.2, -0.5]], r: 0.16 }]
    ] },
    { say: 'From here on, everything clicks in from below. First stage.', from: up, bricks: [...posts(3.1, Y[1] + 0.3, 15.2, 4, 45, 'silver', 0.12), can(-0.9, 0.2, Y[1], 15.2, 0.62, 'silver'), can(1.0, -0.4, Y[1], 15.2, 0.4, 'white'), disc(Y[1], R[1])] },
    { say: 'Second stage. Colder.', from: up, bricks: [...posts(2.7, Y[2] + 0.3, Y[1], 4, 0, 'silver', 0.12), can(-0.9, 0.2, Y[2], Y[1], 0.5, 'silver'), can(1.0, -0.4, Y[2], Y[1], 0.3, 'white'), disc(Y[2], R[2])] },
    { say: 'Third. Much colder.', from: up, bricks: [...posts(2.35, Y[3] + 0.3, Y[2], 4, 45, 'brass', 0.1), can(0.1, 0, Y[3] + 0.3, Y[2] - 0.5, 0.85, 'gold'), disc(Y[3], R[3])] },
    { say: 'Fourth. Stop asking how cold.', from: up, bricks: [...posts(2.0, Y[4] + 0.3, Y[3], 4, 0, 'brass', 0.1), ...[0, 1, 2, 3].map(i => can(-0.2, 0.1, Y[4] + 0.42 + i * 0.32, Y[4] + 0.6 + i * 0.32, 0.8, i % 2 ? 'silver' : 'copper')), disc(Y[4], R[4])] },
    { say: 'Last stage. Still not telling you.', from: up, bricks: [...posts(1.7, Y[5] + 0.3, Y[4], 4, 45, 'brass', 0.1), can(0.1, 0, Y[5] + 0.3, Y[4] - 0.25, 0.6, 'silver'), disc(Y[5], R[5])] },
    { say: 'Cables. Each one gets a loop, for slack.', from: up, bricks: [
      ...loom(-60, 2.9, 3.2, Y[2] + 0.3, Y[1], 5, 'copper'), ...loom(-10, 2.7, 3.1, Y[2] + 0.3, Y[1], 4, 'gold'),
      ...loom(-75, 2.3, 2.6, Y[3] + 0.3, Y[2], 5, 'copper', 0.8), ...loom(-20, 2.2, 2.5, Y[3] + 0.3, Y[2], 4, 'gold', 0.8),
      ...loom(-60, 2.0, 2.3, Y[4] + 0.3, Y[3], 4, 'copper', 0.6), ...loom(-5, 1.9, 2.2, Y[4] + 0.3, Y[3], 4, 'gold', 0.6), ...loom(-80, 1.6, 1.9, Y[5] + 0.3, Y[4], 4, 'copper', 0.5), ...loom(-25, 1.6, 1.8, Y[5] + 0.3, Y[4], 3, 'gold', 0.5)
    ] },
    { say: 'One chip. All of the above is for this.', from: up, bricks: [
      ...posts(0.8, 3.5, Y[5], 4, 45, 'gold', 0.1), can(0, 0, 3.1, 3.5, 1.15, 'copper'),
      ['custom', 'darkgreen', X - 0.8, W(1.3), Z + 0.2, { from: up, paint: 'gold', key: ' chip', draw(m) {
        m.box(0, 0, 0, 1.6, 1.85, 0.14); m.box(0.35, 0.45, 0.14, 1.25, 1.35, 0.2, 1);
        const e = 0.205; for (const [a, b, c, d] of [[.06, .2, .35, .55], [.06, .6, .35, .75], [.06, 1.0, .35, .95], [.06, 1.4, .35, 1.15], [1.54, .2, 1.25, .55], [1.54, .6, 1.25, .75], [1.54, 1.0, 1.25, .95], [1.54, 1.4, 1.25, 1.15]]) m.stroke([[a, b, e - .06], [c, d, e - .06]], 0.05, 'gold', [0, 0, 1]);
      } }],
      ['custom', 'sky', X - 0.24, W(1.96), Z + 0.4, { from: up, key: ' die', draw(m) { m.box(0, 0, 0, 0.48, 0.48, 0.1); m.stroke([[0.12, 0.24, 0.105], [0.36, 0.24, 0.105]], 0.05, 'navy', [0, 0, 1]); m.stroke([[0.24, 0.12, 0.105], [0.24, 0.36, 0.105]], 0.05, 'navy', [0, 0, 1]); } }]
    ] }
  ];
  (root.Models = root.Models || {}).fridge = { title: 'The golden fridge', view: { yaw: 24, pitch: 20 }, steps };
})(typeof globalThis !== 'undefined' ? globalThis : this);
