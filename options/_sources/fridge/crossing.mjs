/* Does the drawn chain agree with the decoder's own verdict? It must exist exactly when the decoder reports a logical error. */
import { createRequire } from 'module'; import fs from 'fs'; const require = createRequire(import.meta.url), S = '/home/user/personal-website/options/fridge/';
import { crossing } from '/home/user/personal-website/options/fridge/js/toy.js';
const read = f => { const m = { exports: {} }; new Function('module', 'exports', fs.readFileSync(S + 'qec/' + f, 'utf8'))(m, m.exports); return m.exports; }, QEC = read('engine.js'), SES = read('sessions.js');
const eng = await QEC.load(new Uint8Array(fs.readFileSync(S + 'qec/stabilizer_qec.wasm'))), s = SES.create(eng.rawExports, 7); let agree = 0, wrong = 0, lost = 0, len = {};
for (let n = 0; n < 20000; n++) { s.clear(); const ex = new Uint8Array(49), ez = new Uint8Array(49), p = .02 + .14 * Math.random(); for (let i = 0; i < 49; i++) if (Math.random() < p) { const P = 'XYZ'[Math.floor(Math.random() * 3)]; s.toggle(i, P); if (P !== 'Z') ex[i] ^= 1; if (P !== 'X') ez[i] ^= 1; }
  const r = s.decode(), a = crossing(ex.map((v, i) => v ^ r.cx[i]), 0), b = crossing(ez.map((v, i) => v ^ r.cz[i]), 1); if (!!r.logical === !!(a || b)) agree++; else wrong++; if (r.logical) { lost++; const k = (a || b || []).length; len[k] = (len[k] || 0) + 1; } }
console.log({ agree, wrong, lost, len });
