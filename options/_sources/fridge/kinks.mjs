/* every tube in the model: how tight is its tightest bend, in tube radii? below about 1.5 it reads as a kink */
import { Mesh } from '/home/user/personal-website/options/fridge/js/mesh.js'; import { build } from '/home/user/personal-website/options/fridge/js/fridge.js';
const tube = Mesh.prototype.tube, all = [];
Mesh.prototype.tube = function (pts, r, m, o) { let worst = 1e9, at = null; const s = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = v => Math.hypot(...v);
  for (let i = 1; i < pts.length - 1; i++) { const a = s(pts[i - 1], pts[i]), b = s(pts[i], pts[i + 1]), la = L(a), lb = L(b); if (la < 1e-6 || lb < 1e-6) { all.push([0, r, m, 'double point', pts[i]]); continue; } const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb)), t = Math.acos(c); if (t > 1e-4) { const R = (la + lb) / 2 / t / r; if (R < worst) { worst = R; at = pts[i].map(v => +v.toFixed(2)); } } }
  all.push([+worst.toFixed(2), r, m, pts.length, at]); return tube.call(this, pts, r, m, o); };
build(); all.sort((a, b) => a[0] - b[0]); console.log(all.length, 'tubes; tightest bends (in tube radii):'); for (const x of all.slice(0, 14)) console.log(JSON.stringify(x));
