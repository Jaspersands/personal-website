/* toy.js: the chip you can break. Errors, checks and repairs come from the real decoder in qec/. */
import { CHIP } from './fridge.js';

const MARGIN = .75, UNIT = CHIP.size / (14 + 2 * MARGIN);       // the code is 14 units across, with a little silicon around it

const D = 7, $ = q => document.querySelector(q), QUBITS = Array.from({ length: 49 }, (_, i) => ({ x: 2 * (i % D) + 1, y: 2 * Math.floor(i / D) + 1 }));

/* After a wrong repair: the chain of flipped qubits that runs from one side of the chip to the other.
   kind 0 looks for X flips joining left to right, kind 1 for Z flips joining top to bottom. Returns null if nothing gets across. */
export function crossing(flips, kind) {
  const links = new Map(), key = (x, y) => y * 15 + x, link = (a, b, step) => { if (!links.has(a)) links.set(a, []); links.get(a).push({ to: b, step }); };
  QUBITS.forEach((q, i) => { if (!flips[i]) return; const main = ((q.x + q.y - 2) / 2) % 2 === kind, s = main ? 1 : -1, a = key(q.x - 1, q.y - s), b = key(q.x + 1, q.y + s); link(a, b, { i, main }); link(b, a, { i, main }); });
  const side = k => kind ? Math.floor(k / 15) : k % 15, from = new Map(), queue = [...links.keys()].filter(k => side(k) === 0); queue.forEach(k => from.set(k, null));
  for (const k of queue) { if (side(k) === 14) { const path = []; for (let n = k; from.get(n); n = from.get(n).at) path.unshift(from.get(n).step); return path; } for (const l of links.get(k)) if (!from.has(l.to)) { from.set(l.to, { at: k, step: l.step }); queue.push(l.to); } }
  return null;
}

export class Toy {
  constructor(o) {
    Object.assign(this, o); this.want = new Float32Array(15 * 15 * 2); this.got = new Float32Array(15 * 15 * 2); this.rounds = 0; this.best = 0; this.t = 0; this.phase = 'rest'; this.running = false;
    /* Draw a tile in each of the 48 places where the decoder has a check. */
    for (let y = 0; y <= 14; y += 2) for (let x = 0; x <= 14; x += 2) { const kind = ((x + y) / 2) % 2, inside = x > 0 && y > 0 && x < 14 && y < 14, edge = ((y === 0 || y === 14) && x > 0 && x < 14 && !kind) || ((x === 0 || x === 14) && y > 0 && y < 14 && kind); this.face.data.set([kind ? 255 : 0, 0, inside || edge ? 255 : 0, 255], (y * 15 + x) * 4); }
    this.face.update(); this.count = $('.status .count'); this.msg = $('.status .msg'); this.sayEl = $('#toy-say'); this.heat = $('#heat'); this.out = $('#heat-out'); this.runB = $('#run');
    this.buttons = QUBITS.map((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.tabIndex = i ? -1 : 0; b.ariaPressed = 'false'; b.ariaLabel = `Qubit, row ${Math.floor(i / D) + 1}, column ${i % D + 1}`; b.addEventListener('click', () => this.tap(i)); this.dots.append(b); return b; });
    this.dots.setAttribute('role', 'group'); this.dots.ariaLabel = 'The chip: 49 qubits. Arrow keys move, Enter flips.';
    this.dots.addEventListener('keydown', e => { const i = this.buttons.indexOf(e.target), m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -D, ArrowDown: D }[e.key]; if (i < 0 || !m) return; e.preventDefault(); e.stopPropagation(); const j = i + m; if (j < 0 || j > 48 || (Math.abs(m) === 1 && Math.floor(i / D) !== Math.floor(j / D))) return; this.buttons[i].tabIndex = -1; this.buttons[j].tabIndex = 0; this.buttons[j].focus({ preventScroll: true }); });
    this.heat.addEventListener('input', () => this.warm()); this.runB.addEventListener('click', () => this.toggle()); $('#repair').addEventListener('click', () => this.repair()); $('#wipe').addEventListener('click', () => { this.stop(); this.wipe(); this.rounds = 0; this.tell('rounds survived'); });
    $('#ray').addEventListener('click', () => this.zap()); if (this.calm.matches) this.runB.textContent = 'Run one round'; this.warm();
  }
  async load() { if (this.loading) return this.loading; return this.loading = (async () => { const eng = await window.QEC.load('qec/stabilizer_qec.wasm'); this.s = window.QECSessions.create(eng.rawExports, D); this.kind = this.s.stabs.map(c => c.type); })().catch(e => { this.tell('The decoder didn’t load. Reload the page and it usually does.', 'Sorry'); console.warn(e); }); }
  get p() { return .005 * Math.pow(40, this.heat.value / 100); }
  warm() { const n = Math.round(1 / this.p); this.out.textContent = `1 in ${n} qubits flips each round`; }
  tell(text, n = this.rounds) { this.count.textContent = n; this.count.classList.toggle('word', isNaN(n)); this.msg.textContent = text; }

  /* state -> texture. Slot 0 is lit or flipped, slot 1 is the repair line. */
  set(x, y, k, v) { this.want[(y * 15 + x) * 2 + k] = v; }
  paint(cor) {
    const syn = this.s.syndrome(); this.s.stabs.forEach((c, i) => this.set(c.x, c.y, 0, syn[i])); QUBITS.forEach((q, i) => { this.set(q.x, q.y, 0, this.err[i] ? 1 : 0); this.buttons[i].ariaPressed = String(!!this.err[i]); });
    QUBITS.forEach((q, i) => { const x = cor && cor.cx[i], z = cor && cor.cz[i]; this.set(q.x, q.y, 1, x || z ? 1 : 0); if (x || z) { const zed = this.s.stabs.find(c => c.x === q.x - 1 && c.y === q.y - 1) || this.s.stabs.find(c => c.x === q.x + 1 && c.y === q.y + 1), main = zed ? (zed.type === 'Z') === !!x : (this.s.stabs.find(c => c.x === q.x + 1 && c.y === q.y - 1)?.type === 'Z') !== !!x; this.face.data[(q.y * 15 + q.x) * 4 + 2] = main ? 128 : 255; } });
    if (this.calm.matches) this.got.set(this.want); this.moving = true; this.touch();
  }
  err = new Uint8Array(49); ex = new Uint8Array(49); ez = new Uint8Array(49); crack = null;      // flipped at all, and the X and Z halves of it
  flip(i, pauli) { this.s.toggle(i, pauli); this.err[i] ^= 1; if (pauli !== 'Z') this.ex[i] ^= 1; if (pauli !== 'X') this.ez[i] ^= 1; }
  wipe() { if (!this.s) return; this.s.clear(); for (const a of [this.err, this.ex, this.ez]) a.fill(0); this.crack = null; this.face.lost = 0; this.paint(); }
  /* The moment it breaks: clear everything harmless away and run the chain across, one qubit at a time. */
  split(r) {
    const left = (a, c) => a.map((v, i) => v ^ c[i]); this.crack = crossing(left(this.ex, r.cx), 0) || crossing(left(this.ez, r.cz), 1) || []; this.shown = 0; this.err.fill(0); this.face.lost = 1; this.paint(); if (this.calm.matches) this.tear(99);
  }
  tear(n) { while (this.shown < this.crack.length && this.shown < n) { const { i, main } = this.crack[this.shown++], q = QUBITS[i]; this.err[i] = 1; this.buttons[i].ariaPressed = 'true'; this.set(q.x, q.y, 0, 1); this.set(q.x, q.y, 1, 1); this.face.data[(q.y * 15 + q.x) * 4 + 2] = main ? 128 : 255; this.moving = true; } if (this.calm.matches) this.got.set(this.want); }
  async tap(i) {
    await this.load(); if (!this.s) return; if (this.running) this.stop(); if (this.phase === 'lost') { this.phase = 'rest'; this.wipe(); } this.flip(i, 'X'); this.paint(); const n = this.err.reduce((a, b) => a + b, 0), lit = this.s.syndrome().reduce((a, b) => a + b, 0);
    this.tell(n && !lit ? (this.s.decode().logical ? 'checks lit. The good qubit is gone, and nothing noticed.' : 'checks lit. Those flips cancel out. Nothing is wrong.') : (lit === 1 ? 'check lit by ' : 'checks lit by ') + (n === 1 ? 'one flipped qubit' : n + ' flipped qubits'), lit); if (!n) this.tell('rounds survived', 0);
  }
  /* A cosmic ray hits a whole neighbourhood at once, which is not the kind of mistake the decoder plans for. */
  async zap() {
    await this.load(); if (!this.s) return; this.stop(); this.phase = 'rest'; this.wipe(); const c = QUBITS[D * (1 + Math.floor(Math.random() * 5)) + 1 + Math.floor(Math.random() * 5)], [X, Y] = this.project((c.x - 7) * UNIT, CHIP.y - (c.y - 7) * UNIT);
    this.strike(X, Y, () => { let n = 0; QUBITS.forEach((q, i) => { const d = Math.hypot(q.x - c.x, q.y - c.y); if (d < 1 || (d < 4.6 && Math.random() < 1.05 - d / 5)) { this.flip(i, 'XYZ'[Math.floor(Math.random() * 3)]); n++; } }); this.paint(); this.tell('qubits hit at once. The decoder was expecting them one at a time. Try Repair.', n); });
  }
  async repair() {
    await this.load(); if (!this.s) return; this.stop(); const n = this.err.reduce((a, b) => a + b, 0); if (!n) { this.tell('qubits flipped. Flip one first.', 0); return; }
    this.blind = !this.s.syndrome().some(Boolean); const r = this.s.decode(); this.paint(r); this.phase = 'mend'; this.t = 0; this.verdict = r; this.manual = true; this.touch(); if (this.calm.matches) this.finish();
  }
  toggle() { if (this.calm.matches) return this.load().then(() => { this.begin(); this.answer(); this.finish(); }); this.running ? this.stop() : this.start(); }
  async start() { await this.load(); if (!this.s) return; this.running = true; this.runB.ariaPressed = 'true'; this.runB.textContent = 'Stop'; this.manual = false; this.wipe(); this.rounds = 0; this.phase = 'rest'; this.t = 0; this.tell('rounds survived'); this.touch(); }
  stop() { if (!this.running) return; this.running = false; this.runB.ariaPressed = 'false'; this.runB.textContent = 'Run'; if (this.phase !== 'lost') { this.phase = 'rest'; this.wipe(); } }
  begin() { this.wipe(); const p = this.p; for (let i = 0; i < 49; i++) if (Math.random() < p) this.flip(i, 'XYZ'[Math.floor(Math.random() * 3)]); this.paint(); }
  answer() { this.verdict = this.s.decode(); this.paint(this.verdict); }
  finish() {
    const r = this.verdict; this.s.applyCorrection(r.cx, r.cz);
    if (r.logical) { this.phase = 'lost'; this.t = 0; this.split(r); const n = this.rounds; this.manual ? this.tell(this.blind ? 'No checks lit, so it did nothing. The errors run edge to edge. A logical error.' : 'It guessed the short way. The errors run edge to edge. A logical error.', 'Wrong') : this.tell((n === 1 ? 'round' : 'rounds') + ', then a wrong guess. The errors run edge to edge. A logical error.'); this.sayEl.textContent = this.manual ? 'Logical error.' : `Logical error after ${n} ${n === 1 ? 'round' : 'rounds'}.`; if (!this.manual) this.best = Math.max(this.best, n), this.rounds = 0; }
    else { this.wipe(); this.phase = 'rest'; this.t = 0; if (this.manual) { this.tell('The good qubit is fine.', 'Fixed'); this.sayEl.textContent = 'Repaired.'; } else { this.rounds++; this.tell((this.rounds === 1 ? 'round survived' : 'rounds survived') + (this.best ? `. Best so far: ${this.best}.` : '')); } }
  }
  /* Called every frame while anything moves. */
  step(dt) {
    this.moved = this.moving; const on = this.near(); if (on !== this.on) { this.on = on; this.dots.classList.toggle('on', on); if (on) { this.load(); this.place(); } } if (!on && !this.moving) { return false; }
    let busy = false; if (this.crack && this.shown < this.crack.length) { this.ct = (this.ct || 0) + dt; if (this.ct > .055) { this.ct = 0; this.tear(this.shown + 1); } busy = true; }
    if (this.moving) { let left = false; const e = 1 - Math.exp(-dt * 16), g = this.got, w = this.want; for (let i = 0; i < g.length; i++) { const d = w[i] - g[i]; if (Math.abs(d) > .01) { g[i] += d * e; left = true; } else g[i] = w[i]; const y = Math.floor(i / 2), cell = y * 4, yy = Math.floor(y / 15), xx = y % 15; if (yy % 2 === xx % 2) { if (yy % 2) this.face.data[cell + (i % 2)] = g[i] * 255; else if (i % 2 === 0) this.face.data[cell + 1] = g[i] * 255; } } this.face.update(); this.moving = left; busy = true; }
    if (this.on && (this.running || this.phase === 'mend')) {
      busy = true; this.t += dt; const pace = this.manual ? 1 : Math.max(.36, 1 - this.rounds * .035);
      if (this.phase === 'rest' && this.t > .22 * pace && this.running) { this.phase = 'hit'; this.t = 0; this.begin(); }
      else if (this.phase === 'hit' && this.t > .5 * pace) { this.phase = 'mend'; this.t = 0; this.answer(); }
      else if (this.phase === 'mend' && this.t > (this.manual ? 1 : .5 * pace)) this.finish();
      else if (this.phase === 'lost' && this.t > 3.4 && this.running) { this.phase = 'rest'; this.t = 0; this.wipe(); }
    }
    return busy;
  }
  place() { QUBITS.forEach((q, i) => { const [X, Y, k] = this.project((q.x - 7) * UNIT, CHIP.y - (q.y - 7) * UNIT), size = Math.min(56, 2 * k * UNIT); Object.assign(this.buttons[i].style, { left: X + 'px', top: Y + 'px', width: size + 'px', height: size + 'px' }); }); }
}
