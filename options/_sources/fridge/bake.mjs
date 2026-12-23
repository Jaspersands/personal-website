/* Bakes per-vertex ambient occlusion for the fridge: cosine-weighted rays with random reach, so near things darken more. */
import { build } from '/home/user/personal-website/options/fridge/js/fridge.js';
import { writeFileSync } from 'fs';
const RAYS = +(process.argv[2] || 96), REACH = 1.1;
const pieces = build(); let nt = 0; pieces.forEach(m => nt += m.I.length / 3);
const tri = new Float32Array(nt * 9), own = new Uint8Array(nt); let q = 0;
pieces.forEach((m, k) => { for (let i = 0; i < m.I.length; i += 3) { for (let c = 0; c < 3; c++) { const v = m.I[i + c]; tri[q * 9 + c * 3] = m.P[v * 3]; tri[q * 9 + c * 3 + 1] = m.P[v * 3 + 1]; tri[q * 9 + c * 3 + 2] = m.P[v * 3 + 2]; } own[q++] = k; } });
// drop engraving/hole decals (they lie on the surface) by material
let keep = []; q = 0; pieces.forEach(m => { for (let i = 0; i < m.I.length; i += 3) { if (m.M[m.I[i]] !== 7) keep.push(q); q++; } });
const order = Int32Array.from(keep), N = order.length, cx = new Float32Array(nt * 3), bb = new Float32Array(nt * 6);
for (let i = 0; i < nt; i++) for (let a = 0; a < 3; a++) { const p = tri[i * 9 + a], r = tri[i * 9 + 3 + a], s = tri[i * 9 + 6 + a]; bb[i * 6 + a] = Math.min(p, r, s); bb[i * 6 + 3 + a] = Math.max(p, r, s); cx[i * 3 + a] = (bb[i * 6 + a] + bb[i * 6 + 3 + a]) / 2; }
const nb = [], nl = []; // node boxes, node links [left, right | start, count]
function make(s, e) { const id = nl.length; nl.push(null); const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = s; i < e; i++) { const t = order[i]; for (let a = 0; a < 3; a++) { b[a] = Math.min(b[a], bb[t * 6 + a]); b[a + 3] = Math.max(b[a + 3], bb[t * 6 + 3 + a]); c[a] = Math.min(c[a], cx[t * 3 + a]); c[a + 3] = Math.max(c[a + 3], cx[t * 3 + a]); } } nb[id] = b;
  if (e - s <= 4) { nl[id] = [-1, s, e]; return id; }
  let ax = 0; for (let a = 1; a < 3; a++) if (c[a + 3] - c[a] > c[ax + 3] - c[ax]) ax = a; const w = c[ax + 3] - c[ax]; if (w < 1e-7) { nl[id] = [-1, s, e]; return id; }
  const B = 16, cnt = new Int32Array(B), bx = Array.from({ length: B }, () => [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]), bin = t => Math.min(B - 1, (cx[t * 3 + ax] - c[ax]) / w * B | 0);
  for (let i = s; i < e; i++) { const t = order[i], k = bin(t); cnt[k]++; for (let a = 0; a < 3; a++) { bx[k][a] = Math.min(bx[k][a], bb[t * 6 + a]); bx[k][a + 3] = Math.max(bx[k][a + 3], bb[t * 6 + 3 + a]); } }
  const area = x => { const p = x[3] - x[0], r = x[4] - x[1], g = x[5] - x[2]; return p < 0 ? 0 : p * r + r * g + g * p; }, un = (x, y) => [0, 1, 2].map(a => Math.min(x[a], y[a])).concat([3, 4, 5].map(a => Math.max(x[a], y[a])));
  let best = 1e18, cut = -1; for (let k = 1; k < B; k++) { let l = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], r = l.slice(), nL = 0, nR = 0; for (let i = 0; i < k; i++) { l = un(l, bx[i]); nL += cnt[i]; } for (let i = k; i < B; i++) { r = un(r, bx[i]); nR += cnt[i]; } const cost = area(l) * nL + area(r) * nR; if (nL && nR && cost < best) { best = cost; cut = k; } }
  let i = s, j = e - 1; if (cut < 0) { i = (s + e) >> 1; } else while (i <= j) { if (bin(order[i]) < cut) i++; else { const t = order[i]; order[i] = order[j]; order[j--] = t; } }
  const L = make(s, i), R = make(i, e); nl[id] = [L, R, 0]; return id; }
make(0, N); const NB = Float32Array.from(nb.flat()), NL = Int32Array.from(nl.flat()), stack = new Int32Array(128);
function hit(ox, oy, oz, dx, dy, dz, far, skipShell) {
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz; let sp = 0; stack[sp++] = 0;
  while (sp) { const n = stack[--sp], b = n * 6; let a = (NB[b] - ox) * ix, c = (NB[b + 3] - ox) * ix, lo = Math.min(a, c), hi = Math.max(a, c); a = (NB[b + 1] - oy) * iy; c = (NB[b + 4] - oy) * iy; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); a = (NB[b + 2] - oz) * iz; c = (NB[b + 5] - oz) * iz; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); if (hi < Math.max(lo, 0) || lo > far) continue;
    if (NL[n * 3] >= 0) { stack[sp++] = NL[n * 3]; stack[sp++] = NL[n * 3 + 1]; continue; }
    for (let i = NL[n * 3 + 1]; i < NL[n * 3 + 2]; i++) { const t = order[i]; if (skipShell && own[t] === 8) continue; const o = t * 9, ax = tri[o], ay = tri[o + 1], az = tri[o + 2], e1x = tri[o + 3] - ax, e1y = tri[o + 4] - ay, e1z = tri[o + 5] - az, e2x = tri[o + 6] - ax, e2y = tri[o + 7] - ay, e2z = tri[o + 8] - az;
      const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue; const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue; const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const d = (e2x * qx + e2y * qy + e2z * qz) * inv; if (d > 1e-4 && d < far) return true; } }
  return false; }
let seed = 12345; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), seed | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const vdc = i => { let b = i; b = ((b << 16) | (b >>> 16)) >>> 0; b = (((b & 0x55555555) << 1) | ((b & 0xAAAAAAAA) >>> 1)) >>> 0; b = (((b & 0x33333333) << 2) | ((b & 0xCCCCCCCC) >>> 2)) >>> 0; b = (((b & 0x0F0F0F0F) << 4) | ((b & 0xF0F0F0F0) >>> 4)) >>> 0; b = (((b & 0x00FF00FF) << 8) | ((b & 0xFF00FF00) >>> 8)) >>> 0; return b / 4294967296; };
const out = [], t0 = Date.now(); let done = 0;
pieces.forEach((m, k) => { const cache = new Map(); for (let i = 0; i < m.n; i++) { const x = m.P[3 * i], y = m.P[3 * i + 1], z = m.P[3 * i + 2], nx = m.N[3 * i], ny = m.N[3 * i + 1], nz = m.N[3 * i + 2], key = [x, y, z, nx, ny, nz].map(v => v.toFixed(3)).join(); let ao = cache.get(key);
  if (ao === undefined) { const s = Math.abs(nz) < .9 ? [0, 0, 1] : [1, 0, 0]; let tx = s[1] * nz - s[2] * ny, ty = s[2] * nx - s[0] * nz, tz = s[0] * ny - s[1] * nx, l = Math.hypot(tx, ty, tz); tx /= l; ty /= l; tz /= l; const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, r0 = rnd(), r1 = rnd(), r2 = rnd(), face = m.M[i] === 11 || m.M[i] === 12, R = face ? RAYS * 3 : RAYS; let h = 0;
    for (let j = 0; j < R; j++) { const u = (j + r0) / R, v = (vdc(j) + r1) % 1, w = ((j * .6180339887) + r2) % 1, rr = Math.sqrt(u), g = v * 6.2831853, a = rr * Math.cos(g), b = rr * Math.sin(g), c = Math.sqrt(Math.max(1e-4, 1 - u)); if (hit(x + nx * .003, y + ny * .003, z + nz * .003, tx * a + bx * b + nx * c, ty * a + by * b + ny * c, tz * a + bz * b + nz * c, REACH * Math.max(.05, w), k !== 8)) h++; }
    ao = 1 - h / R; cache.set(key, ao); }
  out.push(Math.round(Math.min(1, Math.max(0, ao)) * 255)); done++; } console.log('piece', k, m.n, ((Date.now() - t0) / 1000 | 0) + 's'); });
writeFileSync('/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/fridge/ao.bin', Uint8Array.from(out)); console.log('wrote', out.length, 'bytes, mean', (out.reduce((a, b) => a + b) / out.length / 255).toFixed(3));
