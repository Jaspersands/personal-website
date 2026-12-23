/* fridge.js: the dilution refrigerator, drawn from numbers. One unit is ten centimetres.
   y is up; the upper face of the 300 K plate is y = 0 and everything hangs below it.
   build() returns nine separate pieces, top to bottom, so off-screen ones can be skipped. */
import { Mesh, bend, curve, engrave, textWidth, TAU, RAD, GOLD, SATIN, STEEL, COPPER, SILVER, WHITE, RED, DARK, ALU, BRASS, BRAID, TURNED, TURNED_ALU, NIOBIUM, CERAMIC, MILLED } from './mesh.js';
const { sin, cos, PI, min, max, hypot } = Math;

export const PLATES = [
  { label: '300 K', y: 0, r: 3.35, t: .26, port: 2.10, bolts: 36 },
  { label: '50 K', y: -2.35, r: 2.95, t: .19, port: 1.92, bolts: 33 },
  { label: '4 K', y: -4.85, r: 2.55, t: .21, port: 1.62, bolts: 30 },
  { label: '1 K', y: -7.15, r: 2.22, t: .19, port: 1.38, bolts: 27 },
  { label: '100 mK', y: -8.90, r: 2.00, t: .18, port: 1.20, bolts: 24 },
  { label: '10 mK', y: -10.80, r: 1.86, t: .24, port: 1.10, bolts: 24 },
];
export const CAN = { top: -12.12, r: .96, bottom: -14.9 };
export const CHIP = { y: -13.5, z: .1, size: .8 };   // centre height, front face, width
// Six ports around every plate, 60 degrees apart, always the same job at the same angle.
const LEFT = -30 * RAD, RIGHT = 30 * RAD, PULSE = 90 * RAD, STILL = -90 * RAD, BACK_L = -150 * RAD, BACK_R = 150 * RAD;
const POSTS = [62 * RAD, -62 * RAD, 180 * RAD];
const PLUG = .47, LANE = .088, WIRE = .0275;

/* ---------- small hardware ---------- */
const screw = (m, r = .056, h = .05, mat = STEEL) => m.lathe([[r, 0], [r, h * .78], [r * .84, h], [r * .56, h], [r * .5, h * .4], [0, h * .4]], mat, 10, 30);
// The same screw seen end-on, set into a face that looks at you.
const screwFront = (m, x, y, z, r = .034) => { const k = 14, ring = (r0, z0, r1, z1, nr, nz, mat) => { for (let i = 0; i < k; i++) { const a = TAU * i / k, b = TAU * (i + 1) / k, p = (q, g, zz) => m.v(x + q * cos(g), y + q * sin(g), zz, nr * cos(g), nr * sin(g), nz, mat); m.quad(p(r0, a, z0), p(r0, b, z0), p(r1, b, z1), p(r1, a, z1)); } }; ring(r, z, r, z + .014, 1, 0, STEEL); ring(r, z + .014, r * .86, z + .02, .7, .7, STEEL); ring(r * .86, z + .02, r * .5, z + .02, 0, 1, STEEL); ring(r * .5, z + .02, r * .46, z + .004, -1, .1, STEEL); ring(r * .46, z + .004, 0, z + .004, 0, 1, DARK); };
const hole = (m, r, mat) => { const y = .0022, k = 10; for (let j = 0; j < k; j++) { const a = TAU * j / k, b = TAU * (j + 1) / k, R = r * 1.3, p = (q, g, n) => m.v(q * sin(g), y, q * cos(g), -sin(g) * n, 1 - n * .3, -cos(g) * n, n ? mat : DARK); m.quad(p(R, a, .6), p(R, b, .6), p(r, b, .6), p(r, a, .6)); m.tri(p(0, a, 0), p(r, a, 0), p(r, b, 0)); } };
// A coax connector standing on a plug: hex nut, threaded barrel, the cable's own nut. There are hundreds, so only the faces you can see.
const nut = (m, r, y0, y1, dir, mat) => { const lo = min(y0 * dir, y1 * dir), hi = max(y0 * dir, y1 * dir), cap = dir > 0 ? hi : lo, first = m.n; for (let i = 0; i < 6; i++) { const a = TAU * i / 6, b = TAU * (i + 1) / 6, h = (a + b) / 2, q = (g, y) => m.v(r * sin(g), y, r * cos(g), sin(h), 0, cos(h), mat); m.quad(q(a, lo), q(b, lo), q(b, hi), q(a, hi)); } const c = m.n; for (let i = 0; i < 6; i++) m.v(r * sin(TAU * i / 6), cap, r * cos(TAU * i / 6), 0, dir, 0, mat); for (let i = 1; i < 5; i++) dir > 0 ? m.tri(c, c + i, c + i + 1) : m.tri(c, c + i + 1, c + i); };
const sma = (m, dir, mat) => { nut(m, .040, 0, .035, dir, GOLD); m.lathe(dir > 0 ? [[.026, .03], [.026, .09]] : [[.026, -.09], [.026, -.03]], GOLD, 7); nut(m, .037, .085, .155, dir, mat); };

// A plain tube, with rings along its length so the baked shading has somewhere to live.
const pipe = (m, r, y0, y1, mat = STEEL, seg = 14) => { const p = [[r, y0], [r, y0 + .035]], n = max(1, Math.round((y1 - y0 - .07) / .32)); for (let i = 1; i <= n; i++) p.push([r, y0 + .035 + (y1 - y0 - .07) * i / n]); p.push([r, y1]); m.lathe(p, mat, seg); };

/* ---------- plates ---------- */
function plate(m, k, holes) {
  const { y, r, t, port, bolts, label } = PLATES[k], face = k ? TURNED : TURNED_ALU, edge = k ? GOLD : ALU, b = .028, R = r - b;
  m.lathe([[R, y - t], [r - .008, y - t + .012], [r, y - t + b], [r, y - b], [r - .008, y - .012], [R, y]], edge, 120, 50);
  const ra = port - .56, rb = port + .56;
  for (const up of [1, -1]) {
    const yy = up > 0 ? y : y - t;
    m.ring(rb - .012, R, yy, up, face, 120, max(2, Math.round((R - rb) / .16)));
    m.ring(0.0, ra + .012, yy, up, face, 60, max(3, Math.round(ra / .2)));
    for (let s = 0; s < 6; s++) sector(m, (s * 60 - 150) * RAD, port, ra, rb, holes[s] || 0, yy, up, face);
  }
  // Walls of the two holes that tubes pass through without touching.
  holes.forEach((h, s) => { if (!h) return; m.around((s * 60 - 150) * RAD, port, 0, () => { const n = 28, base = m.n; for (let j = 0; j <= n; j++) { const a = TAU * j / n; m.v(h * sin(a), y - t, h * cos(a), -sin(a), 0, -cos(a), edge); m.v(h * sin(a), y, h * cos(a), -sin(a), 0, -cos(a), edge); } for (let j = 0; j < n; j++) m.quad(base + 2 * j + 2, base + 2 * j, base + 2 * j + 1, base + 2 * j + 3); }); });
  // Bolt circle: every third position has a screw, the rest are tapped holes.
  for (let i = 0; i < bolts; i++) { const a = TAU * (i + .5) / bolts; m.around(a, r - .15, y, () => i % 3 === 1 ? screw(m) : hole(m, .03, edge)); if (i % 3 === 0) m.around(a, r - .15, y - t, () => m.prism(6, .05, -.045, 0, STEEL)); }
  // The temperature, engraved into the rim three times so one always faces you.
  const size = t * .5, wide = textWidth(label) * size;
  for (const at of [0, 120, 240]) engrave(m, label, size, (u, v) => { const a = at * RAD + (u - wide / 2) / r, q = r + .0022; return [q * sin(a), y - t / 2 - size / 2 + v, q * cos(a), sin(a), 0, cos(a)]; });
}
// One sixth of the port ring: a fan of quads between a hole (or a point) and the sector's border.
function sector(m, mid, port, ra, rb, h, y, up, mat) {
  const half = PI / 6, inside = (x, z) => { const X = x, Z = port + z, r = hypot(X, Z), a = Math.atan2(X, Z); return r < rb && r > ra && Math.abs(a) < half; };
  const angles = []; for (let i = 0; i < 28; i++) angles.push(TAU * i / 28);
  for (const [r, s] of [[ra, -1], [ra, 1], [rb, -1], [rb, 1]]) angles.push((Math.atan2(r * sin(s * half), r * cos(s * half) - port) + TAU) % TAU);
  angles.sort((a, b) => a - b);
  const edge = angles.map(a => { let lo = 0, hi = 3; for (let i = 0; i < 26; i++) { const q = (lo + hi) / 2; inside(q * sin(a), q * cos(a)) ? lo = q : hi = q; } return lo; });
  const steps = h ? [h, h + .04, h + .12] : [0, PLUG - .02, PLUG + .03, PLUG + .1], n = angles.length;
  m.around(mid, port, 0, () => {
    const rows = steps.concat(9).map(s => angles.map((a, i) => { const q = min(s, edge[i]); return m.v(q * sin(a), y, q * cos(a), 0, up, 0, mat); }));
    for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = rows[k][i], B = rows[k][j], C = rows[k + 1][j], D = rows[k + 1][i]; up > 0 ? m.quad(D, C, B, A) : m.quad(A, B, C, D); }
  });
}
const plug = (m, y, dir, mat) => { dir > 0 ? m.can(PLUG, y, y + .05, mat, 40, .012) : m.can(PLUG, y - .04, y, mat, 40, .012); if (dir > 0) for (let i = 0; i < 8; i++) { const a = TAU * (i + .5) / 8; m.at(sin(a) * .405, y + .05, cos(a) * .405, 0, () => screw(m, .032, .03, STEEL)); } };

/* ---------- cables ---------- */
// A row of coax lines from plate k to plate k + 1: `ranks` rows deep, `lanes` wide, all sharing one bend.
function row(m, k, angle, lanes, ranks, side, turn, mats) {
  const A = PLATES[k], B = PLATES[k + 1], y0 = A.y - A.t - .04, y1 = B.y + .05, hw = .155, room = y0 - y1 - 2 * hw, dr = B.port - A.port;
  m.around(angle, A.port, 0, () => {
    plug(m, A.y - A.t, -1, k ? SATIN : ALU);
    for (let q = 0; q < ranks; q++) {
      const z = (q - (ranks - 1) / 2) * -.15 + .02, R = .455 - q * .012, V = 4 * R * sin(turn * RAD), lead = max(.02, (room - V) / 2), n = lanes - (q % 2);
      for (let i = 0; i < n; i++) {
        const lane = (i - (n - 1) / 2) * LANE, path = bend([['L', lead], ['A', R, turn], ['A', R, -2 * turn], ['A', R, turn], ['L', lead]], lane), end = path[path.length - 1][1];
        const pts = path.map(([x, d]) => { const t = d / end, s = t * t * (3 - 2 * t); return [side * x, y0 - hw - d * room / end, z + dr * s]; });
        m.tube(pts, WIRE, mats[q % mats.length], { seg: 8, up: [0, 0, 1] });
        m.at(side * lane, y0, z, 0, () => sma(m, -1, STEEL));
        m.at(side * lane, y1, z + dr, 0, () => sma(m, 1, STEEL));
      }
    }
  });
  m.around(angle, B.port, 0, () => plug(m, B.y, 1, SATIN));
}
// Loose insulated wires that wander down the outside, through a small hole in each plate.
function wire(m, pts, mat, r = .03) { m.tube(curve(pts, 9), r, mat, { seg: 7, up: [0, 0, 1] }); }
const P = (deg, r, y) => [sin(deg * RAD) * r, y, cos(deg * RAD) * r];

/* ---------- the parts with names ---------- */
const post = (m, k) => { const A = PLATES[k], B = PLATES[k + 1], y0 = B.y, y1 = A.y - A.t; for (const a of POSTS) m.around(a, B.r - .24, 0, () => { pipe(m, .052, y0 + .18, y1 - .18); m.lathe([[.14, y0], [.14, y0 + .05], [.12, y0 + .07], [.085, y0 + .075], [.075, y0 + .17], [.052, y0 + .18]], GOLD, 18, 30); m.lathe([[.052, y1 - .18], [.075, y1 - .17], [.085, y1 - .075], [.12, y1 - .07], [.14, y1 - .05], [.14, y1]], GOLD, 18, 30); }); };
// Copper braid from the rim of a cold head (r0 at y0) sagging out and down to the plate (r1 at y1).
const braid = (m, a, r0, y0, r1, y1, w) => m.at(0, 0, 0, a, () => { const pts = curve([[0, y0 + .05, r0 - .06], [0, y0, r0 + .02], [0, y0 - (y0 - y1) * .22, r0 + (r1 - r0) * .95 + .1], [0, y1 + (y0 - y1) * .3, r1 + .14], [0, y1 + .07, r1 + .02], [0, y1 + .045, r1 - .14]], 7); m.tube(pts, .034, BRAID, { seg: 10, up: [1, 0, 0], wide: w, uv: 1 }); m.at(0, y1, r1 - .1, 0, () => { m.box(.17, .035, .16, COPPER, .008); m.at(0, .075, 0, 0, () => screw(m, .036, .035)); }); });
const bellows = (m, r, y0, y1, folds) => { const p = [[r, y0]], k = 9; for (let i = 0; i < folds * k; i++) { const w = .5 - .5 * cos(TAU * i / k); p.push([r + .012 + .06 * Math.pow(w, .7), y0 + (y1 - y0) * (i + .5) / (folds * k)]); } p.push([r, y1]); m.lathe(p, STEEL, 28, 80); };
// A fat tube that sidesteps inward by `d` on its way down, on two proper bends.
const elbow = (m, r, y0, y1, d, ang = 38, R = .75) => { const sg = Math.sign(d), a = ang * RAD, slope = (Math.abs(d) - 2 * R * (1 - cos(a))) / sin(a), used = 2 * R * sin(a) + slope * cos(a), lead = (y0 - y1 - used) / 2, path = bend([['L', lead], ['A', R, ang], ['L', slope], ['A', R, -ang], ['L', lead]], 0, 18); m.tube(path.map(([x, h]) => [0, y0 - h, sg * x]), r, STEEL, { seg: 32, up: [1, 0, 0] }); };
const coil = (m, r, y0, y1, turns, tube, mat) => { const n = turns * 26, pts = []; for (let i = 0; i <= n; i++) { const a = TAU * turns * i / n; pts.push([r * sin(a), y0 + (y1 - y0) * i / n, r * cos(a)]); } m.tube(pts, tube, mat, { seg: 9, up: [0, 1, 0] }); };
const ringOf = (m, n, r, y, fn, off = .5) => { for (let i = 0; i < n; i++) { const a = TAU * (i + off) / n; m.at(sin(a) * r, y, cos(a) * r, a, fn); } };

export function build() {
  const pieces = PLATES.map(() => new Mesh()), [top, fifty, four, one, tenth, cold] = pieces;
  const H0 = [0, .43, 0, 0, .52, 0], H1 = [0, .43, 0, 0, .36, 0], NONE = [0, 0, 0, 0, 0, 0];
  [NONE, H0, H1, NONE, NONE, NONE].forEach((h, k) => plate(pieces[k], k, h));

  /* 300 K: what stands on top. */
  top.around(PULSE, PLATES[0].port, 0, m => {
    m.can(.62, 0, .13, STEEL, 40, .02); ringOf(m, 8, .52, .13, () => screw(m, .05, .05));
    m.lathe([[.36, .13], [.36, .5], [.42, .54], [.42, .98], [.38, 1.02], [0, 1.02]], ALU, 32);
    m.at(0, 1.0, 0, 0, () => m.box(.8, .5, .62, ALU, .05));
    for (const s of [-1, 1]) { m.at(s * .2, 1.5, 0, 0, () => { m.prism(6, .12, 0, .12, BRASS, .015); m.can(.085, .12, .24, STEEL, 14, .01); }); wire(m, [[s * .2, 1.72, 0], [s * .21, 2.05, .02], [s * .3, 2.6, -.1], [s * .5, 3.4, -.3], [s * .6, 4.6, -.4]], STEEL, .075); }
  });
  top.around(STILL, PLATES[0].port, 0, m => { m.can(.6, 0, .11, STEEL, 40, .02); ringOf(m, 8, .5, .11, () => screw(m, .05, .05)); pipe(m, .34, .11, .5, STEEL, 30); bellows(m, .34, .5, 1.5, 11); pipe(m, .34, 1.5, 5, STEEL, 30); });
  for (const a of POSTS) top.around(a, 2.95, 0, m => { m.can(.2, 0, .1, STEEL, 24, .02); m.prism(6, .13, .1, .24, STEEL, .02); pipe(m, .065, .24, 5); });
  for (const [a, n, mt] of [[LEFT, 7, [SILVER, COPPER]], [RIGHT, 7, [SILVER, COPPER]], [BACK_L, 6, [SILVER]], [BACK_R, 6, [SILVER]]]) top.around(a, PLATES[0].port, 0, m => { plug(m, 0, 1, ALU); for (let q = 0; q < mt.length; q++) for (let i = 0; i < n - q; i++) { const x = (i - (n - q - 1) / 2) * LANE, z = (q - (mt.length - 1) / 2) * -.15 + .02; m.at(x, .05, z, 0, () => sma(m, 1, STEEL)); m.tube([[x, .2, z], [x, .5, z], [x * .96, 1.2, z], [x * .86, 2.2, z], [x * .8, 5, z]], WIRE, mt[q], { seg: 7, up: [0, 0, 1] }); } });
  // Two small feedthroughs and a blanked-off port at the front.
  top.around(0, 2.42, 0, m => { m.can(.33, 0, .07, STEEL, 34, .015); m.lathe([[.27, .07], [.27, .14], [.25, .16], [0, .16]], ALU, 30); ringOf(m, 6, .3, .07, () => screw(m, .028, .03)); });
  for (const s of [-1, 1]) top.around(s * 15 * RAD, 2.62, 0, m => { m.prism(6, .13, 0, .06, BRASS, .012); m.can(.095, .06, .2, STEEL, 18, .012); m.can(.07, .2, .26, DARK, 14, .01); });

  /* Coax. The two front rows bow away from each other all the way down; that is the chandelier. */
  const turns = [56, 80, 62, 45, 53];
  for (let k = 0; k < 5; k++) { const m = pieces[k + 1], lower = k > 2 ? [COPPER, SILVER] : k > 1 ? [NIOBIUM, COPPER] : [SILVER, COPPER]; row(m, k, LEFT, 7, 2, -1, turns[k], lower); row(m, k, RIGHT, 7, 2, 1, turns[k], lower); row(m, k, BACK_L, 6, 1, 1, turns[k] * .7, [SILVER]); row(m, k, BACK_R, 6, 1, -1, turns[k] * .7, [SILVER]); post(m, k); }

  /* Pulse tube cooler: two tubes, a copper cold head hung just above each plate, braids to the plate. */
  const head = (m, k, tubes, r, h, gap, n, y0) => m.around(PULSE, PLATES[k].port, 0, () => {
    const y = PLATES[k].y + gap; for (const [z, q] of tubes) { m.at(0, 0, z, 0, () => { pipe(m, q, y + h + .085, y0, STEEL, 26); m.lathe([[q + .045, y + h], [q + .045, y + h + .07], [q, y + h + .085]], STEEL, 26); }); }
    m.can(r, y, y + h, COPPER, 36, .022); ringOf(m, 8, r - .09, y + h, () => screw(m, .036, .035)); for (let i = 0; i < n; i++) braid(m, TAU * (i + .5) / n, r, y + .06, r + .2, PLATES[k].y, 2.5);
  });
  head(fifty, 1, [[-.2, .16], [.19, .2]], .47, .2, .62, 8, PLATES[0].y - PLATES[0].t);
  head(four, 2, [[-.13, .1], [.14, .13]], .34, .17, .5, 6, PLATES[1].y + .62);
  /* Still pumping line. */
  const line = (m, y0, y1, folds) => { const mid = (y0 + y1) / 2, L = min(.95, (y0 - y1) * .5); pipe(m, .31, y1, mid - L / 2, STEEL, 28); bellows(m, .31, mid - L / 2, mid + L / 2, folds); pipe(m, .31, mid + L / 2, y0, STEEL, 28); };
  fifty.around(STILL, PLATES[1].port, 0, m => line(m, PLATES[0].y - PLATES[0].t, PLATES[1].y - .1, 10));
  four.around(STILL, PLATES[1].port, 0, m => elbow(m, .31, PLATES[1].y + .35, PLATES[2].y - .1, PLATES[2].port - PLATES[1].port, 24, .8));

  /* The still: a pot on the 1 K plate. */
  const S = PLATES[3].y; one.around(STILL, PLATES[2].port, 0, m => elbow(m, .27, PLATES[2].y + .1, S + .72, -.42, 30, .66));
  one.around(STILL, PLATES[2].port - .42, 0, m => { m.lathe([[.62, S], [.62, S + .06], [.55, S + .08], [.55, S + .56], [.66, S + .58], [.66, S + .68], [.64, S + .7], [.34, S + .7], [.33, S + .8], [0, S + .8]], GOLD, 44, 30); ringOf(m, 14, .6, S + .7, () => screw(m, .034, .034)); });

  /* Thin discs on a rod down the middle keep warm light from shining straight to the bottom. */
  const baffles = (m, k, n) => { const y0 = PLATES[k].y - PLATES[k].t, y1 = PLATES[k + 1].y; pipe(m, .035, y1, y0, STEEL, 10); for (let i = 0; i < n; i++) { const y = y0 - .28 - i * (y0 - y1 - .56) / (n - 1); m.can(.33, y - .012, y + .012, GOLD, 36, .006); m.can(.07, y - .05, y + .05, BRASS, 14, .01); } };
  baffles(fifty, 0, 6); baffles(four, 1, 7); 

  /* 4 K: the first amplifiers, five little gold boxes. */
  for (let i = 0; i < 5; i++) four.around((i - 2) * 9.5 * RAD, 2.02, PLATES[2].y, m => { m.box(.2, .13, .34, GOLD, .014); for (const s of [-1, 1]) { m.at(s * .065, .13, .115, 0, () => screw(m, .018, .016)); m.at(s * .065, .13, -.115, 0, () => screw(m, .018, .016)); } m.tube([[0, .07, -.17], [0, .07, -.27], [0, .12, -.36], [0, .3, -.4]], WIRE, COPPER, { seg: 7, up: [1, 0, 0] }); });

  /* Between 1 K and 100 mK: the spiral heat exchanger. */
  { const y0 = PLATES[3].y - PLATES[3].t, y1 = PLATES[4].y; tenth.can(.3, y1, y0, STEEL, 28, .02); coil(tenth, .43, y1 + .3, y0 - .24, 8, .058, COPPER); coil(tenth, .56, y0 - .2, y1 + .26, 7, .034, SILVER);
    tenth.tube(curve([[.0, y1 + .3, .43], [-.2, y1 + .2, .5], [-.3, y1 + .1, .4], [-.32, y1, .3]], 6), .058, COPPER, { seg: 9, up: [0, 1, 0] }); tenth.tube(curve([[0, y0 - .24, .43], [.2, y0 - .16, .5], [.32, y0 - .08, .4], [.34, y0, .3]], 6), .058, COPPER, { seg: 9, up: [0, 1, 0] }); }

  /* Between 100 mK and 10 mK: step exchangers, then the mixing chamber. */
  { const y0 = PLATES[4].y - PLATES[4].t, y1 = PLATES[5].y; for (let i = 0; i < 3; i++) { const y = y0 - .3 - i * .25; cold.can(.42, y, y + .17, SILVER, 36, .03); cold.can(.16, y + .17, y + .25, STEEL, 16, .006); } pipe(cold, .05, y1 + .82, y0, STEEL, 10);
    cold.lathe([[.6, y1], [.6, y1 + .05], [.5, y1 + .07], [.5, y1 + .4], [.6, y1 + .42], [.6, y1 + .51], [.585, y1 + .525], [.22, y1 + .525], [.19, y1 + .62], [.08, y1 + .66], [.06, y1 + .82], [0, y1 + .82]], GOLD, 44, 30); ringOf(cold, 12, .545, y1 + .525, () => screw(cold, .034, .034)); }

  /* Below the coldest plate everything gathers toward the can. */
  const last = new Mesh(), shell = new Mesh(), yb = PLATES[5].y - PLATES[5].t, N = 30;
  for (let i = 0; i < N; i++) last.around(TAU * (i + .5) / N, 0, 0, m => {
    const R0 = 1.42, R1 = .68, drop = yb - CAN.top - .13, path = bend([['L', .1], ['A', .36, 52], ['L', .36], ['A', .36, -52], ['L', .1]]), e = path[path.length - 1];
    m.tube(path.map(([x, d]) => [0, yb - .14 - d * (drop - .15) / e[1], R0 - x * (R0 - R1) / e[0]]), .027, i % 5 === 2 ? SILVER : COPPER, { seg: 8, up: [1, 0, 0] });
    m.at(0, yb, R0, 0, () => sma(m, -1, GOLD)); m.at(0, CAN.top, R1, 0, () => sma(m, 1, GOLD));
  });
  pipe(last, .2, CAN.top + .1, yb - .09, GOLD, 26); last.lathe([[.32, yb - .09], [.32, yb]], GOLD, 30); last.lathe([[.32, CAN.top], [.32, CAN.top + .09], [.2, CAN.top + .1]], GOLD, 30);
  { const { top: c, r } = CAN; last.lathe([[0, c - .15], [r + .06, c - .15], [r + .08, c - .13], [r + .08, c - .02], [r + .06, c], [0, c]], GOLD, 72, 30); ringOf(last, 18, r - .06, c, () => screw(last, .04, .04)); }

  /* Inside the can: a gold bracket, the package, and the chip lying flat against it, facing you. */
  const inside = new Mesh(), c = CHIP.y, z0 = CHIP.z;
  inside.at(0, CAN.top - .15 - .2, -.24, 0, m => m.box(1.1, .2, .34, GOLD, .015));
  inside.at(0, c - .98, z0 - .27, 0, m => m.box(.9, CAN.top - .35 - (c - .98), .1, MILLED, .015));
  inside.at(0, c - .62, z0 - .17, 0, m => m.box(1.24, 1.24, .13, MILLED, .012));
  inside.at(0, c, 0, 0, m => {
    m.frame(.62, .49, z0 - .06, z0 + .045, MILLED, .014);
    m.sheet(.5, z0 - .012, 14, CERAMIC);
    const E = CHIP.size / 2; m.poly([[-E, -E, z0 - .012], [-E, -E, z0], [-E, E, z0], [-E, E, z0 - .012]], -1, 0, 0, DARK); m.poly([[E, -E, z0 - .012], [E, -E, z0], [E, E, z0], [E, E, z0 - .012]], 1, 0, 0, DARK); m.poly([[-E, E, z0 - .012], [-E, E, z0], [E, E, z0], [E, E, z0 - .012]], 0, 1, 0, DARK); m.poly([[-E, -E, z0 - .012], [-E, -E, z0], [E, -E, z0], [E, -E, z0 - .012]], 0, -1, 0, DARK);
    for (let q = 0; q < 4; q++) { const C = [1, 0, -1, 0][q], S = [0, 1, 0, -1][q], T = (x, y) => [x * C - y * S, x * S + y * C];
      for (let i = 0; i < 18; i++) { const u = (i - 8.5) * .0445, w = (i - 8.5) * .053; m.strip([T(u, E + .022), T(u, E + .048), T(w, E + .078), T(w, .495)], .014, z0 - .0105, GOLD); m.strip([T(u, E + .018), T(u, E + .038)], .026, z0 - .010, GOLD);
        for (const o of [-.007, .007]) { const A = T(u + o, E - .012), B = T(u + o, E + .028); m.tube([0, .12, .3, .5, .7, .88, 1].map(t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, z0 + .0008 - .0105 * t + .03 * Math.pow(sin(PI * t), .7)]), .0026, GOLD, { seg: 5, up: [C, S, 0] }); } }
      const [x, y] = T(.555, .555); screwFront(m, x, y, z0 + .045); }
    const s = .052, word = 'DO NOT LOOK', w = textWidth(word) * s; engrave(m, word, s, (u, v) => [u - w / 2, -.555 - s / 2 + v, z0 + .0465, 0, 0, 1], DARK, .15);
  });
  // Seven lines into the top edge of the package, and three down each side that turn up into the bottom edge.
  for (let i = 0; i < 7; i++) { const x = (i - 3) * .13; inside.at(x, c + .62, z0 - .1, 0, m => sma(m, 1, STEEL)); inside.tube(curve([[x, c + .72, z0 - .1], [x, c + .84, z0 - .098], [x * .985, c + .97, z0 - .075], [x * .945, c + 1.1, z0 - .04], [x * .93, CAN.top - .14, z0 - .02]], 6), .021, COPPER, { seg: 8, up: [0, 0, 1] }); }
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const x0 = .69 + i * .062, x1 = .13 * (3 - i), y = c - .62; const R = (x0 - x1) / 2, pts = [[sd * x0, CAN.top - .14, z0 - .1], [sd * x0, c + .3, z0 - .1], [sd * x0, c - .3, z0 - .1], [sd * x0, y - .16, z0 - .1]]; for (let k = 1; k <= 28; k++) { const a = PI * k / 28; pts.push([sd * (x0 - R + R * cos(a)), y - .16 - R * sin(a), z0 - .1]); } inside.tube(pts, .021, COPPER, { seg: 8, up: [0, 0, 1] }); inside.at(sd * x1, y, z0 - .1, 0, m => sma(m, -1, STEEL)); }

  /* The can itself slides down and out of the way, so it is its own piece. */
  { const { top: c, r, bottom: b } = CAN, t = c - .15; shell.lathe([[0, b], [r - .16, b], [r - .06, b + .03], [r - .015, b + .09], [r, b + .18], [r, b + .34], [r - .012, b + .35], [r - .012, b + .37], [r, b + .38], [r, t - .3], [r - .012, t - .29], [r - .012, t - .27], [r, t - .26], [r, t - .012], [r - .012, t]], GOLD, 88, 34);
    shell.lathe([[r - .012, t], [r - .05, t], [r - .05, b + .2], [0, b + .2]].map(([q, y]) => [q, y]), SATIN, 60, 30);
    for (const at of [0, 180]) [['KEEP', .30], ['REFRIGERATED', .08]].forEach(([word, up]) => { const s = .145, w = textWidth(word) * s; engrave(shell, word, s, (u, v) => { const a = at * RAD + (u - w / 2) / r, q = r + .0022; return [q * sin(a), (t + b) / 2 + up + v, q * cos(a), sin(a), 0, cos(a)]; }, DARK, .14); }); }

  /* Loose wires, white ones and one red one. Each piece carries the stretch that ends on its plate. */
  const runs = [
    { mat: RED, r: .034, a: [7, 9, 6, 9, 7, 9], swing: [[-6, .16], [16, .3], [-14, .2], [10, .16], [-8, .14]] },
    { mat: WHITE, r: .03, a: [-50, -49, -50, -49, -50, -50], swing: [[8, .2], [-7, .26], [9, .18], [-8, .16], [6, .12]] },
    { mat: WHITE, r: .03, a: [-46, -46, -46, -45, -45, -45], swing: [[5, .12], [-3, .18], [8, .1], [-5, .1], [4, .08]] },
    { mat: WHITE, r: .03, a: [49, 48, 49, 48, 49, 49], swing: [[-7, .2], [6, .22], [-8, .2], [8, .12], [-6, .1]] },
  ];
  for (const w of runs) for (let k = 0; k < 5; k++) {
    const A = PLATES[k], B = PLATES[k + 1], ra = B.r - .36, y0 = A.y - A.t, y1 = B.y, [da, dr] = w.swing[k], a0 = w.a[k], a1 = w.a[k + 1], L = y0 - y1, m = pieces[k + 1], rTop = min(A.r - .36, ra + .3);
    wire(m, [P(a0, rTop, y0 + .02), P(a0, rTop, y0 - L * .12), P(a0 + da * .7, rTop + dr * .6, y0 - L * .34), P((a0 + a1) / 2 + da, ra + dr, y0 - L * .56), P(a1 + da * .35, ra + dr * .4, y0 - L * .8), P(a1, ra, y1 + L * .08), P(a1, ra, y1 - .02)], w.mat, w.r);
    m.around(a1 * RAD, ra, y1, () => { m.can(w.r * 2.1, 0, .05, w.mat === RED ? BRASS : GOLD, 14, .01); });
  }
  wire(top, [P(7, 2.95, -.04), P(7, 2.95, .3), P(9, 3.0, .8), P(13, 2.9, 1.5), P(12, 2.7, 2.6), P(10, 2.6, 5)], RED, .034);
  for (const [a, b] of [[-50, -47], [-46, -45], [49, 46]]) wire(top, [P(a, 2.95, -.04), P(a, 2.95, .4), P(b, 2.8, 1.4), P(b, 2.6, 5)], WHITE, .03);
  wire(last, [P(9, 1.5, yb + .02), P(9, 1.5, yb - .14), P(12, 1.47, yb - .36), P(20, 1.22, yb - .58), P(28, .94, yb - .76), P(30, .82, yb - .9), P(30, .82, CAN.top + .1)], RED, .034); last.around(30 * RAD, .82, CAN.top, () => sma(last, 1, BRASS));      /* the red one goes all the way down */

  return [...pieces, last, inside, shell];
}

/* Where the named parts are, for the callouts. */
export const PARTS = {
  pulse: P(90, PLATES[0].port + .3, .7), ports: P(-30, PLATES[0].port, .1),
  braid: P(78, PLATES[1].port + .55, PLATES[1].y + .32), loops: P(35, 2.28, -3.62),
  posts: P(-62, PLATES[3].r - .24, -6.35), amps: P(0, 2.18, PLATES[2].y + .12), red: [.12, -1.2, 2.88],
  still: P(-78, PLATES[2].port - .1, PLATES[3].y + .36), baffles: [0, -3.7, .33],
  spiral: [.1, -8.15, .56], mixing: [.1, PLATES[5].y + .24, .5], gold: P(24, PLATES[5].r, PLATES[5].y - .12), can: P(36, CAN.r, -12.56),
};
