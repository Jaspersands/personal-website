/* Jasper to Banff by moonlight. The mountain is traced from the photo hanging at the viewpoint: same skyline, same glacier, same fans of scree. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, rng, hash, noise, fbm, rgb, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, art, put, paint, cloud, stipple, tuft, crown, ridge, title, ripples } = R;
  const O = R.AT.icefields, E = R.AT.newyork;

  /* photo pixels to drawing metres: 1800 px wide becomes 172 m, the lake shore is zero */
  const M = (p) => p.map(([x, y]) => [(x - 900) * 0.0956, (716 - y) * 0.0956]);
  art.icefield = { box: [-88, -1, 92, 62], air: 0.17, draw(g, C, r, L) {
    const rock = ['#A9BFD0', '#6F8AA6', '#3F557C'], snow = '#FFFFFF';
    /* the peak behind the glacier */
    R.massif(g, C, r, L, M([[820, 430], [870, 360], [920, 318], [965, 323], [1000, 316], [1060, 310], [1132, 296], [1200, 330], [1240, 420]]), 20, { rock, snow: 34, jag: 0.8, every: 2.4 });
    /* the icefield spilling over between the two mountains */
    poly(g, C(snow, 0.94), M([[500, 334], [560, 352], [640, 374], [705, 380], [765, 392], [835, 396], [880, 382], [930, 372], [985, 378], [965, 410], [905, 446], [850, 482], [822, 516], [812, 530], [796, 512], [772, 486], [730, 462], [660, 448], [600, 420], [540, 380]]));
    poly(g, C('#9CC4DC', 0.7), M([[640, 374], [705, 380], [765, 392], [835, 396], [880, 382], [900, 392], [850, 420], [780, 424], [720, 410]])); for (let i = 0; i < 9; i++) stroke(g, C('#7FAFCB', 0.6), 0.22, M([[700 + i * 16, 424 + i * 5], [740 + i * 14, 444 + i * 6], [770 + i * 9, 470 + i * 5]]), 0.8); poly(g, C(rock[2], 0.3), M([[762, 414], [790, 408], [806, 420], [788, 432], [768, 428]]));
    /* left mountain */
    R.massif(g, C, r, L, M([[-20, 640], [120, 560], [190, 520], [252, 470], [300, 446], [345, 436], [374, 400], [398, 360], [430, 338], [470, 333], [508, 336], [548, 372], [590, 402], [626, 418], [642, 440], [700, 455], [762, 480], [806, 522], [800, 556], [742, 600], [690, 640], [640, 700]]), 0, { rock, snow: 34, jag: 0.95, every: 1.5, strata: 9, tilt: 0.02 });
    /* the massif on the right */
    R.massif(g, C, r, L, M([[690, 640], [742, 600], [792, 566], [822, 518], [846, 488], [902, 450], [946, 408], [984, 368], [1010, 350], [1052, 372], [1096, 366], [1128, 332], [1146, 290], [1170, 267], [1222, 261], [1236, 234], [1256, 203], [1292, 201], [1350, 213], [1376, 194], [1396, 160], [1424, 118], [1446, 102], [1490, 109], [1530, 118], [1572, 122], [1612, 146], [1656, 176], [1690, 160], [1720, 153], [1746, 174], [1776, 205], [1804, 219], [1850, 330]]), 0, { rock, snow: 47, jag: 1.05, every: 1.05, strata: 12, tilt: 0.016 });
    /* scree: long pale fans out of the gullies */
    const fan = (top, a, b, k) => { poly(g, C(k ? '#C9D3D2' : '#93A6B4', k ? 0.95 : 0.6), M([top, [lerp(top[0], b[0], 0.45), lerp(top[1], b[1], 0.42)], b, a, [lerp(top[0], a[0], 0.55), lerp(top[1], a[1], 0.5)]])); };
    fan([1016, 494], [742, 652], [890, 676], 0); fan([1012, 500], [700, 640], [830, 668], 1); fan([1210, 520], [860, 706], [1010, 712], 0); fan([1204, 530], [826, 700], [930, 712], 1); fan([1398, 556], [1090, 714], [1230, 716], 1); fan([1560, 560], [1290, 716], [1430, 716], 0); fan([950, 504], [730, 628], [788, 640], 1);
    for (let i = 0; i < 16; i++) { const x = r.r(740, 1240), y = r.r(600, 690); stroke(g, C('#4E6A86', 0.4, 0, 0.6), 0.2, M([[x + 60, y - 34], [x, y]]), 0); }
    /* trees come up to meet it */
    g.fillStyle = C('#1E4A58', 0.4); g.beginPath(); g.moveTo(-90, -1); for (let x = -90; x < 92; x += 0.8) { const h = 2.2 + 2.4 * fbm(x * 0.05, 3) + 5.4 * Math.pow(clamp((x - 40) / 50), 1.4) + 6 * Math.pow(clamp((-x - 34) / 50), 1.4); g.lineTo(x, h * 0.6); g.lineTo(x + 0.4, h * 0.6 + r.r(0.6, 1.7)); } g.lineTo(92, -1); g.fill();
  } };
  art.sidepeak = { box: [-46, -1, 46, 40], air: 0.09, draw(g, C, r, L, v) { const sky = [], n = 11; for (let i = 0; i <= n; i++) { const u = i / n, e = Math.pow(Math.sin(Math.PI * u), 0.8); sky.push([-44 + u * 88, 1 + e * ((i + v) % 2 ? r.r(24, 36) : r.r(14, 22))]); } R.massif(g, C, r, L, sky, 0, { rock: ['#A9BFD0', '#6F8AA6', '#3F557C'], snow: 20, jag: 1.2, every: 1.6, strata: 7, tilt: 0.02 }); } };
  /* subalpine spruce: tall, very narrow, ragged */
  art.spruce = { box: [-1.6, 0, 1.6, 12.4], draw(g, C, r, L, v) {
    const H = [12, 10, 8.4, 11, 6.4][v % 5], W0 = [0.95, 0.85, 0.9, 0.7, 0.85][v % 5]; rect(g, C('#4A4A60', 0.4), -0.09, 0, 0.18, 1); const n = Math.round(H * 3.4);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), y = lerp(0.45, H - 0.3, t), w = W0 * lerp(1, 0.09, Math.pow(t, 0.75)) * (0.7 + 0.55 * hash(i * 3.7 + v * 5)); for (const s of [-1, 1]) { const lit = s === L; shape(g, C(lit ? '#6FA0A0' : '#24495A', lit ? (hash(i * 1.9 + v) > 0.3 ? 0.9 : 0.5) : 0.18), [[0, y + 0.34], [s * w * 0.42, y + 0.1], [s * w, y - w * 0.4], [s * w * 0.62, y - w * 0.3], [s * w * 0.5, y - w * 0.42], [s * w * 0.12, y - 0.12]], 0.55); } } shape(g, C('#6FA0A0', 0.9), [[-0.06, H - 0.6], [0, H + 0.3], [0.06, H - 0.6]], 0.6);
  } };
  art.goat = { box: [-0.9, 0, 1.0, 1.5], draw(g, C, r, L) { const w = C('#FFFFFF', 1), s = C('#B9CADC', 0.5), k = C('#2B3350', 0.4); for (const x of [-0.42, -0.24, 0.26, 0.42]) stroke(g, x > 0 ? w : s, 0.1, [[x, 0.62], [x + 0.02, 0.06]], 0); shape(g, w, [[-0.66, 0.96], [-0.5, 1.14], [-0.05, 1.16], [0.36, 1.26], [0.52, 1.1], [0.5, 0.62], [0.3, 0.44], [-0.4, 0.44], [-0.62, 0.62]], 0.9); shape(g, s, [[-0.6, 0.66], [-0.2, 0.6], [0.3, 0.6], [0.46, 0.64], [0.3, 0.42], [-0.4, 0.42]], 0.8); shape(g, w, [[0.38, 1.24], [0.56, 1.4], [0.74, 1.36], [0.9, 1.16], [0.8, 1.1], [0.62, 1.1], [0.46, 1.0]], 0.8); shape(g, w, [[0.7, 1.12], [0.78, 1.0], [0.72, 0.86], [0.66, 1.0]], 0.8); stroke(g, k, 0.03, [[0.56, 1.4], [0.52, 1.56], [0.44, 1.64]], 1); dot(g, k, 0.72, 1.28, 0.02); dot(g, k, 0.88, 1.18, 0.022); } };
  art.boulder = { box: [-1.6, -0.1, 1.6, 1.3], draw(g, C, r, L, v) { const P = [[[-1.4, 0], [-1.2, 0.6], [-0.5, 1.1], [0.4, 1.0], [1.1, 0.55], [1.4, 0]], [[-1.3, 0], [-0.9, 0.5], [0, 0.7], [0.8, 0.95], [1.3, 0.4], [1.45, 0]], [[-1.2, 0], [-1, 0.8], [-0.2, 1.0], [0.6, 0.6], [1.2, 0.5], [1.3, 0]]][v % 3], c = [(P[2][0] + P[3][0]) / 2, 0.42]; poly(g, C('#4C6488', 0.25), P); poly(g, C('#7F9BB6', 0.7), [P[2], P[3], c]); poly(g, C('#A9C3D4', 1), L < 0 ? [P[0], P[1], P[2], c, [c[0] - 0.5, 0]] : [P[5], P[4], P[3], c, [c[0] + 0.5, 0]]); poly(g, C('#D5E6EC', 1), L < 0 ? [P[1], P[2], [P[2][0] - 0.1, P[2][1] - 0.16], [P[1][0] + 0.12, P[1][1] - 0.1]] : [P[4], P[3], [P[3][0] + 0.1, P[3][1] - 0.16], [P[4][0] - 0.12, P[4][1] - 0.1]]); } };
  art.fireweed = { box: [-0.4, -0.03, 0.4, 1.3], draw(g, C, r, L, v) { for (let k = 0; k < 2 + v % 2; k++) { const x = r.r(-0.18, 0.18), h = r.r(0.78, 1.05), t = x + r.r(-0.08, 0.08); stroke(g, C('#3C6A70', 0.6), 0.016, [[x, 0], [t, h]], 0); for (let i = 0; i < 9; i++) { const y = h * (0.12 + i * 0.05), s = i % 2 ? 1 : -1; shape(g, C(s === L ? '#7FAFA4' : '#33606A', s === L ? 0.95 : 0.4), [[x, y], [x + s * 0.1, y + 0.07], [x + s * 0.2, y + 0.05], [x + s * 0.1, y - 0.01]], 0.8); } for (let i = 0; i < 26; i++) { const u = i / 25, w = 0.075 * (1 - u) + 0.008; dot(g, C(i % 3 ? '#D86AB0' : '#F2A3D0', 0.95, 0.12), lerp(x, t, 0.6 + u * 0.4) + Math.sin(i * 2.4) * w, h * (0.62 + 0.42 * u), 0.026 * (1 - u * 0.5)); } } } };

  /* ================= the place ================= */
  const W = [O - 4, E + 1, 6];
  title([{ t: 'Jasper', s: 0.62 }, { t: 'to Banff', s: 0.62 }, { t: '2025', s: 0.38, gap: 0.12 }], O - 1.4, 0.2, 0.13, [O + 1.5, O + 9.5, 1.8], { wide: 0.36, Xd: O - 9, yD: 0.12, lh: 1.16 });
  /* the moon, and the lights over it later on */
  const moonAt = (V) => [V.W * (V.tall ? 0.8 : 0.6), V.yh * (V.tall ? 0.2 : 0.17), (V.tall ? V.W * 0.062 : V.H * 0.05)];
  R.moonAt = moonAt;
  paint(0.0006, O + 2, E + 5, (ctx, V, w) => { const [x, y, r] = moonAt(V), q = r * 6.5; ctx.globalAlpha = 0.34 * w; ctx.drawImage(R.tintOnce('#BFE3F2'), x - q, y - q, q * 2, q * 2); ctx.globalAlpha = w; ctx.fillStyle = '#FBF6E3'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#DDE3DC'; for (const [a, b, c] of [[-0.3, -0.25, 0.26], [0.1, -0.42, 0.17], [0.32, 0.05, 0.22], [-0.12, 0.34, 0.2], [0.42, 0.42, 0.1], [-0.52, 0.18, 0.11]]) { ctx.beginPath(); ctx.ellipse(x + a * r, y + b * r, c * r, c * r * 0.85, 0.4, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }, 4);
  /* aurora: painted small and soft, then stretched. three curtains hanging off wandering lines */
  const au = document.createElement('canvas'), slice = document.createElement('canvas'); let auKey = '', auT = -9;
  function auroraTile(V) {
    const w = Math.ceil(V.W / 4), h = Math.ceil(V.yh / 4), g = au.getContext('2d'); if (auKey !== w + 'x' + h) { au.width = w; au.height = h; auKey = w + 'x' + h; auT = -9; }
    if (!slice.width || slice.width !== 24) { slice.width = 24; slice.height = 128; const s = slice.getContext('2d'), im = s.createImageData(24, 128), c0 = rgb('#B9FFD0'), c1 = rgb('#3FE0A0'), c2 = rgb('#3AA8C8'), c3 = rgb('#9A6AE0'); for (let y = 0; y < 128; y++) for (let x = 0; x < 24; x++) { const v = y / 127, q = Math.exp(-Math.pow((x - 11.5) / 5.4, 2)), up = Math.pow(v, 1.7) * (1 - smooth(0.94, 1, v)); const c = v > 0.86 ? mix(c1, c0, (v - 0.86) / 0.14) : v > 0.45 ? mix(c2, c1, (v - 0.45) / 0.41) : mix(c3, c2, v / 0.45), i = (y * 24 + x) * 4; im.data[i] = c[0] * 255; im.data[i + 1] = c[1] * 255; im.data[i + 2] = c[2] * 255; im.data[i + 3] = 255 * q * up; } s.putImageData(im, 0, 0); }
    if (Math.abs(V.t - auT) < 0.045) return; auT = V.t; g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; const n = Math.ceil(w / 3.2);
    for (const [k, by, amp, hh, al, sp] of [[0, 0.66, 0.1, 0.6, 0.52, 0.05], [1, 0.46, 0.08, 0.5, 0.34, -0.04], [2, 0.82, 0.06, 0.5, 0.34, 0.07]]) for (let i = -2; i < n + 2; i++) { const u = i / n, d = u * (V.tall ? 1.1 : 2.2) + k * 3.3 + V.cam * 0.006, y = h * (by - u * 0.12 + amp * Math.sin(d * 2.1 + V.t * sp) + amp * 0.5 * Math.sin(d * 4.3 - V.t * sp * 1.4) + amp * 0.12 * Math.sin(d * 23 + V.t * 0.3)), b = 0.4 + 0.6 * noise(d * 4 + V.t * 0.2, k + 3), c = 0.62 + 0.38 * noise(d * 34 - V.t * 0.5, k + 9), H2 = h * hh * (0.8 + 0.35 * noise(d * 3 + V.t * 0.1, k + 5)); g.globalAlpha = clamp(al * (b + 0.35) * c); g.drawImage(slice, i * 3.2 - 5, y - H2, 11, H2); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  paint(0.0007, O + 21, E + 2, (ctx, V, w) => { auroraTile(V); ctx.globalAlpha = 0.92 * w; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(au, 0, 0, V.W, V.yh); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; V.aurora = w; }, 7);
  for (const [X, f, v, Xd] of [[-74, 0.034, 1, -96], [152, 0.034, 2, 176], [-34, 0.03, 3, 80], [250, 0.034, 0, 280]]) put('sidepeak', O + X, f, { v, win: W, Xd: O + Xd });
  put('icefield', O + 34, 0.047, { win: W, order: 2, Xd: O + 62 });
  /* the lake under the glacier */
  paint(0.07, O - 2, E + 2, (ctx, V, w) => { const [y0, y1] = R.sheet(ctx, V, O - 200, O + 400, 0.052, 0.15); ctx.globalAlpha = w; const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, css(mix(V.P.w0, V.P.haze, 0.35))); gr.addColorStop(1, css(mix(V.P.w0, V.P.w1, 0.4))); ctx.fillStyle = gr; ctx.fill(); ctx.globalAlpha = 1; }, 5, 9);
  R.forest(0.16, O - 2, E + 2, 6, '#1C4358', 3.4, 7.4, 31, { step: 0.85, rise: (X) => 0.3 + 0.9 * noise(X * 0.06, 28) }); R.forest(0.24, O - 2, E + 2, 6, '#163A50', 3.4, 7.2, 47, { step: 0.75, rise: (X) => 0.1 + 0.7 * noise(X * 0.08, 38) });
  for (const [X, f, v] of [[-1.4, 0.7, 0], [0.6, 0.56, 1], [2.6, 0.78, 2], [4.4, 0.44, 3], [5.6, 0.68, 4], [8.8, 0.5, 0], [10.6, 0.36, 1], [18.4, 0.42, 3], [20.2, 0.66, 1], [21.8, 0.5, 4], [22.8, 0.76, 0], [25, 0.58, 2], [27.2, 0.4, 0], [29, 0.7, 3], [30.4, 0.52, 1], [37.6, 0.62, 0], [39.6, 0.78, 2], [41, 0.46, 1], [43, 0.7, 3], [44.6, 0.54, 0], [46.4, 0.66, 4], [48, 0.44, 1], [13.4, 0.33, 2], [34, 0.36, 4], [24, 0.33, 3], [47.6, 0.78, 0]]) put('spruce', O + X, f, { v, sway: 0.004 });
  R.scatter([['boulder', 0, 2, 0.7], ['fireweed', 0, 2, 0.8], ['boulder', 0, 2, 0.5]], O - 1, E - 3, 0.4, 0.82, 40, 71);
  put('boulder', O + 26.4, 0.74, { v: 0, s: 1.5 }); put('goat', O + 26.2, 0.739, { z: 1.45, s: 0.92 });
  for (let i = 0; i < 12; i++) { put('verge', O - 1 + i * 4, 0.852, { v: 6 }); put('verge', O + i * 4, 1.15, { v: 6 }); }
  /* rumble strips on the shoulder, exactly where they are in the photo */
  paint(0.99, O + 2, E - 1, (ctx, V, w) => { ctx.fillStyle = css(mix(V.P.road, [0, 0.02, 0.1], 0.32), w); const per = 0.21, fa = V.roadB - 0.062, fb = V.roadB - 0.032; for (let i = Math.floor((V.cam - V.left / fa) / per) - 1; i * per < V.cam + V.right / fa + per; i++) { if (i % 34 > 27) continue; const X = i * per, xa = V.x(X, fa), xb = V.x(X, fb), ya = V.y(X, fa), yb = V.y(X, fb), k = V.U * 0.075; ctx.beginPath(); ctx.moveTo(xa, ya); ctx.lineTo(xa + k, ya); ctx.lineTo(xb + k, yb); ctx.lineTo(xb, yb); ctx.fill(); } }, 3);

  /* the near lake: turquoise, dead calm, with the moon in it */
  const B0 = O + 7, B1 = E - 5;
  paint(1.121, O - 6, E + 10, (ctx, V, w) => {
    const D = 0.24, f0 = 1.2, wy = (f) => V.yh + V.g * f + (V.c + D) * V.U * f, P = V.P; ctx.save(); ctx.beginPath();
    const xa = V.x(B0, f0), xb = V.x(B1, f0); if (xb < -200 || xa > V.W + 200) { ctx.restore(); return; }
    ctx.moveTo(xa, wy(f0)); for (let i = 0; i <= 40; i++) { const x = lerp(Math.max(xa, -20), Math.min(xb, V.W + 20), i / 40), X = V.cam + (x - V.ax) / (V.U * f0); ctx.lineTo(x, wy(f0) + (noise(X * 0.9, 4) + 0.6) * V.U * 0.05); } ctx.lineTo(V.x(B1, 4), wy(4)); ctx.lineTo(V.x(B0, 4), wy(4)); ctx.closePath();
    const y0 = wy(f0), gr = ctx.createLinearGradient(0, y0, 0, V.H); gr.addColorStop(0, css(mix(P.w0, P.w1, 0.2))); gr.addColorStop(0.42, css(mix(P.w0, P.w1, 0.8))); gr.addColorStop(1, css(mix(P.w1, P.front, 0.55))); ctx.fillStyle = gr; ctx.fill(); ctx.clip();
    if (V.aurora > 0.02 && V.cam > O + 15) { ctx.globalAlpha = 0.5 * V.aurora; ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(0, y0 + V.yh * 0.5); ctx.scale(1, -0.55); ctx.drawImage(au, 0, 0, V.W, V.yh); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    R.mirrorRider(ctx, V, D, 0.42);
    const [mx, , mr] = moonAt(V), my = lerp(y0, V.H, V.tall ? 0.5 : 0.62); ctx.fillStyle = '#F4F6E4'; for (let i = 0; i < 24; i++) { const u = i / 23 * 2 - 1, half = Math.sqrt(Math.max(0, 1 - u * u)) * mr * 1.05, dx = Math.sin(i * 1.7 + V.t * 1.3) * mr * 0.12 * (0.4 + Math.abs(u)); ctx.globalAlpha = 0.86 * w; ctx.fillRect(mx - half + dx, my + u * mr * 0.95, half * 2, mr * 0.1); } for (let i = 0; i < 9; i++) { const d = i / 9; ctx.globalAlpha = (0.4 - d * 0.34) * w; ctx.beginPath(); ctx.ellipse(mx + Math.sin(V.t * 0.8 + i * 2) * 5, my + mr * (1.3 + d * 2.6), mr * (0.8 - d * 0.45) * (0.7 + 0.3 * Math.sin(V.t + i)), 1.4, 0, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1; ripples(ctx, V, y0 + 4, V.H, V.tall ? 22 : 44, 19, css(mix(P.w0, [1, 1, 1], 0.3)), 0.34, 0.25, 1.1); ctx.restore();
  }, 3);
  R.scatter([['boulder', 0, 2, 0.34], ['boulder', 0, 2, 0.24], ['fireweed', 0, 2, 0.6]], O - 1, E - 2, 1.17, 1.3, 46, 83, { z: -0.12 });
  R.scatter([['boulder', 0, 2, 0.45], ['fireweed', 0, 2, 0.95], ['fireweed', 0, 2, 0.9], ['fern', 0, 2, 0.8]], O - 1, O + 6, 1.3, 3.2, 24, 85); R.scatter([['boulder', 0, 2, 0.45], ['fireweed', 0, 2, 0.95], ['fireweed', 0, 2, 0.9]], E - 5.6, E - 1, 1.3, 3.2, 18, 87);
  for (const [X, f, s, v] of [[13, 2.9, 0.9, 0], [14.2, 2.3, 0.5, 1], [30.6, 2.7, 0.9, 2], [36, 1.8, 0.5, 1]]) put('boulder', O + X, f, { v, s, z: -0.95 });
})(window.R);
