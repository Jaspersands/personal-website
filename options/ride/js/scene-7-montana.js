/* The Montana Rockies after the sun has gone. Ridges like torn paper, a river holding the last light, one small tent with somebody's lamp in it. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, rng, hash, noise, fbm, rgb, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, art, put, paint, cloud, stipple, tuft, crown, ridge, title, ripples } = R;
  const O = R.AT.montana, E = R.AT.icefields;

  /* ---------- helpers for the mountains, here and in the Icefields ---------- */
  /* a mountain from its skyline. Every summit throws a rib downhill; one side of the rib is lit, the other is not. */
  R.massif = function (g, C, r, L, sky, base, o = {}) {
    const [cl, cm, cd] = o.rock || ['#8FA3B8', '#6B7F9C', '#4A5A7E'], n = sky.length, x0 = sky[0][0], x1 = sky[n - 1][0], jag = o.jag || 1;
    const yAt = (x) => { if (x <= x0) return sky[0][1]; for (let i = 1; i < n; i++) if (x <= sky[i][0]) { const a = sky[i - 1], b = sky[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } return sky[n - 1][1]; };
    g.save(); g.beginPath(); line(g, [...sky, [x1, base], [x0, base]], true); g.fillStyle = C(cm, 0.62); g.fill(); g.clip();
    const rib = (x, y, len, lean, amp) => { const p = [[x, y]], k = Math.max(4, Math.round(len / (2.4 * jag))); for (let i = 1; i <= k; i++) { const t = i / k; p.push([x + lean * len * t + (i % 2 ? 1 : -1) * amp * (0.4 + t) * r.r(0.4, 1), y - len * t + r.r(-0.3, 0.3) * len / k]); } return p; };
    const tops = []; for (let i = 0; i < n; i++) { const a = i ? sky[i - 1][1] : -1e9, b = i < n - 1 ? sky[i + 1][1] : -1e9; if (sky[i][1] >= a && sky[i][1] > b) tops.push(i); }
    /* lit flanks first, then the shadow side of every rib */
    for (const i of tops) { const [x, y] = sky[i]; let j = i; while (j > 0 && j < n - 1 && sky[j + L] && sky[j + L][1] <= sky[j][1]) j += L; const far = sky[clamp(j, 0, n - 1)], len = (y - base) * r.r(0.75, 1); const p = rib(x, y, len, L * r.r(-0.1, 0.22), jag * 0.9); poly(g, C(cl, 0.98), [...p, [far[0] + L * len * 0.25, base], [far[0], far[1]], ...sky.slice(Math.min(i, j), Math.max(i, j) + 1)[L > 0 ? 'reverse' : 'slice']()]); }
    for (const i of tops) { const [x, y] = sky[i], s = -L; let j = i; while (j + s >= 0 && j + s < n && sky[j + s][1] <= sky[j][1]) j += s; const far = sky[j], len = (y - base) * r.r(0.8, 1.05); const p = rib(x, y, len, L * r.r(0.0, 0.2), jag * 0.9); const back = []; for (let k = j; k !== i; k -= s) back.push(sky[k]); poly(g, C(cd, 0.3), [...p, [far[0] + s * len * 0.1, base], ...back]); }
    /* smaller spurs, light on one side and dark on the other */
    const m = Math.round((x1 - x0) / (o.every || 2.2)); for (let i = 0; i < m; i++) { const x = r.r(x0, x1), top = yAt(x), y = lerp(top, base, Math.pow(r(), 1.3) * 0.72) - 0.2, len = (y - base) * r.r(0.18, 0.5), w = len * r.r(0.12, 0.26), p = rib(x, y, len, L * r.r(-0.1, 0.25), jag * 0.34); const e = p[p.length - 1]; poly(g, C(cl, 1, 0, 0.8), [...p, [e[0] + L * w, e[1] - r.r(0, 0.4)], [x + L * w * 0.3, y - len * 0.35]]); poly(g, C(cd, 0.12, 0, 0.75), [...p, [e[0] - L * w, e[1] - r.r(0, 0.4)], [x - L * w * 0.24, y - len * 0.3]]); }
    if (o.strata) { g.lineCap = 'butt'; for (let i = 0; i < o.strata; i++) { const y = lerp(base, Math.max(...sky.map((q) => q[1])), (i + 0.6) / o.strata), t = o.tilt || 0; g.strokeStyle = C(i % 2 ? cd : cl, i % 2 ? 0.2 : 1, 0, 0.32); g.lineWidth = r.r(0.12, 0.34); g.beginPath(); for (let x = x0; x <= x1 + 1; x += 1.6) g[x === x0 ? 'moveTo' : 'lineTo'](x, y + (x - x0) * t + r.r(-0.16, 0.16)); g.setLineDash([r.r(4, 10), r.r(1, 3), r.r(1, 3), r.r(2, 6)]); g.stroke(); } g.setLineDash([]); }
    /* snow keeps to the high ledges and gullies */
    if (o.snow) { const line0 = o.snow, sn = '#FFFFFF'; for (const i of tops) { const [x, y] = sky[i]; if (y < line0) continue; const d = (y - line0) * r.r(0.35, 0.6), w = d * 1.15, p = [[x - w, yAt(x - w) + 0.1], [x, y + 0.1], [x + w, yAt(x + w) + 0.1]]; const low = []; for (let k = 8; k >= 0; k--) { const u = k / 8 * 2 - 1; low.push([x + u * w, yAt(x + u * w) - d * (0.14 + 0.62 * (1 - Math.abs(u)) * r.r(0.4, 1.1)) * (k % 2 ? 1.25 : 0.55)]); } poly(g, C(sn, 1), [...p, ...low]); poly(g, C('#B9CBE6', 0.55), [[x, y + 0.1], [x - L * w, yAt(x - L * w) + 0.1], ...low.filter((q) => (q[0] - x) * -L > 0).sort((a, b) => (b[0] - a[0]) * -L), [x + L * w * 0.12, y - d * 0.5]]); }
      for (let i = 0; i < m * 0.8; i++) { const x = r.r(x0, x1), top = yAt(x), y = lerp(top, base, r.r(0.05, 0.42)); if (y < line0 * 0.62) continue; const l = r.r(0.7, 2.4), a = L * r.r(0.2, 0.55); poly(g, C(sn, 0.95), [[x, y], [x + a * l * 0.4 + 0.16, y - l * 0.4], [x + a * l, y - l], [x + a * l * 0.5 - 0.14, y - l * 0.52]]); } }
    g.restore();
  };
  /* a wall of conifers seen from far away */
  R.forest = function (f, a, b, fade, col, hMin, hMax, seed, o = {}) {
    paint(f, a, b, (ctx, V, w) => {
      const k = R.painter(V.P, f), s = V.U * f, y0 = V.yh + V.g * f + V.c * s + 3, step = o.step || 0.62; ctx.fillStyle = k(col, o.lit === undefined ? 0.3 : o.lit); ctx.globalAlpha = w; ctx.beginPath(); ctx.moveTo(-6, y0 + (o.deep || 0) * s);
      const i0 = Math.floor((V.cam - V.ax / s) / step) - 2, i1 = Math.ceil((V.cam + (V.W - V.ax) / s) / step) + 2, rise = (X) => (o.rise ? o.rise(X) : 0);
      for (let i = i0; i <= i1; i++) { const q = hash(i * 1.7 + seed), X = i * step + q * step * 0.5, x = V.x(X, f), h = lerp(hMin, hMax, Math.pow(hash(i * 3.1 + seed), 1.6)) * (0.8 + 0.4 * noise(X * 0.11, seed)), g0 = rise(X), wd = step * (0.42 + q * 0.4); const y = y0 - 3 - g0 * s; ctx.lineTo(x - wd * s, y); for (let j = 1; j <= 3; j++) { const t = j / 4; ctx.lineTo(x - wd * (1 - t) * s * 0.92, y - h * t * s); ctx.lineTo(x - wd * (1 - t) * s * 0.52, y - h * (t + 0.02) * s); } ctx.lineTo(x, y - h * s); for (let j = 3; j >= 1; j--) { const t = j / 4; ctx.lineTo(x + wd * (1 - t) * s * 0.52, y - h * (t + 0.02) * s); ctx.lineTo(x + wd * (1 - t) * s * 0.92, y - h * t * s); } ctx.lineTo(x + wd * s, y); }
      ctx.lineTo(V.W + 6, y0 + (o.deep || 0) * s); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }, fade, 1);
  };
  /* stars stay put while you ride. The Big Dipper is up there; it always is, that far north */
  const STARS = []; { const r = rng(77); for (let i = 0; i < 260; i++) STARS.push([r(), Math.pow(r(), 1.25), r.r(0.35, 1) * (r() > 0.94 ? 1.7 : 1), r()]); }
  const DIP = [[0, 0], [0.105, -0.018], [0.19, -0.05], [0.275, -0.043], [0.305, -0.135], [0.45, -0.115], [0.43, -0.012]];
  paint(0.0004, O + 5, R.AT.newyork + 26, (ctx, V, w) => {
    const a = w * smooth(0.62, 1, V.P.night) * (1 - 0.72 * smooth(R.AT.newyork - 5, R.AT.newyork + 8, V.cam)), u = V.tall ? 1 : 1.2; if (a < 0.02) return; ctx.fillStyle = '#FFF9E8';
    for (const s of STARS) { const y = s[1] * V.yh * 0.86, fade = 1 - smooth(0.45, 0.95, s[1]); ctx.globalAlpha = a * fade * (0.55 + 0.45 * Math.sin(V.t * (0.6 + s[3] * 1.8) + s[3] * 40)); const z = 1.15 * s[2] * u; ctx.beginPath(); ctx.arc(s[0] * V.W, y, z, 0, TAU); ctx.fill(); }
    const bx = V.W * (V.tall ? 0.5 : 0.62), by = V.yh * (V.tall ? 0.36 : 0.3), bw = V.tall ? V.W * 0.86 : V.H * 0.62; ctx.globalAlpha = a; for (const p of DIP) { ctx.beginPath(); ctx.arc(bx + p[0] * bw, by + p[1] * bw, 1.75 * u, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  }, 3);

  /* ---------- drawings ---------- */
  art.lodgepole = { box: [-1.7, 0, 1.7, 14.6], draw(g, C, r, L, v) {
    const H = [14, 12, 13.2, 10.6, 9][v % 5], b0 = [0.42, 0.36, 0.5, 0.3, 0.2][v % 5]; g.fillStyle = C('#8A6E7A', 0.3); g.beginPath(); g.moveTo(-0.17, 0); g.lineTo(0.17, 0); g.lineTo(0.03, H); g.lineTo(-0.03, H); g.fill(); g.fillStyle = C('#E0B8C0', 1); g.beginPath(); g.moveTo(L * 0.05, 0); g.lineTo(L * 0.16, 0); g.lineTo(L * 0.03, H * 0.95); g.lineTo(L * 0.01, H * 0.95); g.fill();
    for (let i = 0; i < 6; i++) { const y = H * b0 * r.r(0.35, 0.98), s = r.sign(); stroke(g, C('#6E5868', 0.3), 0.035, [[0, y], [s * r.r(0.25, 0.6), y - r.r(-0.05, 0.12)]], 0); }
    const n = Math.round(H * (1 - b0) * 3.1); for (let i = 0; i < n; i++) { const t = i / (n - 1), y = lerp(H * b0, H - 0.25, t), w = lerp(1.1, 0.12, Math.pow(t, 0.9)) * (0.82 + 0.3 * hash(i * 2.3 + v)) * (0.3 + 0.7 * smooth(-0.02, 0.2, t)); for (const s of [-1, 1]) { const lit = s === L, dy = w * 0.34; shape(g, C(lit ? '#6E9A84' : '#39605E', lit ? 0.98 : 0.24), [[0, y + 0.26], [s * w * 0.5, y + 0.06], [s * w, y - dy], [s * w * 0.55, y - 0.16], [s * w * 0.1, y - 0.14]], 0.7); } }
    shape(g, C('#6E9A84', 0.95), [[-0.09, H - 0.5], [0, H + 0.35], [0.09, H - 0.5]], 0.6);
  } };
  art.tent = { box: [-2.4, -0.1, 2.5, 2.3], draw(g, C, r, L) {
    const lit = '#FFB648', deep = '#F07E2E'; g.fillStyle = C('#1B2145', 0.2, 0, 0.7); g.beginPath(); g.ellipse(0, 0, 2.3, 0.1, 0, 0, TAU); g.fill();
    for (const [a, b] of [[[-1.75, 0.65], [-2.35, 0]], [[1.8, 0.6], [2.4, 0]]]) stroke(g, C('#E9DCC8', 0.8), 0.018, [a, b], 0);
    const body = [[-1.95, 0], [-1.6, 0.85], [-0.8, 1.72], [0.1, 1.98], [1, 1.66], [1.7, 0.8], [2.0, 0]]; g.fillStyle = C(deep, 1, 1); g.beginPath(); line(g, [[-1.95, 0]]); curve(g, body, false, 0.9, false); g.closePath(); g.fill(); g.save(); g.clip();
    const gr = g.createRadialGradient(-0.35, 0.55, 0.05, -0.35, 0.55, 2.2); gr.addColorStop(0, C('#FFF0B8', 1, 1)); gr.addColorStop(0.3, C('#FFCB62', 1, 1)); gr.addColorStop(0.68, C(lit, 1, 1)); gr.addColorStop(1, C('#D2622E', 1, 1)); g.fillStyle = gr; g.fillRect(-2.2, 0, 4.4, 2.2);
    /* somebody reading in there */
    shape(g, C('#B9502A', 1, 0.9), [[-0.98, 0], [-0.98, 0.46], [-0.8, 0.72], [-0.6, 0.72], [-0.42, 0.5], [-0.12, 0.44], [0.06, 0.24], [0.62, 0.2], [0.7, 0]], 0.8); dot(g, C('#B9502A', 1, 0.9), -0.66, 0.92, 0.17, 0.19); poly(g, C('#B9502A', 1, 0.9), [[-0.14, 0.5], [0.12, 0.74], [0.2, 0.68], [-0.02, 0.42]]);
    g.restore(); stroke(g, C('#A9482A', 1, 0.8), 0.045, [[-1.95, 0], [-1.05, 1.12], [0.1, 1.98]], 0.9); stroke(g, C('#A9482A', 1, 0.8), 0.045, [[2, 0], [1.2, 1.1], [0.1, 1.98]], 0.9); stroke(g, C('#A9482A', 1, 0.8), 0.03, [[0.42, 0], [0.62, 0.9], [0.3, 1.86]], 0.8); shape(g, C('#3E7C6E', 0.45), [[-0.95, 1.6], [0.1, 2.06], [1.08, 1.56], [0.7, 1.62], [0.1, 1.86], [-0.55, 1.62]], 0.8);
  } };
  art.firewood = { box: [-1.2, -0.05, 1.2, 0.75], draw(g, C, r, L) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; dot(g, C(i % 2 ? '#7A7590' : '#5D5A78', 0.6), Math.cos(a) * 0.46, 0.06 + Math.sin(a) * 0.07, 0.12, 0.085); } for (const [a, b] of [[[-0.36, 0.06], [0.24, 0.24]], [[0.36, 0.06], [-0.24, 0.24]], [[-0.3, 0.14], [0.3, 0.12]]]) { stroke(g, C('#5A3A34', 0.6), 0.1, [a, b], 0); stroke(g, C('#FF9A4A', 1, 1), 0.03, [[a[0], a[1] + 0.03], [b[0], b[1] + 0.03]], 0); } } };
  art.log = { box: [-1.3, 0, 1.3, 0.6], draw(g, C, r, L) { rrect(g, C('#6A4A4A', 0.35), -1.15, 0.02, 2.2, 0.4, 0.2); rrect(g, C('#A8747A', 1), -1.1, 0.29, 2.1, 0.1, 0.05); dot(g, C('#C99A86', 0.8), 1.03, 0.22, 0.13, 0.2); g.strokeStyle = C('#8A6058', 0.5); g.lineWidth = 0.018; for (const q of [0.05, 0.085]) { g.beginPath(); g.ellipse(1.03, 0.22, q, q * 1.5, 0, 0, TAU); g.stroke(); } } };
  /* it found the bagels */
  art.bear = { box: [-1.2, 0, 1.3, 2.5], draw(g, C, r, L) { const b = C('#5B4650', 0.4), l = C('#A68290', 1); shape(g, b, [[-0.78, 0], [-0.86, 0.9], [-0.6, 1.6], [-0.3, 1.86], [0.35, 1.84], [0.62, 1.5], [0.8, 0.8], [0.74, 0]], 0.9); dot(g, b, 0.02, 2.0, 0.42, 0.38); dot(g, b, -0.3, 2.32, 0.13); dot(g, b, 0.34, 2.32, 0.13); dot(g, C('#8A6B70', 0.7), 0.1, 1.9, 0.2, 0.15); dot(g, C('#1C1B30', 0.3), 0.14, 1.96, 0.06, 0.045); for (const x of [-0.12, 0.26]) { dot(g, C('#FFE9B0', 1, 0.8), x, 2.09, 0.036); } shape(g, b, [[0.5, 1.5], [0.86, 1.36], [0.92, 1.62], [0.6, 1.72]], 0.9); g.save(); g.translate(0.9, 1.72); g.rotate(1.2); R.bagel(g, (h, lit, gl, a) => C(h, lit, 0.35, a), 0, 0, 0.27); g.restore(); stroke(g, l, 0.045, L > 0 ? [[0.44, 2.06], [0.66, 1.56], [0.8, 0.8]] : [[-0.4, 2.06], [-0.64, 1.56], [-0.84, 0.8]], 0.9); } };
  art.beargrass = { box: [-0.6, -0.03, 0.6, 1.45], draw(g, C, r, L, v) { tuft(g, C('#3C5A70', 0.3), 0, 0, 0.46, 14, r, 1.2, 0.012); tuft(g, C('#7FA3A8', 0.95), L * 0.04, 0, 0.4, 9, r, 1.2, 0.01); for (let k = 0; k < 1 + v % 2; k++) { const x = k * 0.24 - 0.04, h = [1.06, 0.9, 1.16][v % 3] - k * 0.2; stroke(g, C('#6E9A84', 0.8), 0.022, [[x * 0.3, 0], [x, h * 0.6], [x + 0.03, h]], 1); for (let i = 0; i < 46; i++) { const t = r(), a = r() * TAU, w = 0.105 * Math.sin(Math.PI * Math.pow(t, 0.6) * 0.96 + 0.05) + 0.012; dot(g, C(Math.cos(a) * L > -0.2 ? '#FFFFFF' : '#B9C3E0', Math.cos(a) * L > -0.2 ? 1 : 0.6, 0.12), x + 0.03 + Math.cos(a) * w, h - 0.12 + t * 0.4, 0.02); } } } };
  /* a few river stones, cut the same way as the mountains */
  art.stones = { box: [-0.8, -0.06, 0.8, 0.5], draw(g, C, r, L, v) {
    const n = 3 + v % 2; for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * 0.98 + r.r(-0.08, 0.08), y = (i % 2 ? -0.02 : 0.05), w = r.r(0.17, 0.3), h = w * r.r(0.72, 1.05), k = L < 0 ? -1 : 1, P = [[-1, 0], [-0.86, 0.5], [-0.3, 0.98], [0.34, 0.92], [0.84, 0.46], [1, 0]].map(([a, b]) => [x + k * a * w, y + b * h + r.r(-0.01, 0.01)]), c = [x + k * 0.16 * w, y + 0.4 * h];
      poly(g, C('#4B5278', 0.25), P); poly(g, C('#7D86AE', 0.75), [P[2], P[3], c]); poly(g, C('#9AA4C8', 1), [P[5], P[4], P[3], c, [c[0] + k * 0.2 * w, y]]); poly(g, C('#C9D0E8', 1), [P[3], P[4], [P[4][0] - k * 0.12 * w, P[4][1] - 0.1 * h], [P[3][0] + k * 0.02 * w, P[3][1] - 0.16 * h]]);
    } } };

  /* ================= the place ================= */
  const W = [O - 3, E + 4, 6], PK = (seed, a, b, sharp, w0) => { const h = (X) => { const u = X * w0 + seed; const i = Math.floor(u), t = u - i, p0 = hash(i + seed), p1 = hash(i + 1 + seed), tri = Math.abs(t - 0.5) * 2; return a + b * (lerp(p0, p1, t) * 0.45 + 0.6 * tri * (0.4 + 0.6 * hash(i * 1.3 + seed))) + sharp * fbm(X * w0 * 3.1, seed, 4); }; h.max = a + b * 1.1 + sharp; return h; };
  title([{ t: 'The Montana', s: 0.56 }, { t: 'Rockies', s: 0.56 }, { t: '2021', s: 0.36, gap: 0.12 }], 0, 0, 0.22, [O + 1, O + 9.6, 1.4], { over: 1, wide: 0.42, yD: 0.2, lh: 1.2 });
  cloud('streak', O + 18, 0.03, 0.42, 1.5, W, { v: 1 }); cloud('streak', O - 40, 0.03, 0.62, 1.4, W, { v: 2, flip: true }); cloud('streak', O + 62, 0.03, 0.58, 1.5, W, { v: 0 });
  /* far summits still catch a little pink */
  art.range = { box: [-62, -1, 62, 40], draw(g, C, r, L, v) { const sky = []; const n = 15; for (let i = 0; i <= n; i++) { const u = i / n, x = -60 + u * 120, e = Math.sin(Math.PI * clamp(u * 1.02)); sky.push([x + (i % n ? r.r(-2, 2) : 0), 3 + e * ((i + v) % 2 ? r.r(24, 34) : r.r(14, 21))]); } R.massif(g, C, r, L, sky, 0, { rock: ['#F0A9B4', '#8E77A8', '#544A86'], snow: 21, jag: 1.7, every: 2.6 }); } };
  for (const [X, f, v, Xd] of [[16, 0.036, 0, 20], [-66, 0.034, 1, -80], [92, 0.035, 2, 118], [170, 0.036, 0, 210]]) put('range', O + X, f, { v, win: W, Xd: O + Xd });
  ridge(0.06, O - 3, E + 4, 6, '#5C4F92', PK(4.2, 6, 15, 3, 0.05), 0.9, 0.9, 0.5); ridge(0.088, O - 3, E + 4, 6, '#443F80', PK(9.7, 4, 9, 2, 0.07), 0.9, 0.85, 0.4);
  R.forest(0.13, O - 2, E + 3, 6, '#3E4F86', 3.2, 6, 5, { rise: (X) => 1.4 + 1.2 * noise(X * 0.05, 8), step: 0.9 }); R.forest(0.19, O - 2, E + 3, 6, '#30447A', 3, 6.4, 12, { step: 0.8, rise: (X) => 0.7 + 0.8 * noise(X * 0.07, 18) });
  /* the river, coming round two bends */
  paint(0.24, O + 6, E + 6, (ctx, V, w) => {
    const P = V.P, mid = (f) => O + 19 + 9 * Math.sin(1 / f * 1.15 + 0.6) - (1 / f - 1.4) * 0.8, half = (f) => 2.3 + 1.1 / f * 0.32, pts = [], pts2 = [], n = 26; for (let i = 0; i <= n; i++) { const f = 1 / lerp(1 / 0.225, 1 / 0.8, i / n); pts.push([V.x(mid(f) - half(f), f), V.yh + V.g * f + (V.c + 0.12) * V.U * f]); pts2.push([V.x(mid(f) + half(f) * 1.2, f), pts[i][1]]); }
    const y0 = pts[0][1], y1 = pts[n][1]; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts) ctx.lineTo(p[0], p[1]); for (const p of pts2.reverse()) ctx.lineTo(p[0], p[1]); ctx.closePath(); const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, css(mix(P.sky[3], P.w0, 0.4))); gr.addColorStop(0.5, css(mix(P.w0, P.w1, 0.35))); gr.addColorStop(1, css(mix(P.w0, P.w1, 0.75))); ctx.globalAlpha = w; ctx.fillStyle = gr; ctx.fill(); ctx.save(); ctx.clip(); ripples(ctx, V, y0, y1, 34, 41, css(mix(P.sky[3], [1, 1, 1], 0.35)), 0.5 * w, 0.9, 0.8); ctx.restore(); ctx.globalAlpha = 1;
  }, 5);
  for (const [X, f, v] of [[-2.6, 0.62, 0], [1, 0.42, 1], [3.2, 0.74, 2], [5.4, 0.5, 3], [7.6, 0.36, 0], [9.6, 0.66, 4], [12.4, 0.46, 1], [14.2, 0.34, 3], [15.4, 0.78, 0], [26.8, 0.7, 1], [28.4, 0.5, 2], [30.2, 0.76, 0], [31.4, 0.4, 4], [33.6, 0.62, 3], [35, 0.46, 0], [17.6, 0.3, 2], [23.6, 0.34, 1], [-5, 0.4, 3], [37.4, 0.72, 1], [21, 0.28, 4]]) put('lodgepole', O + X, f, { v, sway: 0.004 });
  put('bear', O + 28.9, 0.56, { s: 0.92 }); put('stones', O + 13, 0.62, { v: 1 }); put('stones', O + 25.6, 0.66, { v: 2 }); put('stones', O + 16.2, 0.45, { v: 3 });
  put('tent', O + 23.06, 0.74, { s: 0.84, Xd: O + 18.7, sd: 0.98 }); put('log', O + 26.6, 0.8, { s: 1 }); put('firewood', O + 24.35, 0.845, { s: 0.85, Xd: O + 22.5, sd: 1 });
  /* light from the tent and the fire on the grass; the fire itself */
  paint(0.735, O + 8, E + 8, (ctx, V) => { const X = O + (V.tall ? 23.06 : 18.7), x = V.x(X, 0.76), y = V.y(X, 0.76, 0.3), q = V.U * 3.4; ctx.globalAlpha = 0.5; ctx.drawImage(R.tintOnce('#FF9A3C'), x - q, y - q * 0.5, q * 2, q); ctx.globalAlpha = 1; });
  paint(0.846, O + 6, E + 8, (ctx, V) => {
    const X = O + (V.tall ? 24.35 : 22.5), f = 0.845, x = V.x(X, f), y = V.y(X, f, 0.12), s = V.U * f * (V.tall ? 0.85 : 1), t = V.t, fl = 0.9 + 0.1 * Math.sin(t * 9) + 0.06 * Math.sin(t * 23); ctx.globalAlpha = 0.6 * fl; const q = s * 2.6; ctx.drawImage(R.tintOnce('#FF8A3A'), x - q, y - q * 0.62, q * 2, q * 1.24); ctx.globalAlpha = 1;
    for (const [c, k, h, sp] of [['#F2542D', 1, 0.95, 5], ['#FF9A2E', 0.72, 0.74, 6.5], ['#FFE27A', 0.42, 0.46, 8]]) { ctx.fillStyle = c; ctx.beginPath(); const w = 0.3 * k * s, hh = h * s * fl, a = Math.sin(t * sp) * 0.07 * s, b = Math.sin(t * sp * 1.3 + 1) * 0.09 * s; ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w * 1.3, y - hh * 0.4, x - w * 0.4 + a, y - hh * 0.5, x + b, y - hh); ctx.bezierCurveTo(x + w * 0.2 + a, y - hh * 0.62, x + w * 1.35, y - hh * 0.4, x + w, y); ctx.quadraticCurveTo(x, y + w * 0.35, x - w, y); ctx.fill(); }
    ctx.fillStyle = '#FFC46A'; for (let i = 0; i < 9; i++) { const u = (t * 0.42 + hash(i * 3)) % 1; ctx.globalAlpha = 1 - u; ctx.beginPath(); ctx.arc(x + Math.sin(u * 7 + i * 2) * s * 0.22 + (hash(i) - 0.5) * s * 0.4, y - s * (0.5 + u * 2.6), Math.max(0.7, s * 0.017 * (1 - u * 0.5)), 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
  });
  /* soft round lights, one cached tile per colour */
  const tiles = new Map(); R.tintOnce = (hex) => { let c = tiles.get(hex); if (!c) { c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.drawImage(R.glow(), 0, 0, 128, 128); g.globalCompositeOperation = 'source-in'; g.fillStyle = hex; g.fillRect(0, 0, 128, 128); tiles.set(hex, c); } return c; };
  for (let i = 0; i < 10; i++) { put('verge', O - 1 + i * 4, 0.852, { v: 5 }); put('verge', O + i * 4, 1.15, { v: 5 }); }
  R.scatter([['beargrass', 0, 2, 1.05], ['beargrass', 0, 2, 1], ['stones', 0, 3, 1.1], ['fern', 0, 2, 0.9]], O + 0.5, E + 1, 1.25, 3.3, 78, 61);
})(window.R);
