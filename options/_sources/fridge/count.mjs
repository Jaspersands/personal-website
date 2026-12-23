import { build } from '/home/user/personal-website/options/fridge/js/fridge.js';
const t0 = performance.now(), p = build(); let v = 0, t = 0; p.forEach((m, i) => { v += m.n; t += m.I.length / 3; let bad = 0; for (const x of m.P) if (!isFinite(x)) bad++; for (const x of m.N) if (!isFinite(x)) bad++; console.log(i, 'verts', m.n, 'tris', m.I.length / 3, bad ? 'BAD ' + bad : ''); });
console.log('total', v, t, (performance.now() - t0 | 0) + 'ms');
