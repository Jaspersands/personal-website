/* Red rock country. A billboard nobody has repainted, a very large duck, a roadrunner who thinks it is a race. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, hash, noise, fbm, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, art, put, paint, cloud, stipple, tuft, crown, ridge, title } = R;
  const O = R.AT.desert, E = R.AT.pacific;
  const ROCK = ['#D9603A', '#C24E33', '#E98352', '#A93F31'];

  /* a mesa or butte: cap rock with vertical joints, then a skirt of rubble with layers showing through.
     top = [[x, y], ...] left to right, foot = y where the cliff meets the skirt */
  function butte(g, C, r, L, top, foot, spreadL, spreadR) {
    const x0 = top[0][0], x1 = top[top.length - 1][0], n = Math.round((x1 - x0) / 0.62), ty = (x) => { for (let i = 1; i < top.length; i++) if (x <= top[i][0]) { const a = top[i - 1], b = top[i]; return lerp(a[1], b[1], b[0] === a[0] ? 1 : (x - a[0]) / (b[0] - a[0])); } return top[top.length - 1][1]; };
    const sk = [[x0 - spreadL, 0]]; for (let i = 1; i < 6; i++) { const t = i / 6; sk.push([lerp(x0 - spreadL, x0, t) + r.r(-0.3, 0.3), foot * (t * 0.62 + t * t * 0.38) + r.r(-0.15, 0.15)]); } sk.push([x0, foot]); sk.push([x1, foot]); for (let i = 5; i > 0; i--) { const t = i / 6; sk.push([lerp(x1 + spreadR, x1, t) + r.r(-0.3, 0.3), foot * (t * 0.62 + t * t * 0.38) + r.r(-0.15, 0.15)]); } sk.push([x1 + spreadR, 0]);
    g.fillStyle = C(ROCK[0], 0.72); g.beginPath(); line(g, sk, true); g.fill(); g.save(); g.clip();
    /* layers in the skirt */
    for (let i = 0; i < 6; i++) { const y = foot * (0.12 + i * 0.16); g.fillStyle = C(ROCK[(i * 2 + 1) % 4], i % 2 ? 0.5 : 0.85); g.fillRect(x0 - spreadL, y, x1 - x0 + spreadL + spreadR, foot * (0.05 + 0.03 * hash(i + x0))); }
    /* gullies run down from the cliff; each has a sunny side and a shadow side */
    const m = Math.round((x1 - x0 + spreadL + spreadR) / 1.5); for (let i = 0; i <= m; i++) { const u = i / m, xt = lerp(x0, x1, u) + r.r(-0.2, 0.2), xb = lerp(x0 - spreadL, x1 + spreadR, u) + r.r(-0.3, 0.3), w = r.r(0.5, 1.1); poly(g, C(ROCK[3], 0.18, 0, 0.55), [[xt, foot + 0.1], [xb - L * w, -0.1], [xb + L * 0.1, -0.1]]); }
    g.fillStyle = C(ROCK[3], 0.12, 0, 0.5); g.beginPath(); if (L > 0) { g.moveTo(x0 - spreadL, 0); g.lineTo(x0, foot); g.lineTo(x0 + (x1 - x0) * 0.24, foot); g.lineTo(x0 - spreadL * 0.12, 0); } else { g.moveTo(x1 + spreadR, 0); g.lineTo(x1, foot); g.lineTo(x1 - (x1 - x0) * 0.24, foot); g.lineTo(x1 + spreadR * 0.12, 0); } g.fill(); g.restore();
    /* cliff, column by column */
    let x = x0; while (x < x1 - 0.02) { const w = Math.min(x1 - x, r.r(0.4, 1.05)), u = (x - x0) / (x1 - x0), edge = L > 0 ? 1 - u : u, lit = clamp(1.05 - edge * 0.95 + r.r(-0.22, 0.2)); const ya = ty(x + 0.01), yb = ty(x + w); poly(g, C(ROCK[r.i(0, 2)], lit), [[x, foot - 0.12], [x, ya], [x + w + 0.03, yb], [x + w + 0.03, foot - 0.12]]); poly(g, C(ROCK[3], 0.12, 0, 0.6), L > 0 ? [[x, foot - 0.1], [x, ya - 0.1], [x + w * 0.24, ya - 0.1], [x + w * 0.15, foot - 0.1]] : [[x + w, foot - 0.1], [x + w, yb - 0.1], [x + w * 0.76, yb - 0.1], [x + w * 0.85, foot - 0.1]]); x += w; }
    g.save(); g.beginPath(); g.moveTo(x0, foot); for (const p of top) g.lineTo(p[0], p[1]); g.lineTo(x1, foot); g.clip(); for (let i = 0; i < 4; i++) { const y = lerp(foot, Math.max(...top.map((p) => p[1])), 0.25 + i * 0.2); g.fillStyle = C(ROCK[3], 0.25, 0, 0.4); g.fillRect(x0, y, x1 - x0, 0.14); } g.restore();
    stroke(g, C('#F6A66E', 1), 0.13, top, 0, 'butt');
  }
  art.butte = { box: [-20, -0.2, 20, 23], draw(g, C, r, L, v) {
    if (v === 0) butte(g, C, r, L, [[-5.4, 15.2], [-4.4, 16.6], [-3.6, 16.4], [-1.6, 17.6], [1.8, 17.4], [2.6, 16.4], [4.8, 16.2], [5.6, 14.6]], 8.2, 8.4, 8.8);
    if (v === 1) { butte(g, C, r, L, [[-4.2, 15.5], [-3.4, 17.6], [-0.6, 18.4], [2.4, 17.9], [3.1, 16.2]], 9, 8.6, 8.8); butte(g, C, r, L, [[-6.6, 13.4], [-6.2, 15.4], [-5.5, 15.6], [-5.2, 13]], 8.4, 1.6, 1); }
    if (v === 2) butte(g, C, r, L, [[-11, 10.4], [-10.2, 11.6], [-6, 11.9], [-5.6, 12.6], [2, 12.7], [6.4, 12.3], [10.4, 12.1], [11.2, 10.6]], 5.6, 7.4, 7.6);
    if (v === 3) { butte(g, C, r, L, [[-1.1, 16.8], [-0.7, 20.4], [0.2, 21.2], [0.9, 19.8], [1.2, 16]], 7.6, 7.4, 7.8); butte(g, C, r, L, [[2.4, 12.4], [2.8, 15], [3.5, 15.2], [3.9, 12.2]], 6.6, 1.6, 3.6); }
  } };

  art.saguaro = { box: [-2.3, -0.05, 2.3, 7.8], draw(g, C, r, L, v) {
    const G = '#5B8A5A', H = [6.8, 5.6, 7.3, 4.4][v % 4];
    const column = (p, w) => {                                         // pleated column along a path
      for (const [ww, c] of [[w, C(G, 0.28)], [w * 0.8, C(G, 0.55)]]) stroke(g, c, ww * 2, p, 1);
      stroke(g, C(G, 1), w * 0.86, p.map((q) => [q[0] + L * w * 0.42, q[1]]), 1); stroke(g, C('#A9C27A', 1), w * 0.2, p.map((q) => [q[0] + L * w * 0.7, q[1]]), 1);
      for (const k of [-0.62, -0.28, 0.08, 0.44]) stroke(g, C('#2F5A4A', 0.3, 0, 0.75), w * 0.09, p.map((q) => [q[0] + k * w, q[1]]), 1);
    };
    const arms = [[[-1.35, 2.7, 4.9], [1.25, 3.3, 5.6]], [[1.2, 2.3, 4.2]], [[-1.3, 3.6, 5.7], [1.35, 2.6, 5.1], [-0.95, 2.2, 3.1]], []][v % 4];
    for (const [dx, y0, y1] of arms) { const s = Math.sign(dx); column([[s * 0.1, y0], [dx * 0.62, y0 + 0.02], [dx * 0.96, y0 + 0.32], [dx, y0 + 0.9], [dx, y1]], 0.21); }
    column([[0, 0], [0.02, H * 0.5], [0, H]], 0.32); for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI; dot(g, C('#FFF3E0', 1), Math.cos(a) * 0.2, H + 0.28 + Math.sin(a) * 0.08, 0.075); } dot(g, C('#2F3A3A', 0.2), -L * 0.02, H * 0.72, 0.09, 0.12);
  } };
  art.prickly = { box: [-1.2, -0.03, 1.2, 1.6], draw(g, C, r, L, v) { const pads = [[-0.4, 0.3, 0.27, 0.36, 0.3], [0.3, 0.32, 0.28, 0.36, -0.2], [-0.02, 0.4, 0.27, 0.4, 0], [-0.72, 0.78, 0.23, 0.31, 0.6], [-0.28, 0.92, 0.22, 0.31, 0.1], [0.62, 0.8, 0.23, 0.31, -0.6], [0.2, 0.98, 0.22, 0.3, -0.15], [-0.42, 1.36, 0.17, 0.22, 0.3], [0.36, 1.4, 0.16, 0.2, -0.3]]; for (const p of pads) { dot(g, C('#476F58', 0.3), p[0], p[1], p[2], p[3], p[4]); dot(g, C('#7BA36A', 0.95), p[0] + L * 0.03, p[1] + 0.02, p[2] * 0.86, p[3] * 0.88, p[4]); for (let i = 0; i < 6; i++) dot(g, C('#E9E2B0', 1), p[0] + r.r(-0.6, 0.6) * p[2], p[1] + r.r(-0.6, 0.6) * p[3], 0.012); } for (const [x, y] of [[-0.84, 1.06], [-0.66, 1.08], [0.76, 1.08], [-0.46, 1.58], [0.4, 1.58], [0.1, 1.27]]) dot(g, C(v % 2 ? '#F2C53D' : '#D93A62', 1), x, y, 0.06, 0.07); } };
  art.ocotillo = { box: [-1.8, 0, 1.8, 4], draw(g, C, r, L) { for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 1.25, l = r.r(2.7, 3.6), x = Math.sin(a) * l, y = Math.cos(a) * l; stroke(g, C(a * L > 0 ? '#9BA06C' : '#5F6B54', a * L > 0 ? 1 : 0.4), 0.05, [[a * 0.1, 0], [x * 0.4, y * 0.5], [x, y]], 1); g.save(); g.translate(x, y); g.rotate(-a); shape(g, C('#F0452E', 1), [[-0.05, 0], [-0.04, 0.2], [0, 0.34], [0.04, 0.2], [0.05, 0]], 0.9); g.restore(); } } };
  art.agave = { box: [-0.95, -0.03, 0.95, 1], draw(g, C, r, L, v) { for (let i = 0; i < 15; i++) { const k = i % 2 ? 1 : 0, a = (i / 14 - 0.5) * 2.7, l = 0.86 - Math.abs(a) * 0.12, x = Math.sin(a) * l, y = Math.max(0.06, Math.cos(a) * l * 0.95), n = [Math.cos(a) * 0.075, -Math.sin(a) * 0.075]; poly(g, C(k ? '#8FB3A4' : '#567F78', a * L > 0 || k ? 0.95 : 0.3), [[-n[0], 0.02 - n[1] * 0.4], [x * 0.5 - n[0] * 1.2, y * 0.55 - n[1]], [x, y], [x * 0.5 + n[0] * 1.2, y * 0.55 + n[1]], [n[0], 0.02 + n[1] * 0.4]]); } } };
  art.sage = { box: [-0.7, -0.03, 0.7, 0.7], draw(g, C, r, L, v) { crown(g, C, r, L, [[-0.26, 0.26, 0.28, 0.22], [0.26, 0.27, 0.3, 0.22], [0, 0.38, 0.32, 0.24]], [C('#5E6B4E', 0.2), C('#8A9464', 0.5), C('#B5B87C', 0.9), C('#D9D49A', 1)], 620, 0.05, 0.7); } };
  art.rock = { box: [-1.3, -0.05, 1.3, 1.25], draw(g, C, r, L, v) { const P = v % 2 ? [[-1.1, 0], [-1.0, 0.46], [-0.42, 0.92], [0.3, 0.84], [0.9, 0.5], [1.15, 0]] : [[-1.2, 0], [-0.9, 0.3], [-0.34, 0.42], [0.2, 1.08], [0.72, 0.86], [1.1, 0]]; poly(g, C('#C2603F', 0.3), P); const c = v % 2 ? [-0.1, 0.45] : [0.1, 0.45]; poly(g, C('#D9774E', 0.95), L > 0 ? [c, P[3], P[4], P[5], [0.2, 0]] : [c, P[2], P[1], P[0], [-0.2, 0]]); poly(g, C('#F0A06C', 1), [P[2], P[3], c]); } };
  art.tumble = { box: [-0.5, -0.5, 0.5, 0.5], draw(g, C, r) { g.lineWidth = 0.016; for (let i = 0; i < 46; i++) { const a = r() * TAU, b = a + r.r(1.2, 2.8), d = r.r(0.3, 0.46), e = r.r(0.3, 0.46); g.strokeStyle = C(i % 3 ? '#B5895A' : '#7A5640', i % 3 ? 0.95 : 0.4); g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.quadraticCurveTo(r.r(-0.2, 0.2), r.r(-0.2, 0.2), Math.cos(b) * e, Math.sin(b) * e); g.stroke(); } } };

  /* the billboard, sun-bleached, one corner peeling */
  art.billboard = { box: [-2.7, 0, 2.7, 5.1], draw(g, C, r, L) {
    const w = C('#8A6A52', 0.5), wl = C('#C99E74', 1); for (const x of [-1.8, 0, 1.8]) { rect(g, w, x - 0.09, 0, 0.18, 4.6); rect(g, wl, L > 0 ? x + 0.03 : x - 0.09, 0, 0.06, 4.6); } stroke(g, w, 0.08, [[-1.8, 0.2], [0, 1.7]], 0); stroke(g, w, 0.08, [[1.8, 0.2], [0, 1.7]], 0);
    rect(g, C('#6E4F40', 0.4), -2.5, 1.68, 5, 2.94); rect(g, C('#BFE0D4', 0.95), -2.42, 1.76, 4.84, 2.78);
    poly(g, C('#E9584A', 0.95), [[-2.42, 1.76], [2.42, 1.76], [2.42, 2.02], [-2.42, 2.34]]); dot(g, C('#FFE9A8', 1), 1.65, 3.92, 0.36); g.strokeStyle = C('#FFE9A8', 1); g.lineWidth = 0.05; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(1.65 + Math.cos(a) * 0.43, 3.92 + Math.sin(a) * 0.43); g.lineTo(1.65 + Math.cos(a) * 0.58, 3.92 + Math.sin(a) * 0.58); g.stroke(); }
    R.text(g, '966', -2.2, 3.42, 1.28, '900 $ Overpass, sans-serif', C('#5A1E2C', 0.85), 'left'); R.text(g, 'ideas.', 0.24, 3.42, 0.62, '900 $ Overpass, sans-serif', C('#5A1E2C', 0.85), 'left'); R.text(g, 'None of them worked.', -2.18, 2.76, 0.405, '800 $ Overpass, sans-serif', C('#5A1E2C', 0.85), 'left');
    poly(g, C('#E3EFE6', 1), [[2.42, 4.54], [1.86, 4.54], [2.42, 3.98]]); poly(g, C('#8FB5AA', 0.4), [[1.86, 4.54], [2.42, 3.98], [2.1, 3.9]]); g.globalAlpha = 0.5; for (let i = 0; i < 16; i++) rect(g, C('#F3F7EC', 1), r.r(-2.4, 2.1), r.r(1.8, 4.4), r.r(0.1, 0.4), 0.025); g.globalAlpha = 1;
    rect(g, w, -2.5, 1.5, 5, 0.09); for (const x of [-1.6, 0, 1.6]) { stroke(g, C('#4A4048', 0.5), 0.04, [[x, 4.6], [x, 4.9], [x + 0.16, 4.98]], 1); poly(g, C('#4A4048', 0.5), [[x + 0.1, 5.02], [x + 0.34, 4.92], [x + 0.3, 4.82], [x + 0.08, 4.92]]); }
  } };

  /* the duck. fibreglass over a wire frame, and it knows it is good */
  art.duck = { box: [-2.7, -0.05, 2.9, 5.2], draw(g, C, r, L, v) {
    const y = '#FFC72C', sh = C('#D98A1E', 0.6), hi = C('#FFE27A', 1), m = C(y, 0.92);
    rect(g, C('#B9A79C', 0.8), -2.2, 0, 4.4, 0.34); rect(g, C('#8D7F86', 0.4), -2.2, 0, 4.4, 0.1); rect(g, C('#B9A79C', 0.95), -2.0, 0.34, 4, 0.12);
    const body = [[-2.45, 2.85], [-2.15, 1.5], [-1.2, 0.62], [0.4, 0.46], [1.7, 0.95], [2.15, 1.95], [1.75, 2.85], [0.7, 3.0], [-0.3, 2.42], [-1.35, 2.42], [-2.0, 3.05]];
    shape(g, m, body, 1); g.save(); g.beginPath(); curve(g, body, true, 1); g.clip(); shape(g, sh, [[-2.7, 2.2], [-1.9, 1.35], [-0.5, 0.98], [1, 1.0], [2.2, 1.5], [2.4, 0.2], [-2.7, 0.1]], 1); shape(g, hi, L > 0 ? [[2.3, 1.8], [1.9, 2.75], [1.2, 3], [1.75, 2.2], [1.9, 1.5]] : [[-2.6, 2.8], [-2.1, 1.8], [-1.9, 2.5], [-2.0, 3.1]], 1); g.restore();
    dot(g, m, 1.02, 3.68, 1.12, 1.06); g.save(); g.beginPath(); g.ellipse(1.02, 3.68, 1.12, 1.06, 0, 0, TAU); g.clip(); dot(g, sh, 1.02 - L * 0.62, 3.1, 1.2, 0.72, 0.5 * L); dot(g, m, 1.02 + L * 0.2, 3.82, 1.02, 0.95); dot(g, hi, 1.02 + L * 0.62, 4.2, 0.4, 0.34, -0.5 * L); g.restore();
    /* wing */
    shape(g, sh, [[-1.55, 2.12], [-0.9, 1.42], [0.2, 1.28], [0.85, 1.8], [0.3, 2.2], [-0.6, 2.3]], 1); shape(g, C(y, 1), [[-1.55, 2.18], [-0.85, 1.56], [0.2, 1.42], [0.78, 1.88], [0.3, 2.28], [-0.6, 2.36]], 1); stroke(g, sh, 0.05, [[-0.9, 1.82], [-0.3, 1.68], [0.15, 1.78]], 1);
    /* bill */
    shape(g, C('#F47B20', 0.95), [[1.92, 3.78], [2.3, 3.9], [2.74, 3.72], [2.78, 3.56], [2.4, 3.5], [1.95, 3.42]], 0.9); shape(g, C('#B9501A', 0.6), [[1.95, 3.52], [2.4, 3.5], [2.72, 3.5], [2.5, 3.3], [2.05, 3.28]], 0.9);
    dot(g, C('#FFFFFF', 1), 1.42, 4.02, 0.2, 0.25); dot(g, C('#22222B', 0.6), 1.47, 4.0, 0.135, 0.175); dot(g, C('#FFFFFF', 1), 1.51, 4.07, 0.05); stroke(g, sh, 0.045, [[1.18, 4.38], [1.4, 4.5], [1.62, 4.42]], 1);
    /* seams and one repair */
    g.globalAlpha = 0.35; stroke(g, sh, 0.025, [[-0.1, 0.5], [0.05, 1.3]], 1); stroke(g, sh, 0.025, [[0.3, 2.95], [0.4, 2.4]], 1); g.globalAlpha = 1; rect(g, C('#F6D88A', 0.95), -1.95, 2.0, 0.36, 0.26); for (const p of [[-1.92, 2.03], [-1.63, 2.03], [-1.92, 2.22], [-1.63, 2.22]]) dot(g, sh, p[0], p[1], 0.018);
    const px = v ? -2.68 : -0.72; rrect(g, C('#FFFFFF', 0.98), px, 0.5, 3.6, 0.56, 0.05); g.strokeStyle = C('#1F5FA8', 0.9); g.lineWidth = 0.035; g.beginPath(); g.roundRect(px + 0.05, 0.55, 3.5, 0.46, 0.04); g.stroke(); R.text(g, 'WhatTheDuck', px + 1.8, 0.645, 0.42, '900 $ Overpass, sans-serif', C('#1F5FA8', 0.9));
  } };

  /* ================= the place ================= */
  const W = [O - 1, E + 6, 7];
  cloud('streak', O + 10, 0.045, 0.3, 1.4, W, { v: 2 }); cloud('streak', O + 44, 0.05, 0.16, 1.2, W, { v: 1, flip: true }); cloud('streak', O - 22, 0.04, 0.5, 1.3, W, { v: 0 }); cloud('streak', O + 74, 0.045, 0.46, 1.5, W, { v: 3 });
  /* far tablelands: flat tops, steep sides */
  const flat = (seed, H1, H2, w) => { const h = (X) => { const n = noise(X * w, seed) * 0.7 + noise(X * w * 2.3, seed + 5) * 0.3; return 1.2 + 0.5 * noise(X * 0.5, seed) + H1 * smooth(0.02, 0.1, n) + H2 * smooth(0.3, 0.37, n); }; h.max = H1 + H2 + 2; return h; };
  ridge(0.04, O - 1, E + 5, 6, '#B06A78', flat(3, 17, 13, 0.03), 0.9, 0.85); ridge(0.075, O, E + 4, 6, '#C4604A', flat(11, 11, 9, 0.045), 0.9, 0.85);
  for (const [X, f, v, Xd] of [[9.5, 0.115, 0, 16], [33, 0.11, 1, 46], [60, 0.115, 3], [-13, 0.11, 2, -22], [21, 0.165, 2, 30], [46, 0.17, 0, 66]]) put('butte', O + X, f, { v, win: W, Xd: O + (Xd === undefined ? X : Xd), order: 1 });
  /* sand, in drifts */
  paint(0.2, O - 10, E + 4, (ctx, V, w) => { for (let i = 0; i < 26; i++) { const f = 1 / lerp(1 / 0.2, 1 / 0.8, hash(i * 3.9)), X = O - 6 + hash(i * 1.7) * (E - O + 6), x = V.x(X, f), y = V.y(X, f), rx = (3 + 5 * hash(i)) * V.U * f; if (x < -rx || x > V.W + rx) continue; ctx.fillStyle = R.painter(V.P, f)(i % 2 ? '#F2A36A' : '#A8503F', i % 2 ? 1 : 0.6, 0, 0.55 * w); ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.05 + 1.5, 0, 0, TAU); ctx.fill(); } }, 5);
  for (const [X, f, v] of [[1.5, 0.42, 1], [4.6, 0.62, 0], [7.4, 0.36, 2], [17, 0.5, 2], [20.4, 0.74, 1], [23, 0.4, 0], [33.4, 0.66, 0], [36, 0.42, 2], [37.8, 0.54, 3], [13.4, 0.34, 3], [40, 0.36, 1], [26, 0.32, 2], [-1, 0.34, 0]]) put('saguaro', O + X, f, { v, flip: v === 1 && X > 10 });
  R.scatter([['sage', 0, 2], ['sage', 0, 2], ['prickly', 0, 1, 0.8], ['agave', 0, 1, 0.8], ['rock', 0, 1, 0.7], ['ocotillo', 0, 0, 0.7]], O - 3, E + 1, 0.3, 0.8, 74, 51);
  for (let i = 0; i < 11; i++) put('verge', O - 2 + i * 4, 0.852, { v: 4 }); for (let i = 0; i < 11; i++) put('verge', O - 1 + i * 4, 1.15, { v: 4 });
  put('billboard', O + 12.95, 0.8, { s: 0.72, only: 'tall', order: 2 }); put('duck', O + 29.6, 0.8, { s: 0.8, only: 'tall', order: 2 }); put('duck', O + 26.15, 0.8, { v: 1, s: 0.94, only: 'wide', order: 2 });
  /* front: rocks and sharp plants, tumbleweed */
  R.scatter([['agave', 0, 1, 1], ['prickly', 0, 1, 0.9], ['sage', 0, 2, 1], ['rock', 0, 1, 0.8], ['sage', 0, 2, 1.1]], O + 0.5, E - 1, 1.5, 3.3, 62, 91, { z: -0.35 });
  R.scatter([['rock', 0, 1, 0.3], ['sage', 0, 2, 0.6]], O, E, 1.2, 1.6, 30, 17);
  paint(1.24, O + 1, E - 4, (ctx, V, w) => { const T = V.t * 1.7, per = 26; for (let i = 0; i < 2; i++) { const X = V.cam + 13 - ((T + i * 11 + V.cam * 0.4) % per), b = Math.abs(Math.sin(T * 1.5 + i)) * 0.3; R.drawSprite(ctx, V, { name: 'tumble', X, f: 1.3 + i * 0.3, s: 0.85, v: i, z: 0.3 + b, rot: () => -T * 1.9 - i }, w); } }, 3);
  /* two vultures, no hurry */
  paint(0.11, O + 2, E - 2, (ctx, V, w) => { ctx.fillStyle = R.painter(V.P, 0.35)('#3E2C3A', 0.3, 0, w); for (let i = 0; i < 2; i++) { const a = V.t * 0.35 + i * 2.6, x = V.W * (V.tall ? 0.74 : 0.8) + Math.cos(a) * 44 - (V.cam - O - 18) * 3, y = V.yh * 0.3 + Math.sin(a) * 13 + i * 18, s = (V.tall ? 9 : 12) * (0.75 + 0.25 * Math.sin(a)), tilt = Math.cos(a) * 0.35; ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.beginPath(); ctx.moveTo(-s * 1.7, -s * 0.55); ctx.quadraticCurveTo(-s * 0.7, -s * 0.5, -s * 0.16, -s * 0.08); ctx.lineTo(0, -s * 0.24); ctx.lineTo(s * 0.16, -s * 0.08); ctx.quadraticCurveTo(s * 0.7, -s * 0.5, s * 1.7, -s * 0.55); ctx.quadraticCurveTo(s * 0.8, s * 0.1, s * 0.12, s * 0.16); ctx.lineTo(0, s * 0.42); ctx.lineTo(-s * 0.12, s * 0.16); ctx.quadraticCurveTo(-s * 0.8, s * 0.1, -s * 1.7, -s * 0.55); ctx.fill(); ctx.restore(); } }, 4);
  /* the roadrunner keeps pace for a while, then gets bored */
  paint(1.16, O + 17, O + 28, (ctx, V, w) => {
    const u = (V.cam - O - 17) / 11, X = V.cam + lerp(-3.4, 5, smooth(0, 1, u)), f = 1.13, x = V.x(X, f), y = V.y(X, f), s = V.U * f * 0.62, st = V.cam * 9, k = R.painter(V.P, 1); if (x < -80 || x > V.W + 80) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, -s); ctx.globalAlpha = 1;
    for (const p of [0, Math.PI]) { const a = Math.sin(st + p) * 0.85; stroke(ctx, k('#6A5A50', 0.6), 0.035, [[0, 0.42], [Math.sin(a) * 0.2 + 0.03, 0.24], [Math.sin(a) * 0.36, Math.max(0, 0.06 - Math.cos(st + p) * 0.09)]], 0.6); }
    shape(ctx, k('#6E5646', 0.7), [[-0.95, 0.62], [-0.3, 0.6], [0.1, 0.66], [0.32, 0.6], [0.3, 0.46], [0.02, 0.34], [-0.28, 0.42]], 0.9); shape(ctx, k('#E9D4B4', 1), [[-0.1, 0.42], [0.1, 0.36], [0.3, 0.48], [0.36, 0.6], [0.2, 0.55]], 0.9); stroke(ctx, k('#8A6E58', 0.9), 0.1, [[0.24, 0.58], [0.4, 0.68], [0.52, 0.76]], 1); shape(ctx, k('#6E5646', 0.7), [[0.42, 0.72], [0.34, 0.92], [0.5, 0.87], [0.6, 0.82], [0.62, 0.74], [0.5, 0.69]], 0.8); poly(ctx, k('#4A4048', 0.6), [[0.6, 0.8], [0.86, 0.72], [0.6, 0.73]]); dot(ctx, k('#FFFFFF', 1), 0.55, 0.79, 0.026); dot(ctx, k('#22222B', 0.5), 0.555, 0.79, 0.014); for (let i = 0; i < 7; i++) dot(ctx, k('#F3E6CC', 1), -0.5 + i * 0.1, 0.57 + (i % 2) * 0.04, 0.018, 0.012);
    ctx.restore();
  }, 1);
})(window.R);
