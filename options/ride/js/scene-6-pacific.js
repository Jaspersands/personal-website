/* Down out of the high desert to the end of the continent. Jobs are motorway exits; the last one is the ocean. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, hash, noise, fbm, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, art, put, paint, cloud, stipple, tuft, crown, ridge, ripples } = R;
  const O = R.AT.pacific, E = R.AT.montana;

  art.joshua = { box: [-2.8, 0, 2.8, 6.2], draw(g, C, r, L, v) {
    const bark = C('#6B4A44', 0.45), lt = C('#D08A5E', 1); const tips = [];
    const grow = (x, y, a, l, w, d) => {
      const x1 = x + Math.sin(a) * l, y1 = y + Math.cos(a) * l, mx = (x + x1) / 2 + r.r(-0.08, 0.08), my = (y + y1) / 2; stroke(g, bark, w, [[x, y], [mx, my], [x1, y1]], 1); stroke(g, lt, w * 0.24, [[x + L * w * 0.3, y], [mx + L * w * 0.3, my], [x1 + L * w * 0.25, y1]], 1);
      if (d <= 0) { tips.push([x1, y1, a]); return; } const n = d > 1 && r() > 0.45 ? 3 : 2; for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * r.r(0.75, 1.15) + r.r(-0.15, 0.15); grow(x1, y1, clamp(b, -1.35, 1.35), l * r.r(0.62, 0.85), w * 0.8, d - 1 - (r() > 0.75 ? 1 : 0)); }
    };
    grow(0, 0, r.r(-0.1, 0.1), [1.7, 1.35, 1.9][v % 3], 0.36, 3);
    for (const [x, y, a] of tips) for (let k = 0; k < 2; k++) { g.fillStyle = k ? C('#8E9E5E', 1) : C('#3F5548', 0.35); g.beginPath(); for (let i = 0; i < 24; i++) { const b = a + (i / 23 - 0.5) * 3.7, l = r.r(0.34, 0.5) * (k ? 0.92 : 1); if (k && Math.sin(b) * L < -0.05 && r() > 0.25) continue; const nx = Math.cos(b) * 0.035, ny = -Math.sin(b) * 0.035; g.moveTo(x - nx, y - ny); g.lineTo(x + Math.sin(b) * l, y + Math.cos(b) * l); g.lineTo(x + nx, y + ny); } g.fill(); }
  } };
  art.turbine = { box: [-0.7, 0, 1.6, 27.4], draw(g, C, r, L) { const w = '#FBF3E8'; poly(g, C(w, 0.5), [[-0.55, 0], [0.55, 0], [0.3, 26], [-0.3, 26]]); poly(g, C(w, 1), L > 0 ? [[0.12, 0], [0.55, 0], [0.3, 26], [0.06, 26]] : [[-0.12, 0], [-0.55, 0], [-0.3, 26], [-0.06, 26]]); rrect(g, C(w, 0.85), -0.45, 25.7, 1.9, 0.95, 0.3); } };
  art.blades = { box: [-14, -14, 14, 14], draw(g, C) { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i / 3 * TAU); g.fillStyle = C('#FFF8EE', 0.95); g.beginPath(); g.moveTo(-0.2, 0); g.quadraticCurveTo(-0.75, 2.4, -0.1, 13.6); g.quadraticCurveTo(0.42, 4, 0.24, 0); g.fill(); g.restore(); } dot(g, C('#D8CEC8', 0.8), 0, 0, 0.5); } };
  /* exit signs. the exit number is the year */
  const JOBS = [['2020', 'Sparkiverse'], ['2020', 'Bugcrowd'], ['2023', 'Mindtrip'], ['2024', 'Highnote'], ['2026', 'Smack Tech']];
  art.exit = { box: [-1.75, 0, 1.75, 4], draw(g, C, r, L, v) {
    for (const x of [-1.15, 1.15]) { rect(g, C('#8F97A0', 0.6), x - 0.06, 0, 0.12, 3); rect(g, C('#D8DEE4', 1), L > 0 ? x + 0.01 : x - 0.06, 0, 0.045, 3); }
    const G = C('#006B54', 0.92, 0.12), w = C('#FFFFFF', 1, 0.2); rrect(g, G, 0.32, 3.18, 1.28, 0.52, 0.09); g.strokeStyle = w; g.lineWidth = 0.035; g.beginPath(); g.roundRect(0.36, 3.2, 1.2, 0.46, 0.07); g.stroke(); rrect(g, G, -1.62, 1.72, 3.24, 1.5, 0.13); g.beginPath(); g.roundRect(-1.57, 1.77, 3.14, 1.4, 0.1); g.stroke();
    const [y, n] = JOBS[v]; R.text(g, 'EXIT ' + y, 0.96, 3.33, 0.25, '800 $ Overpass, sans-serif', w); R.text(g, n, -1.42, 2.55, 0.46, '700 $ Overpass, sans-serif', w, 'left'); rect(g, w, -1.42, 2.28, 1.7, 0.035); R.text(g, 'summer', -1.42, 1.94, 0.26, '700 $ Overpass, sans-serif', w, 'left');
    g.save(); g.translate(1.05, 2.16); g.rotate(-0.75); g.fillStyle = w; g.beginPath(); g.moveTo(-0.055, -0.3); g.lineTo(0.055, -0.3); g.lineTo(0.055, 0.1); g.lineTo(0.2, -0.04); g.lineTo(0.2, 0.12); g.lineTo(0, 0.33); g.lineTo(-0.2, 0.12); g.lineTo(-0.2, -0.04); g.lineTo(-0.055, 0.1); g.fill(); g.restore();
  } };
  /* fan palm: tall, thin, a skirt of dead fronds */
  art.palm = { box: [-2.6, 0, 2.6, 13.4], draw(g, C, r, L, v) {
    const H = [11.2, 9.4, 10.4, 8.4][v % 4], lean = [0.5, -0.35, 0.2, -0.6][v % 4], p = [[0, 0], [lean * 0.2, H * 0.35], [lean * 0.62, H * 0.7], [lean, H]]; stroke(g, C('#6A4B48', 0.4), 0.3, p, 1); stroke(g, C('#6A4B48', 0.4), 0.42, [[0, 0], [lean * 0.03, H * 0.08]], 0); stroke(g, C('#E39A6C', 1), 0.08, p.map((q) => [q[0] + L * 0.1, q[1]]), 1);
    const x = lean, y = H, fan = (a, l, R1, c, seed) => { const ex = x + Math.sin(a) * l, ey = y + Math.cos(a) * l * 0.8; stroke(g, c, 0.035, [[x, y], [ex, ey]], 0); const b0 = a + (Math.abs(a) > 1.3 ? Math.sign(a) * 0.35 : 0); g.fillStyle = c; g.beginPath(); for (let j = -8; j <= 8; j++) { const b = b0 + j * 0.155, ll = R1 * (1 - Math.abs(j) * 0.028) * (0.93 + 0.1 * hash(seed + j)), n = 0.052; const px = ex + Math.sin(b) * ll, py = ey + Math.cos(b) * ll - (Math.abs(b) > 1 ? 0.12 * (Math.abs(b) - 1) : 0); g.moveTo(ex, ey); g.lineTo(ex + Math.sin(b - n) * ll * 0.62, ey + Math.cos(b - n) * ll * 0.62); g.lineTo(px, py); g.lineTo(ex + Math.sin(b + n) * ll * 0.62, ey + Math.cos(b + n) * ll * 0.62); } g.fill(); };
    shape(g, C('#7A5A48', 0.35), [[x - 0.12, y + 0.1], [x - 0.42, y - 0.5], [x - 0.4, y - 1.3], [x - 0.18, y - 1.75], [x + 0.18, y - 1.75], [x + 0.4, y - 1.3], [x + 0.42, y - 0.5], [x + 0.12, y + 0.1]], 0.8); for (let i = 0; i < 7; i++) stroke(g, C(i % 2 ? '#D08E62' : '#5E4440', i % 2 ? 1 : 0.4), 0.035, [[x + (i - 3) * 0.05, y], [x + (i - 3) * 0.12, y - 0.8], [x + (i - 3) * 0.085, y - 1.6 - hash(i) * 0.2]], 1);
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 4.4 + r.r(-0.08, 0.08); fan(a, r.r(0.75, 0.95), 0.95, C('#2F4A44', 0.12), i); }
    for (let i = 0; i < 10; i++) { const a = (i / 9 - 0.5) * 3.9 + r.r(-0.1, 0.1); fan(a, r.r(0.5, 0.82), 0.86, C('#56774F', Math.sin(a) * L > 0 ? 0.8 : 0.35), i + 20); }
    for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * 2.4 + L * 0.42 + r.r(-0.1, 0.1); fan(a, r.r(0.3, 0.6), 0.78, C('#A9A85E', 1), i + 40); }
  } };
  art.lifeguard = { box: [-3, 0, 3.4, 5.6], draw(g, C, r, L) {
    const w = '#7FC4CC', p = C('#E9DCC4', 0.7); for (const x of [-1.5, -0.4, 0.7, 1.6]) stroke(g, p, 0.14, [[x, 0], [x * 0.94, 1.6]], 0, 'butt'); stroke(g, p, 0.1, [[-1.5, 0.2], [0.7, 1.5]], 0); stroke(g, p, 0.1, [[1.6, 0.2], [-0.4, 1.5]], 0); poly(g, C('#D8C8B0', 0.6), [[1.9, 1.6], [3.3, 0], [3.1, 0], [1.6, 1.6]]);
    rect(g, p, -2.2, 1.55, 4.4, 0.2); rect(g, C(w, 0.7), -1.5, 1.75, 3, 2.3); rect(g, C(w, L > 0 ? 1 : 0.3), 0.7, 1.75, 0.8, 2.3); rect(g, C('#33506A', 0.5), -1.2, 2.6, 1.6, 1.0); poly(g, C('#A9D8DE', 1), [[-1.2, 3], [-0.6, 3.6], [-1.2, 3.6]]); poly(g, C('#E4533D', 0.9), [[-2.3, 4], [2.4, 4], [1.9, 4.6], [-1.8, 4.6]]); rect(g, C('#FFF3E0', 1), -2.3, 3.96, 4.7, 0.12); for (const x of [-2.1, -1.6, 1.6, 2.1]) rect(g, p, x, 1.75, 0.06, 0.85); rect(g, p, -2.2, 2.55, 0.7, 0.07); rect(g, p, 1.5, 2.55, 0.7, 0.07); stroke(g, p, 0.05, [[-1.2, 4.6], [-1.2, 5.5]], 0); poly(g, C('#FFC93A', 1), [[-1.2, 5.5], [-0.3, 5.3], [-1.2, 5.05]]);
  } };
  art.rings = { box: [-2, 0, 2, 5.4], draw(g, C, r, L) {
    const s = C('#4E5F78', 0.55), l = C('#F2B98A', 1); for (const x of [-1.75, 1.75]) { stroke(g, s, 0.13, [[x, 0], [x * 0.86, 5]], 0); stroke(g, l, 0.04, [[x + L * 0.04, 0], [x * 0.86 + L * 0.04, 5]], 0); } stroke(g, s, 0.14, [[-1.62, 5], [1.62, 5]], 0); stroke(g, l, 0.045, [[-1.62, 5.05], [1.62, 5.05]], 0);
    for (const x of [-0.32, 0.32]) { stroke(g, C('#F6E6D0', 0.9), 0.045, [[x * 1.1, 5], [x, 2.86]], 0); g.strokeStyle = C('#8A5636', 0.5); g.lineWidth = 0.075; g.beginPath(); g.arc(x, 2.66, 0.19, 0, TAU); g.stroke(); g.strokeStyle = C('#E8B27C', 1); g.lineWidth = 0.04; g.beginPath(); g.arc(x + L * 0.01, 2.67, 0.19, 0, TAU); g.stroke(); } rrect(g, C('#A33A4A', 0.6), -1.3, 0, 2.6, 0.2, 0.05); rrect(g, C('#D9596A', 1), -1.3, 0.12, 2.6, 0.08, 0.04);
  } };
  art.finish = { box: [-3.3, 0, 3.3, 5.6], draw(g, C, r, L) {
    const a = C('#D8262C', 0.7), h = C('#FF6A55', 1), d = C('#8C1B33', 0.35); g.lineCap = 'butt'; const arch = (w, c, k) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-2.55 + k, 0); g.lineTo(-2.55 + k, 3.1); g.bezierCurveTo(-2.55 + k, 4.6, -1.9, 4.72 + k * 0.5, 0, 4.72 + k * 0.5); g.bezierCurveTo(1.9, 4.72 + k * 0.5, 2.55 + k, 4.6, 2.55 + k, 3.1); g.lineTo(2.55 + k, 0); g.stroke(); }; arch(1.25, d, 0); arch(1.05, a, L * 0.04); arch(0.22, h, L * 0.3);
    for (const x of [-2.55, 2.55]) for (let y = 0.7; y < 3.4; y += 0.85) rect(g, d, x - 0.6, y, 1.2, 0.04); rrect(g, C('#FFFFFF', 0.97), -1.85, 4.28, 3.7, 0.92, 0.1); R.text(g, 'FINISH', 0, 4.5, 0.66, '900 $ Overpass, sans-serif', C('#1B1F2E', 0.8)); rrect(g, C('#16181F', 0.8), -0.95, 3.45, 1.9, 0.66, 0.08); R.text(g, '5:18', 0, 3.58, 0.56, '900 $ Overpass, sans-serif', C('#FF5A3C', 1, 0.8));
  } };
  art.pier = { box: [-46, -1, 34, 24], draw(g, C, r, L) { const d = C('#4A3352', 0.35); rect(g, d, -46, 4, 80, 0.9); for (let x = -45; x < 34; x += 2.4) rect(g, d, x, -1, 0.45, 5.2); for (let x = -45; x < 34; x += 0.9) rect(g, d, x, 4.9, 0.12, 1); rect(g, d, -46, 5.8, 80, 0.14); for (const [x, w, h] of [[-34, 9, 4], [-23, 6, 3], [18, 11, 4.4]]) { rect(g, d, x, 4.9, w, h); poly(g, d, [[x - 0.6, 4.9 + h], [x + w + 0.6, 4.9 + h], [x + w / 2, 7.2 + h]]); } g.strokeStyle = d; g.lineWidth = 0.34; g.beginPath(); g.arc(2, 14, 8, 0, TAU); g.stroke(); g.lineWidth = 0.16; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(2, 14); g.lineTo(2 + Math.cos(a) * 8, 14 + Math.sin(a) * 8); g.stroke(); dot(g, C(i % 2 ? '#FFD27A' : '#FF8A5A', 1, 0.8), 2 + Math.cos(a) * 8, 14 + Math.sin(a) * 8, 0.6); } g.lineWidth = 0.5; g.beginPath(); g.moveTo(-3, 4.9); g.lineTo(2, 14); g.lineTo(7, 4.9); g.stroke(); } };
  art.surfboards = { box: [-1.2, 0, 1.3, 2.7], draw(g, C, r, L) { [['#F6C945', -0.7, 0.08], ['#E4533D', -0.2, -0.03], ['#7FC4CC', 0.3, 0.05], ['#FFF3E0', 0.8, -0.06]].forEach(([c, x, a]) => { g.save(); g.translate(x, 0); g.rotate(a); shape(g, C(c, 0.55), [[-0.2, 0.05], [-0.26, 1.2], [-0.12, 2.3], [0, 2.55], [0.12, 2.3], [0.26, 1.2], [0.2, 0.05]], 0.9); shape(g, C(c, 1), [[L * 0.2, 0.05], [L * 0.26, 1.2], [L * 0.12, 2.3], [0, 2.55], [L * 0.08, 1.2]], 0.9); stroke(g, C('#4A3352', 0.5), 0.02, [[0, 0.1], [0, 2.4]], 0); g.restore(); }); rect(g, C('#8A6450', 0.6), -1.1, 0.8, 2.3, 0.09); } };
  art.beachgrass = { box: [-0.7, -0.03, 0.7, 0.95], draw(g, C, r, L, v) { tuft(g, C('#4A3A52', 0.3), 0, 0, 0.8, 15, r, 0.75, 0.013); tuft(g, C('#C98E5E', 1), L * 0.06, 0, 0.7, 9, r, 0.75, 0.011); } };
  art.towel = { box: [-1, -0.1, 1, 0.5], draw(g, C) { poly(g, C('#E4533D', 0.95), [[-0.8, 0.02], [0.7, 0.02], [0.85, 0.16], [-0.62, 0.16]]); for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.38; poly(g, C('#FFF3E0', 1), [[a, 0.02], [a + 0.15, 0.02], [a + 0.32, 0.16], [a + 0.17, 0.16]]); } } };

  /* ================= the place ================= */
  const W1 = [O - 2, O + 23, 5], W2 = [O + 14, E + 5, 6];
  cloud('streak', O + 14, 0.045, 0.52, 1.5, [O, E + 5, 7], { v: 2 }); cloud('streak', O + 34, 0.05, 0.7, 1.7, [O, E + 5, 7], { v: 3 }); cloud('streak', O + 54, 0.045, 0.34, 1.5, [O, E + 5, 7], { v: 1, flip: true }); cloud('streak', O + 66, 0.05, 0.8, 1.4, [O, E + 5, 7], { v: 0 }); cloud('streak', O - 14, 0.045, 0.78, 1.3, [O, E + 5, 7], { v: 1 }); cloud('streak', O + 30, 0.04, 0.17, 1.2, [O, E + 5, 7], { v: 2, flip: true });
  const m1 = (X) => 17 + 11 * fbm(X * 0.028, 21, 4) + 4 * Math.abs(Math.sin(X * 0.05)); m1.max = 30; ridge(0.05, O - 1, O + 24, 5, '#8E5A86', m1, 0.9, 0.7);
  const m2 = (X) => 5.6 + 4.2 * fbm(X * 0.05, 33, 3); m2.max = 10; ridge(0.11, O - 1, O + 23, 5, '#A35A5A', m2, 0.9, 0.7);
  for (const [X, f, k] of [[-12, 0.1, 5], [-3, 0.108, 6.5], [5, 0.1, 6], [13, 0.108, 5.4], [21, 0.1, 6.4], [29, 0.108, 5.6], [38, 0.1, 5.6], [47, 0.108, 5], [56, 0.1, 6], [-22, 0.105, 6]]) { put('turbine', O + X, f, { win: W1, z: k - 1.6, s: 0.9 }); put('blades', O + X, f, { win: W1, z: k - 1.6 + 26.1 * 0.9, s: 0.9, order: 1, rot: (V) => -V.t * (0.8 + (X % 5) * 0.06) - X }); }
  for (const [X, f, v] of [[-3, 0.5, 1], [0.6, 0.72, 0], [4, 0.38, 2], [6.8, 0.6, 1], [9.4, 0.32, 0], [14.4, 0.46, 2], [18, 0.36, 1], [20.4, 0.54, 0], [11.4, 0.3, 1], [-6, 0.34, 0]]) put('joshua', O + X, f, { v });
  R.scatter([['sage', 0, 2], ['rock', 0, 1, 0.7], ['sage', 0, 2]], O - 1, O + 21, 0.3, 0.8, 34, 63);
  for (let i = 0; i < 5; i++) put('exit', O + 6.4 + i * 3.9, 0.845, { v: i, order: 2, s: 0.96 });
  R.scatter([['agave', 0, 1, 1], ['sage', 0, 2, 1], ['rock', 0, 1, 0.8], ['beachgrass', 0, 2]], O, O + 23, 1.45, 3.3, 44, 13, { z: -0.3 });

  /* the ocean, with the sun going into it */
  paint(0.1005, O + 10, E + 10, (ctx, V, w) => {
    const P = V.P, a = O + 26.5, f1 = 0.44, [y0, y1] = R.sheet(ctx, V, a, E + 9, 0.018, f1); ctx.save(); const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, css(mix(P.w0, P.w1, 0.12))); gr.addColorStop(0.3, css(mix(P.w0, P.w1, 0.55))); gr.addColorStop(1, css(P.w1)); ctx.fillStyle = gr; ctx.globalAlpha = w; ctx.fill(); ctx.clip();
    ripples(ctx, V, y0 + 2, y1, V.tall ? 40 : 80, 5, css(mix(P.w0, P.sunC, 0.35)), 0.5 * w, 0.4, 0.6);
    ctx.fillStyle = css(P.sunC); for (let i = 0; i < 26; i++) { const d = Math.pow(i / 26, 1.15), y = lerp(y0 + 1, y1, d), ww = lerp(V.sunR * 0.95, V.sunR * 0.5, d) * (0.45 + 0.55 * hash(i * 3 + Math.floor(V.t * 2.2 + hash(i) * 3))); ctx.globalAlpha = w * (0.95 - d * 0.55); ctx.beginPath(); ctx.ellipse(V.sunX + (hash(i * 7 + Math.floor(V.t * 2.2 + hash(i) * 3)) - 0.5) * V.sunR * 0.8 * (0.3 + d), y, ww, 1 + d * 2.1, 0, 0, TAU); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
  }, 5);
  /* breakers and wet sand */
  paint(0.445, O + 12, E + 8, (ctx, V, w) => { const k = R.painter(V.P, 0.5), a = O + 26.5, b = E + 9; for (let j = 0; j < 3; j++) { const f = 0.445 + j * 0.028 + 0.012 * Math.sin(V.t * 0.6 + j * 2), xa = Math.max(-10, V.x(a + 0.5 + j, f)), xb = Math.min(V.W + 10, V.x(b, f)); if (xb <= xa) continue; ctx.fillStyle = j === 2 ? css(mix(V.P.w0, V.P.gB, 0.55), 0.5 * w) : k('#FFF1DE', 1, 0, (0.85 - j * 0.25) * w); ctx.beginPath(); ctx.moveTo(xa, V.y(a, f)); for (let x = xa; x <= xb; x += 10) ctx.lineTo(x, V.y(V.cam, f) + Math.sin(x * 0.021 + V.t * 0.8 + j * 2) * 2 + Math.sin(x * 0.053 - V.t + j) * 1.3); const th = [4, 3, 9][j] * V.U / 90; for (let x = xb; x >= xa; x -= 10) ctx.lineTo(x, V.y(V.cam, f) + th + Math.sin(x * 0.017 + V.t * 0.6 + j) * 2.4); ctx.fill(); } }, 4);
  put('pier', O + 62, 0.085, { win: W2, Xd: O + 78, z: -0.6, s: 0.9 });
  for (const [X, f, v] of [[24.6, 0.62, 0], [26.4, 0.5, 1], [28.4, 0.68, 2], [33.8, 0.56, 3], [36, 0.46, 0], [45.4, 0.64, 1], [47.2, 0.52, 2], [49.6, 0.7, 0], [51.2, 0.48, 3], [22.6, 0.42, 3]]) put('palm', O + X, f, { v, sway: 0.008 });
  put('lifeguard', O + 38.8, 0.56, { Xd: O + 41.5 }); put('surfboards', O + 34.4, 0.72, {}); put('towel', O + 36.6, 0.66, {});
  put('rings', O + 30.6, 0.76, { s: 1.02, Xd: O + 30.4 }); put('finish', O + 43.1, 0.8, { s: 0.95, Xd: O + 42 });
  /* pelicans in a line */
  paint(0.12, O + 22, E + 2, (ctx, V, w) => { ctx.fillStyle = R.painter(V.P, 0.3)('#4A2F50', 0.25, 0, w); for (let i = 0; i < 6; i++) { const x = V.W * 1.05 - (V.cam - O - 22) * 9 - i * 24 + V.t * 3, y = V.yh * 0.7 + i * 2.5 + Math.sin(V.t * 1.2 + i * 0.6) * 3, s = V.tall ? 7 : 9, fl = Math.sin(V.t * 3.4 + i * 0.7) * s * 0.55; if (x < -20 || x > V.W + 20) continue; ctx.beginPath(); ctx.moveTo(x - s * 1.7, y - fl); ctx.quadraticCurveTo(x - s * 0.6, y - s * 0.36, x, y - s * 0.12); ctx.quadraticCurveTo(x + s * 0.6, y - s * 0.36, x + s * 1.7, y - fl); ctx.quadraticCurveTo(x + s * 0.5, y + s * 0.12, x + s * 0.3, y + s * 0.2); ctx.lineTo(x + s * 0.95, y + s * 0.26); ctx.lineTo(x + s * 0.2, y + s * 0.34); ctx.quadraticCurveTo(x - s * 0.5, y + s * 0.2, x - s * 1.7, y - fl); ctx.fill(); } }, 4);
  for (let i = 0; i < 13; i++) { put('verge', O - 1 + i * 4, 0.852, { v: 4 }); put('verge', O + i * 4, 1.15, { v: 4 }); }
  R.scatter([['beachgrass', 0, 2, 1]], O + 24, E - 2, 1.35, 3.2, 40, 29, { z: -0.25 });
})(window.R);
