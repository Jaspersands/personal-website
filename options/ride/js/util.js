/* Small tools shared by every file: maths, seeded randomness, colour, paths.
   Everything hangs off one global, R (for Ride). No libraries. */
'use strict';
window.R = window.R || {};

(function (R) {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, v) => clamp((v - a) / (b - a));
  const smooth = (a, b, v) => { const t = inv(a, b, v); return t * t * (3 - 2 * t); };

  /* Same seed, same tree: the scenery must not change when you ride back. */
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0 || 1;
    const f = () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.r = (a, b) => a + (b - a) * f();
    f.i = (a, b) => Math.floor(a + (b - a + 1) * f());
    f.pick = (list) => list[Math.floor(f() * list.length)];
    f.sign = () => (f() < 0.5 ? -1 : 1);
    return f;
  }
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function noise(x, seed = 0) {
    const i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t);
    return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
  }
  function fbm(x, seed = 0, oct = 4) {
    let v = 0, a = 0.5, k = 1;
    for (let i = 0; i < oct; i++) { v += a * noise(x * k, seed + i * 7); a *= 0.5; k *= 2.03; }
    return v;
  }

  /* ---------- colour ---------- */
  const cacheHex = new Map();
  function rgb(hex) {                       // '#rrggbb' -> [r,g,b] in 0..1
    let c = cacheHex.get(hex);
    if (!c) {
      const n = parseInt(hex.slice(1), 16);
      c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
      cacheHex.set(hex, c);
    }
    return c;
  }
  const toLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  function rgb2lab(c) {                     // OKLab, so colours blend the way paint would
    const r = toLin(c[0]), g = toLin(c[1]), b = toLin(c[2]);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function lab2rgb(c) {
    const l = Math.pow(c[0] + 0.3963377774 * c[1] + 0.2158037573 * c[2], 3);
    const m = Math.pow(c[0] - 0.1055613458 * c[1] - 0.0638541728 * c[2], 3);
    const s = Math.pow(c[0] - 0.0894841775 * c[1] - 1.291485548 * c[2], 3);
    return [clamp(toGam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s)),
      clamp(toGam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s)),
      clamp(toGam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s))];
  }
  const css = (c, a = 1) => {
    const r = (clamp(c[0]) * 255 + 0.5) | 0, g = (clamp(c[1]) * 255 + 0.5) | 0, b = (clamp(c[2]) * 255 + 0.5) | 0;
    return a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a < 0 ? 0 : +a.toFixed(3)})`;
  };
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

  /* ---------- paths ---------- */
  /* A closed or open curve through points (Catmull-Rom). k is the tension, 1 is loose, 0 is straight lines. */
  function curve(g, p, closed = false, k = 1, move = true) {
    const n = p.length;
    if (move) g.moveTo(p[0][0], p[0][1]); else g.lineTo(p[0][0], p[0][1]);
    const m = closed ? n : n - 1;
    for (let i = 0; i < m; i++) {
      const a = p[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = p[i % n],
        c = p[(i + 1) % n], d = p[closed ? (i + 2) % n : Math.min(n - 1, i + 2)];
      g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6 * k, b[1] + (c[1] - a[1]) / 6 * k,
        c[0] - (d[0] - b[0]) / 6 * k, c[1] - (d[1] - b[1]) / 6 * k, c[0], c[1]);
    }
    if (closed) g.closePath();
  }
  function line(g, p, closed = false) {
    g.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
    if (closed) g.closePath();
  }
  const shape = (g, col, p, k = 1) => { g.fillStyle = col; g.beginPath(); curve(g, p, true, k); g.fill(); };
  const poly = (g, col, p) => { g.fillStyle = col; g.beginPath(); line(g, p, true); g.fill(); };
  const rect = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const dot = (g, col, x, y, r, ry = r, rot = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, ry, rot, 0, TAU); g.fill(); };
  const stroke = (g, col, w, p, k = 1, cap = 'round') => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round';
    g.beginPath(); if (k > 0) curve(g, p, false, k); else line(g, p); g.stroke();
  };
  function rrect(g, col, x, y, w, h, r) {
    g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  }
  /* text inside a y-up drawing */
  function text(g, str, x, y, size, font, col, align = 'center', sx = 1) {
    g.save(); g.translate(x, y); g.scale(sx * size / 100, -size / 100);   // tiny font sizes misbehave, so set at 100px and scale
    g.font = font.replace('$', '100px'); g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = col;
    g.fillText(str, 0, 0); g.restore();
  }

  Object.assign(R, { TAU, clamp, lerp, inv, smooth, rng, hash, noise, fbm, rgb, rgb2lab, lab2rgb, css, mix,
    curve, line, shape, poly, rect, dot, stroke, rrect, text });
})(window.R);
