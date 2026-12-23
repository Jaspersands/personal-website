/* toys.js: what each finished model does when you play with it.
   Every toy gets the stage and a few bits of page: say (the caption), tools (where buttons go). It returns a way to stop. */
(function (root) {
  'use strict';
  const { quat } = Render, RAD = Math.PI / 180, Toys = {};
  const pickOne = a => a[Math.floor(Math.random() * a.length)], nap = ms => new Promise(r => setTimeout(r, ms)), num = n => Math.round(n).toLocaleString('en-US');
  const tagged = (stage, t) => stage.B.filter(b => b.tag === t && b.s > 0);
  const smooth = u => u * u * (3 - 2 * u);
  /* some bricks jump together, as if glued. about: the point they turn round */
  function hop(stage, list, { high = 1.6, dur = 460, lean = 0, about, axis = [0, 0, 1], land } = {}) {
    const o = list.map(b => b.o.slice()), c = about || [0, 1, 2].map(j => list.reduce((s, b) => s + stage.mid(b)[j], 0) / list.length);
    if (still.matches) { if (land) land(); return; }
    list.forEach((b, i) => { stage.hinge(b, c); stage.tween(b, { dur, go: u => { b.o[1] = o[i][1] + high * 4 * u * (1 - u); b.q = quat(axis, typeof lean === 'function' ? lean(u) : lean * Math.sin(u * Math.PI * 2)); }, end: () => { b.o = o[i]; b.q = [0, 0, 0, 1]; if (!i && land) land(); } }); });
  }

  /* ---------- 1: the bike. Hold the button, it goes; let go, it coasts ---------- */
  Toys.bike = {
    hello: 'Or just pedal it.', done: 'Finished. It pedals.',
    play(stage, { tools, say, button }) {
      const { bb, hub } = stage.model, wheels = tagged(stage, 'wheel').concat(tagged(stage, 'cog')), crank = tagged(stage, 'crank'), feet = tagged(stage, 'pedal'), dash = tagged(stage, 'dash');
      let push = 0, holding = false, leg = 0, legs = 0, roll = 0, speed = 0, gone = 0, told = 0, tick = 0;
      crank.forEach(b => stage.hinge(b, bb)); stage.hinge(tagged(stage, 'cog')[0], hub);
      const tell = () => { say.textContent = gone < 5280 ? `You: ${num(gone)} feet. Me: about 6,200 miles.` : `You: ${(gone / 5280).toFixed(1)} miles. Me: about 6,200.`; };
      const show = () => {
        for (const b of wheels) { b.q = quat([0, 0, 1], -roll * 360 % 360); stage.write(b); }
        const q = quat([0, 0, 1], -leg * 360 % 360), a = -leg * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
        for (const b of crank) { b.q = q; stage.write(b); }
        for (const b of feet) { const m = stage.set.info[b.i].mid, x = m[0] - bb[0], y = m[1] - bb[1]; b.o = [c * x - s * y - x, s * x + c * y - y, 0]; stage.write(b); }
        const d = roll * 6.5 * Math.PI % 4;
        dash.forEach((b, i) => { let x = -d, k = 1; if (!i) { k = d < 2 ? 1 - smooth(d / 2) : smooth(d / 2 - 1); if (d >= 2) x += 20; } b.o = [x, 0, 0]; b.s = Math.max(0.001, k); stage.write(b); });
      };
      const go = () => { push = performance.now() + 420; say.setAttribute('aria-live', 'off'); if (still.matches) { leg += 0.25; roll += 0.475; gone += 3.3; show(); tell(); } stage.ask(); };
      stage.tickers.add((t, dt) => {
        if (still.matches) return false; const s = dt / 1000, on = holding || t < push;
        legs += ((on ? 0.95 : 0) - legs) * (1 - Math.exp(-dt / (on ? 380 : 110))); speed = Math.max(legs * 1.9, speed * Math.exp(-dt / 2600) - 0.02 * s); if (speed < 0.02) speed = 0; if (legs < 0.01) legs = 0;
        leg += legs * s; roll += speed * s; gone += speed * s * 6.9; if (speed) show();
        if (speed && t - told > 140) { told = t; tell(); }
        if (speed && !legs && roll - tick > 0.045) { tick = roll; Sound.click(0.05, 0.14); } else if (legs) tick = roll;
        return on || speed > 0;
      });
      const b = button('Pedal', go); b.addEventListener('pointerdown', () => { holding = true; go(); }); for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => { holding = false; }); tools.append(b);
      stage.toy = { tap: go };
      return () => { for (const b of [...wheels, ...crank, ...feet, ...dash]) { b.q = [0, 0, 0, 1]; b.o = [0, 0, 0]; b.s = 1; stage.write(b); } };
    }
  };

  /* ---------- 2: the pizza. Eat it ---------- */
  Toys.pizza = {
    hello: 'You can also just eat it.', done: 'Dinner. Tap a slice.',
    play(stage, { tools, say, button }) {
      const slices = Array.from({ length: 8 }, (_, i) => tagged(stage, 'slice' + i)); let left = 8, busy = false;
      const more = button('Order another', () => {
        if (busy) return; busy = true; left = 8; more.remove(); let k = 0, end = 0; eat.disabled = false;
        for (const b of stage.B) { const r = stage.at(b, stage.N); if (r.on && !b.s || b.tag === 'server') { stage.hinge(b, stage.set.info[b.i].mid); if (still.matches) { b.o = r.o; b.s = 1; b.q = [0, 0, 0, 1]; stage.write(b); } else if (b.tag !== 'server') end = Math.max(end, stage.drop(b, stage.N, k++ * 22, 9)); else { b.o = r.o; stage.write(b); } } }
        say.textContent = 'Same again.'; setTimeout(() => { busy = false; for (const b of stage.B) stage.write(b, false); stage.ask(); }, end + 200); stage.ask();
      });
      function take(i) {
        const s = slices[i]; if (!s.length || !s[0].s || busy) return; left--; if (left === 7) tools.append(more);
        const c = [0, 1, 2].map(j => s.reduce((t, b) => t + stage.mid(b)[j], 0) / s.length), o = s.map(b => b.o.slice()), { D } = stage.r.basis();
        const bite = [[0, 1], [0.3, 1], [0.42, 0.74], [0.62, 0.74], [0.68, 0.45], [0.86, 0.45], [0.93, 0]]; let last = 1;
        s.forEach((b, k) => { stage.hinge(b, stage.set.info[b.i].mid.map((x, j) => c[j] - b.o[j])); const done = () => { b.s = 0; b.o = [0, 0, 0]; }; if (still.matches) { done(); stage.write(b); } else stage.tween(b, { dur: 1050, go: u => {
          const up = smooth(Math.min(1, u / 0.3)) * 2.6; for (let j = 0; j < 3; j++) b.o[j] = o[k][j] + D[j] * up * 0.8 + (j === 1 ? up * 0.5 : 0);
          let n = 0; while (n < bite.length - 2 && u > bite[n + 1][0]) n++; const [a, p] = bite[n], [e, q] = bite[n + 1]; b.s = p + (q - p) * Math.min(1, (u - a) / (e - a)); if (!k && q < p && last !== q) { last = q; Sound.click(6, 0.7); }
        }, end: done }); });
        if (i === 0) for (const b of stage.B) { if (b.tag === 'string') { b.s = 0; stage.write(b); } if (b.tag === 'server') { const y = b.o[1]; stage.tween(b, { wait: still.matches ? 0 : 300, dur: 260, go: u => { b.o[1] = y - 1.27 * u * u; }, end: () => { b.o[1] = y - 1.27; Sound.click(3); } }); } }
        say.textContent = left > 1 ? left + ' slices left.' : left ? 'One slice left. Go on.' : '“At any dinner I was at, there were no leftovers.”'; if (!left) eat.disabled = true; stage.ask();
      }
      const eat = button('Eat a slice', () => { const i = slices.findIndex(s => s.length && s[0].s === 1); if (i >= 0) take(i); }); tools.append(eat);
      const at = (x, y) => { const b = stage.pick(x, y, b => /^slice/.test(b.tag || '') && b.s === 1); return b ? +b.tag.slice(5) : -1; };
      stage.toy = { tap: (x, y) => { const i = at(x, y); if (i >= 0) take(i); }, hover: (x, y) => { stage.canvas.style.cursor = at(x, y) >= 0 ? 'pointer' : ''; } };
      return () => { for (const b of stage.B) { b.q = [0, 0, 0, 1]; } };
    }
  };

  /* ---------- 3: the surface code. Lamps are worked out here, the decoding is the real thing ---------- */
  Toys['surface-code'] = {
    hello: 'Drag across the yellow studs.', done: 'Working. Now drag across some yellow studs.',
    play(stage, { tools, say, button, script, el }) {
      const { checks, D } = stage.model, Q = D * D, flipped = new Uint8Array(Q), peg = Array.from({ length: Q }, (_, i) => stage.B.find(b => b.tag === 'qubit ' + i));
      const list = checks.map(c => ({ ...c, tile: stage.B.find(b => b.tag === `check ${c.x} ${c.y}`), lamp: stage.B.find(b => b.tag === `lamp ${c.x} ${c.y}`), q: [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => [c.x + a, c.y + b]).filter(([x, y]) => x > 0 && x < 2 * D && y > 0 && y < 2 * D).map(([x, y]) => (y - 1) / 2 * D + (x - 1) / 2) }));
      let session = null, secret = false, busy = false, alive = true, stroke = null, lit = 0;
      const ready = (async () => { try { await script('qec/engine.js'); await script('qec/sessions.js'); const eng = await (root.__qec = root.__qec || QEC.load('qec/stabilizer_qec.wasm')); if (alive) session = QECSessions.create(eng.rawExports, D); } catch (e) { console.warn('decoder did not load', e); } })();
      const lamps = () => { lit = 0; for (const c of list) { const on = c.type === 'Z' && c.q.reduce((s, q) => s ^ flipped[q], 0); if (on) lit++; if (c.on !== on) { c.on = on; stage.paint(c.lamp, on ? 'lamp' : null); stage.paint(c.tile, on ? 'yellow' : null); c.lamp.s = on ? 1.7 : 1; stage.write(c.lamp); if (on) flash(c.lamp, () => c.on ? 'lamp' : null); } } };
      const flash = (b, colour) => { if (!still.matches) stage.tween(b, { dur: 260, go: u => stage.paint(b, colour(), 0.9 * (1 - u)), end: () => stage.paint(b, colour()) }); };
      const colourOf = q => flipped[q] && !secret ? 'magenta' : null;
      function flip(q, colour) {
        flipped[q] ^= 1; stage.paint(peg[q], colour || colourOf(q)); if (!still.matches) { stage.tween(peg[q], { dur: 200, go: u => { peg[q].o[1] = 0.55 * Math.sin(u * Math.PI); }, end: () => { peg[q].o[1] = 0; } }); }
        Sound.click(0.4, 0.7); lamps(); stage.ask();
      }
      const n = () => flipped.reduce((a, b) => a + b, 0), lampsWord = k => k === 1 ? 'one lamp' : `${['no', 'one', 'two', 'three', 'four', 'five', 'six'][k] || k} lamps`;
      function tell() {
        const k = n(); if (secret) return; if (!k) { say.textContent = 'All good. Nobody has touched anything.'; return; }
        if (!lit) { const row = Array.from({ length: D }, (_, r) => r).reduce((s, r) => s ^ flipped[r * D], 0); say.textContent = row ? 'Edge to edge, and not one lamp. You broke it and it has no idea.' : 'No lamps, and no harm done. That pattern cancels itself out.'; return; }
        say.textContent = k === 1 ? `You flipped one. It can see ${lampsWord(lit)}, and has to guess the rest.` : `You flipped ${k}. All it sees is ${lampsWord(lit)}.`;
      }
      const reset = () => { flipped.fill(0); secret = false; if (session) session.clear(); for (const b of peg) stage.paint(b); lamps(); stage.ask(); };
      async function fix() {
        if (busy) return; if (!n()) { say.textContent = 'Nothing to fix. Break it first.'; return; } busy = true; set(); await ready; if (!alive) return;
        if (!session) { say.textContent = 'The decoder did not load. Try again in a minute.'; busy = false; set(); return; }
        session.clear(); flipped.forEach((f, q) => { if (f) session.toggle(q, 'X'); }); const r = session.decode(), bits = [...r.cx].map(Number), todo = bits.length === Q ? bits.flatMap((b, i) => b ? [i] : []) : bits;
        say.textContent = todo.length ? `The decoder flips ${todo.length === 1 ? 'one' : todo.length} back.` : 'The decoder does nothing.'; await nap(still.matches ? 0 : 350);
        for (const q of todo) { if (!alive) return; flip(q, 'green'); await nap(still.matches ? 0 : 170); }
        await nap(still.matches ? 0 : 500); if (!alive) return; say.textContent = r.logical ? 'Every lamp is off, and the answer is wrong. That’s the bad kind of quiet.' : 'Fixed. Nobody ever needs to know.';
        if (!r.logical) hop(stage, [...peg], { high: 0.5, dur: 320 }); await nap(1500); if (!alive) return; reset(); busy = false; set();
      }
      async function ray() {
        if (busy) return; busy = true; reset(); set(); const a = 1 + Math.floor(Math.random() * 5), b = 1 + Math.floor(Math.random() * 5), hit = new Set(), want = 2 + Math.floor(Math.random() * 3);
        do { hit.clear(); while (hit.size < want) hit.add((b + Math.floor(Math.random() * 3) - 1) * D + a + Math.floor(Math.random() * 3) - 1); secret = true; flipped.fill(0); hit.forEach(q => { flipped[q] = 1; }); } while (!list.some(c => c.type === 'Z' && c.q.reduce((s, q) => s ^ flipped[q], 0)));
        flipped.fill(0); if (!still.matches) { streak(stage.project([2 * a + 1, 1.8, 2 * b + 1])); await nap(170); } if (!alive) return; hit.forEach(q => { flipped[q] = 1; }); lamps(); Sound.click(7, 1.2); for (const c of list) if (Math.hypot(c.x - 2 * a - 1, c.y - 2 * b - 1) < 4 && !c.on) flash(c.tile, () => c.on ? 'yellow' : null);
        busy = false; set(); say.textContent = `Something got hit. ${lampsWord(lit).replace(/^./, m => m.toUpperCase())}, no other clues.`; stage.ask();
      }
      function streak([x, y]) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'arrow'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="M${x + 190} ${y - 720}L${x} ${y}" stroke="#17130F" stroke-width="11" stroke-linecap="round"/><path d="M${x + 190} ${y - 720}L${x} ${y}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`; stage.host.append(s); s.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', offset: 0.45 }, { clipPath: 'inset(0 0 0 0)', opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 420 }).onfinish = () => s.remove(); }
      const near = (x, y, r = 0.95) => { let best = -1, d = r * stage.eye.ppu; for (let q = 0; q < Q; q++) { const p = stage.project([q % D * 2 + 1, 1.8, Math.floor(q / D) * 2 + 1]), l = Math.hypot(p[0] - x, p[1] - y); if (l < d) { d = l; best = q; } } return best; };
      const touch = q => { if (q < 0 || busy || stroke.has(q)) return; if (secret) reset(); stroke.add(q); flip(q); tell(); };
      /* a drag keeps to one row or one column, whichever it sets off along, so a wobbly finger still makes a straight chain */
      let px = 0, py = 0, first = 0, line = null; const col = q => q % D, row = q => Math.floor(q / D);
      const along = (x, y) => { let best = -1, d = 1e9; for (const q of line) { const p = stage.project([col(q) * 2 + 1, 1.8, row(q) * 2 + 1]), l = Math.hypot(p[0] - x, p[1] - y); if (l < d) { d = l; best = q; } } return best; };
      const step = (x, y) => {
        if (line) return touch(along(x, y)); const q = near(x, y, 0.8); if (q < 0 || q === first) return;
        const flat = Math.abs(col(q) - col(first)) >= Math.abs(row(q) - row(first)); line = Array.from({ length: D }, (_, i) => flat ? row(first) * D + i : i * D + col(first)); touch(along(x, y));
      };
      stage.toy = {
        down(x, y) { const q = near(x, y); if (q < 0 || busy) return false; stroke = new Set(); px = x; py = y; first = q; line = null; touch(q); return true; },
        move(x, y) { const k = Math.ceil(Math.hypot(x - px, y - py) / 8); for (let i = 1; i <= k; i++) step(px + (x - px) * i / k, py + (y - py) * i / k); px = x; py = y; },
        hover(x, y) { stage.canvas.style.cursor = near(x, y) >= 0 ? 'pointer' : ''; }
      };
      const fixB = button('Fix it', fix), rayB = button('Cosmic ray', ray), set = () => { fixB.disabled = rayB.disabled = busy; }; tools.append(fixB, rayB);
      const grip = el('div', 'grip'); stage.room.append(grip); stage.pointer(grip);     // a finger on the board is not trying to scroll
      return () => { alive = false; grip.remove(); stage.canvas.style.cursor = ''; if (session) session.free(); session = null; for (const b of peg) b.o[1] = 0; for (const c of list) c.lamp.s = 1; };
    }
  };

  /* ---------- 4: the fridge. It says not to ---------- */
  Toys.thesis = {
    hello: 'Don’t press the red button.', done: 'There. Now leave the red button alone.',
    play(stage, { tools, say, button }) {
      let busy = false, times = 0, alive = true; const red = tagged(stage, 'button')[0], loose = stage.B.filter(b => b.step >= 5);
      async function press() {
        if (busy) return; busy = true; b.disabled = true; times++;
        if (still.matches) { loose.forEach(b => { b.s = 0; stage.write(b); }); stage.ask(); say.textContent = 'You pressed it.'; await nap(1200); if (!alive) return; loose.forEach(b => { b.s = 1; stage.write(b); }); stage.ask(); say.textContent = 'Everyone presses it.'; busy = false; b.disabled = false; return; }
        stage.tween(red, { dur: 260, go: u => { red.o[1] = -0.3 * Math.sin(u * Math.PI); }, end: () => { red.o[1] = 0; } }); Sound.click(1.5); await nap(480); if (!alive) return;
        say.textContent = pickOne(['Oh.', 'Hm.', 'Ah.']); loose.forEach(b => {
          const f = stage.set.info[b.i], late = (11 - b.step) * 95 + Math.random() * 60, g = 46, y0 = f.lo[1], h = Math.max(0.05, y0), t1 = Math.sqrt(2 * h / g), side = [Math.random() - 0.5, Math.random() - 0.5], ax = [Math.random() - 0.5, 0.2, Math.random() - 0.5], w = (Math.random() - 0.5) * 420, flat = f.hi[1] - f.lo[1] > 1.4 && f.hi[0] - f.lo[0] < 1.6; let hit = false;
          stage.tween(b, { wait: late, dur: t1 * 1000 + 620, go: (u, ms) => {
            const t = ms / 1000; if (t < t1) { b.o = [side[0] * t * 2, -0.5 * g * t * t, side[1] * t * 2]; return; }
            if (!hit) { hit = true; Sound.click(b.vol, 0.7); } const s = t - t1, v = Math.min(13, Math.sqrt(2 * g * h) * 0.36); b.o = [side[0] * (t1 * 2 + s * 15), Math.max(-h, -h + v * s - 0.5 * g * s * s), side[1] * (t1 * 2 + s * 15)]; b.q = quat(flat ? [side[1], 0, -side[0]] : ax, flat ? Math.min(88, s * 260) : w * Math.min(s, 2 * v / g)); }, end() {} });
        });
        await nap(1900); if (!alive) return; say.textContent = 'You pressed it.'; await nap(900); if (!alive) return; let end = 0;
        [...loose].sort((a, c) => a.step - c.step).forEach((b, i) => { const o = b.o.slice(), q = b.q; stage.tween(b, { wait: i * 16, dur: 380, go: u => { const k = 1 - smooth(u); b.o = o.map(x => x * k); b.o[1] += Math.sin(u * Math.PI) * 0.8; const m = [q[0] * k, q[1] * k, q[2] * k, 1 - (1 - q[3]) * k], l = Math.hypot(...m); b.q = m.map(x => x / l); }, end: () => { b.o = [0, 0, 0]; b.q = [0, 0, 0, 1]; Sound.click(b.vol, 0.5); } }); end = i * 16 + 400; });
        await nap(end); if (!alive) return; say.textContent = times > 1 ? 'And again.' : 'Everyone presses it.'; busy = false; b.disabled = false;
      }
      const b = button('Press it anyway', press); tools.append(b);
      const on = (x, y) => { const p = stage.project(stage.mid(red)); return Math.hypot(p[0] - x, p[1] - y) < Math.max(24, stage.eye.ppu); };
      stage.toy = { tap: (x, y) => { if (on(x, y)) press(); }, hover: (x, y) => { stage.canvas.style.cursor = on(x, y) ? 'pointer' : ''; } };
      return () => { alive = false; stage.canvas.style.cursor = ''; };
    }
  };

  /* ---------- 5: the factory. Flick the duds off before they reach the crate ---------- */
  Toys.factory = {
    hello: 'The line works, too.', done: 'Ready. Start the line.',
    play(stage, { tools, say, button }) {
      const { belt } = stage.model, items = [0, 1, 2, 3, 4].map(i => { const b = tagged(stage, 'magic ' + i)[0]; return { b, x: stage.set.info[b.i].lo[0], home: stage.set.info[b.i].lo[0], dud: false, state: 'belt', t: 0 }; }), crate = tagged(stage, 'made'), smoke = tagged(stage, 'smoke');
      let on = false, streak = 0, best = 0, next = 0, made = 0, clock = 0, flickB = null; const GAP = (belt.x1 - belt.x0) / 5;
      const put = it => { const b = it.b; b.o = [it.x - it.home, 0, 0]; b.q = it.dud && on ? quat([0, 1, 0], 14 * Math.sin(clock / 90 + it.home)) : [0, 0, 0, 1]; b.s = 1; stage.write(b); };
      const fresh = it => { it.dud = made > 1 && Math.random() < 0.36; made++; it.state = 'belt'; stage.paint(it.b, it.dud ? 'lime' : null); };
      function land(it) {
        const c = crate[next++ % crate.length]; stage.paint(c, it.dud ? 'lime' : null, 0); hop(stage, [c], { high: 0.5, dur: 240 }); Sound.click(1);
        if (it.dud) { say.textContent = streak ? `A dud got in after ${streak}. Back to zero.` : 'A dud got in. The green ones are duds.'; streak = 0; }
        else { streak++; best = Math.max(best, streak); say.textContent = streak === 12 ? 'Twelve good ones in a row. You’re hired.' : streak === 1 ? 'One good one in the crate. Flick the green ones off.' : `${streak} good ones in a row.`; }
      }
      const leave = it => { it.state = 'fall'; it.t = 0; }, flick = it => { if (it.state !== 'belt' || it.x < belt.x0 + 0.7) return; it.state = 'flick'; it.t = 0; Sound.click(0.6); if (!it.dud) say.textContent = 'That was a good one.'; else say.textContent = pickOne(['Gone.', 'Good eye.', 'Nobody will miss it.']); if (still.matches) { it.x = Math.min(...items.map(i => i.x)) - GAP; fresh(it); if (it.x < belt.x0) it.x = belt.x0; put(it); stage.ask(); } };
      stage.tickers.add((t, dt) => {
        if (!on || still.matches) return false; clock += dt; const s = dt / 1000, v = 2.1 + Math.min(1.7, best * 0.09);
        for (const it of items) {
          if (it.state === 'belt') { it.x += v * s; if (it.x > belt.x1 - 0.35) leave(it); else { put(it); if (it.x < belt.x0 + 0.45) { it.b.s = 0; stage.write(it.b); } } }
          else { it.t += s; const T = it.t, b = it.b;
            if (it.state === 'fall') { b.o = [it.x - it.home + 3.4 * T, 1.4 * T - 17 * T * T, 0.3 * T]; b.q = quat([0, 0, 1], -300 * T); b.s = 1; if (T > 0.36) { land(it); it.state = 'wait'; b.s = 0; } }
            else if (it.state === 'flick') { b.o = [it.x - it.home + 2 * T, 15 * T - 26 * T * T, 13 * T]; b.q = quat([1, 0.3, 0.2], 620 * T); b.s = Math.max(0, 1 - Math.max(0, T - 0.45) * 3); if (T > 0.78) { it.state = 'wait'; b.s = 0; } }
            else { const last = Math.min(...items.filter(i => i !== it && i.state === 'belt').map(i => i.x), 99); if (last > belt.x0 + GAP) { it.x = belt.x0; fresh(it); } }
            stage.write(b); }
        }
        smoke.forEach((b, i) => { const u = (clock / 3600 + i / 3) % 1, m = stage.set.info[b.i].mid, to = [14 + 4.6 * u, 12.7 + 4.4 * Math.sqrt(u), 3 - 0.4 * u]; b.o = to.map((x, j) => x - m[j]); b.s = (u < 0.75 ? 0.35 + u : 1.1 * (1 - (u - 0.75) * 4)) * [1.5, 1.15, 0.95][i]; stage.write(b); });
        return true;
      });
      const home = () => { smoke.forEach(b => { b.o = [0, 0, 0]; b.s = 1; stage.write(b); }); };
      const start = button('Start the line', () => {
        if (still.matches) { for (const it of [...items].sort((a, b) => b.x - a.x)) { it.x += GAP; if (it.x > belt.x1 - 0.35) { land(it); it.x -= GAP * 5; if (it.x < belt.x0 + 0.7) it.x = belt.x0 + 0.7; fresh(it); } put(it); } stage.ask(); start.textContent = 'Move it along'; }
        else { on = !on; start.textContent = on ? 'Stop the line' : 'Start the line'; if (on) say.textContent = 'Green ones are duds. Flick them off before the crate.'; }
        if (!flickB) tools.append(flickB = button('Flick the front one', () => { const f = items.filter(i => i.state === 'belt').sort((a, b) => b.x - a.x)[0]; if (f) flick(f); })); stage.ask();
      });
      tools.append(start);
      const at = (x, y) => { let best = null, d = Math.max(30, stage.eye.ppu * 1.3); for (const it of items) if (it.state === 'belt') { const p = stage.project(stage.mid(it.b)), l = Math.hypot(p[0] - x, p[1] - y); if (l < d) { d = l; best = it; } } return best; };
      stage.toy = { down(x, y) { const it = on && at(x, y); if (!it) return false; flick(it); return true; }, hover: (x, y) => { stage.canvas.style.cursor = on && at(x, y) ? 'pointer' : ''; }, tap: (x, y) => { if (!on && at(x, y)) start.click(); } };
      return () => { on = false; home(); stage.canvas.style.cursor = ''; };
    }
  };

  /* ---------- 6: the star. How many pegs, and what to count in ---------- */
  Toys.paper = {
    hello: 'Or restring it.', done: 'Pick a number of pegs, then what to count in.',
    play(stage, { tools, say, button, el }) {
      const M = stage.model, SIZES = [5, 7, 11, 12, 13], words = ['', 'ones', 'twos', 'threes', 'fours', 'fives', 'sixes', 'sevens', 'eights', 'nines', 'tens', 'elevens', 'twelves']; let p = 11, step = 4;
      const n = el('span', 'n', String(step)); n.setAttribute('aria-hidden', 'true');
      function string() {
        const round = []; let at = 0; do { round.push(at); at = (at + step) % p; } while (at !== 0);
        const bricks = [...M.base(), ...M.top(), ...Array.from({ length: p }, (_, i) => M.peg(i, p)), ...Array.from({ length: p }, (_, i) => M.number(i, p)), ...round.map((_, k) => M.string(k, p, step))], first = bricks.length - round.length;
        stage.swap(bricks); stage.B.forEach(b => stage.write(b)); n.textContent = step;
        if (!still.matches) stage.B.slice(first).forEach((b, k) => { b.s = 0; stage.write(b, true); stage.tween(b, { wait: 80 + k * 75, dur: 330, go: u => { b.s = 1; b.o[1] = 0.5 * (1 - u) * (1 - u); }, end: () => { b.o[1] = 0; stage.write(b, false); } }); setTimeout(() => Sound.click(0.3, 0.35), 80 + k * 75); });
        say.textContent = `In ${words[step]}: ${round.join(', ')}${round.length < p ? `, and back to 0. Twelve isn’t prime.` : '.'}`; stage.ask();
      }
      const set = (q, s) => { p = q; step = Math.max(1, Math.min(p - 1, s)); less.disabled = step <= 1; more.disabled = step >= p - 1; pegs.forEach(b => b.setAttribute('aria-pressed', +b.textContent === p)); string(); };
      const less = button('−', () => set(p, step - 1)), more = button('+', () => set(p, step + 1)); less.setAttribute('aria-label', 'Count in one fewer'); more.setAttribute('aria-label', 'Count in one more');
      const row = el('span', 'row'), row2 = el('span', 'row'), pegs = SIZES.map(k => { const b = button(String(k), () => set(k, step)); b.setAttribute('aria-label', k + ' pegs'); b.setAttribute('aria-pressed', k === p); return b; });
      row.append(el('span', 'lab', 'Pegs'), ...pegs); row2.append(el('span', 'lab', 'Count in'), less, n, more); tools.append(row, row2);
    }
  };

  /* ---------- 7: the duck. It does one thing ---------- */
  Toys.duck = {
    hello: 'Tap it.', done: 'It does one thing. Tap it.',
    play(stage, { tools, say, button }) {
      const duck = tagged(stage, 'duck'), rings = stage.B.filter(b => b.step === 2 && /custom/.test(stage.set.info[b.i].name)), mid = [7.4, 2.6, 6.5]; let n = 0, busy = false;
      const LINES = ['Quack.', 'Quack.', 'Quack, again.', 'That’s the one thing.', 'Quack.', 'It could do this all day.', 'Oh. Two things.'];
      function quack() {
        if (busy) return; const big = n % 7 === 6; say.textContent = LINES[n % 7]; n++; Sound.quack(); if (still.matches) return; busy = true;
        hop(stage, duck, { high: big ? 6.5 : 1.9, dur: big ? 900 : 430, about: mid, lean: big ? u => 360 * smooth(u) : 9, land() { busy = false; Sound.click(12, 0.8); rings.forEach((b, i) => { stage.hinge(b, [7.4, 1, 6.5]); stage.tween(b, { wait: i * 60, dur: 420, go: u => { b.s = 1 + 0.12 * Math.sin(u * Math.PI); }, end: () => { b.s = 1; } }); }); } });
      }
      tools.append(button('Quack', quack));
      stage.toy = { tap: (x, y) => { if (stage.pick(x, y, b => b.tag === 'duck')) quack(); }, hover: (x, y) => { stage.canvas.style.cursor = stage.pick(x, y, b => b.tag === 'duck') ? 'pointer' : ''; } };
      return () => { stage.canvas.style.cursor = ''; };
    }
  };

  /* ---------- the plinths: tap one, hear about it ---------- */
  Toys['previous-builds'] = {
    hello: 'Tap a step.', done: 'Tap a step to see what it was.',
    play(stage, { say, tools, button }) {
      const at = (x, y) => { const b = stage.pick(x, y, b => /^(job|plinth) /.test(b.tag || '')); return b ? +b.tag.split(' ')[1] : -1; };
      const tell = i => { up = i; if (!stage.tw.length) hop(stage, tagged(stage, 'job ' + i), { high: 1.1, dur: 380, land: () => Sound.click(4) }); say.textContent = stage.model.steps[i + 1].say; };
      let up = -1; const top = new Set(stage.B.map(b => b.tag).filter(t => /^job /.test(t || ''))).size;
      tools.append(button('Go up a step', () => tell((up + 1) % top)));
      stage.toy = { tap(x, y) { const i = at(x, y); if (i >= 0) tell(i); }, hover: (x, y) => { stage.canvas.style.cursor = at(x, y) >= 0 ? 'pointer' : ''; } };
      return () => { stage.canvas.style.cursor = ''; };
    }
  };

  root.Toys = Toys;
})(window);
