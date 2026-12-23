import { build } from '/home/user/personal-website/options/fridge/js/fridge.js';
const pieces = build(), near = (kind, y, tol = .05) => { let n = 0, s = [0, 0, 0]; for (const m of pieces) for (let i = 0; i < m.n; i++) if (m.M[i] === kind && Math.abs(m.P[3 * i + 1] - y) < tol) { n++; for (let k = 0; k < 3; k++) s[k] += m.P[3 * i + k]; } return s.map(v => +(v / n).toFixed(2)).concat(n); };
for (const y of [-.6, -.9, -1.2, -1.5, -3.3]) console.log('red wire at', y, near(6, y));
