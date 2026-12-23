// Looks for clear synthetic maps that the neural network counts right and the older (tuned) method gets wrong by one, which is its usual mistake.
// The still picture on the site is seed 288. Prints the candidates and writes that one to csmstatic.json; csmstatic.py paints it.
// SITE=/path/to/wiki/ SEED=288 node csmstatic.cjs
const fs = require('fs'), K = (process.env.SITE || __dirname + '/../../../wiki/') + 'csm/';
const G = require(K + 'csm-gen.js'), D = require(K + 'csm-decode.js'), NN = require(K + 'csm-nn.js');
const TUNED = { sigmaY: 4, sigmaX: 2.5, prominence: 0.5, minSep: 6 }; // the same numbers as in csm/csm-client.js
(async () => {
  globalThis.fetch = async u => { const b = fs.readFileSync(String(u).replace('file://', '')); return { ok: true, text: async () => b.toString('latin1'), json: async () => JSON.parse(b) }; };
  const net = await NN.loadModel('file://' + K + 'models/compact.json'), out = [];
  for (let seed = 1; seed < 480; seed++) {
    const m = G.generate(G.makeRng(seed * 7919), 'clean'), n = m.label.n; if (n < 4 || n > 6) continue;
    const L = D.decodeLines(net.run(m.img).heat, 128, 128), old = D.classicalCount(m.img, 128, 128, TUNED).count;
    if (L.length === n && Math.abs(old - n) === 1) out.push({ seed, n, net: L.length, old, lines: L.map(l => [l.xs, l.ys, l.xe, l.ye].map(Math.round)), img: Array.from(m.img) });
  }
  console.log(out.map(o => `seed ${o.seed}: ${o.n} stripes, network ${o.net}, older ${o.old}`).join('\n'));
  const pick = out.find(o => o.seed === +(process.env.SEED || 288)); pick.img = pick.img.map(v => +v.toFixed(4));
  fs.writeFileSync(__dirname + '/csmstatic.json', JSON.stringify([pick]));
})();
