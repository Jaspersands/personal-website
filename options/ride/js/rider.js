/* Jasper on the bike. Drawn from the Icefields photo: loaded steel tourer, neon jersey, red pack, white helmet,
   blue and black panniers with grey patches, shoes strapped on top of the tent. Units are metres, y is up, facing right. */
'use strict';
(function (R) {
  const { TAU, clamp, lerp, smooth, curve, line, shape, poly, dot, stroke, rrect } = R;

  /* real touring geometry */
  const WR = 0.345, RH = [0, WR], FH = [1.06, WR], BB = [0.44, 0.272], CRANK = 0.17;
  const SEAT = [0.268, 0.815], SADDLE = [0.205, 0.985], HT = [0.838, 0.875], HB = [0.886, 0.735], CLAMP = [0.905, 0.95];
  const HOOD = [1.0, 0.985], THIGH = 0.44, SHIN = 0.435;

  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const mid = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  /* two-bone IK: where is the knee (or elbow)? side = +1 bends forward, -1 backward */
  function joint(a, b, l1, l2, side) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.002);
    const base = Math.atan2(dy, dx), k = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
    return [a[0] + Math.cos(base + side * k) * l1, a[1] + Math.sin(base + side * k) * l1];
  }

  /* a tapered limb; bulge pushes one side out (calf, thigh) */
  function limb(g, col, a, b, ra, rb, bulgeL = 0, bulgeR = 0, at = 0.35) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const p = (t, w) => [a[0] + dx * t + nx * w, a[1] + dy * t + ny * w];
    const ang = Math.atan2(dy, dx);
    g.fillStyle = col; g.beginPath();
    const s = p(0, ra); g.moveTo(s[0], s[1]);
    const c1 = p(at, lerp(ra, rb, at) + bulgeL * 1.6), e1 = p(1, rb), c1b = p(lerp(at, 1, 0.55), rb + bulgeL * 0.35);
    g.bezierCurveTo(c1[0], c1[1], c1b[0], c1b[1], e1[0], e1[1]);
    g.arc(b[0], b[1], rb, ang + Math.PI / 2, ang - Math.PI / 2, true);
    const c2 = p(lerp(at, 1, 0.55), -rb - bulgeR * 0.35), c2b = p(at, -lerp(ra, rb, at) - bulgeR * 1.6), e2 = p(0, -ra);
    g.bezierCurveTo(c2[0], c2[1], c2b[0], c2b[1], e2[0], e2[1]);
    g.arc(a[0], a[1], ra, ang - Math.PI / 2, ang + Math.PI / 2, true);
    g.closePath(); g.fill();
  }

  function wheel(g, C, c, rot, fast) {
    g.save(); g.translate(c[0], c[1]);
    /* spokes blur into a disc when you really get going */
    g.globalAlpha = 0.16 * fast; dot(g, C('#C9CED6', 0.9), 0, 0, WR - 0.05); g.globalAlpha = 1 - 0.75 * fast;
    g.save(); g.rotate(-rot); g.strokeStyle = C('#B9C0CA', 0.95); g.lineWidth = 0.0055; g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, b = a + (i % 2 ? 0.28 : -0.28);
      g.moveTo(Math.cos(b) * 0.026, Math.sin(b) * 0.026); g.lineTo(Math.cos(a) * (WR - 0.05), Math.sin(a) * (WR - 0.05));
    }
    g.stroke(); g.restore(); g.globalAlpha = 1;
    g.lineWidth = 0.018; g.strokeStyle = C('#AEB6C0', 0.95); g.beginPath(); g.arc(0, 0, WR - 0.047, 0, TAU); g.stroke();
    g.lineWidth = 0.038; g.strokeStyle = C('#1C1E24', 0.75); g.beginPath(); g.arc(0, 0, WR - 0.019, 0, TAU); g.stroke();
    g.lineWidth = 0.006; g.strokeStyle = C('#8F8A80', 0.9); g.beginPath(); g.arc(0, 0, WR - 0.034, 0, TAU); g.stroke();
    dot(g, C('#9AA3AE', 0.9), 0, 0, 0.026); dot(g, C('#4A4F58', 0.7), 0, 0, 0.012);
    g.restore();
  }

  const fender = (g, C, c, a0, a1) => {
    g.lineWidth = 0.02; g.lineCap = 'round'; g.strokeStyle = C('#2A2D34', 0.8);
    g.beginPath(); g.arc(c[0], c[1], WR + 0.022, a0, a1); g.stroke();
  };

  function pannier(g, C, x, yTop, w, h, slope, lit) {
    const navy = C('#24407F', lit), black = C('#20222B', lit), grey = C('#C9CDD0', lit), y = yTop - h;
    /* bag */
    g.fillStyle = navy; g.beginPath();
    g.moveTo(x - w * 0.5 + 0.015, yTop);
    g.lineTo(x + w * 0.5 - 0.01, yTop); g.quadraticCurveTo(x + w * 0.5 + 0.006, yTop - 0.02, x + w * 0.5 - slope * 0.35, yTop - h * 0.45);
    g.lineTo(x + w * 0.5 - slope, y + 0.045); g.quadraticCurveTo(x + w * 0.5 - slope - 0.005, y, x + w * 0.5 - slope - 0.05, y);
    g.lineTo(x - w * 0.5 + 0.045, y); g.quadraticCurveTo(x - w * 0.5, y, x - w * 0.5, y + 0.045);
    g.lineTo(x - w * 0.5 - 0.004, yTop - 0.03); g.closePath(); g.fill();
    /* the black middle and floor, as in the photo */
    g.save(); g.clip();
    g.fillStyle = black; g.fillRect(x - w, y, w * 2, h * 0.2);
    g.beginPath(); g.moveTo(x - w * 0.24, yTop); g.lineTo(x + w * 0.27, yTop); g.lineTo(x + w * 0.2, y); g.lineTo(x - w * 0.2, y); g.fill();
    g.globalAlpha = 0.35; g.fillStyle = C('#0C1020', 0.4); g.fillRect(x - w, y, w * 0.68, h); g.globalAlpha = 1;
    g.restore();
    /* rolled top and buckle strap */
    rrect(g, C('#191B22', lit), x - w * 0.5 - 0.006, yTop - 0.022, w + 0.004, 0.046, 0.02);
    g.fillStyle = grey; g.beginPath();                               // reflective shield
    const sx = x + 0.004, sy = y + h * 0.42; g.moveTo(sx - 0.032, sy + 0.03); g.lineTo(sx + 0.032, sy + 0.03);
    g.quadraticCurveTo(sx + 0.03, sy - 0.022, sx, sy - 0.04); g.quadraticCurveTo(sx - 0.03, sy - 0.022, sx - 0.032, sy + 0.03); g.fill();
  }

  function foot(g, C, ankle, pitch, lit) {
    g.save(); g.translate(ankle[0], ankle[1]); g.rotate(pitch);
    shape(g, C('#23252D', lit), [[-0.058, 0.02], [-0.02, 0.038], [0.03, 0.026], [0.095, -0.022], [0.172, -0.05], [0.19, -0.072], [0.17, -0.083], [-0.04, -0.083], [-0.066, -0.055]], 0.9);
    g.fillStyle = C('#D8DBD8', lit); g.beginPath(); g.moveTo(-0.062, -0.074); g.lineTo(0.186, -0.076); g.lineTo(0.176, -0.092); g.lineTo(-0.05, -0.092); g.fill();
    g.restore();
  }

  function leg(g, C, hip, ankle, lit) {
    const knee = joint(hip, ankle, THIGH, SHIN, 1);
    const skin = C('#D99A73', lit), shorts = C('#2B2F3A', lit), sock = C('#F2F2EE', lit);
    limb(g, skin, knee, ankle, 0.056, 0.034, 0.004, 0.03, 0.28);          // shin, calf at the back
    const s0 = mid(knee, ankle, 0.79); limb(g, sock, s0, ankle, 0.041, 0.037);
    limb(g, skin, hip, knee, 0.085, 0.058, 0.012, 0.004, 0.4);
    const hem = mid(hip, knee, 0.7);
    limb(g, shorts, hip, hem, 0.1, 0.079, 0.012, 0.006, 0.4);
    return knee;
  }

  const pedalAt = (a) => [BB[0] + Math.cos(a) * CRANK, BB[1] - Math.sin(a) * CRANK];   // a grows clockwise (forward)

  function crankArm(g, C, a, lit) {
    const p = pedalAt(a);
    stroke(g, C('#AEB5BF', lit), 0.022, [BB, p], 0);
    g.save(); g.translate(p[0], p[1]); rrect(g, C('#2A2D34', lit), -0.046, -0.008, 0.092, 0.022, 0.008); g.restore();
  }

  /* s: {wheel, crank, stop (0 riding .. 1 foot down), lean, fast, breath, look, chew, lamp, wind} */
  function drawRider(g, s, C) {
    const st = s.stop, bob = Math.sin(s.crank * 2) * 0.007 * (1 - st);
    const hip = [lerp(0.252, 0.36, st), lerp(1.052, 0.965, st) + bob];
    const torso = lerp(lerp(0.9, 0.8, s.lean), 1.12, st) + bob * 1.4;             // angle of the back, radians
    const T = [Math.cos(torso), Math.sin(torso)], N = [-T[1], T[0]];                // along the back, and out of the back
    const at = (u, v) => [hip[0] + T[0] * u + N[0] * v, hip[1] + T[1] * u + N[1] * v];
    const breathe = 1 + s.breath * 0.012;
    const shoulder = at(0.515, -0.005);
    const pedN = pedalAt(s.crank), pedF = pedalAt(s.crank + Math.PI);
    const pitch = (a) => -0.2 + 0.2 * Math.sin(a) ;                                   // heel drops at the bottom of the stroke
    const ankleOn = (p, pt) => { const c = Math.cos(pt), n = Math.sin(pt); return [p[0] - 0.108 * c - 0.103 * n, p[1] - 0.108 * n + 0.103 * c]; };
    const pF = pitch(s.crank + Math.PI), pN = pitch(s.crank);
    const aF = ankleOn(pedF, pF); let aN = ankleOn(pedN, pN), pNear = pN;
    if (st > 0) {                                                                      // swing the near foot to the ground
      const ground = [0.45, 0.092], arc = Math.sin(st * Math.PI) * 0.1;
      aN = [lerp(aN[0], ground[0], st) - arc * 0.4, lerp(aN[1], ground[1], st) + arc * 0.5]; pNear = lerp(pN, 0, st);
    }
    const far = 0.2, frame = '#2E7F86';

    /* ---- far side ---- */
    pannier(g, C, -0.06, 0.745, 0.33, 0.37, 0.07, far);
    pannier(g, C, 1.085, 0.545, 0.27, 0.31, 0.03, far);
    crankArm(g, C, s.crank + Math.PI, far);
    leg(g, C, [hip[0] + 0.012, hip[1] - 0.004], aF, 0.22); foot(g, C, aF, pF, far);
    const sF = [shoulder[0] + 0.03, shoulder[1] - 0.01], hF = [HOOD[0] + 0.028, HOOD[1] - 0.004], eF = joint(sF, hF, 0.3, 0.335, -1);
    limb(g, C('#D99A73', 0.2), eF, hF, 0.04, 0.028); limb(g, C('#D99A73', 0.2), sF, eF, 0.055, 0.042);

    /* ---- wheels ---- */
    wheel(g, C, RH, s.wheel, s.fast); wheel(g, C, FH, s.wheel + 0.4, s.fast);
    fender(g, C, RH, 0.35, 3.35); fender(g, C, FH, 0.9, 3.5);

    /* ---- steel ---- */
    const f1 = C(frame, 0.95), f2 = C(frame, 0.45), alloy = C('#B5BCC6', 0.95), blk = C('#22242B', 0.8);
    stroke(g, f2, 0.016, [SEAT, RH], 0); stroke(g, f2, 0.018, [BB, RH], 0);
    stroke(g, f1, 0.026, [HB, [0.916, 0.62], [0.97, 0.47], FH], 1);                   // fork with a proper rake
    stroke(g, f1, 0.031, [BB, SEAT], 0); stroke(g, f1, 0.03, [SEAT, [0.842, 0.852]], 0);
    stroke(g, f1, 0.034, [[0.876, 0.765], BB], 0); stroke(g, f1, 0.04, [HT, HB], 0);
    stroke(g, C('#F4E6BE', 0.95), 0.032, [mid([0.876, 0.765], BB, 0.38), mid([0.876, 0.765], BB, 0.6)], 0, 'butt');  // one cream band
    stroke(g, alloy, 0.02, [SEAT, SADDLE], 0); stroke(g, alloy, 0.02, [HT, [0.823, 0.932], CLAMP], 0.4);
    shape(g, C('#5A3524', 0.9), [[0.075, 1.005], [0.11, 1.022], [0.2, 1.008], [0.335, 1.006], [0.35, 0.994], [0.3, 0.983], [0.17, 0.966], [0.09, 0.975]], 0.9);
    /* bottles */
    g.save(); g.translate(0.55, 0.435); g.rotate(0.84); rrect(g, C('#E9EEF0', 0.9), -0.09, 0.02, 0.18, 0.066, 0.02); rrect(g, C('#E2492F', 0.9), 0.082, 0.033, 0.04, 0.04, 0.012); g.restore();
    /* racks */
    stroke(g, blk, 0.012, [[-0.23, 0.765], [0.14, 0.765]], 0); stroke(g, blk, 0.012, [[0.05, 0.765], [0.0, 0.36], [-0.12, 0.765]], 0);
    stroke(g, blk, 0.012, [[0.94, 0.55], [1.2, 0.55]], 0); stroke(g, blk, 0.012, [[1.06, 0.36], [1.08, 0.55]], 0);

    /* drivetrain */
    g.lineWidth = 0.009; g.strokeStyle = C('#4A4D55', 0.7); g.beginPath();
    g.moveTo(BB[0], BB[1] + 0.088); g.lineTo(RH[0], RH[1] + 0.043); g.moveTo(BB[0], BB[1] - 0.088); g.lineTo(RH[0] + 0.02, RH[1] - 0.125); g.lineTo(RH[0], RH[1] - 0.042); g.stroke();
    dot(g, C('#8D95A0', 0.8), RH[0], RH[1], 0.046); dot(g, C('#3A3D45', 0.7), RH[0], RH[1], 0.02);
    g.lineWidth = 0.013; g.strokeStyle = C('#8D95A0', 0.9); g.beginPath(); g.arc(BB[0], BB[1], 0.086, 0, TAU); g.stroke();
    g.save(); g.translate(BB[0], BB[1]); g.rotate(-s.crank); g.lineWidth = 0.012; g.beginPath();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 0.082, Math.sin(a) * 0.082); } g.stroke(); g.restore();

    /* ---- luggage, near side ---- */
    pannier(g, C, -0.075, 0.765, 0.34, 0.385, 0.08, 0.9);
    pannier(g, C, 1.07, 0.56, 0.27, 0.32, 0.03, 0.9);
    stroke(g, C('#F07A5A', 1), 0.008, [[-0.235, 0.62], [-0.268, 0.575]], 0); dot(g, C('#FF6A4D', 1), -0.272, 0.553, 0.021, 0.027);    // the orange thing on the right bag
    /* tent and bag across the rack, seen end on, shoes on top */
    shape(g, C('#D9DDE0', 0.95), [[-0.24, 0.8], [-0.225, 0.905], [-0.13, 0.945], [-0.03, 0.93], [0.005, 0.86], [-0.01, 0.79], [-0.12, 0.775]], 0.95);
    shape(g, C('#A9B1BC', 0.6), [[-0.236, 0.8], [-0.14, 0.835], [-0.01, 0.8], [-0.012, 0.785], [-0.12, 0.775]], 0.9);
    dot(g, C('#22564C', 0.95), 0.078, 0.858, 0.085, 0.083); dot(g, C('#17423C', 0.6), 0.078, 0.848, 0.066, 0.062); dot(g, C('#2F6E60', 1), 0.078, 0.858, 0.03);
    stroke(g, C('#20222B', 0.7), 0.011, [[-0.1, 0.77], [-0.112, 0.85], [-0.1, 0.947]], 1); stroke(g, C('#20222B', 0.7), 0.011, [[0.05, 0.775], [0.02, 0.86], [0.045, 0.945]], 1);
    shape(g, C('#8E8372', 0.95), [[-0.245, 0.962], [-0.2, 0.995], [-0.12, 0.985], [-0.03, 0.968], [0.015, 0.96], [0.01, 0.945], [-0.1, 0.94], [-0.23, 0.945]], 0.9);
    stroke(g, C('#3E3A36', 0.7), 0.014, [[-0.24, 0.947], [-0.1, 0.94], [0.012, 0.947]], 1);
    /* tail lamp */
    rrect(g, C('#D8262C', 1, s.lamp), -0.268, 0.72, 0.03, 0.05, 0.01);

    /* ---- Jasper ---- */
    const neon = C('#D9F21B', 1, 0.22), neonS = C('#A9C70E', 0.55, 0.18), red = C('#E8472E', 1), redS = C('#B52F27', 0.6), black = C('#24252E', 0.8);
    /* near leg goes behind the jersey, in front of the frame */
    crankArm(g, C, s.crank, 0.95);
    const lead = lerp(0, 1, st);
    leg(g, C, hip, aN, 0.95); foot(g, C, aN, pNear, 0.9);
    /* seat of the shorts */
    shape(g, C('#2B2F3A', 0.95), [at(-0.09, 0.1), at(0.06, 0.125), at(0.12, 0.02), at(0.05, -0.115), at(-0.09, -0.075), at(-0.13, 0.02)], 0.95);

    /* the pack sits on the back */
    shape(g, black, [at(0.12, 0.09), at(0.105, 0.2), at(0.17, 0.262), at(0.36, 0.275), at(0.5, 0.225), at(0.535, 0.12), at(0.4, 0.07)], 0.9);
    shape(g, red, [at(0.235, 0.268), at(0.36, 0.278), at(0.5, 0.232), at(0.54, 0.13), at(0.5, 0.115), at(0.36, 0.14), at(0.24, 0.158)], 0.8);
    shape(g, redS, [at(0.235, 0.2), at(0.38, 0.19), at(0.52, 0.15), at(0.5, 0.115), at(0.36, 0.14), at(0.24, 0.158)], 0.7);
    /* jersey */
    shape(g, neon, [at(-0.02, 0.118), at(0.14, 0.135), at(0.33, 0.13), at(0.47, 0.095), at(0.565, 0.03), at(0.56, -0.05), at(0.47, -0.105),
      at(0.3, -0.118 * breathe), at(0.13, -0.112), at(0.0, -0.1), at(-0.055, 0.0)], 0.95);
    shape(g, neonS, [at(-0.055, 0.0), at(0.0, -0.1), at(0.13, -0.112), at(0.3, -0.118 * breathe), at(0.45, -0.108), at(0.36, -0.052), at(0.2, -0.03), at(0.05, 0.02)], 0.95);

    stroke(g, black, 0.03, [at(0.5, 0.115), at(0.572, 0.045), at(0.55, -0.045), at(0.44, -0.075)], 1);
    stroke(g, black, 0.017, [at(0.44, -0.07), at(0.33, -0.02), at(0.2, 0.09)], 1);

    /* head */
    const nk = at(0.55, -0.005), head = [nk[0] + 0.108, nk[1] + 0.168 + bob * 0.3];
    limb(g, C('#C98A66', 0.7), at(0.51, -0.01), [head[0] - 0.028, head[1] - 0.06], 0.062, 0.052);
    g.save(); g.translate(head[0], head[1]); g.rotate(-0.1 + s.look + st * 0.08); g.scale(1.13, 1.13);
    const jaw = Math.max(0, s.chew) * 0.014;
    shape(g, C('#5A3A28', 0.8), [[-0.1, 0.03], [-0.108, -0.02], [-0.086, -0.072], [-0.05, -0.082], [-0.012, -0.02], [-0.01, 0.05]], 0.9);           // hair
    g.fillStyle = C('#E2A57D', 1); g.beginPath();                                                                           // face in profile
    g.moveTo(-0.045, 0.05); g.lineTo(0.082, 0.052); g.quadraticCurveTo(0.09, 0.022, 0.084, 0.004); g.quadraticCurveTo(0.105, -0.018, 0.112, -0.028);
    g.quadraticCurveTo(0.108, -0.038, 0.09, -0.038); g.quadraticCurveTo(0.098, -0.05, 0.088, -0.06 - jaw * 0.3); g.quadraticCurveTo(0.093, -0.074 - jaw, 0.08, -0.084 - jaw);
    g.quadraticCurveTo(0.07, -0.118 - jaw, 0.03, -0.106 - jaw); g.quadraticCurveTo(-0.02, -0.09, -0.044, -0.045); g.closePath(); g.fill();
    g.fillStyle = C('#C98A66', 0.6); g.beginPath(); g.moveTo(-0.044, -0.045); g.quadraticCurveTo(-0.015, -0.06, 0.03, -0.106 - jaw); g.quadraticCurveTo(-0.03, -0.1, -0.052, -0.06); g.fill();
    stroke(g, C('#8F4B3A', 0.8), 0.0065, [[0.088, -0.058 - jaw * 0.4], [0.07, -0.063 - jaw * 0.4], [0.054, -0.054]], 1);                   // a smile
    dot(g, C('#2B2320', 0.6), 0.062, 0.003, 0.0085, 0.011); stroke(g, C('#5A3A28', 0.7), 0.0075, [[0.045, 0.026], [0.065, 0.03], [0.08, 0.024]], 1);
    dot(g, C('#D08F69', 0.9), -0.02, -0.012, 0.017, 0.026, 0.15); shape(g, C('#5A3A28', 0.85), [[-0.05, 0.04], [-0.012, 0.035], [-0.006, 0.004], [-0.026, 0.012], [-0.05, -0.01]], 0.7);
    stroke(g, C('#24252E', 0.7), 0.008, [[0.012, 0.04], [0.004, -0.04], [0.02, -0.1 - jaw]], 0.8); stroke(g, C('#24252E', 0.7), 0.007, [[-0.05, 0.03], [0.004, -0.045]], 0.5);
    /* helmet */
    g.fillStyle = C('#FFFFFF', 1); g.beginPath(); g.moveTo(-0.128, 0.018); g.bezierCurveTo(-0.17, 0.09, -0.105, 0.168, -0.01, 0.168);
    g.bezierCurveTo(0.075, 0.168, 0.118, 0.105, 0.122, 0.052); g.bezierCurveTo(0.09, 0.034, 0.03, 0.044, -0.02, 0.03); g.bezierCurveTo(-0.06, 0.018, -0.1, 0.004, -0.128, 0.018); g.fill();
    g.fillStyle = C('#C5CCD6', 0.6); g.beginPath(); g.moveTo(-0.128, 0.018); g.bezierCurveTo(-0.1, 0.05, 0.02, 0.066, 0.122, 0.052); g.bezierCurveTo(0.09, 0.034, 0.03, 0.044, -0.02, 0.03); g.bezierCurveTo(-0.06, 0.018, -0.1, 0.004, -0.128, 0.018); g.fill();
    for (const v of [[-0.092, 0.083, 0.032, 0.0105, 0.95], [-0.04, 0.118, 0.04, 0.0115, 0.42], [0.028, 0.124, 0.036, 0.0115, -0.3], [0.078, 0.092, 0.024, 0.0095, -0.85]]) dot(g, C('#2A2D36', 0.6), v[0], v[1], v[2], v[3], v[4]);
    g.restore();

    /* near arm, sleeve, glove; pack strap over the shoulder */
    const hand = [HOOD[0] - 0.008, HOOD[1] + 0.004], el = joint(shoulder, hand, 0.3, 0.335, -1);
    /* bars first, so the hand wraps them */
    stroke(g, C('#B5BCC6', 0.8), 0.024, [CLAMP, [0.975, 0.952]], 0);
    stroke(g, C('#1E2026', 0.9), 0.029, [[0.97, 0.952], [1.015, 0.935], [1.02, 0.875], [0.985, 0.83], [0.905, 0.818]], 1);
    shape(g, C('#2B2D35', 0.9), [[0.99, 0.945], [1.0, 0.985], [1.035, 1.022], [1.05, 1.012], [1.043, 0.965], [1.02, 0.93]], 0.9);
    stroke(g, C('#9AA3AE', 0.9), 0.012, [[1.043, 0.985], [1.062, 0.93], [1.046, 0.87]], 1);
    limb(g, C('#E2A57D', 1), el, hand, 0.043, 0.029, 0.004, 0.006, 0.3);
    limb(g, C('#E2A57D', 1), shoulder, el, 0.056, 0.043);
    shape(g, C('#24252E', 0.85), [[hand[0] - 0.045, hand[1] + 0.03], [hand[0] + 0.01, hand[1] + 0.032], [hand[0] + 0.035, hand[1] + 0.004], [hand[0] + 0.012, hand[1] - 0.028], [hand[0] - 0.035, hand[1] - 0.022]], 0.9);
    const cuff = mid(shoulder, el, 0.62); limb(g, neon, shoulder, cuff, 0.078, 0.066);
    const u = [cuff[0] - shoulder[0], cuff[1] - shoulder[1]];
    g.fillStyle = neonS; g.beginPath();                                                     // the sleeve turns away from the light along its back edge
    const sl = (t, w) => [shoulder[0] + u[0] * t - u[1] / Math.hypot(u[0], u[1]) * w, shoulder[1] + u[1] * t + u[0] / Math.hypot(u[0], u[1]) * w];
    { const p1 = sl(0.05, -0.077), p2 = sl(0.55, -0.079), p3 = sl(1.0, -0.066), p4 = sl(1.33, -0.02), p5 = sl(1.12, -0.026), p6 = sl(0.55, -0.036);
      g.moveTo(p1[0], p1[1]); g.quadraticCurveTo(p2[0], p2[1], p3[0], p3[1]); g.quadraticCurveTo(sl(1.27, -0.06)[0], sl(1.27, -0.06)[1], p4[0], p4[1]);
      g.quadraticCurveTo(p5[0], p5[1], p6[0], p6[1]); g.quadraticCurveTo(sl(0.2, -0.05)[0], sl(0.2, -0.05)[1], p1[0], p1[1]); g.fill(); }
    /* lamp */
    g.save(); g.translate(0.945, 0.73); rrect(g, C('#2A2D34', 0.8), -0.03, -0.022, 0.05, 0.044, 0.014); dot(g, s.lamp > 0.02 ? C('#FFF3C4', 1, 1) : C('#DDE3E8', 1), 0.022, 0, 0.009, 0.02); g.restore();
  }

  /* ---------- the fuel ---------- */
  /* a generic sugar-dusted gummy: 0 bear-ish, 1 ring, 2 worm, 3 drop */
  R.gummy = (g, C, x, y, s, col, kind = 0) => {
    const k = kind % 4, c = C(col, 0.95, 0.25), hi = C('#FFFFFF', 1, 0.4); g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c;
    if (k === 0) { for (const e of [[0, 0.05, 0.52, 0.56], [0, 0.72, 0.4, 0.36], [-0.3, 1.02, 0.15, 0.15], [0.3, 1.02, 0.15, 0.15], [-0.5, 0.2, 0.2, 0.17], [0.5, 0.2, 0.2, 0.17], [-0.32, -0.46, 0.24, 0.19], [0.32, -0.46, 0.24, 0.19]]) dot(g, c, e[0], e[1], e[2], e[3]); }
    if (k === 1) { g.lineWidth = 0.42; g.strokeStyle = c; g.beginPath(); g.arc(0, 0.1, 0.52, 0, TAU); g.stroke(); }
    if (k === 2) stroke(g, c, 0.44, [[-0.8, -0.2], [-0.35, 0.36], [0.2, -0.1], [0.75, 0.34]], 1);
    if (k === 3) shape(g, c, [[-0.6, -0.4], [0, -0.55], [0.6, -0.4], [0.4, 0.2], [0, 0.8], [-0.4, 0.2]], 0.9);
    const r = R.rng(7 + kind); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = 0.2 + r() * 0.42; dot(g, hi, Math.cos(a) * d * (k === 2 ? 1.3 : 1), 0.12 + Math.sin(a) * d * (k === 2 ? 0.5 : 1.1), 0.045); } g.restore();
  };
  R.bagel = (g, C, x, y, s) => {
    g.save(); g.translate(x, y); g.scale(s, s); dot(g, C('#B87335', 0.6, 0.15), 0, -0.1, 1, 0.62); dot(g, C('#5A2E1C', 0.9, 0.2), 0, 0.08, 0.98, 0.5); dot(g, C('#E2A255', 1, 0.2), 0, 0.26, 0.96, 0.52); dot(g, C('#F2C27C', 1, 0.2), -0.1, 0.36, 0.7, 0.3); dot(g, C('#7A4524', 0.7, 0.1), 0, 0.3, 0.28, 0.13);
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4; dot(g, C('#FFF1D0', 1, 0.3), Math.cos(a) * 0.66, 0.3 + Math.sin(a) * 0.3, 0.05, 0.03); } g.restore();
  };

  R.rider = { draw: drawRider, joint, WR, BB, CRANK, base: 1.06, mouth: [0.8, 1.6], lamp: [0.97, 0.73] };
})(window.R);
