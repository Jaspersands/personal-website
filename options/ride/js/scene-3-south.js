/* Savannah at noon: live oaks wearing moss, a historical marker, a fruit stand, then the cypress swamp and its egret. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, hash, fbm, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, art, put, paint, cloud, stipple, tuft, crown, ridge, title, ripples } = R;
  const O = R.AT.south, E = R.AT.plains;

  /* Spanish moss: a hanging bundle of grey-green threads */
  function moss(g, C, r, x, y, len, w, L) {
    const cols = [C('#7E907C', 0.45), C('#A9B89A', 0.8), C('#D3DCC0', 1)];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 5 - k; i++) { const a = x + r.r(-w, w) * (1 - k * 0.25) + k * L * w * 0.2, l = len * r.r(0.45, 1) * (1 - k * 0.12), s = r.r(-0.05, 0.05); g.fillStyle = cols[k]; g.beginPath(); const t = w * 0.24; g.moveTo(a - t, y); g.bezierCurveTo(a - t * 1.5 + s, y - l * 0.4, a - t * 0.2, y - l * 0.7, a + s * 1.4, y - l); g.bezierCurveTo(a + t * 0.5, y - l * 0.65, a + t * 1.6 + s, y - l * 0.35, a + t, y); g.fill(); }
  }
  R.moss = moss;

  art.liveoak = { box: [-9.6, 0, 9.6, 11], max: 84, draw(g, C, r, L, v) {
    const f = v % 2 ? -1 : 1, bk = C('#5B5148', 0.4), lt = C('#A3937C', 1), dk = C('#3B3A3A', 0.15);
    const limb = (pts, w) => { const p = pts.map((q) => [q[0] * f, q[1]]); for (let i = 0; i < p.length - 1; i++) { const a = w * (1 - i / p.length * 0.62); stroke(g, i % 2 ? bk : bk, a, [p[i], p[i + 1]], 0); } stroke(g, bk, w * 0.6, p, 1); stroke(g, lt, w * 0.2, p.map((q) => [q[0] + L * w * 0.12, q[1] + w * 0.22]), 1); };
    /* canopy behind */
    const green = [C('#22453A', 0.1), C('#33603F', 0.4), C('#53834A', 0.78), C('#93B25E', 1)];
    crown(g, C, r, L, [[-6.6 * f, 6.4, 2.6, 1.5], [6.4 * f, 6.7, 2.7, 1.5], [-3.6 * f, 8.2, 3, 1.7], [3.2 * f, 8.5, 3.1, 1.7], [0, 9.2, 3.2, 1.5]], green, 34, 0.24, 0.72);
    /* trunk splits low and sprawls */
    shape(g, bk, [[-1.25, 0], [-0.72, 0.7], [-0.7, 1.6], [-1.0, 2.4], [-0.2, 2.9], [0.7, 2.6], [0.72, 1.5], [0.78, 0.7], [1.35, 0]], 0.85);
    shape(g, lt, L < 0 ? [[-1.2, 0], [-0.7, 0.7], [-0.68, 1.6], [-0.95, 2.35], [-0.55, 2.3], [-0.42, 1.4], [-0.5, 0]] : [[1.3, 0], [0.76, 0.7], [0.7, 1.6], [0.68, 2.4], [0.45, 2.3], [0.42, 1.4], [0.55, 0]], 0.85);
    limb([[-0.5, 2.2], [-2.2, 3.5], [-4.4, 3.9], [-6.6, 5.1], [-8, 5]], 0.95); limb([[0.4, 2.3], [2.2, 3.9], [4.6, 4.4], [6.6, 5.7], [8.2, 5.8]], 0.9); limb([[0, 2.6], [-1.2, 4.9], [-2.9, 6.6], [-3.6, 8]], 0.72); limb([[0.2, 2.6], [1.3, 5], [2.6, 6.9], [3.8, 8]], 0.7); limb([[-2.2, 3.4], [-3, 5], [-5, 6.4]], 0.45); limb([[3, 4], [4, 5.4], [5, 7]], 0.42);
    /* moss off the big limbs, then the front of the canopy */
    for (const [x, y, l] of [[-7.4, 5, 2.3], [-6.4, 5.0, 1.7], [-5.3, 4.4, 2.2], [-4, 3.9, 1.5], [-2.9, 3.7, 1.2], [2.8, 4.1, 1.3], [3.9, 4.4, 1.9], [5.3, 4.9, 2.4], [6.5, 5.6, 1.8], [7.6, 5.8, 2.3], [-3.4, 6.4, 1.6], [3, 6.6, 1.5], [1.5, 5.2, 1.3], [-1.5, 5.1, 1.2]]) moss(g, C, r, x * f, y, l, 0.34, L);
    crown(g, C, r, L, [[-7.4 * f, 6.1, 1.9, 0.95], [-4.9 * f, 6.9, 2.1, 1.1], [7.2 * f, 6.6, 2, 1], [4.8 * f, 7.3, 2.1, 1.1], [-1.6 * f, 7.5, 2.1, 1.1], [1.8 * f, 7.8, 2, 1.1], [-3 * f, 9, 2.1, 1], [3 * f, 9.3, 2.1, 1], [0, 9.9, 2.3, 0.9]], green, 52, 0.19, 0.78);
    for (const [x, y, l] of [[-7.9, 5.5, 1.5], [-5.6, 6.1, 1.4], [7.6, 6, 1.6], [4.4, 6.5, 1.3], [-0.6, 6.7, 1.1], [2.4, 7, 1]]) moss(g, C, r, x * f, y, l, 0.26, L);
  } };
  art.pinetall = { box: [-2.6, 0, 2.6, 16.5], draw(g, C, r, L, v) {                          // longleaf pine: bare pole, tufts on top
    const H = [15, 13, 14][v % 3]; stroke(g, C('#7A5C4A', 0.45), 0.34, [[0, 0], [0.12, H * 0.5], [0, H - 1]], 1); stroke(g, C('#C08E68', 1), 0.1, [[L * 0.1, 0], [0.12 + L * 0.1, H * 0.5], [L * 0.08, H - 1.5]], 1);
    const cl = []; for (let i = 0; i < 8; i++) { const y = H * lerp(0.56, 1, i / 7), s = i % 2 ? 1 : -1, x = s * (1.9 - i * 0.2) * r.r(0.6, 1); stroke(g, C('#6A5040', 0.4), 0.11, [[0.04, y - 0.8], [x * 0.6, y - 0.2], [x, y]], 1); cl.push([x, y + 0.15, 0.95, 0.62]); }
    crown(g, C, r, L, cl, [C('#294F3E', 0.15), C('#3F6E48', 0.5), C('#6C9450', 0.85), C('#A3BC64', 1)], 110, 0.15, 0.7);
  } };
  art.baldcypress = { box: [-3.6, -0.3, 3.6, 14.5], draw(g, C, r, L, v) {
    const H = [13.4, 11.6, 12.6, 10.4][v % 4], bk = C('#6E5F55', 0.45), lt = C('#B3A08A', 1), dk = C('#453F40', 0.2);
    for (const [x, h] of [[-1.7, 0.7], [1.5, 0.9], [2.2, 0.5], [-2.4, 0.42]]) shape(g, bk, [[x - 0.2, -0.1], [x - 0.12, h * 0.6], [x, h], [x + 0.12, h * 0.6], [x + 0.22, -0.1]], 0.9);
    g.fillStyle = bk; g.beginPath(); g.moveTo(-1.35, -0.2); g.bezierCurveTo(-0.72, 0.8, -0.42, 1.8, -0.34, 4); g.lineTo(-0.16, H - 1.6); g.lineTo(0.16, H - 1.6); g.lineTo(0.34, 4); g.bezierCurveTo(0.42, 1.8, 0.75, 0.8, 1.4, -0.2); g.fill();
    g.save(); g.clip(); rect(g, lt, L < 0 ? -1.4 : 0.2, -0.2, L < 0 ? 1.18 : 1.2, H); g.strokeStyle = dk; g.lineWidth = 0.07; for (const s of [-0.72, -0.34, 0.05, 0.42, 0.8]) { g.beginPath(); g.moveTo(s * 1.4, -0.2); g.bezierCurveTo(s * 0.7, 0.9, s * 0.42, 2, s * 0.3, 5); g.stroke(); } g.restore();
    const cl = []; for (let i = 0; i < 9; i++) { const t = i / 8, y = lerp(H * 0.5, H - 0.4, t), s = i % 2 ? 1 : -1, x = s * lerp(2.5, 0.5, t * t) * r.r(0.7, 1); stroke(g, bk, 0.12, [[0, y - 0.3], [x * 0.6, y], [x, y - 0.05]], 1); cl.push([x, y + 0.1, lerp(1.35, 0.9, t), 0.44]); }
    for (const c of cl) if (r() > 0.25) moss(g, C, r, c[0] * 0.85, c[1] - 0.1, r.r(0.9, 2), 0.22, L);
    crown(g, C, r, L, cl, [C('#3A5F42', 0.15), C('#557F4A', 0.5), C('#86A556', 0.85), C('#BECE76', 1)], 120, 0.13, 0.75);
  } };
  art.marker = { box: [-1.1, 0, 1.1, 2.9], draw(g, C) {
    rect(g, C('#3C4C48', 0.6), -0.06, 0, 0.12, 1.5); const p = () => { g.beginPath(); g.moveTo(-0.92, 1.3); g.lineTo(0.92, 1.3); g.lineTo(0.92, 2.36); g.quadraticCurveTo(0.62, 2.4, 0.42, 2.54); g.quadraticCurveTo(0.2, 2.72, 0, 2.72); g.quadraticCurveTo(-0.2, 2.72, -0.42, 2.54); g.quadraticCurveTo(-0.62, 2.4, -0.92, 2.36); g.closePath(); };
    g.fillStyle = C('#1F4A3A', 0.95); p(); g.fill(); g.strokeStyle = C('#E8C464', 1); g.lineWidth = 0.035; g.save(); g.translate(0, 0.1); g.scale(0.94, 0.945); g.translate(0, 0.02); p(); g.stroke(); g.restore();
    R.text(g, 'SCHOOL', 0, 2.08, 0.27, '800 $ Overpass, sans-serif', C('#E8C464', 1)); for (let i = 0; i < 5; i++) rect(g, C('#E8C464', 0.9), -0.7 + (i === 4 ? 0.2 : 0), 1.92 - i * 0.115, i === 4 ? 1 : 1.4, 0.035);
  } };
  art.fence = { box: [-0.05, 0, 4.15, 1.35], draw(g, C, r, L) { const w = C('#FFFFFF', 0.97), s = C('#C5D0D0', 0.5); for (let i = 0; i < 2; i++) rect(g, w, i * 2.05, 0, 0.12, 1.3); for (const y of [0.32, 0.72, 1.1]) { rect(g, w, 0, y, 4.12, 0.11); rect(g, s, 0, y - 0.025, 4.12, 0.03); } } };
  /* the stand: sour gummies and nothing else */
  art.stand = { box: [-3.1, 0, 3.1, 4.3], draw(g, C, r, L, v) {
    const wd = C('#C99B66', 0.8), wl = C('#E3BE8A', 1), wk = C('#7D5840', 0.4);
    rect(g, C('#5B4438', 0.25), -2.4, 0.9, 4.8, 1.9); for (const x of [-2.5, 2.38]) rect(g, wd, x, 0, 0.14, 3.1);
    const cols = ['#E8392E', '#FFC52E', '#57B947', '#F58A1F', '#3AA6D8'];
    for (let i = 0; i < 6; i++) { const x = -2.2 + i * 0.76; rect(g, wk, x, 1.62, 0.68, 0.1); for (let j = 0; j < 7; j++) R.gummy(g, C, x + 0.1 + (j % 4) * 0.16, 1.76 + (j > 3 ? 0.14 : 0), 0.085, cols[(i + j) % 5], j); }
    /* counter with crates */
    rect(g, wd, -2.75, 0.86, 5.5, 0.12); rect(g, wl, -2.75, 0.94, 5.5, 0.06); for (let i = 0; i < 9; i++) rect(g, i % 2 ? wd : wl, -2.6 + i * 0.578, 0, 0.56, 0.88); rect(g, wk, -2.6, 0.42, 5.2, 0.05);
    for (let i = 0; i < 4; i++) { const x = -2.45 + i * 1.26; poly(g, C('#B98352', 0.7), [[x, 1], [x + 1.08, 1], [x + 1.14, 1.32], [x - 0.06, 1.32]]); rect(g, wk, x - 0.03, 1.15, 1.14, 0.03); for (let j = 0; j < 11; j++) { const bx = x + 0.08 + (j % 6) * 0.18, by = 1.36 + (j > 5 ? 0.12 : 0); if (i % 2) R.bagel(g, C, bx, by, 0.1); else R.gummy(g, C, bx, by, 0.1, cols[(i * 2 + j) % 5], j); } }
    /* roof */
    for (let i = 0; i < 10; i++) { const a = -2.7 + i * 0.54, b = a + 0.54; poly(g, C(i % 2 ? '#FFFFFF' : '#2E8B6F', 0.98), [[a, 3.72], [b, 3.72], [b * 1.12, 2.86], [a * 1.12, 2.86]]); g.fillStyle = C(i % 2 ? '#CBD6D6' : '#1F6651', 0.6); g.beginPath(); g.moveTo(a * 1.12, 2.87); g.lineTo(b * 1.12, 2.87); g.lineTo(b * 1.12, 2.74); g.quadraticCurveTo((a + b) / 2 * 1.12, 2.58, a * 1.12, 2.74); g.fill(); }
    rrect(g, C('#FFFBEF', 1), -1.5, 3.5, 3, 0.7, 0.04); g.strokeStyle = C('#C2321F', 0.95); g.lineWidth = 0.05; g.beginPath(); g.roundRect(-1.44, 3.56, 2.88, 0.58, 0.03); g.stroke(); R.text(g, 'FRESH GUMMIES', 0, 3.72, 0.32, '900 $ Overpass, sans-serif', C('#C2321F', 0.95));
  } };
  art.egret = { box: [-0.9, 0, 0.9, 1.8], draw(g, C, r, L) {
    const w = C('#FFFFFF', 1), s = C('#C9D8DC', 0.6), k = C('#2C3036', 0.4); stroke(g, k, 0.026, [[-0.05, 0.75], [-0.06, 0.4], [-0.04, 0]], 0); stroke(g, k, 0.026, [[0.08, 0.75], [0.14, 0.42], [0.08, 0]], 0);
    stroke(g, w, 0.075, [[0.2, 1.0], [0.4, 1.12], [0.28, 1.34], [0.36, 1.56], [0.46, 1.6]], 1); shape(g, w, [[0.36, 1.1], [0.1, 1.14], [-0.3, 0.96], [-0.72, 0.62], [-0.4, 0.68], [0.02, 0.7], [0.32, 0.84]], 0.9); shape(g, s, [[-0.72, 0.62], [-0.4, 0.68], [0.02, 0.7], [0.3, 0.82], [0, 0.86], [-0.4, 0.8]], 0.9);
    dot(g, w, 0.47, 1.62, 0.085, 0.055, -0.1); poly(g, C('#F2B22E', 1), [[0.53, 1.645], [0.54, 1.59], [0.84, 1.575]]); dot(g, k, 0.5, 1.63, 0.012);
  } };
  art.lily = { box: [-0.9, -0.16, 0.9, 0.4], draw(g, C, r, L, v) { for (let i = 0; i < 5; i++) { const x = r.r(-0.6, 0.6), y = r.r(-0.08, 0.08), w = r.r(0.16, 0.28); g.fillStyle = C('#3E7A4A', 0.55); g.beginPath(); g.ellipse(x, y - 0.012, w, w * 0.26, 0, 0.3, TAU - 0.1); g.lineTo(x, y); g.fill(); g.fillStyle = C('#86B45A', 0.95); g.beginPath(); g.ellipse(x, y, w, w * 0.25, 0, 0.3, TAU - 0.1); g.lineTo(x, y); g.fill(); } if (v % 2) { for (let i = 0; i < 7; i++) { const a = i / 6 * 2 - 1; shape(g, C(i % 2 ? '#FFE3EC' : '#FFFFFF', 1), [[0.1, 0.04], [0.1 + a * 0.12 - 0.02, 0.16], [0.1 + a * 0.17, 0.26 - Math.abs(a) * 0.08], [0.1 + a * 0.1 + 0.03, 0.12]], 0.8); } dot(g, C('#F6C945', 1), 0.1, 0.1, 0.035, 0.025); } } };
  art.gator = { box: [-1.6, -0.1, 1.9, 0.4], draw(g, C) { const d = C('#3E4A36', 0.4), l = C('#77865A', 0.95); shape(g, d, [[-1.5, 0], [-1.1, 0.1], [-0.7, 0.13], [-0.3, 0.09], [0, 0.16], [0.4, 0.12], [0.6, 0.2], [0.78, 0.26], [0.92, 0.18], [1.4, 0.1], [1.62, 0.16], [1.78, 0.08], [1.7, -0.03], [0, -0.04]], 0.7); for (let i = 0; i < 9; i++) poly(g, l, [[-1.2 + i * 0.17, 0.08], [-1.13 + i * 0.17, 0.19], [-1.06 + i * 0.17, 0.08]]); dot(g, C('#F2C94C', 1), 0.8, 0.215, 0.035, 0.03); dot(g, C('#1C1C1C', 0.3), 0.8, 0.215, 0.01, 0.028); } };
  /* humid noon: flat bright haze banks */
  art.haze = { box: [-160, -16, 160, 34], max: 3, draw(g, C, r, L, v, P) { for (let k = 0; k < 2; k++) { g.fillStyle = css(mix(P.cL, P.cS, k ? 0.12 : 0.6)); g.beginPath(); g.moveTo(-150, -8 + k * 3); for (let i = 0; i <= 14; i++) { const x = -150 + i * 21.4, h = 16 * Math.sin(i / 14 * Math.PI) * r.r(0.5, 1.15); g.quadraticCurveTo(x - 10, h + 7 - k * 3, x, h * 0.8 - k * 2); } g.lineTo(150, -8 + k * 3); g.quadraticCurveTo(0, -14 + k * 3, -150, -8 + k * 3); g.fill(); } } };
  art.gladetree = { box: [-24, 0, 24, 13], draw(g, C, r, L, v) { const cl = []; for (let i = 0; i < 15; i++) { const x = r.r(-20, 20), h = r.r(5.5, 10); cl.push([x, h * 0.55, r.r(2.6, 4), h * 0.45]); } rect(g, C('#5F8562', 0.3), -22, 0, 44, 3); crown(g, C, r, L, cl, [C('#4F7A5A', 0.25), C('#6C9464', 0.5), C('#8FB070', 0.85), C('#B5CB86', 1)], 7, 0.6, 0.7); } };

  /* ================= the place ================= */
  const W = [O - 1, E + 2, 6];
  title([{ t: 'Savannah to', s: 0.6 }, { t: 'Los Angeles', s: 0.6 }, { t: '2019', s: 0.38, gap: 0.12 }], 0, 0, 0.37, [O + 0.6, O + 9.2, 1.4], { over: 1, wide: 0.42, yD: 0.05, lh: 1.2, shade: 0.95 });
  cloud('haze', O + 4, 0.05, 0.62, 1.1, W); cloud('haze', O + 52, 0.05, 0.48, 1.2, W, { v: 1 }); cloud('haze', O - 34, 0.05, 0.42, 1, W, { v: 2 }); cloud('puff', O + 24, 0.04, 0.26, 0.9, W, { v: 1 });
  for (let i = 0; i < 9; i++) { put('gladetree', O - 70 + i * 30, 0.11, { v: i % 3, win: W, s: 1 }); put('gladetree', O - 40 + i * 19, 0.19, { v: (i + 1) % 3, win: W, s: 0.72 }); }
  for (let i = 0; i < 12; i++) put('pinetall', O - 6 + i * 3.6 + hash(i) * 2, 0.27 + hash(i * 3) * 0.1, { v: i, win: [O - 16, O + 44, 5], s: 0.82 });
  /* the avenue */
  put('liveoak', O + 2.4, 0.5, { v: 0, s: 0.78 }); put('liveoak', O + 8.8, 0.72, { v: 1, s: 0.7 }); put('liveoak', O + 18.4, 0.56, { v: 0, s: 0.78 }); put('liveoak', O + 27.4, 0.74, { v: 1, s: 0.66 });
  for (let i = 0; i < 6; i++) put('fence', O - 3.6 + i * 4.1, 0.8, {});
  put('marker', O + 13.8, 0.835, { s: 1.02, only: 'tall' }); put('stand', O + 24.5, 0.8, { s: 0.78, Xd: O + 21.8, sd: 0.92 });
  /* shade on the road under the trees */
  paint(0.99, O - 8, O + 34, (ctx, V) => { ctx.fillStyle = css(mix(V.P.shade, [0, 0.05, 0.1], 0.35), 0.3); for (const [X, w] of [[8.8, 5], [2.4, 3.4], [18.4, 3.4], [27.4, 4.4]]) for (let i = 0; i < 11; i++) { const q = hash(i * 3 + X), x = O + X + (q * 2 - 1) * w, f = lerp(0.88, 1.1, hash(i * 7 + X)); ctx.beginPath(); ctx.ellipse(V.x(x, f), V.y(x, f), (0.35 + q * 0.6) * V.U, 0.045 * V.U, 0, 0, TAU); ctx.fill(); } });

  /* the swamp, both sides of the road */
  const S0 = O + 29.5, S1 = E - 1.5;
  paint(0.205, O + 6, E + 14, (ctx, V, w) => {
    const [y0, y1] = R.sheet(ctx, V, S0, S1, 0.1, 0.83, 0.18); ctx.save(); const gr = ctx.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, css(mix(V.P.w0, V.P.haze, 0.3))); gr.addColorStop(0.45, css(mix(V.P.w0, V.P.w1, 0.62))); gr.addColorStop(1, css(V.P.w1)); ctx.fillStyle = gr; ctx.globalAlpha = w; ctx.fill(); ctx.clip();
    for (let i = 0; i < 60; i++) { const f = 1 / lerp(1 / 0.16, 1 / 0.82, hash(i * 3.7)), X = lerp(S0, S1, hash(i * 1.3)), x = V.x(X, f), y = V.y(X, f, -0.18), rx = (0.8 + 2.4 * hash(i)) * V.U * f; if (x < -rx || x > V.W + rx) continue; ctx.fillStyle = R.painter(V.P, f)(i % 3 ? '#A9C24F' : '#86A845', 0.95); ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.075 + 0.8, 0, 0, TAU); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
  }, 4);
  const trees = [[31, 0.3, 0], [32.6, 0.5, 1], [34.6, 0.36, 2], [36.4, 0.62, 3], [38.4, 0.42, 0], [39.6, 0.3, 1], [41, 0.55, 2], [33.4, 0.24, 3], [36, 0.24, 1], [29.6, 0.4, 2]];
  /* trunks go back down into the water, darker */
  paint(0.206, O + 8, E + 12, (ctx, V, w) => { for (const [X, f] of trees) { const x = V.x(O + X, f), y = V.y(O + X, f, -0.18), s = V.U * f; if (x < -60 || x > V.W + 60) continue; const h = Math.min(4.2 * s, V.y(O + X, 0.83, -0.18) - y); if (h < 3) continue; const gr = ctx.createLinearGradient(0, y, 0, y + h); const c = mix(V.P.w1, [0.12, 0.2, 0.18], 0.45); gr.addColorStop(0, css(c, 0.8 * w)); gr.addColorStop(1, css(c, 0)); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 1.3 * s, y); ctx.quadraticCurveTo(x - 0.4 * s, y + s, x - 0.3 * s, y + h); ctx.lineTo(x + 0.3 * s, y + h); ctx.quadraticCurveTo(x + 0.4 * s, y + s, x + 1.35 * s, y); ctx.fill(); } }, 4);
  for (const [X, f, v] of trees) put('baldcypress', O + X, f, { v, z: -0.18, s: 0.86 });
  R.scatter([['lily', 0, 3, 0.9]], S0 + 0.5, S1, 0.4, 0.78, 20, 77, { z: -0.18 });
  put('egret', O + 34.9, 0.68, { z: -0.24, s: 1.1 });
  for (let i = 0; i < 13; i++) put('verge', O - 3 + i * 4, 0.852, { v: 2 }); for (let i = 0; i < 8; i++) put('verge', O - 1.4 + i * 4, 1.15, { v: 2 });
  R.scatter([['fern', 0, 2], ['fern', 0, 2], ['verge1', 0, 2]], O - 1, O + 28, 1.2, 3.2, 90, 31);
  art.fern = { box: [-0.75, -0.02, 0.75, 0.75], draw(g, C, r, L, v) { for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.1 + r.r(-0.08, 0.08), l = r.r(0.5, 0.75), c = C(k % 2 ? '#3A6B45' : a * L > 0 ? '#86AC5C' : '#548449', k % 2 ? 0.4 : 0.95), pts = [[0, 0], [Math.sin(a) * l * 0.55, Math.cos(a) * l * 0.75], [Math.sin(a) * l, Math.cos(a) * l * 0.72]]; stroke(g, c, 0.012, pts, 1); for (let j = 1; j < 9; j++) { const t = j / 9, x = Math.sin(a) * l * t, y = Math.cos(a) * l * (1.35 * t - 0.63 * t * t), w = 0.09 * (1.1 - t); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, w, 0.02, a > 0 ? 0.8 : -0.8, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x, y, w, 0.02, a > 0 ? -0.5 : 0.5, 0, TAU); g.fill(); } } } };
  art.verge1 = { box: [-0.4, -0.02, 0.4, 0.5], draw(g, C, r, L, v) { tuft(g, C('#3F6E42', 0.4), 0, 0, 0.36, 9, r, 0.8, 0.012); tuft(g, C('#8DB060', 0.95), 0.05, 0, 0.3, 7, r, 0.8, 0.011); } };

  /* swamp water on this side too, with a pair of eyes in it */
  paint(1.121, O + 14, E + 12, (ctx, V, w) => {
    const D = 0.3, f0 = 1.17, wy = (f) => V.yh + V.g * f + (V.c + D) * V.U * f; ctx.save(); R.pool(ctx, V, S0 - 0.16, S1 + 0.16, 0.06, f0, 0.4, 5); ctx.fillStyle = css(mix(V.P.front, V.P.shade, 0.35)); ctx.fill(); R.pool(ctx, V, S0, S1, D, f0, 0.4, 5);
    const gr = ctx.createLinearGradient(0, wy(f0), 0, V.H); gr.addColorStop(0, css(mix(V.P.w0, V.P.w1, 0.55))); gr.addColorStop(0.5, css(V.P.w1)); gr.addColorStop(1, css(mix(V.P.w1, V.P.front, 0.6))); ctx.fillStyle = gr; ctx.fill(); ctx.clip(); R.mirrorRider(ctx, V, D, 0.36);
    for (let i = 0; i < 34; i++) { const f = 1 / lerp(1 / f0, 1 / 3.4, hash(i * 5.7 + 2)), X = lerp(S0, S1, hash(i * 2.3 + 1)), x = V.x(X, f), rx = (0.3 + 0.8 * hash(i)) * V.U * f; if (x < -rx || x > V.W + rx) continue; ctx.fillStyle = R.painter(V.P, 1)(i % 3 ? '#A9C24F' : '#86A845', 0.95); ctx.beginPath(); ctx.ellipse(x, wy(f), rx, rx * 0.11, 0, 0, TAU); ctx.fill(); }
    ripples(ctx, V, wy(f0) + 4, V.H, 18, 9, css(mix(V.P.w0, [1, 1, 1], 0.4)), 0.3); ctx.restore();
    const xa = Math.max(-5, V.x(S0, 1.15)), xb = Math.min(V.W + 5, V.x(S1, 1.15)); if (xb > xa) { const k = R.painter(V.P, 1); ctx.fillStyle = k('#6B5A4A', 0.4); ctx.fillRect(xa, V.y(V.cam, 1.13), xb - xa, wy(f0) - V.y(V.cam, 1.13) + 2); ctx.fillStyle = k('#B9A384', 0.9); ctx.fillRect(xa, V.y(V.cam, 1.13) - 1, xb - xa, V.U * 0.06); }
  }, 3);
  put('gator', O + 37.6, 1.72, { z: -0.33, drift: -0.02 });
})(window.R);
