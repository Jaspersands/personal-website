/* Bag 7: a very good duck. */
(function (root) {
  'use strict';
  const { rounded, arc } = root.Parts, W = y => y / 0.4, Y = 'yellow';
  const pond = rounded(16, 13, 4.2, 0, 0, 10);
  const quarter = (a, b) => {                           // one quarter of the pond
    const w = 8, d = 6.5, r = 4.2, x0 = a ? 8 : 0, z0 = b ? 6.5 : 0;
    return rounded(w, d, [!a && !b ? r : 0, a && !b ? r : 0, a && b ? r : 0, !a && b ? r : 0], x0, z0, 10);
  };
  const steps = [];
  steps.push({ say: 'First, a pond. A duck without a pond is just a bird.', bricks: [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => ['outline', 'azure', 0, 0, 0, { pts: quarter(a, b), h: 2, fit: 0.32, key: ` pond ${a}${b}` }]) });

  /* the duck sits with its middle at BX,BZ and looks towards +x */
  const BX = 7.4, BZ = 6.5, y0 = 0.8;
  const ring = (rx, rz, colour) => ['custom', colour, BX, 2, BZ, { key: ` ripple ${rx}`, draw(m, { nextGroup }) {
    const n = 48, g = nextGroup(), g2 = nextGroup(), h = 0.4, t = 0.55, P = (a, k) => [(rx + k) * Math.cos(a), (rz + k) * Math.sin(a)];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283185, b = ((i + 1) % n) / n * 6.283185, A = P(a, t), B = P(b, t), C = P(a, 0), D = P(b, 0);
      m.face([[B[0], h, B[1]], [A[0], h, A[1]], [C[0], h, C[1]], [D[0], h, D[1]]], 0); m.face([[B[0], 0, B[1]], [A[0], 0, A[1]], [A[0], h, A[1]], [B[0], h, B[1]]], g); m.face([[C[0], 0, C[1]], [D[0], 0, D[1]], [D[0], h, D[1]], [C[0], h, C[1]]], g2); }
  } }];
  const pad = (x, z, r, a) => ['sector', 'green', x, 2, z, { r0: 0, r1: r, a0: a, a1: a + 318, h: 1 }];
  steps.push({ say: 'Ripples, and somewhere for a frog to sit.', bricks: [ring(5.7, 4.5, 'foam'), ring(4.55, 3.35, 'water'), pad(2.2, 11.2, 1.25, 30), pad(4.7, 11.9, 0.8, 200), ['round 1x1', 'pink', 1.7, 3, 10.7]] });

  /* rounded lumps, in quarters: rx along x, rz along z, from y0 up by h; k > 1 is boxier than an egg */
  const lump = (id, x, y, z, rx, rz, h, q, { colour = Y, k = 1, down = false, tag = 'duck', from } = {}) => ['custom', colour, x, W(y), z, { tag, from, key: ` lump ${id} ${q} ${down}`, draw(m, { nextGroup }) {
    const n = 12, v = 10, g = nextGroup(), sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1, RX = Array.isArray(rx) ? rx[sx > 0 ? 0 : 1] : rx;
    const S = t => Math.pow(Math.max(0, Math.sin(t)), 1 / k), C = t => Math.pow(Math.max(0, Math.cos(t)), 1 / k);
    const P = (i, j) => { const a = i / n * Math.PI / 2, b = j / v * Math.PI / 2, r = j === v ? 0 : C(b); return [sx * RX * r * C(a), (down ? -1 : 1) * h * S(b), sz * rz * r * S(a)]; };
    const flip = (sx * sz < 0) !== down, F = (p, gr) => m.face(flip ? p.reverse() : p, gr);
    for (let i = 0; i < n; i++) for (let j = 0; j < v; j++) F(j === v - 1 ? [P(i + 1, j), P(i, j), P(0, v)] : [P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1)], g);
    const X = [[0, 0, 0]], Z = [[0, 0, 0]]; for (let j = 0; j <= v; j++) { X.push(P(0, j)); Z.push(P(n, j)); }
    F(X.reverse(), 0); F(Z, 0); F([[0, 0, 0], ...Array.from({ length: n + 1 }, (_, i) => P(i, 0))], 0);
  } }];
  const four = (...a) => { const o = a.pop(); return [0, 1, 2, 3].map(q => lump(...a, q, o)); };

  steps.push({ say: 'The underneath. Nobody will see it again.', times: 4, bricks: [
    ...[0, 1].flatMap(a => [0, 1].map(b => ['outline', Y, 0, 3, 0, { tag: 'duck', pts: rounded(4.2, 2.9, [!a && !b ? 2.9 : 0, a && !b ? 2.9 : 0, a && b ? 2.9 : 0, !a && b ? 2.9 : 0], BX - 4.2 + a * 4.2, BZ - 2.9 + b * 2.9, 10), h: 3, key: ` hull ${a}${b}` }]))
  ] });
  steps.push({ say: 'Four big corners. Now it floats.', times: 4, bricks: four('body', BX, 2.4, BZ, [4.45, 4.7], 3.1, 2.25, { k: 1.16 }) });
  steps.push({ say: 'Tail up. Morale is high.', bricks: [['custom', Y, BX - 3.0, W(2.75), BZ, { tag: 'duck', from: [-5, 2, 0], key: ' tail', draw(m) {
    const path = root.Parts.smoothPath([[0.6, 0, 0], [-0.4, 0.35, 0], [-1.35, 1.0, 0], [-1.95, 1.95, 0], [-2.2, 2.95, 0]], 5), n = path.length - 1;
    const T = new root.Parts.Shape(); T.tube(path, path.map((_, i) => 1.5 * Math.pow(1 - i / n * 0.985, 0.72)), { seg: 28 });
    for (const f of T.faces) m.faces.push({ ...f, v: f.v.map(([x, y, z]) => [x, y, z * 1.12]) });
  } }]] });
  const wing = s => ['custom', 'butter', BX - 2.6, W(2.15), BZ + s * 2.72, { tag: 'duck', from: [0, 0, 5 * s], key: ' wing' + s, draw(m, { nextGroup }) {
    // a teardrop with three feathers at the back
    const g = nextGroup(), sm = root.Parts.smoothPath, V = q => q.map(([x, y]) => [x, y, 0]);
    const front = sm(V([[0.1, 2.35], [1.3, 2.42], [2.7, 2.28], [3.75, 1.75], [4.15, 1.0], [3.7, 0.32], [2.6, 0], [1.4, 0.12], [0.35, 0.65]]), 5), tips = [[-0.5, 1.25], [-0.05, 1.42], [-0.75, 1.9], [-0.2, 1.98], [-0.72, 2.6]];
    const p = [...front.map(q => [q[0], q[1], 1]), ...tips.map(q => [q[0], q[1], 0])].reverse(), n = p.length, t = 0.55, z0 = s > 0 ? 0 : -t, z1 = s > 0 ? t : 0, tris = root.Parts.earcut(p);
    m.face(p.map(([x, y]) => [x, y, z1]), 0, 0, tris); m.face(p.map(([x, y]) => [x, y, z0]).reverse(), 0, 0, tris.map(k => k.map(i => n - 1 - i).reverse()));
    p.forEach((a, i) => { const b = p[(i + 1) % n]; m.face([[a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1]], a[2] && b[2] ? g : 0); });
  } }];
  steps.push({ say: 'Two wings. They clip on from the sides.', bricks: [wing(1), wing(-1)] });

  const HX = BX + 2.35, HY = 4.35;
  steps.push({ say: 'A neck, and the bottom half of a head.', bricks: [['round 4x4', Y, HX - 2, W(3.75), BZ - 2, { h: 1.5, r: 1.7, studs: false, tag: 'duck' }], ...four('chin', HX, HY + 1.45, BZ, 2.28, 2.2, 1.55, { down: true, k: 1.12 })] });
  steps.push({ say: 'The top half. It is looking at you now.', times: 4, bricks: four('head', HX, HY + 1.45, BZ, 2.28, 2.2, 2.2, { k: 1.06 }) });
  const eye = s => { const a = 38 * Math.PI / 180, x = HX + 2.28 * Math.cos(a) * 0.905, z = BZ + s * 2.2 * Math.sin(a) * 0.98; return ['custom', 'black', x, W(HY + 2.32), z, { tag: 'duck', rot: [0, s > 0 ? 52 : 128, 0], from: [3, 0, 4 * s], paint: 'white', key: ' eye', draw(m) {
    const T = new root.Parts.Shape(); T.lathe([[0, 0], [0.44, 0], [0.44, 0.16], [0.36, 0.24], [0, 0.26]], { seg: 24 }); T.lathe([[0.13, 0.25, 1], [0.13, 0.3, 1], [0, 0.3, 1]], { seg: 12, cx: 0.12, cz: -0.14 });
    for (const f of T.faces) m.faces.push({ ...f, v: f.v.map(([x, y, z]) => [x, -z, y - 0.11]) });
  } }]; };
  steps.push({ say: 'Two eyes. Put them on straight, it matters.', bricks: [eye(1), eye(-1)] });
  const bill = (len, wide, h, y, id) => ['custom', 'orange', HX + 1.75, W(HY + y), BZ, { tag: 'duck', from: [6, 0, 0], key: ' bill' + id, draw(m, { nextGroup }) {
    const g = nextGroup(), g2 = nextGroup(), n = 24, p = [[0, wide * 0.72]];
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 - i / n * Math.PI; p.push([len - wide * 0.62 + wide * 0.62 * Math.pow(Math.max(0, Math.cos(a)), 0.8), wide * Math.sin(a) * (0.92 + 0.08 * Math.cos(a))]); }
    p.push([0, -wide * 0.72]);
    const lift = x => id ? 0 : 0.2 * Math.pow(Math.max(0, x / len), 2), crown = x => id ? 0 : 0.34 * Math.pow(Math.max(0, 1 - x / len), 1.3), N = p.length;
    const top = p.map(([x, z]) => [x, h + lift(x), z]), bot = p.map(([x, z]) => [x, lift(x), z]);
    p.forEach((_, i) => { const j = (i + 1) % N; m.face([bot[j], bot[i], top[i], top[j]].reverse(), i > 0 && i < N - 2 ? g : 0); });
    for (let i = 0; i < N / 2 - 1; i++) { const a = i, b = i + 1, c = N - 2 - i, d = N - 1 - i, R = k => [top[k][0], top[k][1] + crown(top[k][0]) , top[k][2] * 0.35]; const A = R(a), B = R(b), C = R(c), D = R(d);
      m.face([top[a], top[b], B, A].reverse().reverse(), g2); m.face([A, B, C, D], g2 + 0.5); m.face([D, C, top[c], top[d]], g2); }
    m.face(bot.slice().reverse(), 0);
  } }];
  steps.push({ say: 'A bill. The other kind is on the opposite page.', bricks: [bill(1.85, 1.05, 0.26, 0.92, 1), bill(2.4, 1.4, 0.3, 1.2, 0)] });
  const bow = s => ['custom', 'red', HX + 1.62, W(HY - 0.62), BZ, { tag: 'duck', from: [6, 0, 0], key: ' bow' + s, draw(m) {
    const p = [[0.12, 0.42], [1.25, 0.0], [1.32, 0.5], [1.25, 1.0], [0.12, 0.62]], t = 0.42, v = (x, [z, y]) => [x, y, z * s], n = p.length;
    const a = p.map(q => v(t, q)), b = p.map(q => v(0, q)); m.face(s > 0 ? a.slice().reverse() : a); m.face(s > 0 ? b : b.slice().reverse());
    p.forEach((_, i) => { const j = (i + 1) % n, f = [a[i], a[j], b[j], b[i]]; m.face(s > 0 ? f : f.reverse()); });
  } }];
  steps.push({ say: 'One bow tie. It is going to see a bank.', bricks: [bow(1), bow(-1), ['custom', 'darkred', HX + 1.62, W(HY - 0.62), BZ, { tag: 'duck', from: [6, 0, 0], key: ' knot', draw(m) { m.box(0, 0.28, -0.22, 0.5, 0.76, 0.22); } }]] });
  (root.Models = root.Models || {}).duck = { title: 'A very good duck', view: { yaw: 40, pitch: 20 }, steps };
})(typeof globalThis !== 'undefined' ? globalThis : this);
