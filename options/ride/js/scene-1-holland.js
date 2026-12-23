/* Amsterdam, before anyone is up. Canal houses, mills, tulips, a white drawbridge, red cycle path. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, rng, hash, css, mix, curve, line, shape, poly, rect, dot, stroke, rrect, airy, art, put, paint, cloud } = R;

  /* ---------- helpers other scenes use too ---------- */
  /* paint a heap of leaves in tone order, dark first */
  function stipple(g, cols, pts) {
    cols.forEach((c, i) => {
      g.fillStyle = c; g.beginPath();
      for (const p of pts) if (p[5] === i) { g.moveTo(p[0] + Math.cos(p[4]) * p[2], p[1] + Math.sin(p[4]) * p[2]); g.ellipse(p[0], p[1], p[2], p[3], p[4], 0, TAU); }
      g.fill();
    });
  }
  /* a tuft of grass blades */
  function tuft(g, col, x, y, h, n, r, spread = 0.5, w = 0.02) {
    g.fillStyle = col; g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (n < 2 ? 0 : i / (n - 1) - 0.5) * spread * 2 + r.r(-0.1, 0.1), l = h * r.r(0.6, 1.1), bx = x + (i / n - 0.5) * h * 0.5, tx = bx + Math.sin(a) * l, ty = y + Math.cos(a) * l;
      g.moveTo(bx - w, y); g.quadraticCurveTo(bx + (tx - bx) * 0.2 - w * 0.4, y + l * 0.6, tx, ty); g.quadraticCurveTo(bx + (tx - bx) * 0.25 + w, y + l * 0.5, bx + w, y);
    }
    g.fill();
  }
  R.stipple = stipple; R.tuft = tuft;

  /* ---------- drawings ---------- */
  art.mill = { box: [-9, 0, 9.5, 19], draw(g, C, r, L) {
    const lt = L < 0 ? 0.98 : 0.16, rt = L < 0 ? 0.16 : 0.98, th = '#80695A';
    /* tail beams that turn the cap to the wind */
    const wood = C('#4A3A38', 0.4); stroke(g, wood, 0.26, [[1.4, 14.6], [8.6, 0.3]], 0); stroke(g, wood, 0.2, [[2.6, 13.4], [7.7, 2.1]], 0); stroke(g, wood, 0.16, [[-1, 13.2], [6.7, 4]], 0); stroke(g, wood, 0.2, [[7.4, 0.1], [8.8, 1.2]], 0);
    /* eight-sided thatched body, three faces showing */
    const face = (xb0, xb1, xt0, xt1, lit) => {
      g.fillStyle = C(th, lit); g.beginPath(); g.moveTo(xb0, 2.2); g.quadraticCurveTo(lerp(xb0, xt0, 0.62), 6.6, xt0, 13.4); g.lineTo(xt1, 13.4); g.quadraticCurveTo(lerp(xb1, xt1, 0.62), 6.6, xb1, 2.2); g.fill();
    };
    face(-4.75, -1.9, -2.55, -1.05, lt); face(1.9, 4.75, 1.05, 2.55, rt); face(-1.95, 1.95, -1.08, 1.08, 0.6);
    g.globalAlpha = 0.25; for (let i = 0; i < 46; i++) { const y = r.r(2.6, 13), w = lerp(4.4, 2.3, (y - 2.2) / 11.2), x = r.r(-w, w); rect(g, C('#4E3E3A', 0.4), x, y, r.r(0.3, 1.1), 0.07); } g.globalAlpha = 1;
    /* tarred foot */
    poly(g, C('#3E4A48', lt * 0.8 + 0.1), [[-5, 0], [-2, 0], [-1.95, 2.35], [-4.8, 2.35]]); poly(g, C('#3E4A48', rt * 0.8 + 0.1), [[5, 0], [2, 0], [1.95, 2.35], [4.8, 2.35]]); poly(g, C('#3E4A48', 0.55), [[-2, 0], [2, 0], [1.95, 2.35], [-1.95, 2.35]]);
    rect(g, C('#F5EBDD', 0.75), -4.85, 2.2, 9.7, 0.2);
    rect(g, C('#F5EBDD', 0.7), -0.72, 0, 1.44, 2); rect(g, C('#2F6B4F', 0.7), -0.55, 0, 1.1, 1.84);
    for (const [x, y] of [[0, 5.4], [0.05, 9.4], [-3.05, 4.2], [3.05, 4.2]]) { rect(g, C('#F5EBDD', 0.7), x - 0.42, y, 0.84, 1.05); rect(g, C('#2C3A58', 0.6), x - 0.3, y + 0.12, 0.6, 0.8); rect(g, C('#F5EBDD', 0.7), x - 0.04, y, 0.08, 1); }
    /* cap */
    shape(g, C('#6E5A50', 0.5), [[-3.1, 13.1], [-3.0, 15.2], [-1.6, 17.4], [0.4, 18.1], [2.2, 17.2], [3.3, 15], [3.2, 13.1]], 0.8);
    shape(g, C('#8D7564', 1), L < 0 ? [[-3.1, 13.1], [-3.0, 15.2], [-1.6, 17.4], [0.2, 18.05], [-0.9, 16], [-1.5, 13.1]] : [[3.2, 13.1], [3.3, 15], [2.2, 17.2], [0.4, 18.1], [1.2, 16], [1.7, 13.1]], 0.8);
    rect(g, C('#F5EBDD', 0.8), -3.2, 12.95, 6.5, 0.28);
    dot(g, C('#F5EBDD', 0.85), 0, 15.3, 1.25); dot(g, C('#2F6B4F', 0.7), 0, 15.3, 1.0); dot(g, C('#B63A34', 0.8), 0, 15.3, 0.5);
  } };
  art.sails = { box: [-14.4, -14.4, 14.4, 14.4], draw(g, C) {
    const beam = C('#4B3340', 0.4), bar = C('#5E4450', 0.55), cloth = C('#F3E2CC', 0.92);
    for (let i = 0; i < 4; i++) {
      g.save(); g.rotate(i * Math.PI / 2);
      rect(g, cloth, 0.22, 2.4, 0.52, 11.2);                                               // rolled sailcloth
      g.strokeStyle = bar; g.lineCap = 'butt'; g.lineWidth = 0.12; g.beginPath();
      for (let y = 2.4; y <= 13.9; y += 0.77) { g.moveTo(-0.55, y); g.lineTo(2.25, y); }
      for (const x of [0.8, 1.5, 2.25]) { g.moveTo(x, 2.4); g.lineTo(x, 13.7); } g.stroke();
      rect(g, bar, -0.62, 2.4, 0.34, 11.3);                                                 // leading board
      poly(g, beam, [[-0.24, 0], [0.24, 0], [0.13, 14.1], [-0.13, 14.1]]);
      g.restore();
    }
    dot(g, beam, 0, 0, 0.62);
  } };

  /* canal houses: every gable type gets a turn */
  function house(g, C, r, x, w, h, col, gable, L) {
    const f = C(col, 0.62), dk = C(col, 0.28), white = C('#F6EDDF', 0.85), wl = C('#FFFFFF', 1), cx = x + w / 2;
    g.fillStyle = f; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h);
    const topPts = [];
    if (gable === 'step') { const n = 5; for (let i = 0; i < n; i++) { const u = i * w * 0.095; topPts.push([x + u, h + i * 0.72], [x + u, h + (i + 1) * 0.72]); } const t = topPts.slice().reverse().map((p) => [2 * cx - p[0], p[1]]); topPts.push(...t); }
    if (gable === 'neck') topPts.push([x, h], [x + w * 0.06, h + 0.5], [x + w * 0.24, h + 0.75], [x + w * 0.27, h + 1.5], [x + w * 0.28, h + 3], [cx - w * 0.16, h + 3.15], [cx, h + 3.9], [cx + w * 0.16, h + 3.15], [x + w * 0.72, h + 3], [x + w * 0.73, h + 1.5], [x + w * 0.76, h + 0.75], [x + w * 0.94, h + 0.5], [x + w, h]);
    if (gable === 'spout') topPts.push([x, h], [cx - 0.55, h + 3.1], [cx - 0.55, h + 3.7], [cx + 0.55, h + 3.7], [cx + 0.55, h + 3.1], [x + w, h]);
    if (gable === 'flat') topPts.push([x, h + 0.1], [x + w, h + 0.1]);
    if (gable === 'bell') { g.bezierCurveTo(x + w * 0.02, h + 1.6, x + w * 0.26, h + 1.2, x + w * 0.29, h + 2.7); g.quadraticCurveTo(cx, h + 4.6, x + w * 0.71, h + 2.7); g.bezierCurveTo(x + w * 0.74, h + 1.2, x + w * 0.98, h + 1.6, x + w, h); } else for (const p of topPts) g.lineTo(p[0], p[1]);
    g.lineTo(x + w, 0); g.closePath(); g.fill();
    rect(g, dk, L < 0 ? x + w - 0.3 : x, 0, 0.3, h);
    g.strokeStyle = white; g.lineWidth = 0.24; g.lineJoin = 'miter'; g.lineCap = 'butt';
    if (gable === 'bell') { g.beginPath(); g.moveTo(x, h); g.bezierCurveTo(x + w * 0.02, h + 1.6, x + w * 0.26, h + 1.2, x + w * 0.29, h + 2.7); g.quadraticCurveTo(cx, h + 4.6, x + w * 0.71, h + 2.7); g.bezierCurveTo(x + w * 0.74, h + 1.2, x + w * 0.98, h + 1.6, x + w, h); g.stroke(); }
    else if (gable === 'flat') { rect(g, white, x - 0.18, h - 0.1, w + 0.36, 0.55); rect(g, dk, x, h - 0.32, w, 0.22); } else { g.beginPath(); line(g, topPts); g.stroke(); }
    const beamY = h + (gable === 'flat' ? -0.7 : 2.2); rect(g, C('#3A2E30', 0.4), cx - 0.09, beamY, 0.18, 0.5); rect(g, C('#3A2E30', 0.4), cx - 0.03, beamY - 0.5, 0.06, 0.5);
    if (gable !== 'flat') { rect(g, white, cx - 0.42, h + 0.55, 0.84, 1.2); rect(g, C('#33415E', 0.5), cx - 0.3, h + 0.67, 0.6, 0.96); }
    /* sash windows, tall at the bottom, shorter as they go up */
    const rows = h > 11 ? 4 : 3; let y = 3.5;
    for (let j = 0; j < rows; j++) {
      const wh = [2.15, 1.95, 1.6, 1.25][j], ww = w * 0.2;
      for (let i = 0; i < 3; i++) {
        const wx = x + w * (0.2 + 0.3 * i) - ww / 2, on = hash(x * 3.3 + i * 5.1 + j * 9.7) > 0.8;
        rect(g, white, wx - 0.12, y - 0.12, ww + 0.24, wh + 0.24); rect(g, on ? C('#FFD385', 1, 0.75) : C('#3A4C6E', 0.62), wx, y, ww, wh);
        if (!on) poly(g, C('#8FA6C6', 0.9), [[wx, y + wh * 0.45], [wx + ww * 0.7, y + wh], [wx, y + wh]]);
        rect(g, white, wx, y + wh * 0.46, ww, 0.09); rect(g, white, wx + ww / 2 - 0.035, y, 0.07, wh);
      }
      y += wh + 0.85;
    }
    /* door up a few steps */
    const dx = x + w * (hash(x) > 0.5 ? 0.2 : 0.8); rect(g, white, dx - 0.72, 0.5, 1.44, 2.55); rect(g, C(['#2F6B4F', '#23385F', '#7E2A2C'][Math.floor(hash(x * 2) * 3)], 0.7), dx - 0.52, 0.5, 1.04, 1.95); rect(g, C('#FFD385', 1, 0.6), dx - 0.52, 2.5, 1.04, 0.4);
    rect(g, C('#B9AEB0', 0.8), dx - 1, 0, 2, 0.26); rect(g, C('#B9AEB0', 0.9), dx - 0.85, 0.26, 1.7, 0.26);
    for (let i = 0; i < 2; i++) { const wx = x + w * (dx < cx ? 0.5 + 0.3 * i : 0.2 + 0.3 * i) - w * 0.1; rect(g, white, wx - 0.1, 0.9, w * 0.2 + 0.2, 1.9); rect(g, C('#3A4C6E', 0.55), wx, 1, w * 0.2, 1.7); }
  }
  art.houses = { box: [-0.5, 0, 34, 18.5], draw(g, C, r, L, v) {
    const cols = v ? ['#7A3B34', '#3A3B42', '#C9B796', '#8C4C3C', '#4C2A2C', '#5B6660'] : ['#4C2A2C', '#A35B45', '#3A3B42', '#D8C5A3', '#7A3B34', '#56322F'];
    const gs = v ? ['neck', 'step', 'flat', 'bell', 'spout', 'neck'] : ['bell', 'neck', 'step', 'flat', 'neck', 'spout'];
    let x = 0; for (let i = 0; i < 6; i++) { const w = [5.4, 5.9, 5.2, 6.3, 5.5, 5.1][(i + v * 2) % 6], h = [11.6, 12.4, 10.6, 12.9, 11.2, 9.8][(i + v * 3) % 6]; house(g, C, r, x, w, h, cols[i], gs[i], L); x += w; }
    /* street lamps and a few elms on the quay */
    for (const lx of [6.4, 17, 28]) { rect(g, C('#22312F', 0.4), lx - 0.07, 0, 0.14, 3.6); rect(g, C('#FFE0A0', 1, 0.85), lx - 0.22, 3.6, 0.44, 0.62); poly(g, C('#22312F', 0.4), [[lx - 0.34, 4.2], [lx + 0.34, 4.2], [lx, 4.66]]); }
    for (const tx of [11.8, 23.4]) {
      stroke(g, C('#4A3E40', 0.35), 0.26, [[tx, 0], [tx + 0.1, 2.5], [tx - 0.1, 4.4]], 1); const p = [];
      for (let i = 0; i < 240; i++) { const a = r() * TAU, d = Math.sqrt(r()), px = tx + Math.cos(a) * d * 2.1, py = 6 + Math.sin(a) * d * 2.5, k = -Math.cos(a) * d * L * -1; p.push([px, py, 0.34, 0.24, r() * 3, k > 0.25 && r() > 0.3 ? 2 : k > -0.2 ? 1 : 0]); }
      stipple(g, [C('#3E5F4C', 0.25), C('#4F7A55', 0.6), C('#86A860', 1)], p);
    }
  } };

  art.poplar = { box: [-2.6, 0, 2.6, 21], draw(g, C, r, L, v) {
    const H = [19.5, 17.5, 20.5, 16][v % 4], W = [1.75, 1.9, 1.6, 1.8][v % 4], prof = (t) => W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.85) * (1 - 0.18 * t) + 0.02;
    rect(g, C('#4A3F3E', 0.35), -0.17, 0, 0.34, 3);
    const p = [], n = 620;
    for (let i = 0; i < n; i++) {
      const t = Math.pow(r(), 0.85), w = prof(t), u = (r() + r() + r()) / 1.5 - 1, x = u * w * 1.02 + Math.sin(t * 9 + v) * 0.12, y = 1.5 + t * (H - 1.5), side = u * L;
      const tone = side + r.r(-0.35, 0.35); p.push([x, y, r.r(0.32, 0.62) * (1 - t * 0.35), r.r(0.13, 0.22), Math.PI / 2 + u * -0.35, tone > 0.42 ? 3 : tone > 0.02 ? 2 : tone > -0.4 ? 1 : 0]);
    }
    stipple(g, [C('#2F5648', 0.1), C('#3F6E4E', 0.4), C('#5C8C54', 0.75), C('#9DBB62', 1)], p);
  } };
  art.willow = { box: [-2.4, 0, 2.4, 4.6], draw(g, C, r, L, v) {                             // pollarded, like every Dutch ditch-side willow
    const st = C('#6C8A5A', 0.5), lt = C('#B4C878', 1), dk = C('#46664C', 0.2);
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 44; i++) { const a = r.r(-0.8, 0.8), l = r.r(1.4, 2.45) * (1 - Math.abs(a) * 0.35), x = a * 0.5, sx = Math.sin(a) * 0.75; stroke(g, pass === 0 ? dk : pass === 1 ? st : (sx * L > -0.1 ? lt : st), 0.032, [[x, 1.95], [x + sx * l * 0.62, 1.95 + l * 0.5], [x + sx * l * 0.86, 1.95 + l]], 1); for (let j = 0; j < 3; j++) { const t = r.r(0.4, 1); dot(g, pass === 0 ? dk : sx * L > -0.1 && pass === 2 ? lt : st, x + sx * l * (0.3 + 0.56 * t) + r.r(-0.05, 0.05), 1.95 + l * t, 0.075, 0.035, 1.2); } }
    shape(g, C('#5A4B46', 0.35), [[-0.34, 0], [-0.3, 0.9], [-0.42, 1.55], [-0.5, 1.95], [-0.2, 2.15], [0.22, 2.15], [0.5, 1.92], [0.42, 1.5], [0.28, 0.9], [0.36, 0]], 0.8);
    shape(g, C('#8D7A6A', 1), L < 0 ? [[-0.34, 0], [-0.3, 0.9], [-0.42, 1.55], [-0.5, 1.95], [-0.24, 2.05], [-0.14, 1.2], [-0.16, 0]] : [[0.36, 0], [0.28, 0.9], [0.42, 1.5], [0.5, 1.92], [0.24, 2.05], [0.14, 1.2], [0.16, 0]], 0.8);
  } };
  art.treeline = { box: [-1, 0, 47, 6.5], draw(g, C, r, L, v) {
    const p = []; for (let i = 0; i < 700; i++) { const x = r.r(0, 46), env = 2.1 + 1.7 * R.fbm(x * 0.16 + v * 31, 5, 3) + (hash(Math.floor(x / 3) + v * 9) > 0.7 ? 1.7 : 0), y = Math.pow(r(), 0.7) * env; p.push([x, y, r.r(0.4, 0.8), r.r(0.35, 0.6), 0, y > env * 0.72 ? 1 : 0]); }
    rect(g, C('#48695A', 0.3), 0, 0, 46, 1); stipple(g, [C('#48695A', 0.3), C('#6E9166', 0.9)], p);
    if (v === 0) { rect(g, C('#7A5148', 0.6), 20, 0, 2.2, 5); poly(g, C('#4B4A5E', 0.5), [[19.8, 5], [22.4, 5], [21.1, 6.4]]); }
  } };
  art.church = { box: [-7, 0, 7, 33], draw(g, C, r, L) {
    const br = '#93594B', a = L < 0; rect(g, C(br, 0.55), -1.9, 0, 3.8, 17.5); rect(g, C(br, a ? 0.95 : 0.2), -1.9, 0, 1.2, 17.5); rect(g, C(br, a ? 0.2 : 0.95), 0.9, 0, 1, 17.5);
    poly(g, C('#4C5670', 0.4), [[-2.2, 17.4], [2.2, 17.4], [0.35, 26], [0, 32.5], [-0.35, 26]]); poly(g, C('#6D7A96', 0.95), a ? [[-2.2, 17.4], [-0.5, 17.4], [0, 32.5], [-0.35, 26]] : [[2.2, 17.4], [0.5, 17.4], [0, 32.5], [0.35, 26]]);
    poly(g, C('#A5543F', 0.7), [[1.9, 0], [1.9, 9.5], [6.4, 9.5], [6.4, 0]]); poly(g, C('#4C5670', 0.6), [[1.6, 9.3], [6.8, 9.3], [6, 12.8], [1.9, 12.8]]);
    dot(g, C('#F6EDDF', 0.9), 0, 14.4, 0.95); rect(g, C('#2F3A54', 0.5), -0.35, 9.5, 0.7, 2.4);
  } };
  art.cow = { box: [-1.5, -0.05, 1.7, 1.75], draw(g, C, r, L, v) {
    const w = C('#FBF4EA', 0.95), b = C('#2A2A33', 0.6), ws = C('#CBBFC0', 0.5);
    for (const x of [-0.92, -0.72, 0.5, 0.7]) rect(g, x === -0.72 || x === 0.5 ? ws : w, x, 0, 0.14, 0.75);
    shape(g, w, [[-1.12, 1.36], [-0.4, 1.42], [0.5, 1.4], [0.92, 1.36], [0.9, 0.85], [0.6, 0.62], [-0.2, 0.52], [-0.95, 0.66], [-1.16, 0.95]], 0.8);
    shape(g, b, [[-0.75, 1.4], [-0.2, 1.42], [-0.1, 1.05], [-0.42, 0.78], [-0.78, 0.95]], 0.9); shape(g, b, [[0.35, 1.4], [0.92, 1.36], [0.92, 1.0], [0.6, 0.95], [0.4, 1.12]], 0.9);
    if (v) { shape(g, b, [[0.82, 1.38], [1.1, 1.62], [1.44, 1.5], [1.6, 1.22], [1.5, 1.14], [1.2, 1.2], [0.9, 1.02]], 0.8); dot(g, w, 1.38, 1.36, 0.06, 0.16, 0.3); }
    else { shape(g, b, [[0.85, 1.36], [1.05, 1.1], [1.22, 0.5], [1.36, 0.16], [1.22, 0.06], [1.04, 0.2], [0.9, 0.6], [0.78, 0.98]], 0.8); shape(g, w, [[1.2, 0.5], [1.3, 0.2], [1.2, 0.1], [1.12, 0.3]], 0.8); }
    dot(g, C('#E9A79A', 0.8), -0.72, 0.55, 0.16, 0.12); stroke(g, b, 0.035, [[-1.14, 1.3], [-1.25, 0.9], [-1.2, 0.55]], 1);
  } };
  /* a short length of tulip row, heads up. five colours */
  const TUL = [['#D92F3E', '#A31E38', '#F2665E'], ['#FFC93A', '#DE9420', '#FFE27C'], ['#F58FB0', '#CF5F8D', '#FFC2D2'], ['#FFF3E4', '#D9B9BE', '#FFFFFF'], ['#8A4A9E', '#5F3080', '#B27CC0'], ['#F4713D', '#C64A2E', '#FF9D66']];
  art.tulips = { box: [-0.1, -0.02, 1.5, 0.52], draw(g, C, r, L, v) {
    for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
      const x = 0.06 + i * 0.155 + r.r(-0.03, 0.03) + row * 0.07, h = 0.33 + r.r(-0.03, 0.05) - row * 0.07, lean = r.r(-0.02, 0.02), [m, d, l] = TUL[v % 6];
      stroke(g, C('#4F7E4C', 0.6), 0.013, [[x, 0], [x + lean, h]], 0); shape(g, C(row ? '#4F8A50' : '#3B6C4A', row ? 0.9 : 0.4), [[x, 0], [x + 0.05, 0.12], [x + 0.075, 0.24], [x + 0.03, 0.14]], 0.8);
      const hx = x + lean, w = 0.044; g.fillStyle = C(m, 1); g.beginPath(); g.moveTo(hx, h - 0.012); g.bezierCurveTo(hx + w * 1.3, h, hx + w * 1.15, h + 0.06, hx + w * 0.75, h + 0.1); g.lineTo(hx + w * 0.3, h + 0.07); g.lineTo(hx, h + 0.105); g.lineTo(hx - w * 0.3, h + 0.07); g.lineTo(hx - w * 0.75, h + 0.1); g.bezierCurveTo(hx - w * 1.15, h + 0.06, hx - w * 1.3, h, hx, h - 0.012); g.fill();
      dot(g, C(d, 0.8), hx - L * w * 0.55, h + 0.034, w * 0.36, 0.04, 0.1 * L); dot(g, C(l, 1), hx + L * w * 0.45, h + 0.046, w * 0.28, 0.034, -0.1 * L);
    }
  } };
  /* white drawbridge, seen from the side, one frame for each edge of the road */
  art.drawbridge = { box: [-8.6, -1.2, 9.6, 8.2], draw(g, C, r, L, v) {
    const w = C('#FBF6EC', v ? 1 : 0.72), s = C('#C9C6D2', v ? 0.6 : 0.3), k = C('#2B3440', 0.5), iron = C('#8C90A3', v ? 0.55 : 0.35);
    /* post, brace and the long balance beam with its counterweight */
    const b0 = [-8.45, 5.68], b1 = [7.6, 7.35];
    stroke(g, k, 0.05, [[7.3, 7.2], [6.4, 0.2]], 0, 'butt'); stroke(g, k, 0.02, [[-7.56, 5], [-7.56, 1.62]], 0, 'butt'); g.strokeStyle = k; g.lineWidth = 0.026; g.beginPath(); g.arc(-7.56, 1.54, 0.075, 0, 7); g.stroke();
    poly(g, s, [[1.5, 0], [1.72, 0], [0.26, 3.5], [0.2, 3.2]]); poly(g, w, [[-0.26, -0.6], [0.26, -0.6], [0.22, 6.95], [-0.22, 6.95]]); rect(g, s, 0.1, -0.6, 0.16, 7.3);
    poly(g, w, [[b0[0], b0[1]], [b1[0], b1[1]], [b1[0], b1[1] + 0.2], [0, 7.05], [b0[0], b0[1] + 0.42]]); poly(g, s, [[b0[0], b0[1]], [b1[0], b1[1]], [b1[0], b1[1] + 0.06], [b0[0], b0[1] + 0.13]]);
    g.save(); g.translate(-7.62, 5.77); g.rotate(0.104);                                                                    // the ballast box hangs under the tail, painted like the rest
    rect(g, w, -0.7, -0.84, 1.4, 0.86); rect(g, s, -0.7, -0.84, 1.4, 0.32); rect(g, s, 0.5, -0.84, 0.2, 0.86); for (const x of [-0.5, 0.26]) rect(g, iron, x, -0.88, 0.06, 0.9); rect(g, iron, -0.73, -0.9, 1.46, 0.06); g.restore();
    dot(g, C('#D9A441', 0.9), 0, 6.72, 0.14);
    /* deck and railing */
    rect(g, C('#5A4A46', v ? 0.6 : 0.35), -0.4, -0.34, 7, 0.34); rect(g, C('#F3E7D2', 0.9), -0.4, -0.06, 7, 0.08);
    for (let x = -6.6; x <= 9; x += 1.3) { if (Math.abs(x) < 0.3) continue; rect(g, w, x - 0.05, 0, 0.1, 1.06); } rect(g, w, -7, 1.0, 16.4, 0.11); rect(g, s, -7, 0.52, 16.4, 0.07);
  } };
  art.fingerpost = { box: [-1.3, 0, 1.3, 3.3], draw(g, C, r, L) {
    rect(g, C('#F4F0E6', 0.9), -0.05, 0, 0.1, 3.1); rect(g, C('#B9BAC6', 0.5), 0.01, 0, 0.04, 3.1); dot(g, C('#C8102E', 0.95), 0, 3.14, 0.09);
    const arm = (y, dir, tw) => { const w = 1.08, h = 0.3, p = dir > 0 ? [[0.05, y], [w - 0.14, y], [w, y + h / 2], [w - 0.14, y + h], [0.05, y + h]] : [[-0.05, y], [-w + 0.14, y], [-w, y + h / 2], [-w + 0.14, y + h], [-0.05, y + h]]; poly(g, C('#C8102E', 0.95), p); poly(g, C('#FFFFFF', 1), p.map((q) => [q[0] + (q[0] > 0 ? -0.022 : 0.022), q[1] + (q[1] > y + h / 2 + 0.01 ? -0.028 : q[1] < y + h / 2 - 0.01 ? 0.028 : 0)])); rect(g, C('#C8102E', 0.9), dir > 0 ? 0.14 : -0.14 - tw, y + 0.11, tw, 0.075); };
    arm(2.62, 1, 0.62); arm(2.27, 1, 0.5); arm(1.92, 1, 0.66); arm(1.57, -1, 0.44);
  } };
  art.nameplate = { box: [-1.15, 0, 1.15, 2.75], draw(g, C) {
    rect(g, C('#8D96A3', 0.8), -0.78, 0, 0.09, 2.6); rect(g, C('#8D96A3', 0.8), 0.69, 0, 0.09, 2.6); rrect(g, C('#123F8C', 0.95), -1.08, 1.62, 2.16, 1.04, 0.07);
    g.strokeStyle = C('#FFFFFF', 1); g.lineWidth = 0.03; g.beginPath(); g.roundRect(-1.02, 1.68, 2.04, 0.92, 0.05); g.stroke(); R.text(g, 'Hallo', 0, 1.93, 0.56, "700 $ Overpass, sans-serif", C('#FFFFFF', 1));
  } };
  art.reeds = { box: [-0.9, -0.1, 0.9, 1.9], draw(g, C, r, L, v) {
    tuft(g, C('#2E5B4C', 0.3), 0, 0, 1.35, 14, r, 0.42, 0.022); tuft(g, C('#5C8A5C', 0.9), 0.1, 0, 1.15, 9, r, 0.4, 0.018);
    for (let i = 0; i < 4 + v; i++) { const x = r.r(-0.35, 0.35), h = r.r(1.25, 1.75), t = x + r.r(-0.12, 0.12); stroke(g, C('#5C7A52', 0.7), 0.016, [[x, 0], [t, h]], 0); g.save(); g.translate(t, h); g.rotate((x - t) * 0.6); rrect(g, C('#6B4032', 0.8), -0.032, -0.26, 0.064, 0.26, 0.032); g.restore(); }
  } };
  art.verge = { box: [-0.1, -0.05, 4.1, 0.6], draw(g, C, r, L, v) {                          // roadside grass. v picks the season
    const sets = [['#3B6C4A', '#6FA05A', '#FFF6E0', '#F2C53D'], ['#5E8A40', '#A8BF5E', '#E2492F', '#F6E27A'], ['#4C7A44', '#8DB060', '#FFFFFF', '#E9C75A'], ['#B98B34', '#E9C565', '#7A5A2C', '#F4DE93'], ['#9C5A3C', '#C98A56', '#7E8A4E', '#E6B06A'], ['#3E3A66', '#6A5A8E', '#8E7AB0', '#B9A0C8'], ['#1E3F58', '#3C6A80', '#7FA8B8', '#A9CCD2'], ['#4C6B50', '#8AA070', '#FFF3D8', '#F2B441']];
    const s = sets[v % 8]; for (let i = 0; i < 15; i++) tuft(g, C(s[0], 0.4), i * 0.28 + r.r(0, 0.1), 0, r.r(0.16, 0.34), 6, r, 0.6, 0.014);
    for (let i = 0; i < 12; i++) tuft(g, C(s[1], 0.95), i * 0.35 + r.r(0, 0.2), 0, r.r(0.12, 0.26), 5, r, 0.6, 0.012);
    for (let i = 0; i < 7; i++) { const x = r.r(0.1, 3.9), h = r.r(0.18, 0.4); stroke(g, C(s[0], 0.7), 0.009, [[x, 0], [x + 0.02, h]], 0); dot(g, C(i % 2 ? s[2] : s[3], 1), x + 0.02, h, 0.026); }
  } };

  /* clouds: long lit streaks like pulled wool */
  art.streak = { box: [-150, -22, 150, 22], max: 3, draw(g, C, r, L, v, P) {
    const lens = (col, x, y, w, h) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 0.45, y + h, x + w * 0.35, y + h * 1.1, x + w, y + h * 0.1); g.bezierCurveTo(x + w * 0.4, y - h * 0.5, x - w * 0.4, y - h * 0.55, x - w, y); g.fill(); };
    const n = 4 + v; for (let i = 0; i < n; i++) { const x = r.r(-70, 70), y = r.r(-11, 11), w = r.r(45, 78), h = r.r(3.5, 7.5); lens(css(P.cS, 0.75), x, y - 1.6, w, h); lens(css(P.cL, 0.95), x + L * 4, y + 0.6, w * 0.93, h * 0.82); }
  } };

  /* ---------- the lettering in the sky ---------- */
  const letters = new Map();
  /* poster titles: lines of Krona One, drawn once. The name on the first screen stands in the sky just in front of a windmill (depth f);
     the names of the legs are printed over the picture (o.over), hardly moving, with a flat shade behind them */
  function title(lines, X, f, yF, win, o = {}) {
    paint(o.over ? 0.861 : f, win[0], win[1], (ctx, V, w) => {
      if (V.plain) return;                                                                       // the pictures on the plain page have no lettering
      const key = JSON.stringify(lines) + V.W + 'x' + V.H + V.dpr; let im = letters.get(key);
      const tall = V.tall, max = tall ? V.W * (!o.over && V.W > V.H * 0.66 ? 0.74 : 0.92) : V.W * (V.side ? (o.over ? 0.5 : 0.35) : o.wide || 0.5), ref = 200;
      if (!im || im.fontsReady !== R.fontsReady) {
        const cv = document.createElement('canvas'), g = cv.getContext('2d'), sz = lines.map((l) => { g.font = `${ref}px "Krona One", "Arial Black", sans-serif`; return g.measureText(l.t).width * (l.s || 1); });
        const size = Math.min(max / Math.max(...sz) * ref, V.H * (tall ? 0.13 : o.over ? 0.19 : 0.24)), lh = o.lh || 0.98; let hh = 0; for (const l of lines) hh += (l.s || 1) * size * lh + (l.gap || 0) * size;
        cv.width = Math.ceil((max + 20) * V.dpr); cv.height = Math.ceil((hh + size * 0.4) * V.dpr); g.scale(V.dpr, V.dpr); g.fillStyle = '#fff'; let y = 0;
        for (const l of lines) { const s = (l.s || 1) * size; y += (l.gap || 0) * size + s * lh; g.font = `${s}px "Krona One", "Arial Black", sans-serif`; g.fillText(l.t, 4 + (l.dx || 0) * size, y - s * 0.12); }
        const sh = document.createElement('canvas'); sh.width = cv.width; sh.height = cv.height; sh.getContext('2d').drawImage(cv, 0, 0);
        im = { cv, sh, size, w: cv.width / V.dpr, h: cv.height / V.dpr, fontsReady: R.fontsReady }; letters.set(key, im);
      }
      const dye = (c, col) => { if (c.dyed === col) return; c.dyed = col; const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; };
      dye(im.cv, css(mix(V.P.sunC, [1, 1, 1], o.over ? 0.6 : 0.35)));
      const x = o.over ? (V.side ? 372 : V.W * (tall ? 0.045 : 0.3)) + ((win[0] + win[1]) / 2 - V.cam) * V.U * 0.075 : V.side ? 42 - V.cam * V.U * f : V.x(tall ? X : (o.Xd === undefined ? X : o.Xd), f); let y = V.yh * (tall ? yF : (o.yD === undefined ? yF : o.yD)); if (V.side) y = o.over ? 6 : 74; else if (tall) y = Math.max(y, 78); if (x > V.W || x + im.w < 0) return;
      if (o.over || o.shade) { dye(im.sh, css(mix(V.P.shade, V.P.sky[1], 0.25))); const d = Math.max(1.5, im.size * 0.032); ctx.globalAlpha = w * w * (o.shade || 0.66); ctx.drawImage(im.sh, x + d, y + d, im.w, im.h); }
      ctx.globalAlpha = w; ctx.drawImage(im.cv, x, y, im.w, im.h); ctx.globalAlpha = 1;
    }, win[2], o.order || 0);
  }
  R.title = title;

  /* ---------- reflections ---------- */
  /* the rider upside down in the water, cut in slices so it wobbles */
  function mirrorRider(ctx, V, drop, alpha) {
    const s = R.riderImage; if (!s) return;
    const y0 = V.yh + V.g + (V.c + drop * 2) * V.U, step = 2.5; ctx.save(); ctx.translate(0, y0); ctx.scale(1, -1); ctx.globalAlpha = alpha;
    for (let y = 0; y < s.foot - step; y += step) ctx.drawImage(s.cv, 0, (s.foot - y - step) * s.r, s.cv.width, step * s.r, s.x + Math.sin(y * 0.19 + V.t * 2.1) * (0.5 + y * 0.016), -y - step, s.w, step + 0.35);
    ctx.restore();
  }
  R.mirrorRider = mirrorRider;
  /* small bright dashes on moving water. band: y0..y1 */
  function ripples(ctx, V, y0, y1, n, seed, col, a, speed = 0.2, len = 1) {
    ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const q = hash(i * 1.7 + seed), d = Math.pow(hash(i * 3.3 + seed), 0.8), y = lerp(y0, y1, d), f = (y - V.yh) / V.g, per = (V.W + 260), w = (10 + 46 * hash(i * 5.9 + seed)) * (0.4 + d) * len;
      let x = (q * per * 3 - V.cam * V.U * f + V.t * speed * 14 * (hash(i) - 0.3)) % per; if (x < 0) x += per; x -= 130;
      ctx.globalAlpha = a * (0.45 + 0.55 * Math.sin(V.t * (0.7 + q) + i)); if (ctx.globalAlpha > 0) { ctx.beginPath(); ctx.ellipse(x, y, w, Math.max(0.6, 1.5 * (0.35 + d)), 0, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  R.ripples = ripples;
  /* rows running away from the road, the way they fan open from a train window */
  function rows(ctx, V, a, b, f0, f1, w, cols, gap) {
    const P = V.P, ya = V.y(V.cam, f0), yb = V.y(V.cam, f1), gr = cols.map((c) => { const k = R.painter(P, f0), k1 = R.painter(P, f1), k2 = R.painter(P, lerp(f0, f1, 0.4)), d = ctx.createLinearGradient(0, ya, 0, yb); d.addColorStop(0, k(c, 0.9)); d.addColorStop(0.35, k2(c, 0.95)); d.addColorStop(1, k1(c, 0.95)); return d; });
    const gk = R.painter(P, 0.6)(gap[0], 0.5), i0 = Math.max(0, Math.floor((V.cam - V.left / f0 - a) / w)), i1 = Math.min(Math.ceil((b - a) / w), Math.ceil((V.cam + V.right / f0 - a) / w));
    for (let i = i0; i < i1; i++) {
      const X = a + i * w; if (V.x(X + w, f1) < 0 && V.x(X + w, f0) < 0) continue; if (V.x(X, f1) > V.W && V.x(X, f0) > V.W) continue;
      const q = (u0, u1, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(V.x(X + u0, f0), V.y(X + u0, f0)); ctx.lineTo(V.x(X + u1, f0), V.y(X + u1, f0)); ctx.lineTo(V.x(X + u1, f1), V.y(X + u1, f1)); ctx.lineTo(V.x(X + u0, f1), V.y(X + u0, f1)); ctx.fill(); };
      q(0, w * 1.01, gr[i % cols.length]); q(0, gap[1], gk); if (gap[2]) q(w * 0.5 - gap[2] / 2, w * 0.5 + gap[2] / 2, gk);
    }
  }
  R.rows = rows;

  /* ================= the place ================= */
  R.bumps.push([26.9, 3, 0.42]);
  const B = [24.6, 29.2];                                                                        // the side canal

  /* sky */
  title([{ t: 'JASPER' }, { t: 'SANDS' }], -9.4, 0.175, 0.2, [-20, 5.6, 2.6], { wide: 0.56, Xd: -12.9, yD: 0.155, lh: 1.0, order: 3, shade: 0.5 });   // in front of the big mill and its sails: no vane ever hides a letter
  title([{ t: 'Amsterdam to', s: 0.6 }, { t: 'Barcelona', s: 0.6 }, { t: '2018', s: 0.38, gap: 0.12 }], 0, 0, 0.21, [30.4, 39.2, 1.4], { over: 1, wide: 0.44, yD: 0.2, lh: 1.2 });
  cloud('streak', -4, 0.05, 0.62, 1.5, [-40, 44, 8], { v: 1 }); cloud('streak', 26, 0.045, 0.12, 1.15, [-40, 44, 8], { v: 2, flip: true }); cloud('streak', 34, 0.05, 0.74, 1.3, [-40, 48, 8], { v: 0 }); cloud('streak', -30, 0.04, 0.4, 1.1, [-40, 44, 8], { v: 2 }); cloud('streak', 62, 0.05, 0.42, 1.3, [-40, 48, 8], { v: 1 });

  /* geese, going the same way */
  paint(0.06, -30, 46, (ctx, V, w) => {
    const u = V.tall ? 1 : 1.25, x0 = V.W * 0.86 - V.cam * 5 + V.t * 5, y0 = V.yh * 0.66; ctx.strokeStyle = R.painter(V.P, 0.25)('#3A3A56', 0.3); ctx.lineWidth = 1.5 * u; ctx.lineCap = 'round'; ctx.globalAlpha = w;
    for (let i = 0; i < 9; i++) { const k = i - 4, x = x0 - Math.abs(k) * 11 * u, y = y0 + k * 5.4 * u + (k > 0 ? 2 : 0), fl = Math.sin(V.t * 6 + i * 0.8) * 3 * u; if (x < -20 || x > V.W + 20) continue; ctx.beginPath(); ctx.moveTo(x - 5.5 * u, y - fl); ctx.quadraticCurveTo(x - 2 * u, y - 1.5 * u - fl * 0.2, x, y); ctx.quadraticCurveTo(x + 2 * u, y - 1.5 * u - fl * 0.2, x + 5.5 * u, y - fl); ctx.stroke(); } ctx.globalAlpha = 1;
  }, 5);

  /* far shore of the polder */
  const far = [-30, 47, 7];
  for (let i = 0; i < 9; i++) put('treeline', -150 + i * 46, 0.105, { v: i % 2, win: far, s: 1.05 });
  put('church', -26, 0.11, { win: far, Xd: -38 }); put('church', 66, 0.115, { win: far, s: 0.85 });
  for (const [X, f, v] of [[4, 0.11, 0], [30, 0.115, 1], [52, 0.112, 2]]) { put('mill', X, f, { win: far, s: 0.9 }); put('sails', X, f, { z: 15.3 * 0.9, s: 0.9, win: far, order: 1, rot: (V) => -V.t * (0.3 + v * 0.05) - V.cam * 0.05 + v }); }
  /* a low mist between the far trees and the near fields */
  paint(0.125, -30, 40, (ctx, V, w) => { const y = V.yh + V.g * 0.1, h = V.g * 0.34, gr = ctx.createLinearGradient(0, y - h, 0, y + h * 0.7), c = mix(V.P.sky[3], [1, 1, 1], 0.35); gr.addColorStop(0, css(c, 0)); gr.addColorStop(0.55, css(c, 0.62 * w)); gr.addColorStop(1, css(c, 0)); ctx.fillStyle = gr; ctx.fillRect(0, y - h, V.W, h * 1.7); }, 8);

  /* the mill that turns behind the name */
  put('mill', 14, 0.175, { win: far, Xd: 36, s: 0.94, sd: 1, order: 1 }); put('sails', 14, 0.175, { z: 15.3 * 0.94, s: 0.94, win: far, only: 'tall', order: 2, rot: (V) => -V.t * 0.32 - V.cam * 0.06 + 0.42 }); put('sails', 36, 0.175, { z: 15.3, win: far, only: 'wide', order: 2, rot: (V) => -V.t * 0.32 - V.cam * 0.06 + 0.42 });
  put('houses', -43, 0.225, { v: 0, Xd: -43 }); put('houses', -78, 0.225, { v: 1 });
  for (let i = 0; i < 7; i++) put('poplar', 44 + i * 5.2, 0.215, { v: i % 4, win: [-60, 60, 10] });

  /* the side canal, straight to the horizon, and the fields either side of it */
  const FIELD = ['#D92F3E', '#FFC93A', '#F58FB0', '#FFF3E4', '#8A4A9E', '#F4713D'];
  paint(0.235, -60, 62, (ctx, V) => { rows(ctx, V, -7.5, B[0] - 1.4, 0.25, 0.8, 1.25, FIELD, ['#3F6E55', 0.16, 0.09]); rows(ctx, V, B[1] + 1.4, 47, 0.25, 0.8, 1.25, [FIELD[3], FIELD[0], FIELD[1], FIELD[4], FIELD[2], FIELD[5]], ['#3F6E55', 0.16, 0.09]); });
  paint(0.236, -60, 72, (ctx, V) => { const [y0, y1] = R.sheet(ctx, V, B[0], B[1], 0.1, 0.866, 0.5); ctx.fillStyle = R.waterFill(ctx, V, y0, y1, 0.1, 0.7); ctx.fill(); });
  for (let i = 0; i < 4; i++) { const f = 0.24 + i * 0.085; put('willow', B[0] - 0.9, f, { v: i, s: 0.95 }); put('willow', B[1] + 1, f + 0.03, { v: i + 2, s: 0.95, flip: true }); }
  /* rows of actual flowers near the road */
  for (let i = 0; i < 44; i++) { const X = -7.5 + i * 1.25; if ((X > B[0] - 2 && X < B[1] + 1.2) || X > 46) continue; const v = X < B[0] ? i % 6 : [3, 0, 1, 4, 2, 5][Math.floor((X - B[1] - 1.4) / 1.25 + 0.01) % 6]; for (const f of [0.6, 0.68, 0.76]) put('tulips', X + 0.02, f, { v, s: 0.86 }); }
  put('cow', 37, 0.33, { v: 0 }); put('cow', 40.5, 0.3, { v: 1, flip: true }); put('cow', 43.5, 0.36, { v: 0, flip: true }); put('cow', 48, 0.31, { v: 1 }); put('cow', -10.5, 0.31, { v: 1 }); put('cow', -13, 0.36, { v: 0 });

  /* the bridge: one frame behind the rider, one in front */
  put('drawbridge', B[0] - 0.1, 0.875, { v: 0, s: 0.7 }); put('drawbridge', B[0] - 0.1, 1.118, { v: 1, s: 0.7 });
  put('fingerpost', 44.4, 0.83, { s: 1.12, only: 'tall' }); put('nameplate', 12.2, 0.83, { s: 1.05, only: 'tall' });
  for (let i = 0; i < 16; i++) { const X = -12 + i * 4; if (X > B[0] - 4 && X < B[1]) continue; if (X < 48) put('verge', X, 0.852, { v: 0 }); }

  /* the canal in front: quay wall, water, everything upside down in it */
  const DROP = 0.46, QF = 1.17, QEND = 47.5;
  paint(1.112, -60, QEND + 14, (ctx, V) => {
    const P = V.P, wy = (f) => V.yh + V.g * f + (V.c + DROP) * V.U * f, xe = V.x(QEND, QF), y0 = wy(QF), k = R.painter(P, 1);
    const past = V.cam > QEND, gy = (f) => V.yh + V.g * f + V.c * V.U * f, ey = past ? gy : wy;            // from beyond the end of the canal the bank hides the edge of the water
    ctx.save(); ctx.beginPath(); ctx.moveTo(-10, y0 - 60); ctx.lineTo(xe, y0 - 60); ctx.lineTo(xe, ey(QF)); ctx.lineTo(V.x(QEND, 3.6), ey(3.6)); ctx.lineTo(-10, Math.max(V.H, wy(3.6))); ctx.closePath(); ctx.clip();
    const gr = ctx.createLinearGradient(0, y0 - 4, 0, V.H); gr.addColorStop(0, css(mix(P.w0, P.w1, 0.35))); gr.addColorStop(0.4, css(mix(P.w0, P.w1, 0.12))); gr.addColorStop(1, css(P.w1)); ctx.fillStyle = gr; ctx.fillRect(-10, V.y(V.cam, 1.1) - 60, V.W + 20, V.H);
    /* light on the water under the sun */
    const sx = V.sunX; ctx.fillStyle = css(P.sunC); for (let i = 0; i < 16; i++) { const y = lerp(y0 + 14, V.H, Math.pow(i / 16, 0.9)), w = (12 + i * 3.2) * (0.6 + 0.4 * Math.sin(V.t * 1.6 + i * 2.1)); ctx.globalAlpha = 0.5 * (1 - i / 22); ctx.beginPath(); ctx.ellipse(sx + Math.sin(V.t + i * 1.9) * 7, y, w, 1.6, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1;
    /* bridge posts, mirrored */
    for (const f of [1.118, 0.875]) { const x = V.x(B[0] - 0.1, f); ctx.globalAlpha = 0.4; ctx.fillStyle = k('#FBF6EC', 0.8); const w = 0.31 * V.U * f, ry = wy(f); for (let y = 0; y < 4.8 * V.U * f; y += 4) ctx.fillRect(x - w / 2 + Math.sin(y * 0.17 + V.t * 2) * (0.6 + y * 0.012), ry + y, w, 4.4); ctx.globalAlpha = 1; }
    mirrorRider(ctx, V, DROP, 0.5);
    ripples(ctx, V, y0 + 8, V.H + 10, V.tall ? 34 : 60, 3, css(mix(P.sky[3], [1, 1, 1], 0.3)), 0.42);
    ripples(ctx, V, y0 + 4, V.H + 10, V.tall ? 20 : 34, 41, css(mix(P.w1, P.shade, 0.3)), 0.3);
    ctx.restore();
    /* quay walls */
    const wall = (a, b) => {
      const xa = Math.max(-12, V.x(a, QF)), xb = Math.min(V.W + 12, V.x(b, QF)); if (xb <= xa) return; const top = V.y(V.cam, QF), yb = y0 + 1;
      ctx.fillStyle = k('#7E4A42', 0.3); ctx.fillRect(xa, top, xb - xa, yb - top);
      ctx.fillStyle = k('#5B343A', 0.2); const bh = 0.115 * V.U * QF; for (let j = 0; top + 6 + j * bh < yb - 2; j++) { ctx.fillRect(xa, top + 6 + j * bh, xb - xa, 1.2); const s = 0.42 * V.U * QF, o = ((V.x(0, QF) + (j % 2) * s / 2) % s + s) % s; for (let x = xa - xa % s + o - s; x < xb; x += s) if (x > xa) ctx.fillRect(x, top + 6 + j * bh, 1.2, Math.min(bh, yb - top - 6 - j * bh)); }
      ctx.fillStyle = k('#E9DCCB', 0.8); ctx.fillRect(xa, top - 1, xb - xa, 0.085 * V.U * QF); ctx.fillStyle = k('#8D7F86', 0.4); ctx.fillRect(xa, top - 1 + 0.085 * V.U * QF, xb - xa, 1.6);
      ctx.fillStyle = css(mix(P.w1, P.shade, 0.5), 0.35); ctx.fillRect(xa, yb - 5, xb - xa, 9);
    };
    wall(-80, B[0] - 0.2); wall(B[1] + 0.2, QEND);
    if (xe < V.W + 40) {                                                       // where it stops: an end wall seen from the side, and a coping along its top
      const q = (fa, fb, za, zb, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(V.x(QEND, fa), za(fa)); ctx.lineTo(V.x(QEND, fb), za(fb)); ctx.lineTo(V.x(QEND, fb), zb(fb)); ctx.lineTo(V.x(QEND, fa), zb(fa)); ctx.fill(); };
      if (!past) { q(QF, 3.6, gy, wy, k('#6A3F3D', 0.24)); ctx.strokeStyle = k('#4A2A33', 0.2); ctx.lineWidth = 1.2; for (const z of [0.12, 0.23, 0.34]) { ctx.beginPath(); ctx.moveTo(V.x(QEND, QF), gy(QF) + z * V.U * QF); ctx.lineTo(V.x(QEND, 3.6), gy(3.6) + z * V.U * 3.6); ctx.stroke(); } }
      const w = 0.17; ctx.fillStyle = k('#E9DCCB', 0.72); ctx.beginPath(); ctx.moveTo(V.x(QEND, QF - 0.03), gy(QF - 0.03)); ctx.lineTo(V.x(QEND + w, QF - 0.03), gy(QF - 0.03)); ctx.lineTo(V.x(QEND + w, 3.6), gy(3.6)); ctx.lineTo(V.x(QEND, 3.6), gy(3.6)); ctx.fill();
    }
  });
  for (const [X, f, v] of [[31.2, 1.5, 1], [32, 1.62, 0], [45.2, 1.5, 2], [46.1, 1.6, 1], [22.6, 1.55, 2], [-5.2, 1.7, 1], [-6, 1.9, 0]]) put('reeds', X, f, { v, z: -0.44, s: 0.62, flip: v === 0 });
})(window.R);
