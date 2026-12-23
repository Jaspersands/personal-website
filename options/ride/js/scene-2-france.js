/* South through France: plane trees, vines, a stone village on its hill, then the sea on the way to Barcelona. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, hash, fbm, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, art, put, paint, cloud, stipple, tuft, title, rows, ripples } = R;
  const O = R.AT.france, E = R.AT.south;

  /* a crown of leaves made of overlapping clumps, each lit on its own; clumps = [[x, y, rx, ry], ...] */
  function crown(g, C, r, L, clumps, cols, n, leaf, up = 0.55) {
    const p = [];
    for (const c of clumps) {
      const m = Math.round(n * c[2] * c[3]);
      for (let i = 0; i < m; i++) {
        const a = r() * TAU, d = Math.pow(r(), 0.55), x = Math.cos(a) * d, y = Math.sin(a) * d, li = (x * L * (1 - up) + y * up) * 1.15 + r.r(-0.3, 0.3);
        p.push([c[0] + x * c[2], c[1] + y * c[3], leaf * r.r(0.7, 1.35), leaf * r.r(0.45, 0.8), r() * Math.PI, li > 0.52 ? 3 : li > 0.05 ? 2 : li > -0.45 ? 1 : 0]);
      }
    }
    /* clump by clump so the near ones overlap the far ones */
    let k = 0; for (const c of clumps) { const m = Math.round(n * c[2] * c[3]); stipple(g, cols, p.slice(k, k + m)); k += m; }
  }
  R.crown = crown;

  art.plane = { box: [-4.6, 0, 4.6, 12.5], max: 110, draw(g, C, r, L, v) {
    const bark = C('#B9AD94', 0.55), lt = C('#EDE3C8', 1), dk = C('#7C7A6A', 0.25);
    const limbs = [[[0, 3.1], [-0.9, 4.6], [-2.3, 6.2]], [[0.05, 3.2], [0.8, 4.8], [2.2, 6.4]], [[0, 3], [0.1, 5], [-0.2, 7.6]]];
    for (const l of limbs) { stroke(g, dk, 0.34, l, 1); stroke(g, bark, 0.24, l.map((p) => [p[0] + L * 0.04, p[1] + 0.03]), 1); }
    shape(g, bark, [[-0.42, 0], [-0.3, 0.6], [-0.27, 2], [-0.34, 3.3], [0.36, 3.3], [0.28, 2], [0.31, 0.6], [0.44, 0]], 0.7);
    g.save(); g.beginPath(); curve(g, [[-0.42, 0], [-0.3, 0.6], [-0.27, 2], [-0.34, 3.3], [0.36, 3.3], [0.28, 2], [0.31, 0.6], [0.44, 0]], true, 0.7); g.clip();
    rect(g, dk, L < 0 ? 0.08 : -0.5, 0, 0.42, 3.4); for (let i = 0; i < 34; i++) dot(g, i % 3 ? lt : dk, r.r(-0.32, 0.32), r.r(0.1, 3.3), r.r(0.04, 0.12), r.r(0.07, 0.2), r.r(-0.3, 0.3)); g.restore();
    crown(g, C, r, L, [[-2.6, 8, 1.7, 2], [2.6, 8.2, 1.7, 2.1], [0, 10.2, 2.2, 1.9], [-1.4, 6.6, 1.9, 1.5], [1.5, 6.7, 1.9, 1.5], [0, 8.2, 2.1, 1.9]], [C('#2F5B3C', 0.1), C('#4C7E42', 0.4), C('#7CA84C', 0.8), C('#B9CF62', 1)], 95, 0.175);
  } };
  art.vine = { box: [-0.1, 0, 3.3, 1.35], draw(g, C, r, L, v) {
    for (const x of [0.1, 1.68, 3.2]) rect(g, C('#8D7B66', 0.6), x - 0.03, 0, 0.06, 1.28);
    for (const x of [0.5, 1.2, 2.1, 2.8]) stroke(g, C('#5A4238', 0.35), 0.075, [[x, 0], [x + 0.05, 0.3], [x - 0.03, 0.62]], 1);
    const p = []; for (let i = 0; i < 260; i++) { const x = r.r(0, 3.25), y = r.r(0.45, 1.2) + Math.sin(x * 3.8 + v) * 0.07, k = (y - 0.75) * 1.5 + r.r(-0.35, 0.35); p.push([x, y, 0.085, 0.066, r() * 3, k > 0.4 ? 3 : k > 0 ? 2 : k > -0.3 ? 1 : 0]); }
    stipple(g, [C('#33592F', 0.15), C('#4E7D38', 0.5), C('#7BA545', 0.85), C('#B5CB5F', 1)], p);
    for (let i = 0; i < 6; i++) { const x = r.r(0.2, 3), y = r.r(0.5, 0.68); for (let j = 0; j < 7; j++) dot(g, C(j % 3 ? '#5B3A6E' : '#8A66A0', 0.7), x + (j % 3 - 1) * 0.03, y - Math.floor(j / 3) * 0.035, 0.022); }
  } };
  art.cypress = { box: [-1.1, 0, 1.1, 10.5], draw(g, C, r, L, v) {
    const H = [10, 8.4, 9.2][v % 3], p = []; for (let i = 0; i < 420; i++) { const t = r(), w = 0.92 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.55)), 0.8), u = (r() + r()) - 1, k = u * L + r.r(-0.3, 0.3); p.push([u * w, 0.35 + t * (H - 0.4), r.r(0.25, 0.42), r.r(0.08, 0.13), 1.57 - u * 0.25, k > 0.5 ? 2 : k > 0 ? 1 : 0]); }
    rect(g, C('#4A3F3E', 0.3), -0.09, 0, 0.18, 0.8); stipple(g, [C('#234A3E', 0.1), C('#33624A', 0.55), C('#668A56', 1)], p);
  } };
  art.stonepine = { box: [-4.8, 0, 4.8, 9.6], draw(g, C, r, L, v) {
    const s = v % 2 ? -1 : 1, bark = C('#9A6A52', 0.5), lt = C('#D79C73', 1);
    stroke(g, bark, 0.42, [[0, 0], [0.18 * s, 2.4], [0.05 * s, 4.8], [0.5 * s, 6.6]], 1); stroke(g, bark, 0.26, [[0.06 * s, 4.7], [-1 * s, 6], [-2.2 * s, 7]], 1); stroke(g, bark, 0.22, [[0.3 * s, 5.8], [1.6 * s, 6.6], [2.6 * s, 7.1]], 1);
    stroke(g, lt, 0.13, [[L * 0.13, 0], [0.18 * s + L * 0.13, 2.4], [0.05 * s + L * 0.13, 4.8]], 1);
    crown(g, C, r, L, [[-2.6, 7.4, 1.8, 0.75], [2.5, 7.5, 1.9, 0.8], [0, 8.3, 2.9, 1.0], [-1.2, 7.6, 1.8, 0.8], [1.4, 7.7, 1.8, 0.8]], [C('#28523F', 0.1), C('#3E7048', 0.45), C('#6E9A52', 0.85), C('#A9C267', 1)], 95, 0.2, 0.8);
  } };

  /* stone village stacked on a hill, terraces of vines below */
  art.village = { box: [-25, -0.5, 25, 19.5], draw(g, C, r, L) {
    const a = L < 0, hill = (x) => 8.6 * Math.exp(-Math.pow(x / 11.5, 2)) + 1.7 * Math.exp(-Math.pow((x - 15) / 6, 2)) + 1.2 * Math.exp(-Math.pow((x + 17) / 5, 2));
    const pts = []; for (let x = -25; x <= 25; x += 0.5) pts.push([x, hill(x) * (1 - smooth(20, 25, Math.abs(x)))]); pts.push([25, -0.5], [-25, -0.5]);
    g.fillStyle = C('#9DAE5E', 0.8); g.beginPath(); line(g, pts, true); g.fill(); g.save(); g.clip();
    g.fillStyle = C('#6E8E4C', 0.4); g.beginPath(); g.moveTo(1, 9.2); g.bezierCurveTo(3, 6, 7, 2, 9, -1); g.lineTo(26, -1); g.lineTo(26, 10); g.fill();
    /* terraces */
    for (let j = 0; j < 9; j++) { const y = 0.4 + j * 0.62; stroke(g, C(j % 2 ? '#5C8443' : '#C7B871', j % 2 ? 0.5 : 0.9), 0.24, [[-25, y - 1.6], [-13, y + 0.3], [-5, y + 0.9], [3, y + 0.7], [11, y - 0.4], [22, y - 2.2]], 1); } g.restore();
    /* houses: back row first */
    const wall = ['#E9D3A8', '#DDBF92', '#F0DEBB', '#D8B68C'], roof = '#C46A48';
    const H = []; for (let i = 0; i < 30; i++) { const x = r.r(-8.6, 8.8); H.push([x, r.r(1.5, 2.7), r.r(1.6, 3), i]); } H.sort((p, q) => hill(q[0]) - hill(p[0]));
    const box = (x, y, w, h, c) => {
      rect(g, C(c, 0.72), x - w / 2, y, w, h); rect(g, C(c, a ? 1 : 0.3), x - w / 2, y, w * 0.36, h); rect(g, C(c, a ? 0.3 : 1), x + w * 0.3, y, w * 0.2, h);
      poly(g, C(roof, 0.95), [[x - w / 2 - 0.12, y + h], [x + w / 2 + 0.12, y + h], [x + w / 2 - 0.2, y + h + 0.62], [x - w / 2 + 0.25, y + h + 0.62]]); poly(g, C(roof, 0.35), [[x + w * 0.24, y + h], [x + w / 2 + 0.12, y + h], [x + w / 2 - 0.2, y + h + 0.62], [x + w * 0.2, y + h + 0.62]]);
      for (let i = 0; i < 3; i++) if (hash(x * 9 + i) > 0.25) rect(g, C('#5A5468', 0.4), x - w * 0.18 + i * w * 0.24, y + h * r.r(0.4, 0.66), 0.17, 0.32);
    };
    H.forEach((h, i) => box(h[0], hill(h[0]) - 1.2 + Math.max(0, 1.4 - Math.abs(h[0]) * 0.18), h[1], h[2], wall[i % 4]));
    /* church, with an iron bell cage */
    const cx = 0.6, cy = 8.4; rect(g, C('#EBD6AE', 0.7), cx - 3.6, cy - 0.8, 3.2, 3.4); poly(g, C(roof, 0.9), [[cx - 3.9, cy + 2.6], [cx - 0.2, cy + 2.6], [cx - 0.8, cy + 3.8], [cx - 3.4, cy + 3.8]]);
    rect(g, C('#EBD6AE', 0.7), cx - 1, cy - 1, 2, 6.4); rect(g, C('#EBD6AE', a ? 1 : 0.25), cx - 1, cy - 1, 0.75, 6.4); rect(g, C('#EBD6AE', a ? 0.25 : 1), cx + 0.62, cy - 1, 0.38, 6.4); rect(g, C('#5A5468', 0.4), cx - 0.3, cy + 3.7, 0.6, 1); dot(g, C('#5A5468', 0.4), cx, cy + 4.7, 0.3);
    poly(g, C(roof, 0.9), [[cx - 1.2, cy + 5.4], [cx + 1.2, cy + 5.4], [cx, cy + 7.6]]); poly(g, C(roof, 0.3), [[cx + (a ? 0.35 : -1.2), cy + 5.4], [cx + (a ? 1.2 : -0.35), cy + 5.4], [cx, cy + 7.6]]); stroke(g, C('#4A4A58', 0.5), 0.07, [[cx, cy + 7.6], [cx, cy + 8.6]], 0);
    for (const [x, h] of [[-9.6, 4.4], [-8.7, 3.6], [6.8, 4.2], [8.6, 3.5], [3.4, 4.6], [-4.4, 3.6], [13.8, 3.4], [15, 4], [-16.4, 3.2]]) { const y = hill(x) - 0.4; shape(g, C('#2A5142', 0.25), [[x - 0.45, y], [x - 0.5, y + h * 0.4], [x, y + h], [x + 0.5, y + h * 0.4], [x + 0.45, y]], 0.9); shape(g, C('#4F7D54', 0.95), a ? [[x - 0.45, y], [x - 0.5, y + h * 0.4], [x, y + h], [x - 0.08, y + h * 0.35], [x - 0.1, y]] : [[x + 0.45, y], [x + 0.5, y + h * 0.4], [x, y + h], [x + 0.08, y + h * 0.35], [x + 0.1, y]], 0.9); }
  } };

  art.cafe = { box: [-4.3, 0, 4.3, 7.4], draw(g, C, r, L) {
    const st = '#EBD5AC', a = L < 0;
    rect(g, C(st, 0.8), -3.9, 0, 7.8, 5.4); for (let i = 0; i < 70; i++) rect(g, C(i % 2 ? '#D9BC8C' : '#F6E7C6', 0.85), r.r(-3.85, 3.3), r.r(0.1, 5.2), r.r(0.2, 0.55), r.r(0.1, 0.2)); rect(g, C(st, 0.3), a ? 3.6 : -3.9, 0, 0.3, 5.4);
    poly(g, C('#C46A48', 0.95), [[-4.25, 5.3], [4.25, 5.3], [3.7, 6.9], [-3.7, 6.9]]); g.fillStyle = C('#A24F38', 0.6); for (let x = -4; x < 4.1; x += 0.3) g.fillRect(x, 5.3, 0.07, 1.58); rect(g, C('#8D4A38', 0.5), -4.25, 5.2, 8.5, 0.12);
    for (const x of [-2.6, 0, 2.6]) { rect(g, C('#F9EFD8', 0.9), x - 0.5, 3.88, 1.0, 1.2); rect(g, C('#4D6B8A', 0.5), x - 0.4, 3.96, 0.8, 1.04); rect(g, C('#F9EFD8', 0.9), x - 0.03, 3.96, 0.06, 1.04); rect(g, C('#5C93AE', 0.95), x - 0.98, 3.84, 0.46, 1.28); rect(g, C('#5C93AE', 0.7), x + 0.52, 3.84, 0.46, 1.28); for (let j = 0; j < 6; j++) { rect(g, C('#3F7490', 0.6), x - 0.93, 3.93 + j * 0.19, 0.36, 0.05); rect(g, C('#3F7490', 0.4), x + 0.57, 3.93 + j * 0.19, 0.36, 0.05); } }
    rect(g, C('#5A3E34', 0.6), -0.62, 0, 1.24, 2.35); rect(g, C('#F9E3AE', 0.9), -0.48, 0.95, 0.96, 1.25); rect(g, C('#3E5F72', 0.6), 1.35, 0.8, 1.9, 1.5); rect(g, C('#3E5F72', 0.6), -3.2, 0.8, 1.9, 1.5); poly(g, C('#A9C7D2', 0.9), [[1.35, 1.5], [2.4, 2.3], [1.35, 2.3]]); poly(g, C('#A9C7D2', 0.9), [[-3.2, 1.5], [-2.2, 2.3], [-3.2, 2.3]]);
    /* striped awning */
    for (let i = 0; i < 13; i++) { const x0 = -3.6 + i * 0.5538, x1 = x0 + 0.5538, k = 1.09; poly(g, C(i % 2 ? '#FFF7E6' : '#C8323C', 0.98), [[x0, 3.12], [x1, 3.12], [x1 * k, 2.42], [x0 * k, 2.42]]); g.fillStyle = C(i % 2 ? '#E4D3C2' : '#97222F', 0.7); g.beginPath(); g.moveTo(x0 * k, 2.43); g.lineTo(x1 * k, 2.43); g.lineTo(x1 * k, 2.24); g.quadraticCurveTo((x0 + x1) / 2 * k, 2.08, x0 * k, 2.24); g.fill(); }
    /* tables */
    for (const x of [-2.9, 2.35]) { const m = C('#3B4A46', 0.6); stroke(g, m, 0.05, [[x, 0], [x, 0.76]], 0); rrect(g, C('#F4EEE0', 1), x - 0.4, 0.74, 0.8, 0.06, 0.03); stroke(g, m, 0.04, [[x - 0.2, 0], [x, 0.14], [x + 0.2, 0]], 0); for (const d of [-0.72, 0.72]) { stroke(g, C('#C98C4C', 0.9), 0.05, [[x + d, 0], [x + d, 0.46]], 0); stroke(g, C('#C98C4C', 0.9), 0.05, [[x + d * 0.66, 0], [x + d * 0.68, 0.46]], 0); rect(g, C('#E0A964', 1), x + Math.min(d, d * 0.64), 0.44, Math.abs(d) * 0.36, 0.05); stroke(g, C('#E0A964', 1), 0.045, [[x + d, 0.46], [x + d * 1.06, 0.72], [x + d * 1.04, 0.95]], 1); } dot(g, C('#FFFFFF', 1), x + 0.1, 0.83, 0.06, 0.045); }
    /* the board */
    g.save(); g.translate(3.55, 0); g.rotate(-0.05); rrect(g, C('#A0703C', 0.95), -0.42, 0, 0.84, 1.24, 0.03); rect(g, C('#25302E', 0.8), -0.35, 0.18, 0.7, 0.98); g.restore(); for (let i = 0; i < 5; i++) rect(g, C('#F3F1E6', 0.95), 3.28, 0.96 - i * 0.14, 0.3 + 0.2 * hash(i), 0.03);
    rect(g, C('#7A2A2E', 0.5), -3.6, 3.12, 7.2, 0.62); rect(g, C('#A8323A', 0.9), -3.6, 3.17, 7.2, 0.57); R.text(g, 'CAFÉ', 0, 3.29, 0.48, '800 $ Overpass, sans-serif', C('#FFF7E6', 1), 'center', 1.25);
    for (const x of [-3.5, 3.05]) { rrect(g, C('#B5623F', 0.8), x - 0.2, 0, 0.4, 0.36, 0.04); crown(g, C, r, L, [[x, 0.62, 0.32, 0.34]], [C('#2F5B3C', 0.2), C('#4C7E42', 0.5), C('#E2492F', 0.95), C('#FF8A6A', 1)], 260, 0.05); }
  } };
  art.borne = { box: [-0.62, 0, 0.62, 1.55], draw(g, C, r, L) {
    const w = C('#F6F1E4', 0.92), sh = C('#C9BFB0', 0.35);
    const body = () => { g.beginPath(); g.moveTo(-0.46, 0); g.lineTo(-0.44, 1.0); g.bezierCurveTo(-0.42, 1.55, 0.42, 1.55, 0.44, 1.0); g.lineTo(0.46, 0); g.closePath(); };
    g.fillStyle = w; body(); g.fill(); g.save(); body(); g.clip(); rect(g, C('#F2C300', 0.95), -0.6, 0.92, 1.2, 0.7); rect(g, sh, L < 0 ? 0.3 : -0.5, 0, 0.2, 1.6); g.restore();
    R.text(g, 'KM', 0, 1.06, 0.2, '800 $ Overpass, sans-serif', C('#2B2620', 0.8)); R.text(g, '2,414', 0, 0.62, 0.21, '800 $ Overpass, sans-serif', C('#2B2620', 0.8)); rect(g, C('#2B2620', 0.8), -0.26, 0.48, 0.52, 0.025); R.text(g, '1,500 mi', 0, 0.26, 0.138, '700 $ Overpass, sans-serif', C('#2B2620', 0.8));
    tuft(g, C('#6E8B45', 0.8), -0.42, 0, 0.24, 6, r, 0.6, 0.012); tuft(g, C('#6E8B45', 0.6), 0.42, 0, 0.2, 5, r, 0.6, 0.012);
  } };
  art.sail = { box: [-3, -0.4, 3, 8], draw(g, C, r, L, v) { shape(g, C('#FFFFFF', 0.8), [[-2.2, 0], [2.4, 0], [1.9, -0.35], [-1.7, -0.35]], 0.4); poly(g, C('#FFFFFF', 1), [[0.05, 0.5], [0.05, 7.6], [v ? 2.3 : 1.9, 0.5]]); poly(g, C('#D9E0EC', 0.6), [[-0.1, 0.7], [-0.1, 6.4], [-1.9, 0.6]]); stroke(g, C('#5A5F70', 0.5), 0.07, [[0, 0], [0, 7.8]], 0); } };
  /* two metres of lavender in flower, seen edge on */
  art.lavender = { box: [-0.15, -0.35, 2.15, 0.62], draw(g, C, r, L, v) {
    const row = (n, y, h0, h1, stem, a, b) => { for (let i = 0; i < n; i++) { const x = i / n * 2 + r.r(-0.03, 0.03), h = r.r(h0, h1), t = x + r.r(-0.07, 0.07); stroke(g, stem, 0.008, [[x, y], [t, y + h]], 0); const c = r() > 0.45 ? a : b; g.fillStyle = c; g.beginPath(); for (let j = 0; j < 5; j++) { const px = t + (t - x) * j * 0.1, py = y + h + j * 0.024 - 0.03; g.moveTo(px + 0.02, py); g.ellipse(px, py, 0.021 - j * 0.0022, 0.015, 0, 0, TAU); } g.fill(); } };
    row(44, 0.02, 0.3, 0.44, C('#5E7D58', 0.4), C('#5C4596', 0.6), C('#6C52A8', 0.6)); row(44, -0.06, 0.24, 0.36, C('#6F9160', 0.7), C('#7E60BC', 0.85), C('#8E70CC', 0.9)); row(40, -0.16, 0.18, 0.32, C('#6F9160', 0.8), C('#A487DC', 1), C('#8A6CC8', 0.95));
  } };
  art.poppy = { box: [-0.4, -0.03, 0.4, 0.62], draw(g, C, r, L, v) {
    tuft(g, C('#4C7A3C', 0.4), 0, 0, 0.36, 8, r, 0.8, 0.011); tuft(g, C('#8DB054', 0.95), 0.05, 0, 0.28, 6, r, 0.8, 0.01);
    for (let i = 0; i < 2 + v; i++) { const x = r.r(-0.24, 0.24), h = r.r(0.32, 0.52), t = x + r.r(-0.05, 0.05); stroke(g, C('#5C7E44', 0.7), 0.009, [[x, 0], [t, h]], 0); dot(g, C('#C92C2E', 0.7), t, h + 0.018, 0.056, 0.042); dot(g, C('#F2503E', 1), t + L * 0.013, h + 0.026, 0.044, 0.03); dot(g, C('#2B2230', 0.5), t, h + 0.022, 0.012); }
  } };
  art.wallstone = { box: [-0.1, 0, 4.2, 0.95], draw(g, C, r, L, v) {
    rect(g, C('#8D7F6A', 0.3), 0, 0, 4.1, 0.74); for (let j = 0; j < 5; j++) { let x = -0.05 + (j % 2) * 0.12; while (x < 4.05) { const w = r.r(0.22, 0.5); shape(g, C(r.pick(['#E3D4B0', '#CDB98F', '#D9C79E', '#BFAE8A']), r.r(0.7, 1)), [[x + 0.015, j * 0.155 + 0.02], [x + 0.03, j * 0.155 + 0.145], [x + w - 0.03, j * 0.155 + 0.148], [x + w - 0.01, j * 0.155 + 0.03]], 0.4); x += w; } }
    let x = 0; while (x < 4.05) { const w = r.r(0.12, 0.22); shape(g, C('#EFE2C2', 0.95), [[x, 0.76], [x + 0.02, 0.94], [x + w - 0.02, 0.92], [x + w, 0.77]], 0.5); x += w + 0.02; }
  } };
  /* small fair-weather clouds with flat bottoms */
  art.puff = { box: [-70, -14, 70, 46], max: 3, draw(g, C, r, L, v, P) {
    const puffs = []; const n = 9 + v * 2; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, R0 = 21 * (1 - Math.abs(u) * 0.52) * r.r(0.75, 1.1); puffs.push([u * 46, R0 * 0.42 * r.r(0.8, 1.3), R0]); }
    g.save(); g.beginPath(); g.rect(-90, -2, 180, 80); g.clip();
    for (const p of puffs) dot(g, css(mix(P.cL, P.cS, 0.85)), p[0], p[1], p[2]); for (const p of puffs) dot(g, css(mix(P.cL, P.cS, 0.35)), p[0] + L * 2, p[1] + 3.5, p[2] * 0.92); for (const p of puffs) dot(g, css(P.cL), p[0] + L * 4, p[1] + 6.5, p[2] * 0.8);
    g.restore(); g.fillStyle = css(mix(P.cL, P.cS, 0.95)); g.beginPath(); g.moveTo(-62, -2); g.quadraticCurveTo(-30, -7, 0, -6); g.quadraticCurveTo(36, -7, 60, -2); g.closePath(); g.fill();
  } };

  /* a crop filling the near side of the road: dark soil in perspective, then rows of plants standing in it */
  R.fieldFront = (a, b, soil, name, vs, lines, z = 0) => {
    paint(1.145, a - 6, b + 6, (ctx, V) => { const x = (X, f) => V.x(X, f); ctx.beginPath(); ctx.moveTo(x(a, 1.17), V.y(a, 1.17)); for (let X = a; X <= b; X += 1) ctx.lineTo(x(X, 1.17), V.y(X, 1.17)); ctx.lineTo(x(b, 1.17), V.y(b, 1.17)); ctx.lineTo(x(b, 4), V.y(b, 4)); ctx.lineTo(x(a, 4), V.y(a, 4)); ctx.closePath(); const y0 = V.y(V.cam, 1.17), g = ctx.createLinearGradient(0, y0, 0, V.H), k = R.painter(V.P, 1); g.addColorStop(0, k(soil, 0.75)); g.addColorStop(1, k(soil, 0.2)); ctx.fillStyle = g; ctx.fill(); });
    for (const [f, s] of lines) for (let X = a + (f * 7 % 1) * 0.4; X < b - 2 * s; X += 2 * s - 0.04) put(name, X, f, { v: Math.floor(X * 7) % vs, s, z });
  };

  /* a line of soft far hills. h(X) in metres at depth f */
  function ridge(f, a, b, fade, col, h, rise = 0.6, lit = 0.8, foot = 0.35) {
    paint(f, a, b, (ctx, V, w) => {
      const k = R.painter(V.P, f), y0 = V.yh + V.g * f, n = Math.ceil(V.W / 9), gr = ctx.createLinearGradient(0, y0 - h.max * V.U * f, 0, y0 + 2); gr.addColorStop(0, k(col, lit)); gr.addColorStop(1, css(mix(R.airy(V.P, V.P.haze, f), V.P.sky[3], foot)));
      const dn = (1 - w) * rise * h.max * V.U * f; ctx.fillStyle = gr; ctx.globalAlpha = Math.min(1, w * 1.6); ctx.beginPath(); ctx.moveTo(-4, y0 + 3);
      for (let i = 0; i <= n; i++) { const sx = i * 9 - 4, X = V.cam + (sx - V.ax) / (V.U * f); ctx.lineTo(sx, y0 + dn - h(X) * V.U * f + V.c * V.U * f); } ctx.lineTo(V.W + 14, y0 + 3); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }, fade);
  }
  R.ridge = ridge;

  /* ================= the place ================= */
  cloud('puff', O + 6, 0.05, 0.3, 1.05, [O + 2, E + 2, 7], { v: 1 }); cloud('puff', O + 34, 0.045, 0.2, 0.8, [O + 2, E + 2, 7], { v: 0 }); cloud('puff', O + 58, 0.05, 0.42, 1.15, [O + 2, E + 2, 7], { v: 2 }); cloud('puff', O - 26, 0.045, 0.5, 0.8, [O + 2, E + 2, 7], { v: 0 }); cloud('puff', O + 84, 0.045, 0.3, 1, [O + 2, E + 2, 7], { v: 1 });
  const h1 = (X) => 26 + 11 * fbm(X * 0.02, 3, 4) + 7 * Math.sin(X * 0.03 + 1); h1.max = 42; ridge(0.05, O + 2, E - 1, 6, '#6F8FB4', h1, 0.7, 0.9);
  const h2 = (X) => 9 + 6 * fbm(X * 0.045, 9, 4); h2.max = 16; ridge(0.09, O, E - 2, 5, '#6F9A7E', h2, 0.8, 0.9);

  put('village', O + 18, 0.2, { win: [O - 10, O + 40, 5], Xd: O + 26 });
  for (let i = 0; i < 7; i++) put('poplar', O - 6 + i * 1.8 + (i > 3 ? 15 : 0), 0.34, { v: i + 1, s: 0.72, win: [O - 30, O + 40, 6] });
  /* vines */
  paint(0.225, O - 26, O + 56, (ctx, V) => rows(ctx, V, O + 1.5, O + 25, 0.235, 0.8, 1.7, ['#C9A46A', '#D6B67C'], ['#5E8A40', 0.85]));
  for (const f of [0.3, 0.38, 0.47, 0.57, 0.67, 0.77]) for (let X = O + 1.6; X < O + 24; X += 3.4) if (!(f > 0.56 && X > O + 10.5 && X < O + 20)) put('vine', X, f, { v: Math.floor(X * 3 + f * 40) % 3, s: 0.94 });
  /* plane trees close to the road */
  for (const X of [-0.6, 4.2, 27]) put('plane', O + X, 0.815, { v: 0, s: 0.8 });
  put('cafe', O + 17.6, 0.66, { s: 0.8, Xd: O + 12.5, sd: 0.85 });
  /* the sea */
  paint(0.1005, O + 6, E + 8, (ctx, V, w) => { const f1 = 0.52; const [y0, y1] = R.sheet(ctx, V, O + 27.5, O + 90, 0.03, f1); ctx.save(); const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, css(mix(V.P.w0, V.P.w1, 0.35))); gr.addColorStop(0.35, css(V.P.w1)); gr.addColorStop(1, css(mix(V.P.w1, [0.12, 0.42, 0.55], 0.4))); ctx.fillStyle = gr; ctx.globalAlpha = w; ctx.fill(); ctx.clip(); ripples(ctx, V, y0 + 3, y1, 46, 7, css(mix(V.P.w0, [1, 1, 1], 0.6)), 0.55 * w, 0.3, 0.6); ctx.restore(); ctx.globalAlpha = 1; }, 5);
  for (const [X, f, v] of [[33, 0.13, 0], [38.5, 0.18, 1], [44, 0.115, 0], [49, 0.15, 1], [30.5, 0.22, 0]]) put('sail', O + X, f, { v, bob: 0.1, drift: 0.06, win: [O + 6, E, 5], order: 2 });
  for (const [X, f, v] of [[25.5, 0.44, 0], [30, 0.55, 1], [39.4, 0.47, 0], [42.2, 0.62, 1], [47, 0.5, 0]]) put('stonepine', O + X, f, { v });
  for (let i = 0; i < 6; i++) put('cypress', O + 21.3 + i * 0.95, 0.42 + i * 0.012, { v: i, s: 0.8 });
  put('borne', O + 36, 0.845, { s: 1.3, Xd: O + 32.1 });
  for (let i = 0; i < 11; i++) put('verge', O - 1 + i * 4, 0.852, { v: i < 6 ? 1 : 2 });
  for (let i = 0; i < 5; i++) put('wallstone', O + 24 + i * 4.1, 0.79, { v: i });
  /* in front of the road: lavender, then a slope of poppies */
  R.fieldFront(O + 3.4, O + 23.4, '#4A3C80', 'lavender', 3, [[1.2, 0.8], [1.36, 0.85], [1.54, 0.9], [1.78, 0.92], [2.1, 0.95], [2.5, 1], [3.05, 1.05]], -0.1);
  R.scatter([['poppy', 0, 3]], O - 2.5, O + 3.2, 1.2, 3.2, 40, 5); R.scatter([['poppy', 0, 3]], O + 23, O + 45, 1.18, 3.4, 170, 6);
  for (let i = 0; i < 12; i++) put('verge', O - 1.5 + i * 4, 1.15, { v: 1 });
})(window.R);
