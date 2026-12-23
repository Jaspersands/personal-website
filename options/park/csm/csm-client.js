/* csm-client.js — small client over the thesis-demo networks (csm-gen, csm-decode, csm-worker).
   Usage:
     <script src="csm/csm-gen.js"></script><script src="csm/csm-decode.js"></script><script src="csm/csm-client.js"></script>
     const csm = await CSM.create('csm/');            // starts the worker, loads both small networks (~950 KB)
     const map = csm.newMap();                        // {img: Float32Array(128*128) in 0..1, row 0 on top, label}
     const map2 = csm.newMap('clean');                // 'clean' | 'degraded' | 'unstable' | 'unclear'
     const jumped = csm.jump(map, row, dx);           // a charge jump mid-scan: the map becomes 'unstable'
     const q = await csm.screen(map);                 // {clean, unstable, unclear} probabilities 0..1, ms
     const r = await csm.count(map);                  // {n, lines:[{xs,ys,xe,ye}], heat, ms, classical}  coordinates in 0..128
   n transition lines = n electrons in the isolated double dot. */
(function (root) {
  'use strict';
  async function create(base) {
    const G = root.CSMGen, D = root.CSMDecode, H = G.H, W = G.W;
    const worker = new Worker(base + 'csm-worker.js'), waiting = new Map(), loads = new Map(); let id = 0;
    worker.onmessage = e => { const m = e.data;
      if (m.type === 'loaded') { loads.get(m.name)?.[0](m); return; }
      if (m.type === 'error' && m.id == null) { loads.get(m.name)?.[1](new Error(m.message)); return; }
      const p = waiting.get(m.id); if (!p) return; waiting.delete(m.id); m.type === 'error' ? p[1](new Error(m.message)) : p[0](m); };
    const load = name => new Promise((res, rej) => { loads.set(name, [res, rej]); worker.postMessage({ type: 'load', name, url: new URL(base + 'models/' + name + '.json', document.baseURI).href }); });
    const run = (name, img) => new Promise((res, rej) => { const i = ++id; waiting.set(i, [res, rej]); const c = new Float32Array(img); worker.postMessage({ type: 'run', name, id: i, img: c }, [c.buffer]); });
    let screener = null; await load('compact');      // the second network is fetched only if somebody asks to screen a map; this page never does
    const rng = G.makeRng((Date.now() & 0xffffff) ^ 0x5eed), mix = [['clean', .7], ['degraded', .1], ['unstable', .1], ['unclear', .1]];
    return { H, W, rng,
      newMap: kind => G.generate(rng, kind || rng.choiceP(mix.map(m => m[0]), mix.map(m => m[1]))),
      jump: (map, row, dx) => ({ img: G.injectJump(map.img, row, dx), label: { ...map.label, unstable: true } }),
      async screen(map) { await (screener ||= load('classifier')); const r = await run('classifier', map.img), p = r.out.probs; return { clean: p[0], unstable: p[1], unclear: p[2], ms: r.ms }; },
      async count(map) { const r = await run('compact', map.img), lines = D.decodeLines(r.out.heat, H, W); return { n: lines.length, lines, heat: r.out.heat, ms: r.ms, classical: D.classicalCount(map.img, H, W, { sigmaY: 4, sigmaX: 2.5, prominence: 0.5, minSep: 6 }).count }; },
      close: () => worker.terminate() };
  }
  root.CSM = { create };
})(window);
