/* forge.js: builds the machine's geometry on another thread, so the page can scroll while it happens. */
import { build } from './fridge.js';

export function forge() {
  return build().map(m => {
    const n = m.n, N = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[4 * i + k] = m.N[3 * i + k] * 127;
    return { n, position: new Float32Array(m.P), normal: N, uv: new Float32Array(m.T), kind: new Uint8Array(m.M), index: new Uint32Array(m.I) };
  });
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = () => { const out = forge(); self.postMessage(out, out.flatMap(p => [p.position.buffer, p.normal.buffer, p.uv.buffer, p.kind.buffer, p.index.buffer])); };
