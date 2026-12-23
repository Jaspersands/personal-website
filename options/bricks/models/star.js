/* Bag 6: the star. A ring of p pegs and one long piece of string.
   Count round in steps of θ and the string visits the same pegs in a different order. */
(function (root) {
  'use strict';
  const { letters } = root.Parts, R = 5.1, YAW = 20;
  const turn = (i, p) => i / p * Math.PI * 2 - YAW * Math.PI / 180;                 // peg 0 at the back as you look at it, then clockwise
  const spot = (i, p) => { const a = turn(i, p); return [R * Math.sin(a), -R * Math.cos(a)]; };

  const rim = (r0, r1, y, colour, a0, a1, h = 1, o) => ['sector', colour, 0, y, 0, { r0, r1, a0, a1, h, ...o }];
  const peg = (i, p) => { const [x, z] = spot(i, p); return ['custom', i ? 'yellow' : 'red', x, 3, z, { tag: 'peg ' + i, key: ' star peg', draw(m) {
    m.lathe([[0, 0], [0.52, 0], [0.52, 0.3], [0.3, 0.3]], { seg: 24 }); m.lathe([[0.3, 0.3], [0.3, 0.9], [0.44, 0.96], [0.44, 1.14], [0, 1.14]], { seg: 22 });
  } }]; };
  const number = (i, p) => { const a = turn(i, p), r = R + 1.3 + 0.5 * Math.max(0, Math.cos(i / p * Math.PI * 2)), t = letters(String(i), 0.8), wide = i > 9 ? Math.max(0, Math.cos(i / p * Math.PI * 2)) * 0.62 : 0, x = r * Math.sin(a) - wide * Math.cos(YAW * Math.PI / 180), z = -r * Math.cos(a) + wide * Math.sin(YAW * Math.PI / 180); return ['custom', 'white', x, 3, z, { rot: [0, YAW, 0], tag: 'number ' + i, key: ' num' + i, draw(m) {
    for (const s of t.strokes) m.stroke(s.map(([u, v]) => [u - t.width / 2, 0.006, 0.4 - v]), 0.15, 'navy');
    m.face([[-0.01, 0, 0.01], [0.01, 0, 0.01], [0.01, 0, -0.01], [-0.01, 0, -0.01]], 0, 0, null, true);
  } }]; };
  /* One long string, a piece at a time: from peg to peg in the order you count them. */
  const COLOURS = ['magenta', 'red', 'magenta', 'purple', 'teal', 'orange', 'blue'];
  const string = (n, p, step) => {                      // the n-th stretch joins peg n·step to peg (n+1)·step
    const [ax, az] = spot(n * step % p, p), [bx, bz] = spot((n + 1) * step % p, p), L = Math.hypot(bx - ax, bz - az), y = 0.42 + 0.05 * (n % 9);
    return ['custom', COLOURS[Math.min(step, p - step) % COLOURS.length], ax, 3, az, { rot: [0, -Math.atan2(bz - az, bx - ax) * 180 / Math.PI, 0], tag: 'string', kind: 'string', key: ` string ${L.toFixed(3)} ${y.toFixed(3)}`, draw(m) { m.tube([[0, y, 0], [L, y, 0]], 0.13, { seg: 10 }); } }];
  };
  const strings = (p, step) => Array.from({ length: p }, (_, n) => string(n, p, step));

  const base = () => [0, 90, 180, 270].map(a => rim(0, 7.75, 0, 'navy', a, a + 90, 2, { kind: 'quarter' }));
  const top = () => [45, 135, 225, 315].map(a => rim(0, 7.45, 2, 'white', a, a + 90, 1, { kind: 'quarter' }));
  const P = 11;
  const steps = [
    { say: 'Four quarters make the base.', bricks: base() },
    { say: 'Four more on top, turned so the joins overlap.', bricks: top() },
    { say: 'Eleven pegs. Eleven because it is prime.', times: 11, bricks: Array.from({ length: P }, (_, i) => peg(i, P)) },
    { say: 'Numbered from zero.', all: true, bricks: Array.from({ length: P }, (_, i) => number(i, P)) },
    { say: 'String. Count in ones and join them up.', bricks: strings(P, 1).map(tagged(1)) },
    { say: 'Count in twos: the same pegs in a different order.', remove: ['string 1'], bricks: strings(P, 2).map(tagged(2)) },
    { say: 'In threes. Still every peg, once.', remove: ['string 2'], bricks: strings(P, 3).map(tagged(3)) },
    { say: 'In fours. The paper leans on this: a new order, but nothing gets lost.', remove: ['string 3'], bricks: strings(P, 4).map(tagged(4)) }
  ];
  function tagged(k) { return b => { b[5].tag = 'string ' + k; return b; }; }
  (root.Models = root.Models || {}).star = { title: 'The star', view: { yaw: YAW, pitch: 52 }, steps, spot, peg, number, string, strings, base, top, R };
})(typeof globalThis !== 'undefined' ? globalThis : this);
