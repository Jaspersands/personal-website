/* mesh.js: a small solid-modelling kit. Everything ends up as plain arrays, so the same code
   builds the machine in the browser and in Node (where the ambient occlusion was baked).
   Angles around the machine: 0 points at the viewer (+z), positive turns to the viewer's right (+x). */
const { sin, cos, PI, hypot, abs, min, max } = Math;
export const TAU = PI * 2, RAD = PI / 180;

// Material numbers. The matching colours live in studio.js.
export const GOLD = 0, SATIN = 1, STEEL = 2, COPPER = 3, SILVER = 4, WHITE = 5, RED = 6, DARK = 7, ALU = 8, BRASS = 9, BRAID = 10, TURNED = 11, TURNED_ALU = 12, NIOBIUM = 13, CERAMIC = 14, MILLED = 15;

export class Mesh {
  constructor() { this.P = []; this.N = []; this.M = []; this.T = []; this.I = []; this.n = 0; this.f = [0, 0, 0, 0, 1]; }

  /* A local frame: everything drawn inside fn is moved to (x, y, z) and turned by `turn` around the vertical. */
  at(x, y, z, turn, fn) {
    const [X, Y, Z, s, c] = this.f, k = this.f;
    const s2 = sin(turn), c2 = cos(turn);
    this.f = [X + x * c + z * s, Y + y, Z - x * s + z * c, s * c2 + c * s2, c * c2 - s * s2];
    fn(this); this.f = k; return this;
  }
  /* The same, placed by angle and distance from the machine's axis, facing outward. */
  around(angle, r, y, fn) { return this.at(sin(angle) * r, y, cos(angle) * r, angle, fn); }

  v(x, y, z, nx, ny, nz, m, u = 0, w = 0) {
    const [X, Y, Z, s, c] = this.f;
    this.P.push(X + x * c + z * s, Y + y, Z - x * s + z * c);
    this.N.push(nx * c + nz * s, ny, -nx * s + nz * c);
    this.M.push(m); this.T.push(u, w); return this.n++;
  }
  tri(a, b, c) { this.I.push(a, b, c); }
  quad(a, b, c, d) { this.I.push(a, b, c, a, c, d); }

  /* Flat polygon with one normal; the winding is fixed up to face that normal. */
  poly(pts, nx, ny, nz, m) {
    const [a, b, c] = pts, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const d = (uy * vz - uz * vy) * nx + (uz * vx - ux * vz) * ny + (ux * vy - uy * vx) * nz;
    if (d < 0) pts = pts.slice().reverse();
    const id = pts.map(p => this.v(p[0], p[1], p[2], nx, ny, nz, m));
    for (let i = 1; i < id.length - 1; i++) this.tri(id[0], id[i], id[i + 1]);
  }

  /* Turned part. Profile points [r, y] run from the bottom centre outward, up the side and back in at the top.
     Corners sharper than `smooth` degrees stay sharp. */
  lathe(prof, m, seg = 24, smooth = 38) {
    const nseg = prof.length - 1, sn = [], cs = cos(smooth * RAD);
    for (let i = 0; i < nseg; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], l = hypot(dr, dy) || 1; sn.push([dy / l, -dr / l]); }
    const ring = (r, y, nr, ny) => { const b = this.n; for (let j = 0; j <= seg; j++) { const a = TAU * j / seg, s = sin(a), c = cos(a); this.v(r * s, y, r * c, nr * s, ny, nr * c, m); } return b; };
    const mix = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = hypot(x, y) || 1; return [x / l, y / l]; };
    const soft = i => i > 0 && i < nseg && sn[i - 1][0] * sn[i][0] + sn[i - 1][1] * sn[i][1] > cs;
    let top = -1;
    for (let i = 0; i < nseg; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (r0 === r1 && y0 === y1) continue;
      const n0 = soft(i) ? mix(sn[i - 1], sn[i]) : sn[i], n1 = soft(i + 1) ? mix(sn[i], sn[i + 1]) : sn[i];
      const lo = soft(i) && top >= 0 ? top : ring(r0, y0, n0[0], n0[1]), hi = ring(r1, y1, n1[0], n1[1]);
      for (let j = 0; j < seg; j++) { if (r0 > 1e-6) this.tri(lo + j, lo + j + 1, hi + j + 1); if (r1 > 1e-6) this.tri(lo + j, hi + j + 1, hi + j); }
      top = hi;
    }
    return this;
  }
  /* Cylinder with bevelled edges, from y0 up to y1. */
  can(r, y0, y1, m, seg = 24, b = .02) { b = min(b, r * .5, (y1 - y0) * .45); return this.lathe([[0, y0], [r - b, y0], [r, y0 + b], [r, y1 - b], [r - b, y1], [0, y1]], m, seg, 20); }

  /* Prism with `k` flat sides (hex nuts). */
  prism(k, r, y0, y1, m, b = .008) {
    for (let i = 0; i < k; i++) {
      const a = TAU * i / k, e = TAU * (i + 1) / k, h = (a + e) / 2, sa = sin(a), ca = cos(a), se = sin(e), ce = cos(e), q = r - b;
      this.poly([[r * sa, y0, r * ca], [r * se, y0, r * ce], [r * se, y1 - b, r * ce], [r * sa, y1 - b, r * ca]], sin(h), 0, cos(h), m);
      this.poly([[r * sa, y1 - b, r * ca], [r * se, y1 - b, r * ce], [q * se, y1, q * ce], [q * sa, y1, q * ca]], sin(h) * .7, .7, cos(h) * .7, m);
      this.poly([[0, y1, 0], [q * sa, y1, q * ca], [q * se, y1, q * ce]], 0, 1, 0, m);
      this.poly([[0, y0, 0], [r * sa, y0, r * ca], [r * se, y0, r * ce]], 0, -1, 0, m);
    }
    return this;
  }

  /* Block with chamfered edges; x and z centred, y from 0 to sy. */
  box(sx, sy, sz, m, b = .015) {
    const h = [sx / 2, sy / 2, sz / 2], S = [-1, 1], P = (i, p, j, q, k, r) => { const o = [0, 0, 0]; o[i] = p; o[j] = q; o[k] = r; o[1] += sy / 2; return o; };
    const nrm = (i, a, j, c, k = 0, d = 0) => { const o = [0, 0, 0]; o[i] = a; o[j] = c; if (d) o[k] = d; const l = hypot(...o); return o.map(x => x / l); };
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, k = (i + 2) % 3, J = h[j] - b, K = h[k] - b;
      for (const s of S) this.poly([P(i, s * h[i], j, -J, k, -K), P(i, s * h[i], j, J, k, -K), P(i, s * h[i], j, J, k, K), P(i, s * h[i], j, -J, k, K)], ...nrm(i, s, j, 0), m);
      if (b > 0) for (const s of S) for (const t of S) this.poly([P(i, s * h[i], j, t * J, k, -K), P(i, s * h[i], j, t * J, k, K), P(i, s * (h[i] - b), j, t * h[j], k, K), P(i, s * (h[i] - b), j, t * h[j], k, -K)], ...nrm(i, s, j, t), m);
    }
    if (b > 0) for (const s of S) for (const t of S) for (const u of S) this.poly([[s * h[0], t * (h[1] - b) + h[1], u * (h[2] - b)], [s * (h[0] - b), t * h[1] + h[1], u * (h[2] - b)], [s * (h[0] - b), t * (h[1] - b) + h[1], u * h[2]]], ...nrm(0, s, 1, t, 2, u), m);
    return this;
  }

  /* Round (or flattened) tube along a list of 3D points. `up0` is any vector not parallel to the first step. */
  tube(pts, r, m, { seg = 8, up = [1, 0, 0], wide = 1, cap = false, uv = 0 } = {}) {
    const n = pts.length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit = a => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let U = up, prev = -1, len = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], t = unit(sub(b, a));
      if (i) len += hypot(...sub(pts[i], pts[i - 1]));
      const d = dot(U, t); U = unit([U[0] - t[0] * d, U[1] - t[1] * d, U[2] - t[2] * d]); const B = cross(t, U), base = this.n;
      for (let j = 0; j <= seg; j++) {
        const g = TAU * j / seg, c = cos(g), s = sin(g), nx = c / wide, ny = s, l = hypot(nx, ny), R = typeof r === 'function' ? r(i / (n - 1)) : r;
        this.v(pts[i][0] + R * (U[0] * c * wide + B[0] * s), pts[i][1] + R * (U[1] * c * wide + B[1] * s), pts[i][2] + R * (U[2] * c * wide + B[2] * s),
          (U[0] * nx + B[0] * ny) / l, (U[1] * nx + B[1] * ny) / l, (U[2] * nx + B[2] * ny) / l, m, uv ? len * uv : 0, j / seg);
      }
      if (prev >= 0) for (let j = 0; j < seg; j++) this.quad(prev + j, prev + j + 1, base + j + 1, base + j);
      if (cap && (i === 0 || i === n - 1)) { const k = i ? 1 : -1, c0 = this.v(...pts[i], t[0] * k, t[1] * k, t[2] * k, m); const e = this.n; for (let j = 0; j < seg; j++) { const g = TAU * j / seg, c = cos(g), s = sin(g), R = typeof r === 'function' ? r(i / (n - 1)) : r; this.v(pts[i][0] + R * (U[0] * c * wide + B[0] * s), pts[i][1] + R * (U[1] * c * wide + B[1] * s), pts[i][2] + R * (U[2] * c * wide + B[2] * s), t[0] * k, t[1] * k, t[2] * k, m); } for (let j = 0; j < seg; j++) k > 0 ? this.tri(c0, e + j, e + (j + 1) % seg) : this.tri(c0, e + (j + 1) % seg, e + j); }
      prev = base;
    }
    return this;
  }

  /* Square picture frame facing the viewer: outer half-width R, inner half-width r, front at z1, back at z0, chamfer b. */
  frame(R, r, z0, z1, m, b = .012) {
    for (let q = 0; q < 4; q++) {
      const c = [1, 0, -1, 0][q], s = [0, 1, 0, -1][q], T = (x, y, z) => [x * c - y * s, x * s + y * c, z], n = (x, y, z) => { const l = hypot(x, y, z); return [(x * c - y * s) / l, (x * s + y * c) / l, z / l]; };
      const strip = (y0, z0, y1, z1, nn) => this.poly([T(-y0, y0, z0), T(y0, y0, z0), T(y1, y1, z1), T(-y1, y1, z1)], ...nn, m);
      strip(R, z0, R, z1 - b, n(0, 1, 0)); strip(R, z1 - b, R - b, z1, n(0, 1, 1)); strip(R - b, z1, r + b, z1, n(0, 0, 1)); strip(r + b, z1, r, z1 - b, n(0, -1, 1)); strip(r, z1 - b, r, z0, n(0, -1, 0));
    }
    return this;
  }
  /* Square sheet facing the viewer, cut into n by n so it can carry soft shading. */
  sheet(h, z, n, m) {
    const b = this.n, at = i => i === 0 ? -h : i === n ? h : (h - .02) * (2 * (i - 1) / (n - 2) - 1);      // the outer ring is thin, so the shadow under the frame stays under the frame
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) this.v(at(j), at(i), z, 0, 0, 1, m);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = b + i * (n + 1) + j; this.quad(a, a + 1, a + n + 2, a + n + 1); } return this;
  }
  /* A flat strip of metal lying on a z = const face, through 2D points. */
  strip(pts, w, z, m) {
    let L = -1, R = -1; pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy), nx = -dy / l * w / 2, ny = dx / l * w / 2; const l1 = this.v(p[0] + nx, p[1] + ny, z, 0, 0, 1, m), r1 = this.v(p[0] - nx, p[1] - ny, z, 0, 0, 1, m); if (i) this.quad(R, r1, l1, L); L = l1; R = r1; });
    return this;
  }

  /* Flat ring in the horizontal plane, facing up (1) or down (-1). */
  ring(r0, r1, y, up, m, seg = 96, steps = 1) {
    const rows = []; for (let i = 0; i <= steps; i++) { const r = r0 + (r1 - r0) * i / steps, b = this.n; for (let j = 0; j <= seg; j++) { const a = TAU * j / seg; this.v(r * sin(a), y, r * cos(a), 0, up, 0, m); } rows.push(b); }
    for (let i = 0; i < steps; i++) for (let j = 0; j < seg; j++) { const a = rows[i] + j, b = rows[i + 1] + j; up > 0 ? this.quad(b, b + 1, a + 1, a) : this.quad(a, a + 1, b + 1, b); }
    return this;
  }
}

/* A cable path the way semi-rigid coax is really bent: straight pieces and arcs of fixed radius.
   Steps are ['L', length] and ['A', radius, degrees]. `lane` slides the cable sideways into a parallel lane,
   which only changes the arc radii, so a whole row stays evenly spaced all the way round.
   Returns points [across, down]. */
export function bend(steps, lane = 0, perArc = 8) {
  let x = lane, y = 0, h = 0; const out = [[x, y]];
  for (const s of steps) {
    if (s[0] === 'L') { if (s[1] < 1e-4) continue; const k = max(1, Math.round(s[1] / .3)); for (let i = 1; i <= k; i++) out.push([x + sin(h) * s[1] * i / k, y + cos(h) * s[1] * i / k]); x += sin(h) * s[1]; y += cos(h) * s[1]; }
    else {
      const turn = s[2] * RAD, sg = Math.sign(turn), r = s[1] - sg * lane, k = max(2, Math.ceil(abs(s[2]) / perArc)), cx = x + sg * r * cos(h), cy = y - sg * r * sin(h);
      for (let i = 1; i <= k; i++) { const a = h + turn * i / k; out.push([cx - sg * r * cos(a), cy + sg * r * sin(a)]); }
      h += turn; x = cx - sg * r * cos(h); y = cy + sg * r * sin(h);
    }
  }
  return out;
}

/* Smooth curve through hand-placed points (centripetal-ish Catmull-Rom). */
export function curve(p, per = 8) {
  const out = [], n = p.length, g = i => p[max(0, min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < per; k++) {
    const t = k / per, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    out.push([0, 1, 2].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
  }
  out.push(p[n - 1].slice()); return out;
}

/* Single-stroke engraving in the manner of a pantograph engraver: every letter is one round-ended line.
   Letters are given on a grid where capitals are 1 tall. */
const arc = (cx, cy, rx, ry, a0, a1, k = 10) => Array.from({ length: k + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / k) * RAD; return [cx + rx * cos(a), cy + ry * sin(a)]; });
const STROKES = {
  0: [.62, [[...arc(.31, .69, .31, .31, 0, 180), ...arc(.31, .31, .31, .31, 180, 360), [.62, .69]]]],
  1: [.3, [[[.02, .8], [.22, 1], [.22, 0]]]],
  3: [.6, [[...arc(.29, .74, .26, .26, 160, -70, 12), ...arc(.29, .27, .31, .27, 75, -160, 14)]]],
  4: [.68, [[[.5, 0], [.5, 1], [0, .28], [.68, .28]]]],
  5: [.6, [[[.54, 1], [.1, 1], [.05, .54], ...arc(.28, .32, .32, .32, 118, -150, 14)]]],
  K: [.62, [[[0, 0], [0, 1]], [[.58, 1], [0, .36]], [[.21, .59], [.62, 0]]]],
  m: [.92, [[[0, 0], [0, .68]], [[0, .4], ...arc(.23, .45, .23, .23, 180, 0), [.46, 0]], [[.46, .4], ...arc(.69, .45, .23, .23, 180, 0), [.92, 0]]]],
  E: [.54, [[[.54, 1], [0, 1], [0, 0], [.54, 0]], [[0, .52], [.46, .52]]]],
  P: [.58, [[[0, 0], [0, 1], [.3, 1], ...arc(.3, .74, .28, .26, 90, -90), [0, .48]]]],
  R: [.6, [[[0, 0], [0, 1], [.3, 1], ...arc(.3, .74, .28, .26, 90, -90), [0, .48]], [[.3, .48], [.6, 0]]]],
  F: [.52, [[[.52, 1], [0, 1], [0, 0]], [[0, .52], [.44, .52]]]],
  I: [.02, [[[.01, 0], [.01, 1]]]],
  G: [.68, [[...arc(.34, .66, .34, .34, 25, 180), ...arc(.34, .34, .34, .34, 180, 360), [.68, .46], [.4, .46]]]],
  A: [.7, [[[0, 0], [.35, 1], [.7, 0]], [[.12, .33], [.58, .33]]]],
  T: [.62, [[[0, 1], [.62, 1]], [[.31, 1], [.31, 0]]]],
  D: [.62, [[[0, 0], [0, 1], [.28, 1], ...arc(.28, .66, .34, .34, 90, 0), ...arc(.28, .34, .34, .34, 0, -90), [0, 0]]]],
  O: [.68, [[...arc(.34, .66, .34, .34, 0, 180), ...arc(.34, .34, .34, .34, 180, 360), [.68, .66]]]],
  N: [.64, [[[0, 0], [0, 1]], [[0, 1], [.64, 0]], [[.64, 0], [.64, 1]]]],
  L: [.5, [[[0, 1], [0, 0], [.5, 0]]]],
  ' ': [.34, []],
};
export const textWidth = s => [...s].reduce((w, c) => w + STROKES[c][0] + .26, -.26);

/* place(u, v) puts a point of the flat lettering on the surface and returns [x, y, z, nx, ny, nz]. */
export function engrave(mesh, text, size, place, m = DARK, weight = .15) {
  let x = 0; const w = weight / 2;
  for (const ch of text) {
    const [adv, lines] = STROKES[ch];
    for (const line of lines) {
      const L = [], R = [], n = line.length, put = (px, py) => mesh.v(...place((x + px) * size, py * size), m);
      for (let i = 0; i < n; i++) {
        const a = line[max(0, i - 1)], b = line[i], c = line[min(n - 1, i + 1)];
        let d1 = [b[0] - a[0], b[1] - a[1]], d2 = [c[0] - b[0], c[1] - b[1]], l1 = hypot(...d1), l2 = hypot(...d2);
        if (l1 < 1e-6) { d1 = d2; l1 = l2; } if (l2 < 1e-6) { d2 = d1; l2 = l1; }
        const n1 = [-d1[1] / l1, d1[0] / l1], n2 = [-d2[1] / l2, d2[0] / l2]; let mx = n1[0] + n2[0], my = n1[1] + n2[1]; const q = max(.35, (mx * mx + my * my) / 2);
        L.push(put(b[0] + mx / q * w, b[1] + my / q * w)); R.push(put(b[0] - mx / q * w, b[1] - my / q * w));
        if (i) mesh.quad(R[i - 1], R[i], L[i], L[i - 1]);
        if (i === 0 || i === n - 1) { const dir = Math.atan2(i ? d1[1] : -d2[1], i ? d1[0] : -d2[0]), c0 = put(b[0], b[1]); let p = put(b[0] + w * cos(dir - PI / 2), b[1] + w * sin(dir - PI / 2)); for (let k = 1; k <= 5; k++) { const g = dir - PI / 2 + PI * k / 5, e = put(b[0] + w * cos(g), b[1] + w * sin(g)); mesh.tri(c0, p, e); p = e; } }
      }
    }
    x += adv + .26;
  }
}
