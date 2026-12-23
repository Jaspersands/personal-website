/* The plains: wheat, wires, a freight train that takes all afternoon, six small boards with a rhyme on them, and a water tower that does arithmetic. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, hash, fbm, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, art, put, paint, cloud, stipple, tuft, crown, ridge, rows } = R;
  const O = R.AT.plains, E = R.AT.desert;

  /* big clouds with weight in them */
  art.cumulus = { box: [-125, -14, 125, 128], max: 2.6, draw(g, C, r, L, v, P) {
    /* four banks of puffs, back to front; each bank is shaded as one mass, so it reads as cloud and not as bubbles */
    const k = v === 1 ? 0.72 : v === 2 ? 1.1 : 1, dx = [-6, 9, 2][v % 3], banks = [
      [[-0.2, 82, 27], [0.75, 70, 24], [-1.1, 66, 25], [0.2, 60, 32]], [[-1.7, 46, 28], [1.7, 48, 27], [-0.6, 50, 30], [0.7, 44, 30]],
      [[-2.5, 25, 25], [2.4, 26, 26], [-1.4, 30, 28], [1.3, 28, 29], [0, 32, 30]], [[-3.3, 9, 19], [3.3, 9, 20], [-2.2, 10, 22], [2.1, 10, 22], [-0.9, 12, 23], [0.6, 12, 24]]];
    const lit = css(P.cL), a = css(mix(P.cL, P.cS, 0.4)), b = css(mix(P.cL, P.cS, 0.82)), d = css(mix(P.cS, P.sky[0], 0.18));
    g.save(); g.beginPath(); g.rect(-130, 0, 260, 140); g.clip();
    for (const bank of banks) {
      const puffs = []; for (const c of bank) for (let i = 0; i < 5; i++) { const an = r() * TAU, q = Math.sqrt(r()) * 0.75; puffs.push([c[0] * 28 + dx + Math.cos(an) * c[2] * q, c[1] * k + Math.sin(an) * c[2] * q * 0.7, c[2] * r.r(0.42, 0.72)]); }
      for (const h of puffs) dot(g, b, h[0], h[1], h[2]); for (const h of puffs) dot(g, a, h[0] + L * h[2] * 0.16, h[1] + h[2] * 0.2, h[2] * 0.86); for (const h of puffs) dot(g, lit, h[0] + L * h[2] * 0.3, h[1] + h[2] * 0.36, h[2] * 0.7);
    }
    const gr = g.createLinearGradient(0, 0, 0, 34); gr.addColorStop(0, d); gr.addColorStop(1, css(P.cS, 0)); g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(-130, 0, 260, 34); g.globalCompositeOperation = 'source-over'; g.restore();
    g.fillStyle = d; g.beginPath(); g.moveTo(-104, 1); g.quadraticCurveTo(-60, -7, 0, -6); g.quadraticCurveTo(66, -8, 106, 1); g.closePath(); g.fill();
  } };
  art.wheat = { box: [-0.15, -0.4, 2.15, 1.12], draw(g, C, r, L, v) {
    const ear = (x, y, a, c, c2, s) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); for (let j = 0; j < 6; j++) { g.moveTo(-0.004, j * 0.022); g.ellipse(-0.014, j * 0.022 + 0.01, 0.013 * s, 0.02, 0.5, 0, TAU); g.moveTo(0.02, j * 0.022); g.ellipse(0.014, j * 0.022 + 0.016, 0.013 * s, 0.02, -0.5, 0, TAU); } g.fill(); g.strokeStyle = c2; g.lineWidth = 0.004; g.beginPath(); for (let j = 1; j < 6; j++) { g.moveTo(0, j * 0.022); g.lineTo(-0.045, j * 0.022 + 0.09); g.moveTo(0, j * 0.022); g.lineTo(0.045, j * 0.022 + 0.09); } g.stroke(); g.restore(); };
    const layer = (n, y, h0, h1, st, e1, e2) => { for (let i = 0; i < n; i++) { const x = i / n * 2 + r.r(-0.03, 0.03), h = r.r(h0, h1), b = r.r(0.02, 0.1) * (v % 2 ? 1 : -1), t = x + b; stroke(g, st, 0.012, [[x, y], [x + b * 0.2, y + h * 0.6], [t, y + h]], 1); ear(t, y + h - 0.02, -b * 2.4, e1, e2, 1.15); } };
    layer(40, 0, 0.62, 0.82, C('#A9782F', 0.35), C('#B98434', 0.5), C('#B98434', 0.5)); layer(38, -0.12, 0.6, 0.8, C('#C8963C', 0.7), C('#DBA543', 0.85), C('#E9C068', 0.9)); layer(34, -0.3, 0.6, 0.78, C('#D9AC50', 0.9), C('#F0C25A', 1), C('#FBE08E', 1));
  } };
  art.sunflower = { box: [-0.75, -0.05, 0.75, 2.05], draw(g, C, r, L, v) {
    const h = [1.55, 1.75, 1.4][v % 3], x = [0.05, -0.06, 0.08][v % 3]; stroke(g, C('#5E8A40', 0.6), 0.045, [[0, 0], [x * 0.4, h * 0.6], [x, h]], 1);
    for (let i = 0; i < 6; i++) { const y = 0.3 + i * 0.2, s = i % 2 ? 1 : -1, l = 0.44 - i * 0.035; shape(g, C(s === L ? '#8DB04E' : '#4C7A38', s === L ? 0.95 : 0.4), [[0, y], [s * l * 0.4, y + 0.14], [s * l, y - 0.02], [s * l * 0.5, y - 0.1]], 0.9); }
    const cx = x + L * 0.03, cy = h + 0.07; for (let k = 0; k < 2; k++) for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + k * 0.18, d = 0.225 - k * 0.03; g.save(); g.translate(cx + Math.cos(a) * d * 0.84, cy + Math.sin(a) * d); g.rotate(a); dot(g, C(k ? '#FFD23A' : '#E89E1E', k ? 1 : 0.7), 0, 0, 0.1, 0.036); g.restore(); }
    dot(g, C('#5A3422', 0.7), cx, cy, 0.145, 0.165); dot(g, C('#7E4C2A', 0.95), cx + L * 0.03, cy + 0.02, 0.1, 0.12); dot(g, C('#3E241C', 0.6), cx, cy, 0.06, 0.07);
  } };
  art.pole = { box: [-1.1, 0, 1.1, 8.8], draw(g, C, r, L) { const w = C('#7A5E4C', 0.55), l = C('#C09A76', 1); rect(g, w, -0.13, 0, 0.26, 8.6); rect(g, l, L < 0 ? -0.13 : 0.03, 0, 0.1, 8.6); rect(g, w, -1, 7.7, 2, 0.17); rect(g, l, -1, 7.8, 2, 0.06); for (const x of [-0.9, -0.42, 0.42, 0.9]) { rect(g, C('#7FB7B0', 0.95), x - 0.05, 7.87, 0.1, 0.2); } stroke(g, w, 0.05, [[-0.6, 7.7], [0, 7.1], [0.6, 7.7]], 0); } };
  art.elevator = { box: [-14, 0, 16, 40], draw(g, C, r, L) {
    const w = '#F1EBDD', a = L < 0; for (let i = 0; i < 5; i++) { const x = -11 + i * 4.3; rect(g, C(w, 0.65), x, 0, 4.4, 25); rect(g, C(w, a ? 1 : 0.35), x, 0, 1.5, 25); rect(g, C(w, a ? 0.35 : 1), x + 3, 0, 1.4, 25); }
    rect(g, C(w, 0.8), -11.4, 25, 22.4, 4.4); rect(g, C('#7C8496', 0.5), -11.4, 28.9, 22.4, 0.7); rect(g, C(w, 0.7), -4, 29, 6, 7.5); rect(g, C(w, a ? 1 : 0.3), -4, 29, 2, 7.5); rect(g, C(w, a ? 0.3 : 1), 0.4, 29, 1.6, 7.5); rect(g, C('#7C8496', 0.5), -4.4, 36.4, 6.8, 0.8);
    for (let i = 0; i < 6; i++) rect(g, C('#4C5870', 0.5), -9.6 + i * 3.5, 26.4, 1, 1.4); poly(g, C('#B7473A', 0.8), [[11, 0], [11, 7], [13.2, 9.6], [15.6, 7], [15.6, 0]]);
  } };
  art.barn = { box: [-9, 0, 9.5, 13.5], draw(g, C, r, L) {
    const red = '#B5392F', a = L < 0; rect(g, C('#D9DDE0', 0.6), 5.2, 0, 3.4, 9.6); rect(g, C('#D9DDE0', a ? 1 : 0.3), 5.2, 0, 1.1, 9.6); rect(g, C('#D9DDE0', a ? 0.3 : 1), 7.6, 0, 1, 9.6); g.fillStyle = C('#8E9AA8', 0.7); g.beginPath(); g.ellipse(6.9, 9.6, 1.7, 1.5, 0, 0, Math.PI); g.fill(); for (let i = 1; i < 7; i++) rect(g, C('#8E9AA8', 0.5), 5.2, i * 1.36, 3.4, 0.1);
    poly(g, C(red, 0.75), [[-4.6, 0], [-4.6, 5.4], [-3.2, 8.6], [0, 10.6], [3.2, 8.6], [4.6, 5.4], [4.6, 0]]); stroke(g, C('#6E7684', 0.6), 0.5, [[-5, 5.2], [-3.3, 8.9], [0, 11], [3.3, 8.9], [5, 5.2]], 0, 'butt');
    const w = C('#FFF7EA', 0.95); rect(g, C('#7E2823', 0.5), -1.7, 0, 3.4, 3.6); g.strokeStyle = w; g.lineWidth = 0.22; g.lineCap = 'butt'; g.beginPath(); g.rect(-1.7, 0.1, 3.4, 3.5); g.moveTo(-1.7, 0.1); g.lineTo(0, 3.6); g.moveTo(1.7, 0.1); g.lineTo(0, 3.6); g.moveTo(0, 0); g.lineTo(0, 3.6); g.stroke(); rect(g, C('#4A2A2C', 0.4), -0.8, 6, 1.6, 1.7); g.strokeRect(-0.8, 6, 1.6, 1.7);
  } };
  art.windpump = { box: [-3, 0, 3, 11.6], draw(g, C, r, L) {
    const m = C('#5F6B78', 0.6), l = C('#A9B6C2', 1); g.strokeStyle = m; g.lineWidth = 0.09; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(s * 1.4, 0); g.lineTo(s * 0.12, 9.6); } for (let i = 0; i < 6; i++) { const y = i * 1.6, w = lerp(1.4, 0.12, y / 9.6), w2 = lerp(1.4, 0.12, (y + 1.6) / 9.6); g.moveTo(-w, y); g.lineTo(w2, y + 1.6); g.moveTo(w, y); g.lineTo(-w2, y + 1.6); g.moveTo(-w, y); g.lineTo(w, y); } g.stroke();
    poly(g, l, [[0.3, 9.75], [1.9, 9.65], [2.7, 10.15], [2.7, 9.25], [1.9, 9.55]]); rrect(g, C('#8E7A66', 0.8), -2.8, 0, 2.2, 0.8, 0.05); rect(g, C('#86BBD0', 1), -2.72, 0.74, 2.04, 0.08);
  } };
  art.pumpwheel = { box: [-1.5, -1.5, 1.5, 1.5], draw(g, C) { for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * TAU); poly(g, C(i % 2 ? '#D5DCE2' : '#AEB8C2', i % 2 ? 1 : 0.8), [[-0.08, 0.35], [0.08, 0.35], [0.24, 1.42], [-0.16, 1.42]]); g.restore(); } g.strokeStyle = C('#6E7A86', 0.7); g.lineWidth = 0.05; g.beginPath(); g.arc(0, 0, 0.95, 0, TAU); g.stroke(); dot(g, C('#B5392F', 0.9), 0, 0, 0.2); } };
  art.bale = { box: [-1, 0, 1, 1.7], draw(g, C, r, L) { dot(g, C('#C08E3C', 0.4), 0, 0.8, 0.85, 0.82); dot(g, C('#E4B957', 0.95), L * 0.05, 0.84, 0.74, 0.72); g.strokeStyle = C('#B98434', 0.6); g.lineWidth = 0.035; for (let i = 1; i < 5; i++) { g.beginPath(); g.arc(L * 0.05, 0.84, i * 0.16, 0.2 * i, TAU * 0.86 + 0.2 * i); g.stroke(); } } };
  art.boxcar = { box: [-9, -0.1, 9, 4.8], draw(g, C, r, L, v) {
    if (v === 0) { const c = '#D9772B'; rect(g, C('#33363F', 0.4), -8.4, 0.5, 16.8, 0.6); poly(g, C(c, 0.9), [[-8.6, 1.1], [8, 1.1], [8, 2.5], [6.2, 2.5], [5.6, 4.4], [2.4, 4.4], [2.4, 3.9], [-8.6, 3.9]]); rect(g, C('#FFF3D8', 0.95), -8.6, 1.9, 16.6, 0.3); poly(g, C('#2C3A55', 0.5), [[3, 3], [5.3, 3], [5.0, 4], [3, 4]]); for (const x of [-7, -5, 4.4, 6.4]) dot(g, C('#22252C', 0.5), x, 0.45, 0.5); return; }
    const c = ['#8C3B32', '#4F6B7E', '#A9854E', '#59704F', '#7A4A5E', '#B0B4B8'][v % 6]; rect(g, C('#33363F', 0.4), -8.4, 0.55, 16.8, 0.4); rect(g, C(c, 0.85), -8.1, 0.95, 16.2, 3.4); rect(g, C(c, 0.45), -1.4, 1, 2.8, 3.2); g.fillStyle = C(c, 0.55); for (let x = -7.6; x < 8; x += 0.9) if (Math.abs(x) > 1.6) g.fillRect(x, 1, 0.12, 3.3); rect(g, C(c, 1), -8.1, 4.2, 16.2, 0.25); for (const x of [-6.8, -5, 5, 6.8]) dot(g, C('#22252C', 0.5), x, 0.45, 0.48);
  } };
  /* six boards, one phrase each, the last one is the brand */
  const VERSE = [['A QUBIT', 'SLIPS'], ['YOU MUSTN’T', 'PEEK'], ['A LOOK', 'DESTROYS'], ['THE THING', 'YOU SEEK'], ['SO ASK THE', 'NEIGHBORS'], ['stabilizer', '-qec']];
  art.verse = { box: [-1.2, 0, 1.2, 2.5], draw(g, C, r, L, v) {
    for (const x of [-0.72, 0.72]) rect(g, C('#A58562', 0.7), x - 0.05, 0, 0.1, 2.35); g.save(); g.translate(0, 1.85); g.rotate([0.02, -0.015, 0.01, -0.022, 0.012, 0][v]);
    rect(g, C('#7E1B1E', 0.5), -1.07, -0.53, 2.14, 1.05); rect(g, C('#C0282B', 0.98), -1.09, -0.5, 2.14, 1.05); g.strokeStyle = C('#FFFFFF', 1); g.lineWidth = 0.028; g.strokeRect(-1.03, -0.44, 2.02, 0.93);
    const t = VERSE[v], last = v === 5; R.text(g, t[0], -0.02, 0.08, last ? 0.4 : 0.29, last ? 'italic 800 $ Overpass, sans-serif' : '800 $ Overpass, sans-serif', C('#FFFFFF', 1)); R.text(g, t[1], -0.02, -0.3, last ? 0.4 : 0.29, last ? 'italic 800 $ Overpass, sans-serif' : '800 $ Overpass, sans-serif', C('#FFFFFF', 1)); g.restore();
  } };
  art.watertower = { box: [-7, 0, 7, 27.5], draw(g, C, r, L) {
    const m = C('#8E9AA6', 0.6), l = C('#D3DCE2', 1), d = C('#5A6674', 0.35), t = '#EAF1F3', a = L < 0; g.lineCap = 'butt';
    for (const [x0, x1] of [[-5.2, -4.1], [5.2, 4.1], [-2.3, -1.8], [2.3, 1.8]]) stroke(g, Math.abs(x0) > 3 ? m : d, 0.34, [[x0, 0], [x1, 15.4]], 0, 'butt'); g.strokeStyle = d; g.lineWidth = 0.1; g.beginPath(); for (let i = 0; i < 3; i++) { const y = i * 5, w = 5.1 - i * 0.35, w2 = 5.1 - (i + 1) * 0.35; g.moveTo(-w, y); g.lineTo(w2, y + 5); g.moveTo(w, y); g.lineTo(-w2, y + 5); } g.stroke(); for (const y of [5, 10]) rect(g, m, -4.9, y, 9.8, 0.2);
    rect(g, m, -0.5, 0, 1, 15.4); rect(g, l, L < 0 ? -0.5 : 0.15, 0, 0.35, 15.4);
    g.fillStyle = C(t, 0.75); g.beginPath(); g.moveTo(-5.4, 16.2); g.quadraticCurveTo(-4.6, 14.2, 0, 13.9); g.quadraticCurveTo(4.6, 14.2, 5.4, 16.2); g.lineTo(5.4, 22.6); g.lineTo(-5.4, 22.6); g.fill();
    g.save(); g.clip(); g.fillStyle = C(t, 1); if (a) g.fillRect(-5.4, 13, 3.4, 10); else g.fillRect(2, 13, 3.4, 10); g.fillStyle = C(t, 0.28); if (a) g.fillRect(3.4, 13, 2.2, 10); else g.fillRect(-5.4, 13, 2.2, 10); g.restore();
    poly(g, C('#4C6F8E', 0.75), [[-5.7, 22.5], [5.7, 22.5], [0.3, 26.4], [-0.3, 26.4]]); poly(g, C('#7FA3BE', 1), a ? [[-5.7, 22.5], [-1.6, 22.5], [0, 26.4], [-0.3, 26.4]] : [[5.7, 22.5], [1.6, 22.5], [0, 26.4], [0.3, 26.4]]); dot(g, C('#C0282B', 1, 0.4), 0, 26.7, 0.28);
    rect(g, d, -6, 15.9, 12, 0.24); g.strokeStyle = m; g.lineWidth = 0.09; g.beginPath(); for (let x = -5.9; x <= 6; x += 0.98) { g.moveTo(x, 16); g.lineTo(x, 17.1); } g.moveTo(-5.9, 17.1); g.lineTo(5.9, 17.1); g.stroke();
    R.text(g, '143', 0, 19.55, 3.3, '900 $ Overpass, sans-serif', C('#1B3A5C', 0.95)); R.text(g, '= 11 × 13', 0, 17.7, 1.75, '900 $ Overpass, sans-serif', C('#C0282B', 0.95));
  } };

  /* ================= the place ================= */
  const W = [O + 1, E + 3, 7];
  cloud('cumulus', O + 28, 0.035, 0.62, 0.95, W, { v: 0 }); cloud('cumulus', O - 32, 0.03, 0.72, 0.62, W, { v: 1, flip: true }); cloud('cumulus', O + 86, 0.035, 0.52, 1.1, W, { v: 2 }); cloud('cumulus', O + 2, 0.02, 0.9, 0.42, W, { v: 1 }); cloud('cumulus', O + 62, 0.02, 0.92, 0.4, W, { v: 0, flip: true }); cloud('puff', O - 10, 0.05, 0.2, 1, W, { v: 2 }); cloud('cumulus', O - 84, 0.03, 0.66, 0.9, W, { v: 0 });
  put('elevator', O + 9, 0.062, { win: W, s: 0.8, Xd: O + 34 }); put('elevator', O + 210, 0.06, { win: W, s: 0.7 });
  for (let i = 0; i < 10; i++) put('treeline', O - 180 + i * 47, 0.05, { v: i % 2, win: W, s: 0.9 });
  put('barn', O + 26, 0.17, { win: W, Xd: O + 12 }); put('windpump', O + 18.4, 0.33, { win: [O - 6, E + 4, 5] }); put('pumpwheel', O + 18.4, 0.33, { z: 9.7, win: [O - 6, E + 4, 5], rot: (V) => V.t * 1.5 + V.cam * 0.2, order: 1 });
  /* the freight train */
  paint(0.082, O - 2, E + 2, (ctx, V, w) => { const n = 26, L = n * 17.4 + 30, f = 0.082, off = (V.t * 1.3) % L; for (let i = 0; i < n; i++) { let X = O - 190 + i * 17.4 + off; if (X > O + 260) X -= L; R.drawSprite(ctx, V, { name: 'boxcar', X, f, s: 1, v: i === n - 1 ? 0 : 1 + (i * 7 + (i >> 2)) % 6, flip: false, z: 0.2 }, w); } }, 5);
  /* fields */
  paint(0.2, O - 24, E + 26, (ctx, V) => { rows(ctx, V, O - 1.5, E - 3, 0.12, 0.79, 2.6, ['#EFC65C', '#E2B049', '#F2D06E', '#D9A23F', '#EBBE55', '#C9B457'], ['#B98434', 0.1, 0.06]); });
  paint(0.201, O - 10, E + 8, (ctx, V, w) => { for (let i = 0; i < 6; i++) { const per = 150, X = O - 20 + ((i * 27 + V.t * 0.8) % per), f = [0.16, 0.3, 0.22, 0.42, 0.18, 0.55][i], x = V.x(X, f), rx = (9 + 6 * hash(i)) * V.U * f; if (x < -rx || x > V.W + rx) continue; ctx.fillStyle = css(mix(V.P.gC, V.P.shade, 0.5), 0.24 * w); ctx.beginPath(); ctx.ellipse(x, V.y(X, f), rx, rx * 0.085 + 3, 0, 0, TAU); ctx.fill(); } }, 6);
  for (const [X, f] of [[8, 0.3], [13, 0.36], [24, 0.3], [33, 0.4], [44, 0.34], [3, 0.42]]) put('bale', O + X, f, {});
  for (const f of [0.72, 0.79]) for (let X = O + 1.2 + (f > 0.75 ? 0.6 : 0); X < E - 4; X += 1.72) put('wheat', X, f, { v: Math.floor(X * 5) % 4, s: 0.88 });
  /* poles and wires, with an audience */
  const P0 = O + 2.6, SP = 9.2, NP = 5; for (let i = 0; i < NP; i++) put('pole', P0 + i * SP, 0.7, { s: 0.92 });
  paint(0.7005, O - 16, E + 16, (ctx, V) => {
    ctx.strokeStyle = R.painter(V.P, 0.7)('#3A3E48', 0.4); ctx.lineWidth = Math.max(0.8, V.U * 0.009); const f = 0.7, h = 8.0 * 0.92, sag = 0.75; ctx.beginPath();
    for (let i = -1; i < NP; i++) for (const d of [-0.83, -0.39, 0.39, 0.83]) { const a = P0 + i * SP + d, b = a + SP; ctx.moveTo(V.x(a, f), V.y(a, f, h)); ctx.quadraticCurveTo(V.x((a + b) / 2, f), V.y((a + b) / 2, f, h - sag * 2), V.x(b, f), V.y(b, f, h)); } ctx.stroke();
    /* birds lift off when the bike comes past */
    ctx.fillStyle = R.painter(V.P, 0.7)('#33353F', 0.4); for (let i = 0; i < 11; i++) { const X = P0 + SP + 1.6 + i * 0.46 + (i > 6 ? 0.8 : 0) + hash(i) * 0.12, t = (X - P0 - SP + 0.39) / SP, gone = clamp((V.cam - X + 1.4) * 0.9 + hash(i) * 0.3, 0, 3), y0 = h - sag * 4 * t * (1 - t) + 0.09, x = V.x(X + gone * (0.8 + hash(i * 3)), f), y = V.y(X, f, y0 + gone * (1.2 + hash(i * 5))), s = V.U * 0.085; if (gone <= 0) { ctx.beginPath(); ctx.ellipse(x, y, s * 0.72, s * 1.05, 0.25, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + s * 0.4, y - s * 1.05, s * 0.46, 0, TAU); ctx.fill(); ctx.fillRect(x - s * 0.8, y + s * 0.4, s * 0.4, s * 1.2); } else { const fl = Math.sin(V.t * 14 + i) * s * 1.3; ctx.beginPath(); ctx.moveTo(x - s * 1.8, y - fl); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.5, x, y); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.5, x + s * 1.8, y - fl); ctx.quadraticCurveTo(x, y + s * 0.6, x - s * 1.8, y - fl); ctx.fill(); } }
  });
  for (let i = 0; i < 6; i++) put('verse', O + 6.4 + i * 3.25, 0.85, { v: i, order: 2 });
  put('watertower', O + 48.3, 0.2, { win: [O + 4, E + 18, 6], s: 0.45, Xd: O + 38, sd: 0.7, order: 3 });
  for (let i = 0; i < 12; i++) put('verge', O - 1 + i * 4, 0.852, { v: 3 }); for (let i = 0; i < 12; i++) put('verge', O - 0.4 + i * 4, 1.15, { v: 3 });
  /* sunflowers, then more wheat, in your face */
  for (const [f, s, d] of [[1.3, 0.46, 0.4], [1.48, 0.48, 0.42], [1.72, 0.5, 0.44], [2.02, 0.52, 0.46], [2.4, 0.53, 0.46], [2.95, 0.54, 0.46]]) for (let X = O + 25.2 + f * 0.6; X < O + 39.5 - f * 0.8; X += d) put('sunflower', X + hash(X * 3 + f) * 0.2, f, { v: Math.floor(hash(X * 7) * 3), s: s * (0.9 + 0.25 * hash(X * 11)), z: -0.62 });
  R.fieldFront(O + 1.5, O + 24, '#8A5F26', 'wheat', 4, [[1.22, 0.55], [1.38, 0.6], [1.62, 0.64], [1.95, 0.67], [2.4, 0.7], [3, 0.7]], -0.34);
  R.scatter([['verge1', 0, 2], ['wheat', 0, 3, 0.4]], O + 39.5, E + 1, 1.2, 3.2, 40, 9);
})(window.R);
