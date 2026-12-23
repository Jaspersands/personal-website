/* Bag 2: a pepperoni pizza, on the kind of tablecloth it deserves. */
(function (root) {
  'use strict';
  const { arc } = root.Parts, C = 9, RAD = Math.PI / 180;
  const steps = [];
  steps.push({ say: 'Four plates make a table.', bricks: [[0, 0], [9, 0], [0, 9], [9, 9]].map(([x, z]) => ['plate 9x9', 'white', x, 0, z]) });

  const cloth = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) cloth.push(['tile 2x2', i % 2 && j % 2 ? 'white' : i % 2 || j % 2 ? 'coral' : 'red', i * 2, 1, j * 2]);
  steps.push({ say: 'The tablecloth. Eighty-one tiles, no shortcuts.', bricks: cloth });
  steps.push({ say: 'A board, so the crust stays honest.', bricks: [['custom', 'sand', C, 2, C, { key: ' board', draw(m) {
    m.lathe([[0, 0], [7.95, 0], [7.95, 0.4], [0, 0.4]], { seg: 72 });
  } }]] });

  /* Each slice is built on its own little grid and then swung into place. a: the way it points, in degrees. */
  const HALF = 22.5, tilt = a => ({ rot: [0, a, 0] });
  const wedge = (r, wobble) => {
    const g = root.Parts.nextGroup(), n = 26, p = [[0, 0, 0]];
    for (let i = 0; i <= n; i++) { const t = (HALF - 45 * i / n) * RAD, R = r + (wobble ? wobble * (Math.sin(i * 0.9) + 0.6 * Math.sin(i * 0.41 + 1)) * Math.min(1, i / 3, (n - i) / 3) : 0); p.push([R * Math.cos(t), -R * Math.sin(t), i < n ? g : 0]); }
    return p;
  };
  const base = wedge(6.6), sauce = wedge(6.05), cheese = wedge(5.85, 0.13);
  const A = [-45, -90, -135, 180, 135, 90, 45, 0], name = i => 'slice' + i;
  const layer = (i, part, colour, y, o) => [part, colour, C, y, C, { ...tilt(A[i]), tag: name(i), ...o }];
  steps.push({ say: 'Dough, in eight. Clockwise is traditional.', times: 8, bricks: A.flatMap((_, i) => [layer(i, 'outline', 'crust', 3, { pts: base, studs: false, key: ' dough' })]) });
  steps.push({ say: 'The crust goes round the outside.', bricks: A.flatMap((_, i) => [layer(i, 'hoop', 'crust', 3, { R: 6.62, r: 0.78, a0: -HALF, a1: HALF, flat: true, squash: 1.1 })]) });
  steps.push({ say: 'Sauce. This is as adventurous as it gets.', bricks: A.map((_, i) => layer(i, 'outline', 'sauce', 4, { pts: sauce, studs: false, h: 0.35, key: ' sauce' })) });
  steps.push({ say: 'Cheese.', bricks: A.map((_, i) => layer(i, 'outline', 'cheese', 4.35, { pts: cheese, h: 0.8, fit: 0.34, oz: 0.5, key: ' cheese' })) });

  const spots = [[[4.75, 0.72], [2.9, -0.1]], [[4.7, -0.75], [3.1, 0.25]], [[4.95, 0.2], [3.0, 0.05]], [[4.6, 0.8], [2.8, -0.15]]];
  const pepperoni = (i, [x, z]) => {
    const t = A[i] * RAD;
    return ['custom', 'red', C + x * Math.cos(t) + z * Math.sin(t), 5.15, C - x * Math.sin(t) + z * Math.cos(t), { ...tilt(A[i] + 40 * i), tag: name(i), paint: 'coral', key: ' pepperoni', draw(m) {
      m.lathe([[0, 0], [0.9, 0], [0.98, 0.26], [0.86, 0.3], [0, 0.24]], { seg: 28 });
      for (const [a, r, s] of [[20, .5, .11], [100, .32, .08], [170, .58, .1], [250, .45, .12], [310, .6, .07]]) { const k = a * RAD, c = []; for (let j = 0; j <= 10; j++) c.push([r * Math.cos(k) + s * Math.cos(j / 10 * Math.PI * 2), 0.285, r * Math.sin(k) + s * Math.sin(j / 10 * Math.PI * 2)]); m.stroke(c, 0.09, 'coral'); }
    } }];
  };
  steps.push({ say: 'Pepperoni. Two to a slice, no arguments.', times: 16, bricks: A.flatMap((_, i) => spots[i % 4].map(s => pepperoni(i, s))) });

  const leaf = (x, z, turn, s = 1) => ['custom', 'green', x, 5.4, z, { rot: [0, turn, 0], tag: 'basil', key: ' leaf' + s, draw(m, { nextGroup }) {
    const g = nextGroup(), n = 10, top = [], w = i => 0.62 * s * Math.pow(Math.sin(Math.pow(i / n, 0.8) * Math.PI), 0.8), y = i => 0.34 + 0.3 * Math.sin(i / n * Math.PI);
    for (let i = 0; i < n; i++) { const a = i / n * 2 * s, b = (i + 1) / n * 2 * s;
      m.face([[a, y(i), 0], [a, y(i) + 0.12, w(i)], [b, y(i + 1) + 0.12, w(i + 1)], [b, y(i + 1), 0]], g); m.face([[b, y(i + 1), 0], [b, y(i + 1) + 0.12, -w(i + 1)], [a, y(i) + 0.12, -w(i)], [a, y(i), 0]], g + 0.5); }
  } }];
  steps.push({ say: 'Garnish with fresh basil.', bricks: [leaf(9.2, 9.1, 25, 1), leaf(8.9, 9.0, 150, 0.9), leaf(9.1, 9.0, 265, 0.8)] });
  steps.push({ say: 'Take the basil off again. The customer is a picky eater.', bricks: [], remove: ['basil'] });

  const out = 3.1, d = [Math.cos(-45 * RAD), -Math.sin(-45 * RAD)];
  const string = (r, side, sag) => {                    // cheese, between the cut edge of the pizza and the slice
    const t = side * (HALF + 0.3) * RAD, p = [r * Math.cos(t), r * Math.sin(t)], q = [p[0] + out, p[1] * 0.9], w = ([x, z]) => [C + x * d[0] - z * d[1], C + x * d[1] + z * d[0]];
    const a = w(p), b = w(q);
    return ['hose', 'cheese', a[0], 4.8, a[1], { tag: 'string', path: [[0, 0, 0], [(b[0] - a[0]) * 0.45, 0.3 - sag, (b[1] - a[1]) * 0.45], [b[0] - a[0], 0.95, b[1] - a[1]]], r: [0.13, 0.12, 0.11, 0.1, 0.085, 0.07, 0.06, 0.055, 0.05, 0.055, 0.06, 0.07, 0.085, 0.1, 0.11, 0.12, 0.13], bend: 8 }];
  };
  steps.push({ say: 'Pull one out. Mind the strings.', move: { slice0: [out * d[0], 1.05, out * d[1]] }, bricks: [
    ['custom', 'silver', C + out * d[0], 5.35, C + out * d[1], { rot: [0, -45, 0], paint: 'black', from: [5, 0, 5], tag: 'server', key: ' server', draw(m) {
      m.extrude([[1.6, -0.75], [6.4, -2.45], [7.2, -1.5], [7.2, 1.5], [6.4, 2.45], [1.6, 0.75]], 0, 0.16); m.tube([[7.1, 0.08, 0], [8.1, 0.3, 0], [8.6, 0.42, 0]], 0.17, { seg: 12 });
      m.tube([[8.5, 0.42, 0], [11.4, 0.62, 0]], 0.36, { seg: 16, c: 1 });
    } }],
    string(2.4, 1, 0.35), string(3.6, -1, 0.5), string(4.6, 1, 0.3), string(1.4, -1, 0.1), string(5.2, -1, 0.42)
  ] });
  steps.push({ say: 'Ketchup. (For the apples and bananas.)', bricks: [
    ['custom', 'red', 16, 2, 2, { paint: 'white', key: ' ketchup', draw(m) {
      m.lathe([[0, 0], [1.15, 0], [1.2, 0.2], [1.2, 0.75]], { seg: 32 }); m.lathe([[1.2, 0.75, 1], [1.2, 2.1, 1]], { seg: 32 }); m.lathe([[1.2, 2.1], [1.2, 2.4], [1.1, 2.9], [0.62, 3.7], [0.5, 4.2]], { seg: 32, smooth: true });
      m.lathe([[0.62, 4.2, 1], [0.62, 4.6, 1], [0.2, 5.3, 1], [0.12, 5.7, 1], [0, 5.7, 1]], { seg: 24 }); m.lathe([[0.5, 4.2, 1], [0.62, 4.2, 1]], { seg: 24 });
    } }]
  ] });

  (root.Models = root.Models || {}).pizza = { title: 'A pepperoni pizza', view: { yaw: 33, pitch: 38 }, steps };
})(typeof globalThis !== 'undefined' ? globalThis : this);
