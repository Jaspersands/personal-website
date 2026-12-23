/* The colour script. One row per moment of the trip; everything between two rows is blended in OKLab, so the light never jumps.
   x is metres along the drawn road. sky runs top to horizon. light and shade tint every object; haze is what far things fade into. */
'use strict';
(function (R) {
  const { lerp, smooth, rgb, rgb2lab, lab2rgb, css, mix } = R;

  /* where each place starts along the drawn road, in metres */
  const AT = R.AT = { holland: 0, france: 50, south: 94, plains: 138, desert: 186, pacific: 226, montana: 276, icefields: 312, newyork: 358, sydney: 404, end: 442 };

  const KEYS = [
    /* Holland, cold pink dawn */
    { x: 0, sky: ['#4F74AE', '#9A92C3', '#F0A3A8', '#FFDFB4'], sp: [0.42, 0.8], sun: [0.2, 0.9, 1], sunC: '#FFF6DF', glow: '#FFD79A', glowA: 0.95,
      light: '#FFDCC2', shade: '#6C7DB6', haze: '#EFB3B0', hz: 0.84, dir: -1, gA: '#C9A7AE', gB: '#6F9A8B', gC: '#3F6E5E', road: '#B4564A', line: '#FFF0E2', edge: 0,
      w0: '#F6C3AE', w1: '#5B78A8', cL: '#FFE3D2', cS: '#C48FAE', night: 0.35, camH: 1.78, front: '#2A5148' },
    { x: 32, sky: ['#5B8CC4', '#A3B3D6', '#F6BFAE', '#FFE7B8'], sp: [0.42, 0.78], sun: [0.17, 0.72, 1], sunC: '#FFFBEA', glow: '#FFE1A0', glowA: 0.85,
      light: '#FFE9CC', shade: '#7389BA', haze: '#F2C6B8', hz: 0.82, dir: -1, gA: '#BDB9A0', gB: '#7FA878', gC: '#4B7F52', road: '#B4584A', line: '#FFF3E6', edge: 0,
      w0: '#F8D2B6', w1: '#6D93BD', cL: '#FFF0E0', cS: '#D3A9B8', night: 0.05, camH: 1.8, front: '#33664A' },
    /* France, the haze burns off */
    { x: AT.france + 10, sky: ['#4796CC', '#86C0DC', '#CDE6DF', '#FBEDCB'], sp: [0.42, 0.8], sun: [0.2, 0.4, 1], sunC: '#FFFFF2', glow: '#FFF3C4', glowA: 0.6,
      light: '#FFF4D8', shade: '#7E93B4', haze: '#D3E0D2', hz: 0.76, dir: -1, gA: '#B9C79A', gB: '#92B063', gC: '#5F8F45', road: '#A9A293', line: '#FFFFFF', edge: 0,
      w0: '#BFE0E2', w1: '#4B98BE', cL: '#FFFFFF', cS: '#B9CBDC', night: 0, camH: 1.7, front: '#3E7038' },
    { x: AT.france + 34, sky: ['#3C8FC9', '#73B8DB', '#B9E0E0', '#F3EFD2'], sp: [0.42, 0.8], sun: [0.3, 0.22, 1], sunC: '#FFFFF4', glow: '#FFF7CF', glowA: 0.55,
      light: '#FFF6DC', shade: '#7D94B6', haze: '#C5E0DC', hz: 0.74, dir: -1, gA: '#C6C08E', gB: '#A9AE62', gC: '#7D8E47', road: '#B5AB97', line: '#FFFFFF', edge: 0,
      w0: '#9FD3DC', w1: '#2F86B4', cL: '#FFFFFF', cS: '#B4CBDD', night: 0, camH: 1.7, front: '#5A7638' },
    /* Georgia, white noon, no wind */
    { x: AT.south + 10, sky: ['#7DB9C6', '#AFD6D0', '#DDEBD8', '#F7F4DE'], sp: [0.45, 0.82], sun: [0.55, 0.1, 0.8], sunC: '#FFFFFA', glow: '#FFFFE4', glowA: 0.8,
      light: '#FFFDE8', shade: '#6F8C92', haze: '#D9E6CC', hz: 0.8, dir: -0.4, gA: '#B8CE9E', gB: '#7FA967', gC: '#55824A', road: '#B9B2A4', line: '#FBE27A', edge: 1,
      w0: '#C9DDC0', w1: '#5E8468', cL: '#FFFFFF', cS: '#CBDAD6', night: 0, camH: 1.6, front: '#2E5A3C' },
    { x: AT.south + 32, sky: ['#74B2C0', '#A5D0C9', '#D5E7D0', '#F4F3D8'], sp: [0.45, 0.82], sun: [0.6, 0.12, 0.8], sunC: '#FFFFFA', glow: '#FFFFE4', glowA: 0.8,
      light: '#FDFBE2', shade: '#66868A', haze: '#CFE0C2', hz: 0.82, dir: -0.4, gA: '#A9C493', gB: '#6F9A5C', gC: '#4B7742', road: '#B7AF9F', line: '#FBE27A', edge: 1,
      w0: '#C2D8B4', w1: '#4C7460', cL: '#FFFFFF', cS: '#C5D6D2', night: 0, camH: 1.55, front: '#294F38' },
    /* the plains, everything is sky */
    { x: AT.plains + 14, sky: ['#1F78C2', '#5AA7DB', '#A5D4E8', '#EFF0D6'], sp: [0.42, 0.82], sun: [0.68, 0.14, 1], sunC: '#FFFFF4', glow: '#FFF6CC', glowA: 0.5,
      light: '#FFF6DA', shade: '#8492B0', haze: '#CFE2DC', hz: 0.74, dir: 0.6, gA: '#E9D58A', gB: '#E6B848', gC: '#C48F33', road: '#8F8C8E', line: '#FBD34D', edge: 1,
      w0: '#BFE0E2', w1: '#4B98BE', cL: '#FFFFFF', cS: '#A9C0DA', night: 0, camH: 1.6, front: '#8E6A2A' },
    { x: AT.plains + 40, sky: ['#2C7FBE', '#6DAFD6', '#BBD9DC', '#FBE9BE'], sp: [0.42, 0.8], sun: [0.72, 0.3, 1], sunC: '#FFFDE8', glow: '#FFEBB0', glowA: 0.6,
      light: '#FFEFC8', shade: '#8088AE', haze: '#E2DDC0', hz: 0.76, dir: 0.8, gA: '#EBCF8A', gB: '#DEA848', gC: '#B47D36', road: '#928D8E', line: '#FBD34D', edge: 1,
      w0: '#BFE0E2', w1: '#4B98BE', cL: '#FFFBF0', cS: '#B0B6D2', night: 0, camH: 1.55, front: '#855A2C' },
    /* red desert, the day going gold */
    { x: AT.desert + 14, sky: ['#2F8AA6', '#7DBBB0', '#F5D690', '#FBB268'], sp: [0.42, 0.8], sun: [0.74, 0.55, 1], sunC: '#FFF8D8', glow: '#FFE08E', glowA: 0.8,
      light: '#FFE2AE', shade: '#8A78A8', haze: '#F6CB94', hz: 0.74, dir: 1, gA: '#EDB47C', gB: '#DD8A54', gC: '#BE6642', road: '#97828A', line: '#FBC94D', edge: 1,
      w0: '#F6CB94', w1: '#7DBBB0', cL: '#FFF0D2', cS: '#D7A59C', night: 0, camH: 1.5, front: '#7A3A3A' },
    { x: AT.desert + 32, sky: ['#3C7F9E', '#A9B58E', '#F8C36F', '#F98F52'], sp: [0.42, 0.78], sun: [0.74, 0.72, 1], sunC: '#FFF6CC', glow: '#FFD070', glowA: 0.9,
      light: '#FFD492', shade: '#7F6A9E', haze: '#F6B277', hz: 0.76, dir: 1, gA: '#EBA067', gB: '#CF7448', gC: '#A9523C', road: '#8E7584', line: '#FBC24D', edge: 1,
      w0: '#F6B277', w1: '#A9B58E', cL: '#FFE6BA', cS: '#D98C86', night: 0, camH: 1.5, front: '#692F3A' },
    /* Joshua trees and turbines, orange evening */
    { x: AT.pacific + 14, sky: ['#4F6A9E', '#C98A8C', '#FB9D58', '#FFC766'], sp: [0.4, 0.76], sun: [0.72, 0.82, 1], sunC: '#FFF4C4', glow: '#FFC465', glowA: 1,
      light: '#FFC587', shade: '#6E5794', haze: '#F7A46B', hz: 0.76, dir: 1, gA: '#E29563', gB: '#B9654C', gC: '#8E4644', road: '#7E6880', line: '#FBC04D', edge: 1,
      w0: '#FBB565', w1: '#C9758A', cL: '#FFD9A0', cS: '#D9728A', night: 0.1, camH: 1.5, front: '#54263E' },
    /* the Pacific */
    { x: AT.pacific + 38, sky: ['#3F3F86', '#B14E82', '#F56A4E', '#FFC95C'], sp: [0.4, 0.76], sun: [0.68, 0.925, 1.25], sunC: '#FFF3B8', glow: '#FFB44E', glowA: 1,
      light: '#FFB27C', shade: '#5C4487', haze: '#F6845E', hz: 0.74, dir: 1, gA: '#E98C64', gB: '#C8745E', gC: '#8E4C58', road: '#6D5478', line: '#FBC04D', edge: 1,
      w0: '#FFB95C', w1: '#8A3F78', cL: '#FFC07C', cS: '#C44C78', night: 0.35, camH: 1.6, front: '#3A1C40' },
    { x: AT.montana - 1, sky: ['#2F2F72', '#87438A', '#E0647A', '#FBA262'], sp: [0.42, 0.78], sun: [0.68, 1.02, 0.6], sunC: '#FFD98C', glow: '#F98A5A', glowA: 0.8,
      light: '#E89A94', shade: '#4A3F82', haze: '#C9688A', hz: 0.78, dir: 1, gA: '#B26A86', gB: '#7A4C7C', gC: '#4E3568', road: '#594A74', line: '#F2B45A', edge: 1,
      w0: '#F09A72', w1: '#5C3A7E', cL: '#F7A184', cS: '#8E4483', night: 0.6, camH: 1.55, front: '#2A1A40' },
    /* Montana, violet dusk */
    { x: AT.montana + 15, sky: ['#1C2356', '#443A85', '#9560A6', '#EE9FA0'], sp: [0.42, 0.8], sun: [0.68, 1.1, 0], sunC: '#FFC58C', glow: '#E98A9C', glowA: 0.55,
      light: '#A79ACB', shade: '#3B3B74', haze: '#A56CA8', hz: 0.8, dir: 1, gA: '#7A629C', gB: '#4C4A82', gC: '#2E3363', road: '#454470', line: '#D9B26A', edge: 1,
      w0: '#D791AE', w1: '#3C3D80', cL: '#C58ABF', cS: '#5F4590', night: 0.85, camH: 1.6, front: '#161B40' },
    { x: AT.montana + 30, sky: ['#121A48', '#2E3277', '#64519B', '#B982AE'], sp: [0.42, 0.8], sun: [0.68, 1.2, 0], sunC: '#FFC58C', glow: '#9A78B8', glowA: 0.3,
      light: '#8791C8', shade: '#2C3266', haze: '#6E5FA0', hz: 0.8, dir: -1, gA: '#5A5A92', gB: '#383F76', gC: '#232B58', road: '#393D66', line: '#CDB06E', edge: 1,
      w0: '#A77FB4', w1: '#2A3272', cL: '#8D79B8', cS: '#3E3C80', night: 1, camH: 1.6, front: '#10163A' },
    /* the Icefields, moonlight then aurora */
    { x: AT.icefields + 14, sky: ['#061338', '#0E2C60', '#1F5488', '#5E9DB4'], sp: [0.42, 0.8], sun: [0.68, 1.3, 0], sunC: '#FFFFFF', glow: '#5E9DB4', glowA: 0,
      light: '#A9CDE8', shade: '#2A4270', haze: '#3E7A9E', hz: 0.78, dir: -1, gA: '#2F6480', gB: '#1D4560', gC: '#13304A', road: '#33476A', line: '#D3C27C', edge: 2,
      w0: '#7FC7CC', w1: '#1C7C8C', cL: '#7FA8C8', cS: '#264E7C', night: 1, camH: 1.6, front: '#081C34' },
    { x: AT.icefields + 34, sky: ['#050F30', '#0A2852', '#12506E', '#3E9A9A'], sp: [0.42, 0.82], sun: [0.68, 1.3, 0], sunC: '#FFFFFF', glow: '#3E9A9A', glowA: 0,
      light: '#9CD3D6', shade: '#1F3F66', haze: '#2B6E88', hz: 0.78, dir: -1, gA: '#26607A', gB: '#173F58', gC: '#0F2A42', road: '#2B4160', line: '#CDC07C', edge: 2,
      w0: '#7FD8C4', w1: '#137078', cL: '#5FA0B4', cS: '#1C466C', night: 1, camH: 1.6, front: '#06182E' },
    /* New York, late */
    { x: AT.newyork + 9, sky: ['#10143A', '#2A2A63', '#5C4680', '#C9808A'], sp: [0.42, 0.8], sun: [0.68, 1.3, 0], sunC: '#FFFFFF', glow: '#E89A8C', glowA: 0.45,
      light: '#B9A8D6', shade: '#2C2C5C', haze: '#6E5488', hz: 0.72, dir: -1, gA: '#5A4A80', gB: '#3C3868', gC: '#2A2B52', road: '#3A3A5E', line: '#F1EDE0', edge: 3,
      w0: '#A9728C', w1: '#252A5C', cL: '#8D6E9E', cS: '#3C3670', night: 1, camH: 1.55, front: '#12132E' },
    { x: AT.newyork + 34, sky: ['#0F1540', '#2C2F6B', '#6A5290', '#D98C8C'], sp: [0.42, 0.8], sun: [0.66, 1.3, 0], sunC: '#FFFFFF', glow: '#EFA48C', glowA: 0.5,
      light: '#B9AAD9', shade: '#2C2E60', haze: '#76598E', hz: 0.72, dir: 1, gA: '#5F4F86', gB: '#403C70', gC: '#2C2E58', road: '#3C3D64', line: '#F1EDE0', edge: 3,
      w0: '#B47C90', w1: '#282E64', cL: '#97749F', cS: '#403A78', night: 1, camH: 1.55, front: '#13152F' },
    /* Sydney, the sun again */
    { x: AT.sydney + 6, sky: ['#2B4C92', '#7C82BC', '#F0A79C', '#FFD69C'], sp: [0.42, 0.78], sun: [0.68, 1.0, 1], sunC: '#FFF4CC', glow: '#FFC68A', glowA: 0.95,
      light: '#FFCFA8', shade: '#6468A8', haze: '#EBB0A6', hz: 0.78, dir: 1, gA: '#A88FA6', gB: '#6F7F86', gC: '#4F6A5C', road: '#7C7788', line: '#FFFFFF', edge: 4,
      w0: '#FFC9A0', w1: '#5674AE', cL: '#FFD9BE', cS: '#C98FAA', night: 0.4, camH: 1.7, front: '#2C4646' },
    { x: AT.sydney + 28, sky: ['#3D7CC0', '#93B4DA', '#FFC9A6', '#FFEBB2'], sp: [0.42, 0.78], sun: [0.68, 0.84, 1.1], sunC: '#FFFBE4', glow: '#FFE09A', glowA: 1,
      light: '#FFE3BC', shade: '#7285B4', haze: '#F6CDB2', hz: 0.76, dir: 1, gA: '#B9B49C', gB: '#86A07C', gC: '#5E8460', road: '#8D8A94', line: '#FFFFFF', edge: 4,
      w0: '#FFE0AE', w1: '#4F8FC4', cL: '#FFF0DA', cS: '#DDA9A8', night: 0, camH: 1.75, front: '#355A4A' },
  ];

  const COLS = ['sunC', 'glow', 'light', 'shade', 'haze', 'gA', 'gB', 'gC', 'road', 'line', 'w0', 'w1', 'cL', 'cS', 'front'];
  const NUMS = ['glowA', 'hz', 'dir', 'night', 'camH'];
  for (const k of KEYS) {
    k._ = {};
    for (const c of COLS) k._[c] = rgb2lab(rgb(k[c]));
    k._.sky = k.sky.map((c) => rgb2lab(rgb(c)));
  }

  /* where along the script are we, in "how much has the light changed" units: used to know when a tree needs repainting */
  const CUM = [0];
  for (let i = 1; i < KEYS.length; i++) {
    let d = 0;
    for (const c of ['light', 'shade', 'haze', 'gC']) { const a = KEYS[i - 1]._[c], b = KEYS[i]._[c]; d += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
    CUM.push(CUM[i - 1] + d + 1e-4);
  }

  function light(x) {
    let i = 0; while (i < KEYS.length - 2 && x > KEYS[i + 1].x) i++;
    const A = KEYS[i], B = KEYS[i + 1], t = smooth(A.x, B.x, x), P = { x };
    const mx = (a, b) => lab2rgb(mix(a, b, t));
    for (const c of COLS) P[c] = mx(A._[c], B._[c]);
    P.sky = A._.sky.map((c, j) => mx(c, B._.sky[j]));
    for (const n of NUMS) P[n] = lerp(A[n], B[n], t);
    P.sp = [lerp(A.sp[0], B.sp[0], t), lerp(A.sp[1], B.sp[1], t)];
    P.sun = [0, 1, 2].map((j) => lerp(A.sun[j], B.sun[j], t));
    P.k = lerp(CUM[i], CUM[i + 1], t);
    P.edgeA = A.edge; P.edgeB = B.edge; P.edgeT = t;
    return P;
  }

  /* how much air is between us and something at depth f (1 = the road, 0 = the end of the world) */
  const air = (P, f) => P.hz * Math.pow(1 - Math.min(1, Math.max(0, f)), 3.1);

  /* returns the painter for one depth: C('#base', lit 0..1, own light 0..1, alpha) */
  function painter(P, f) {
    const h = air(P, f), L = P.light, S = P.shade, H = P.haze;
    return (hex, lit = 1, glow = 0, a = 1) => {
      const b = rgb(hex); const out = [0, 0, 0];
      for (let i = 0; i < 3; i++) {
        let v = b[i] * (S[i] + (L[i] - S[i]) * lit);
        if (glow) v = v + (b[i] - v) * glow;
        out[i] = v + (H[i] - v) * h * (1 - glow * 0.7);
      }
      return css(out, a);
    };
  }
  /* for colours that come straight out of the palette (ground, water): only add air */
  const airy = (P, col, f) => mix(col, P.haze, air(P, f));

  Object.assign(R, { KEYS, light, painter, airy, air });
})(window.R);
