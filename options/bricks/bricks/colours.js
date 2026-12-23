/* colours.js: the plastic.
   Every colour is drawn in three flat tones, like the printed booklets do it: top, left side, right side.
   Give the middle one; the other two are worked out in OKLCH so yellow shades to amber instead of to mud. */
(function (root) {
  'use strict';
  const MID = {
    red: '#DE2B22', darkred: '#8E1B22', coral: '#FF6B57', orange: '#F9821B', yellow: '#FDC921', butter: '#FFE27D',
    neon: '#DDF22B', lime: '#A4CE33', green: '#35A94A', darkgreen: '#1E5B38', mint: '#8FDCC0', teal: '#0F9D9B',
    sky: '#62BDEB', azure: '#1F9BDE', blue: '#1D62C6', navy: '#1E3364', lilac: '#B699EE', purple: '#6C3FA6', pink: '#FF93C0', magenta: '#EC2A85',
    white: '#F1F1EC', pale: '#D9DCD9', grey: '#A3A8A8', dark: '#62676A', black: '#2B2C31',
    tan: '#E5C88F', sand: '#C9A266', nougat: '#D98E50', brown: '#7A4526', cocoa: '#4C2C1C',
    gold: '#E8AF2C', brass: '#C98B22', copper: '#D27A42', silver: '#C3C9CC', cheese: '#FFD44F', sauce: '#C9331D', crust: '#DDA050', toast: '#B8722F',
    water: '#3FB2E6', foam: '#A9E0F7', glass: '#A8DDEE', road: '#5C6063', lampoff: '#CFCBC0', lamp: '#FF2D2D'
  };
  const TWEAK = {                                       // [lighter, darker] steps where the sum needs a hand
    white: [0.045, 0.105], pale: [0.05, 0.09], silver: [0.075, 0.11], black: [0.07, 0.055], cocoa: [0.06, 0.05], navy: [0.07, 0.06],
    yellow: [0.045, 0.1], neon: [0.03, 0.11], butter: [0.035, 0.09], cheese: [0.045, 0.1], gold: [0.095, 0.13], dark: [0.07, 0.07], road: [0.05, 0.07],
    brown: [0.07, 0.07], darkgreen: [0.07, 0.06], darkred: [0.07, 0.06], lamp: [0.06, 0.06], brass: [0.09, 0.12]
  };
  const PALELINE = { black: '#83858C', navy: '#7F93C4', cocoa: '#A17E6C', darkgreen: '#0D2417', darkred: '#2E0709' };

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const gam = c => c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  function toLch(rgb) {
    const [r, g, b] = rgb.map(lin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return [L, Math.hypot(A, B), Math.atan2(B, A)];
  }
  function fromLch([L, C, h]) {
    const A = C * Math.cos(h), B = C * Math.sin(h);
    const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(gam);
  }
  const clip = c => c.map(x => Math.max(0, Math.min(1, x)));
  function shade(lch, dl, dc, toward, k) {
    let [L, C, h] = lch;
    let dh = ((toward - h + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    return clip(fromLch([Math.min(0.995, L + dl), C * dc, C < 0.02 ? h : h + dh * k]));
  }
  const names = Object.keys(MID), index = {}, tones = [];
  names.forEach((n, i) => {
    index[n] = i;
    const lch = toLch(hex(MID[n])), [up, down] = TWEAK[n] || [0.06, 0.085];
    const warm = lch[2] > 0.6 && lch[2] < 2.2;           // yellows and oranges shade towards orange, the rest a hair towards blue
    const top = shade(lch, up, 0.97, 1.9, 0.025), side = shade(lch, -down, 0.96, warm ? 0.75 : 4.6, warm ? 0.09 : 0.03);
    const line = PALELINE[n] ? hex(PALELINE[n]) : [0.075, 0.062, 0.05];
    tones.push({ top, mid: hex(MID[n]), side, line });
  });
  const css = (n, t = 'mid') => { const c = tones[index[n]][t]; return `rgb(${c.map(x => Math.round(x * 255)).join(' ')})`; };
  root.Plastic = { names, index, tones, css };
})(typeof globalThis !== 'undefined' ? globalThis : this);
