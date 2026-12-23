/* parts.js: the parts bin.
   What every piece looks like, as polygons. One unit is one stud (8 mm on a real one), so a plate is
   0.4 high and a brick is 1.2. Each shape is a list of faces; edges to ink are worked out from the faces:
     hard edge        two faces meet at a corner                always drawn
     soft edge        two facets of the same curved surface     drawn only where the surface turns away from you
   which is how a round stud gets its two little side lines from any angle. */
(function (root) {
  'use strict';

  const PLATE = 0.4, STUD_R = 0.292, STUD_H = 0.2;
  const TAU = Math.PI * 2;
  let group = 1, coarse = false;                        // coarse: fewer sides on round things, for pieces seen small and by the hundred
  const nextGroup = () => ++group;

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  class Shape {
    constructor() { this.faces = []; this.strokes = []; this.boxes = []; }

    /* v: corners, counter-clockwise from outside. g: 0 = flat, same number = same curved surface.
       c: 1 paints the face in the brick's second colour. tris: triangles for a face that is not convex. */
    face(v, g = 0, c = 0, tris = null, quiet = false) {
      this.faces.push({ v, g, c, tris, quiet });
      return this;
    }

    /* A flat outline in x,z pulled up from y0 to y1. pts: [x, z, g] where g groups the side that starts there. */
    extrude(pts, y0, y1, { c = 0, topC = c, bottom = true, top = true } = {}) {
      let area = 0;
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
      if (area > 0) {                       // make it counter-clockwise seen from above
        const n = pts.length, r = [];
        for (let i = n - 1; i >= 0; i--) r.push([pts[i][0], pts[i][1], pts[(i - 1 + n) % n][2]]);
        pts = r;
      }
      const tris = pts.length > 4 && !isConvex(pts) ? earcut(pts) : null;
      if (top) this.face(pts.map(p => [p[0], y1, p[1]]), 0, topC, tris);
      if (bottom) this.face(pts.map(p => [p[0], y0, p[1]]).reverse(), 0, c, tris && tris.map(t => t.map(i => pts.length - 1 - i).reverse()));
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        this.face([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], p[2] || 0, c);
      });
      return this;
    }

    box(x0, y0, z0, x1, y1, z1, c = 0) {
      return this.extrude([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1, { c });
    }

    /* Spin a profile [r, y] round the vertical line through (cx, cz). Profile runs bottom to top on the outside.
       smooth: true rounds the profile corners too (a dome); a number per edge picks groups by hand. */
    lathe(profile, { seg = 24, cx = 0, cz = 0, a0 = 0, a1 = TAU, smooth = false, c = 0, caps = true } = {}) {
      const full = Math.abs(a1 - a0 - TAU) < 1e-6;
      const P = (r, y, i) => {
        const a = a0 + (a1 - a0) * (full ? (i % seg) / seg : i / seg);
        return [cx + r * Math.cos(a), y, cz - r * Math.sin(a)];
      };
      const g0 = nextGroup();
      for (let k = 0; k < profile.length - 1; k++) {
        const [r0, y0] = profile[k], [r1, y1] = profile[k + 1];
        const pc = profile[k][2] === undefined ? c : profile[k][2];
        const flat = Math.abs(y0 - y1) < 1e-9;
        const g = flat ? 0 : smooth ? g0 : nextGroup();
        for (let i = 0; i < seg; i++) {
          const v = [];
          if (r0 > 1e-6) v.push(P(r0, y0, i), P(r0, y0, i + 1)); else v.push([cx, y0, cz]);
          if (r1 > 1e-6) v.push(P(r1, y1, i + 1), P(r1, y1, i)); else v.push([cx, y1, cz]);
          if (v.length > 2) this.face(v, g, pc);
        }
      }
      if (!full && caps) {
        const poly = i => profile.map(([r, y]) => P(r, y, i));
        const flatPts = profile.map(([r, y]) => [r, -y]);
        const t = isConvex(flatPts) ? null : earcut(flatPts);
        const n = profile.length;
        // which way round depends on the profile; sort it out from the area
        let area = 0; flatPts.forEach((p, i) => { const q = flatPts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
        const start = poly(0), end = poly(seg), rev = tt => tt && tt.map(x => x.map(i => n - 1 - i).reverse());
        if (area < 0) { this.face(start, 0, c, t); this.face(end.slice().reverse(), 0, c, rev(t)); }
        else { this.face(start.slice().reverse(), 0, c, rev(t)); this.face(end, 0, c, t); }
      }
      return this;
    }

    /* A stud. Everything in this booklet comes down to these. */
    stud(x, z, y, c = 0, r = STUD_R, h = STUD_H) {
      return this.lathe([[r, y], [r, y + h], [0, y + h]], { seg: coarse ? 9 : 18, cx: x, cz: z, c });
    }

    /* A round tube along a list of points. */
    tube(path, r, { seg = 10, c = 0, closed = false, ends = true } = {}) {
      const n = path.length, g = nextGroup(), rings = [];
      let up = null;
      for (let i = 0; i < n; i++) {
        const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
        const t = norm(sub(b, a));
        if (!up) up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
        let u = sub(up, t.map(x => x * dot(up, t))); u = norm(u); up = u;
        const w = cross(t, u);
        const rad = Array.isArray(r) ? r[i] : r;
        rings.push(Array.from({ length: seg }, (_, k) => {
          const an = k / seg * TAU, cu = Math.cos(an) * rad, cw = Math.sin(an) * rad;
          return [path[i][0] + u[0] * cu + w[0] * cw, path[i][1] + u[1] * cu + w[1] * cw, path[i][2] + u[2] * cu + w[2] * cw];
        }));
      }
      const m = closed ? n : n - 1;
      for (let i = 0; i < m; i++) {
        const A = rings[i], B = rings[(i + 1) % n];
        for (let k = 0; k < seg; k++) { const k2 = (k + 1) % seg; this.face([A[k], A[k2], B[k2], B[k]], g, c); }
      }
      if (!closed && ends) { this.face(rings[0].slice().reverse(), 0, c); this.face(rings[n - 1], 0, c); }
      return this;
    }

    /* A painted line on the surface: path of points, width in studs, colour name, and the way the surface faces. */
    stroke(path, width, colour, normal = [0, 1, 0]) { this.strokes.push({ path, width, colour, normal }); return this; }

    /* What it fills, for the checker that looks for collisions. */
    fills(x0, y0, z0, x1, y1, z1) { this.boxes.push([x0, y0, z0, x1, y1, z1]); return this; }
  }

  /* ---- outlines ---- */
  function isConvex(p) {
    let s = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], c = p[(i + 2) % p.length];
      const k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (Math.abs(k) > 1e-9) { if (s && Math.sign(k) !== s) return false; s = Math.sign(k); }
    }
    return true;
  }
  function earcut(p) {
    const n = p.length, idx = Array.from({ length: n }, (_, i) => i), out = [];
    let area = 0; for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; area += p[i][0] * q[1] - q[0] * p[i][1]; }
    const s = Math.sign(area) || 1;
    const k = (a, b, c) => ((p[b][0] - p[a][0]) * (p[c][1] - p[a][1]) - (p[b][1] - p[a][1]) * (p[c][0] - p[a][0])) * s;
    let guard = 0;
    while (idx.length > 3 && guard++ < 20000) {
      let cut = false;
      for (let i = 0; i < idx.length; i++) {
        const a = idx[(i - 1 + idx.length) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length];
        if (k(a, b, c) <= 1e-12) continue;
        if (idx.some(q => q !== a && q !== b && q !== c && k(a, b, q) > -1e-12 && k(b, c, q) > -1e-12 && k(c, a, q) > -1e-12)) continue;
        out.push([a, b, c]); idx.splice(i, 1); cut = true; break;
      }
      if (!cut) { idx.splice(0, 1); }
    }
    if (idx.length === 3) out.push(idx.slice());
    return out;
  }
  /* n points along an arc, tagged as one curved side */
  function arc(cx, cz, r, a0, a1, n, g = nextGroup(), rz = r) {
    return Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + (a1 - a0) * i / n;
      return [cx + r * Math.cos(a), cz + rz * Math.sin(a), i < n ? g : 0];
    });
  }

  /* ---- the bin ---- */
  const dims = s => s.split('x').map(Number);
  const segs = r => coarse ? (r < 0.8 ? 12 : 18) : r < 0.4 ? 18 : r < 0.8 ? 24 : r < 1.6 ? 32 : r < 3 ? 48 : 64;
  const studGrid = (sh, w, d, y, skip) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) if (!skip || !skip(i, j)) sh.stud(i + 0.5, j + 0.5, y);
  };

  const BIN = {
    /* boxes, by "WxD": W along x, D along z */
    brick(s, { h = 3 } = {}) { const [w, d] = dims(s), H = h * PLATE, m = new Shape(); m.box(0, 0, 0, w, H, d).fills(0, 0, 0, w, H, d); studGrid(m, w, d, H); return m; },
    plate(s) { return BIN.brick(s, { h: 1 }); },
    tile(s, { h = 1 } = {}) { const [w, d] = dims(s), H = h * PLATE; return new Shape().box(0, 0, 0, w, H, d).fills(0, 0, 0, w, H, d); },

    /* round bricks and plates, sitting on a WxW square of studs */
    round(s, { h = 1, studs = true, r } = {}) {
      const [w] = dims(s), H = h * PLATE, R = r || (w > 1 ? w / 2 + 0.035 : 0.5), m = new Shape();   // the hair hides the studs underneath
      m.lathe([[0, 0], [R, 0], [R, H], [0, H]], { seg: segs(R), cx: w / 2, cz: w / 2 });
      if (studs) { if (w === 1) m.stud(0.5, 0.5, H); else studGrid(m, w, w, H, (i, j) => Math.hypot(i + 0.5 - w / 2, j + 0.5 - w / 2) + STUD_R > R + 0.02); }
      return m.fills(w / 2 - R * .7, 0, w / 2 - R * .7, w / 2 + R * .7, H, w / 2 + R * .7);
    },
    disc(s, o = {}) { return BIN.round(s, { ...o, studs: false }); },
    cone(s, { h = 3, top, stud = true, r } = {}) {
      const [w] = dims(s), H = h * PLATE, R = r || w / 2 + (w > 1 ? 0.035 : 0), m = new Shape(), T = top === undefined ? (w === 1 ? 0.3 : 0.5) : top;
      m.lathe([[0, 0], [R, 0], [R, 0.12], [T, H], [0, H]], { seg: segs(R), cx: w / 2, cz: w / 2 });
      if (stud && T >= 0.3) m.stud(w / 2, w / 2, H);
      return m.fills(R * .4, 0, R * .4, R * 1.6, H, R * 1.6);
    },
    /* a dome: half an egg */
    dome(s, { h = 3 } = {}) {
      const [w] = dims(s), H = h * PLATE, R = w / 2 + (w > 1 ? 0.035 : 0), n = 9, p = [[0, 0], [R, 0]];
      for (let i = 1; i <= n; i++) { const a = i / n * Math.PI / 2; p.push([R * Math.cos(a), H * Math.sin(a)]); }
      p[p.length - 1][0] = 0;
      const m = new Shape();
      m.lathe([[0, 0], [R, 0]], { seg: segs(R), cx: w / 2, cz: w / 2 });
      m.lathe(p.slice(1), { seg: segs(R), cx: w / 2, cz: w / 2, smooth: true });
      return m.fills(R * .3, 0, R * .3, R * 1.7, H * .8, R * 1.7);
    },
    ball(s, { squash = 1 } = {}) {
      const R = +s / 2, n = R > 1 ? 24 : 14, p = [];
      for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; p.push([i === 0 || i === n ? 0 : R * Math.cos(a), R * squash + R * squash * Math.sin(a)]); }
      return new Shape().lathe(p, { seg: segs(R), smooth: true }).fills(-R * .6, 0.2 * R, -R * .6, R * .6, 1.8 * R * squash, R * .6);
    },

    /* slopes fall towards +z, the way you are looking at them */
    slope(s, { h = 3, lip = 0.16, flat = 1 } = {}) {
      const [w, d] = dims(s), H = h * PLATE, m = new Shape();
      const side = [[0, 0], [d, 0], [d, lip], [flat, H], [0, H]];       // z, y
      m.face(side.map(([z, y]) => [w, y, z]).reverse()); m.face(side.map(([z, y]) => [0, y, z]));
      const quad = (a, b, c) => m.face([[0, a[1], a[0]], [w, a[1], a[0]], [w, b[1], b[0]], [0, b[1], b[0]]], 0, c);
      quad(side[1], side[2]); quad(side[2], side[3]); quad(side[3], side[4]); quad(side[4], side[0]); quad(side[0], side[1]);
      if (flat >= 1) studGrid(m, w, Math.floor(flat), H);
      return m.fills(0, 0, 0, w, H, flat).fills(0, 0, flat, w, H * .45, d - .1);
    },
    cheese(s, { h = 2 } = {}) { return BIN.slope(s, { h, lip: 0.12, flat: 0.04 }); },
    /* the same, upside down: overhangs towards +z */
    under(s, { h = 3, lip = 0.3, foot = 1 } = {}) {
      const [w, d] = dims(s), H = h * PLATE, m = new Shape();
      const side = [[0, 0], [foot, 0], [d, H - lip], [d, H], [0, H]];
      m.face(side.map(([z, y]) => [w, y, z]).reverse()); m.face(side.map(([z, y]) => [0, y, z]));
      const quad = (a, b) => m.face([[0, a[1], a[0]], [w, a[1], a[0]], [w, b[1], b[0]], [0, b[1], b[0]]]);
      for (let i = 0; i < 5; i++) quad(side[i], side[(i + 1) % 5]);
      studGrid(m, w, d, H);
      return m.fills(0, 0, 0, w, H, foot).fills(0, H - .3, foot, w, H, d);
    },
    /* curved slope: a quarter of an ellipse */
    curve(s, { h = 2, lip = 0.1, flat = 0, studs = false } = {}) {
      const [w, d] = dims(s), H = h * PLATE, n = Math.max(6, Math.round(d * 4)), m = new Shape(), g = nextGroup();
      const side = [[0, 0], [d, 0], [d, lip]];
      for (let i = 1; i <= n; i++) { const a = i / n * Math.PI / 2; side.push([flat + (d - flat) * Math.cos(a), lip + (H - lip) * Math.sin(a)]); }
      if (flat > 0) side.push([0, H]);
      const N = side.length;
      const tr = isConvex(side) ? null : earcut(side);
      m.face(side.map(([z, y]) => [w, y, z]).reverse(), 0, 0, tr && tr.map(t => t.map(i => N - 1 - i).reverse()));
      m.face(side.map(([z, y]) => [0, y, z]), 0, 0, tr);
      for (let i = 0; i < N; i++) {
        const a = side[i], b = side[(i + 1) % N];
        m.face([[0, a[1], a[0]], [w, a[1], a[0]], [w, b[1], b[0]], [0, b[1], b[0]]], i >= 2 && i < 2 + n ? g : 0);
      }
      if (studs) studGrid(m, w, Math.floor(flat), H);
      return m.fills(0, 0, 0, w, H * .7, d * .6).fills(0, 0, d * .6, w, H * .4, d * .9);
    },
    /* rounded corner, falls away towards +x and +z: an eighth of an egg */
    corner(s, { h = 3, lip = 0.1 } = {}) {
      const [w, d] = dims(s), H = h * PLATE, n = 10, k = 9, m = new Shape(), g = nextGroup(), gs = nextGroup();
      const P = (i, j) => {                              // i round the corner, j up
        const a = i / n * Math.PI / 2, b = j / k * Math.PI / 2, r = j === k ? 0 : Math.cos(b);
        return [w * r * Math.cos(a), lip + (H - lip) * Math.sin(b), d * r * Math.sin(a)];
      };
      const B = i => { const p = P(i, 0); return [p[0], 0, p[2]]; };
      for (let i = 0; i < n; i++) {
        m.face([B(i + 1), B(i), P(i, 0), P(i + 1, 0)], gs);
        for (let j = 0; j < k; j++) m.face(j === k - 1 ? [P(i + 1, j), P(i, j), P(0, k)] : [P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1)], g);
      }
      const x = [[0, 0, 0]], z = [[0, 0, 0]];
      for (let j = 0; j <= k; j++) { x.push(P(0, j)); z.push(P(n, j)); }
      x.splice(1, 0, B(0)); z.splice(1, 0, B(n));
      m.face(x.reverse()); m.face(z);
      m.face([[0, 0, 0], ...Array.from({ length: n + 1 }, (_, i) => B(i))]);
      return m.fills(0, 0, 0, w * .6, H * .6, d * .6);
    },
    /* arch along x, one brick thick by default */
    arch(s, { h = 3, foot = 1, rise } = {}) {
      const [w, d] = dims(s), H = h * PLATE, r = (w - 2 * foot) / 2, R = rise || Math.min(r, H - 0.3), n = 14, g = nextGroup(), m = new Shape();
      const p = [[0, 0], [foot, 0]];
      for (let i = 1; i < n; i++) { const a = Math.PI - i / n * Math.PI; p.push([w / 2 + r * Math.cos(a), R * Math.sin(a)]); }
      p.push([w - foot, 0], [w, 0], [w, H], [0, H]);
      const N = p.length, tr = earcut(p);
      m.face(p.map(([x, y]) => [x, y, d]), 0, 0, tr);
      m.face(p.map(([x, y]) => [x, y, 0]).reverse(), 0, 0, tr.map(t => t.map(i => N - 1 - i).reverse()));
      for (let i = 0; i < N; i++) {
        const a = p[i], b = p[(i + 1) % N];
        m.face([[a[0], a[1], d], [a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], d]], i >= 1 && i <= n ? g : 0);
      }
      studGrid(m, w, d, H);
      return m.fills(0, 0, 0, foot, H, d).fills(w - foot, 0, 0, w, H, d).fills(foot, R, 0, w - foot, H, d);
    },

    /* any flat outline, with a stud wherever a whole one fits */
    outline(_, { pts, h = 1, studs = true, fit = 0.38, ox = 0.5, oz = 0.5 }) {
      const H = h * PLATE, m = new Shape(); m.extrude(pts, 0, H);
      if (studs) {
        const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
        for (let x = Math.floor(Math.min(...xs)) + ox; x < Math.max(...xs); x++) for (let z = Math.floor(Math.min(...zs)) + oz; z < Math.max(...zs); z++) {
          if (inside(pts, x, z) && pts.every((p, i) => segDist(p, pts[(i + 1) % pts.length], x, z) > fit)) m.stud(x, z, H);
        }
      }
      return m;
    },
    /* a slice of a ring: radii r0..r1, angles in degrees, counter-clockwise from +x seen from above */
    sector(_, { r0 = 0, r1, a0, a1, h = 1, studs = false }) {
      const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) / 360 * segs(r1))), k = Math.PI / 180;
      const P = (r, a) => [r * Math.cos(a * k), -r * Math.sin(a * k)], pts = [], g = nextGroup(), g2 = nextGroup();
      for (let i = 0; i <= n; i++) pts.push([...P(r1, a0 + (a1 - a0) * i / n), i < n ? g : 0]);
      if (r0 > 0) for (let i = n; i >= 0; i--) pts.push([...P(r0, a0 + (a1 - a0) * i / n), i > 0 ? g2 : 0]); else pts.push([0, 0, 0]);
      return BIN.outline('', { pts, h, studs });
    },
    /* a round thing swept round a ring: crusts, tyres, bagels */
    hoop(_, { R, r, a0 = 0, a1 = 360, squash = 1, flat = false, seg, lift = 0 }) {
      const k = Math.PI / 180, full = Math.abs(a1 - a0) >= 360, n = 14, p = [];
      for (let i = 0; i <= n; i++) {
        const a = (flat ? i / n * Math.PI : -Math.PI / 2 + i / n * TAU);
        p.push([R + r * Math.cos(a), lift + (flat ? 0 : r * squash) + r * squash * Math.sin(a)]);
      }
      const m = new Shape();
      if (flat) { p.push([R + r, lift]); }
      m.lathe(p, { seg: seg || Math.max(8, Math.ceil(segs(R + r) * Math.abs(a1 - a0) / 360)), a0: a0 * k, a1: full ? a0 * k + TAU : a1 * k, smooth: true });
      return m;
    },
    /* bars and hoses: points in studs, relative to where the piece is put */
    bar(_, { to, r = 0.2, seg = 12 }) { return new Shape().tube([[0, 0, 0], to], r, { seg }); },
    hose(_, { path, r = 0.12, bend = 8, seg = 9, ends = true }) { return new Shape().tube(smoothPath(path, bend), r, { seg, ends }); },

    /* bicycle bits, axle along z, middle at 0,0,0 */
    tyre(s, { r = 0.3 } = {}) { const R = +s / 2 - r; return spin(BIN.hoop('', { R, r, seg: 40, squash: 1 }), 0, -r); },
    rim(s, { spokes = 14, w = 0.16, hub = 0.34 } = {}) {
      const R = +s / 2, m = new Shape();
      const ring = new Shape();
      ring.lathe([[R - 0.3, -w], [R, -w], [R, w], [R - 0.3, w], [R - 0.3, -w]], { seg: 40 });
      ring.lathe([[0, -hub], [0.26, -hub], [0.26, hub], [0, hub]], { seg: 16 });
      for (const f of ring.faces) m.faces.push({ ...f, v: f.v.map(([x, y, z]) => [x, -z, y]) });
      for (let i = 0; i < spokes; i++) {
        const a = i / spokes * TAU, b = a + (i % 2 ? 0.34 : -0.34);
        const p = [0.24 * Math.cos(b), 0.24 * Math.sin(b), (i % 2 ? 1 : -1) * 0.1], q = [(R - 0.28) * Math.cos(a), (R - 0.28) * Math.sin(a), 0];
        m.wire = (m.wire || []).concat([[p, q]]);
      }
      return m;
    },
    gear(s, { teeth = 16, w = 0.2 } = {}) {
      const R = +s / 2, pts = [];
      for (let i = 0; i < teeth; i++) for (const [f, r] of [[0, R - .16], [.28, R - .16], [.4, R], [.74, R], [.88, R - .16]]) { const a = (i + f) / teeth * TAU; pts.push([r * Math.cos(a), r * Math.sin(a), 0]); }
      const e = new Shape().extrude(pts, -w / 2, w / 2), m = new Shape();
      for (const f of e.faces) m.faces.push({ ...f, v: f.v.map(([x, y, z]) => [x, -z, y]) });
      return m;
    },

    /* 2×2 tile with a bite out of each corner so a stud can stand there: half of the surface code */
    check(_, { bite = 0.42, h = 1 } = {}) {
      const p = [], n = 6, q = Math.PI / 2;
      [[0, 0, 0], [2, 0, 1], [2, 2, 2], [0, 2, 3]].forEach(([x, z, k]) => {
        arc(x, z, bite, (k + 1) * q, k * q, n).forEach(a => p.push(a));
      });
      return BIN.outline('', { pts: p, h, studs: false }).fills(.4, 0, .4, 1.6, h * PLATE, 1.6);
    },
    /* the half-moon ones round the outside: flat side along x, bulging towards +z */
    halfcheck(_, { bite = 0.42, h = 1 } = {}) {
      const n = 6, q = Math.PI / 2, t = 2 * Math.asin(bite / 2);
      const right = arc(2, 0, bite, 2 * q, q + t / 2, n), big = arc(1, 0, 1.02, t, Math.PI - t, 18), left = arc(0, 0, bite, q - t / 2, 0, n);
      return BIN.outline('', { pts: [...right.slice(0, -1), ...big.slice(0, -1), ...left], h, studs: false }).fills(.5, 0, .05, 1.5, h * PLATE, .7);
    },
    /* a made-to-measure one: the caller draws it */
    custom(_, { draw }) { const m = new Shape(); draw(m, { nextGroup, arc, PLATE, STUD_R, STUD_H }); return m; }
  };

  function spin(shape, cx, dy) {                        // stand a flat ring up so its axle points along z
    const m = new Shape();
    for (const f of shape.faces) m.faces.push({ ...f, v: f.v.map(([x, y, z]) => [x, -z, y + dy]) });
    return m;
  }
  function inside(p, x, z) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function segDist(a, b, x, z) {
    const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
  }
  /* Catmull-Rom through the points */
  function smoothPath(p, k) {
    if (p.length < 3) return p;
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1, 2].map(m => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t3)));
      }
    }
    out.push(p[p.length - 1]);
    return out;
  }

  /* ---- faces to triangles, edges and soft edges ---- */
  function finish(shape) {
    if (shape.done) return shape.done;
    const key = v => Math.round(v[0] * 2000) + ',' + Math.round(v[1] * 2000) + ',' + Math.round(v[2] * 2000);
    const soft = new Map(), edges = new Map();
    for (const f of shape.faces) {
      const n = [0, 0, 0];
      f.v.forEach((a, i) => { const b = f.v[(i + 1) % f.v.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); });
      f.n = norm(n);
      if (f.g) for (const v of f.v) { const k = f.g + '|' + key(v), s = soft.get(k) || [0, 0, 0]; soft.set(k, [s[0] + n[0], s[1] + n[1], s[2] + n[2]]); }
      if (!f.quiet) f.v.forEach((a, i) => {
        const b = f.v[(i + 1) % f.v.length], ka = key(a), kb = key(b); if (ka === kb) return;
        const k = ka < kb ? ka + ' ' + kb : kb + ' ' + ka, e = edges.get(k);
        if (e) e.f.push(f); else edges.set(k, { a, b, f: [f] });
      });
    }
    const pos = [], nor = [], col = [], hard = [], cond = [];
    const put = (f, i) => { const v = f.v[i]; pos.push(v[0], v[1], v[2]); const n = f.g ? norm(soft.get(f.g + '|' + key(v))) : f.n; nor.push(n[0], n[1], n[2]); col.push(f.c || 0, f.g ? 1 : 0); };
    for (const f of shape.faces) {
      if (f.tris) for (const t of f.tris) t.forEach(i => put(f, i));
      else for (let i = 1; i < f.v.length - 1; i++) { put(f, 0); put(f, i); put(f, i + 1); }
    }
    for (const e of edges.values()) {
      const [p, q] = e.f;
      if (!q) hard.push([e.a, e.b, p.n, p.n]);
      else if (dot(p.n, q.n) > 0.99995) continue;
      else if (p.g && p.g === q.g) cond.push([e.a, e.b, p.n, q.n]);
      else hard.push([e.a, e.b, p.n, q.n]);
    }
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pos.length; i++) { const k = i % 3; if (pos[i] < lo[k]) lo[k] = pos[i]; if (pos[i] > hi[k]) hi[k] = pos[i]; }
    return (shape.done = { pos, nor, col, hard, cond, wire: shape.wire || [], strokes: shape.strokes, boxes: shape.boxes, lo, hi });
  }

  const cache = new Map();
  /* part('plate 2x4') or part('slope 2x2', {h: 6}) */
  function part(name, opts) {
    const k = (coarse ? '~' : '') + name + (opts ? opts.key || JSON.stringify(opts) : '');         // hand-drawn pieces need their own key
    let p = cache.get(k);
    if (!p) {
      const [kind, size = ''] = name.split(' ');
      if (!BIN[kind]) throw new Error('No such piece: ' + name);
      p = finish(BIN[kind](size, opts || {}));
      p.name = name; cache.set(k, p);
    }
    return p;
  }

  /* ---- a stencil alphabet for printed pieces: strokes on a box 0.6 wide and 1 high ---- */
  const loop = (cx, cy, rx, ry, a0, a1, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  const GLYPH = {
    0: [loop(.3, .5, .29, .5, 0, 360, 24)], 1: [[[.06, .8], [.32, 1], [.32, 0]]],
    2: [[...loop(.3, .7, .28, .3, 165, -38), [.02, 0], [.6, 0]]], 3: [[...loop(.28, .745, .26, .255, 150, -90), ...loop(.28, .26, .3, .26, 90, -150)]],
    4: [[[.46, 0], [.46, 1], [0, .3], [.62, .3]]], 5: [[[.54, 1], [.1, 1], [.06, .55], ...loop(.28, .33, .3, .33, 130, -150)]],
    6: [[[.46, 1], ...loop(.3, .31, .28, .31, 155, 515, 22)]], 7: [[[.02, 1], [.6, 1], [.22, 0]]],
    8: [loop(.3, .75, .23, .25, -90, 270, 20), loop(.3, .25, .29, .25, 90, 450, 20)], 9: [[[.14, 0], ...loop(.3, .69, .28, .31, -25, 335, 22)]],
    ',': [[[.16, .08], [.06, -.18]]], '×': [[[.05, .12], [.55, .68]], [[.05, .68], [.55, .12]]], '=': [[[.05, .3], [.55, .3]], [[.05, .56], [.55, .56]]],
    '?': [[...loop(.3, .72, .27, .28, 165, -60), [.3, .3], [.3, .26]], [[.3, .02], [.3, .01]]], T: [[[0, 1], [.6, 1]], [[.3, 1], [.3, 0]]], '!': [[[.3, 1], [.3, .3]], [[.3, .02], [.3, .01]]],
    J: [[[.5, 1], ...loop(.25, .27, .25, .27, 0, -170)]], S: [[...loop(.3, .745, .26, .255, 40, 270), ...loop(.3, .25, .28, .25, 90, -140)]], '$': [[...loop(.3, .7, .26, .2, 40, 270), ...loop(.3, .3, .28, .2, 90, -140)], [[.3, 1.08], [.3, -.08]]],
    A: [[[0, 0], [.32, 1], [.64, 0]], [[.13, .34], [.51, .34]]], P: [[[.06, 0], [.06, 1], [.3, 1], ...loop(.3, .74, .26, .26, 80, -80), [.3, .48], [.06, .48]]],
    R: [[[.06, 0], [.06, 1], [.3, 1], ...loop(.3, .74, .26, .26, 80, -80), [.3, .48], [.06, .48]], [[.28, .48], [.56, 0]]], E: [[[.52, 1], [.06, 1], [.06, 0], [.54, 0]], [[.06, .52], [.46, .52]]],
    W: [[[0, 1], [.2, 0], [.4, .8], [.6, 0], [.8, 1]]], I: [[[.1, 1], [.1, 0]]], N: [[[.04, 0], [.04, 1], [.56, 0], [.56, 1]]], Q: [loop(.33, .5, .32, .5, 0, 360, 26), [[.4, .26], [.66, -.04]]], H: [[[.04, 0], [.04, 1]], [[.56, 0], [.56, 1]], [[.04, .5], [.56, .5]]]
  };
  /* a rectangle with round corners, starting at x0,z0. r: one radius, or one per corner (back left, back right, front right, front left) */
  function rounded(w, d, r, x0 = 0, z0 = 0, n = 7) {
    const [a, b, c, e] = Array.isArray(r) ? r : [r, r, r, r], q = Math.PI / 2, out = [];
    [[x0 + a, z0 + a, a, 2 * q], [x0 + w - b, z0 + b, b, 3 * q], [x0 + w - c, z0 + d - c, c, 0], [x0 + e, z0 + d - e, e, q]].forEach(([x, z, R, s]) => {
      if (R < 0.01) out.push([x, z, 0]); else out.push(...arc(x, z, R, s, s + q, n));
    });
    return out;
  }
  const NARROW = { 1: .46, ',': .28, '!': .4, I: .2, W: .8, Q: .66, A: .64 };
  /* letters(text, size) gives strokes as [x, y] lists, first letter starting at 0,0, and the total width */
  function letters(text, size = 1) {
    let x = 0; const out = [];
    for (const ch of text) { if (ch !== ' ') for (const s of GLYPH[ch] || []) out.push(s.map(([a, b]) => [(x + a) * size, b * size])); x += (NARROW[ch] || .6) + .2; }
    return { strokes: out, width: (x - .2) * size };
  }

  root.Parts = { coarse: on => { coarse = on; }, letters, rounded, earcut, part, BIN, Shape, finish, arc, nextGroup, smoothPath, PLATE, STUD_R, STUD_H };
})(typeof globalThis !== 'undefined' ? globalThis : this);
