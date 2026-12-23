/* toys.js: the two toys that are part of the words, so they exist in every year.
   1. Break some qubits: Jasper's own decoder, compiled to WebAssembly (qec/), behind plain HTML buttons.
   2. Make zero out of ones: the trick in the paper, as six radio buttons. */
'use strict';
(() => {
  /* ---------------------------------------------------------------- break some qubits */
  const box = document.getElementById('patch-grid'), say = document.getElementById('patch-status'), D = 5, SPAN = 2 * D;
  const fix = document.getElementById('patch-fix'), clear = document.getElementById('patch-clear');
  /* The rotated surface code: qubits at odd coordinates, checks between them, in two kinds like a chessboard.
     A broken qubit only disturbs one kind; the other kind (class "idle") watches for a mistake you can't make here. */
  const qubits = [], checks = {}, broken = new Uint8Array(D * D); let session = null, loading = null, busy = false;
  for (let r = 0; r < D; r++) for (let c = 0; c < D; c++) qubits.push({ x: 2 * c + 1, y: 2 * r + 1 });
  const at = p => `left:${p.x / SPAN * 100}%;top:${p.y / SPAN * 100}%`;
  const buttons = qubits.map((q, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'q'; b.style.cssText = at(q);
    b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `Qubit row ${Math.floor(i / D) + 1}, column ${i % D + 1}`);
    b.addEventListener('click', () => flip(i)); return b;
  });

  function load() {
    if (loading) return loading;
    const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
    return loading = (async () => {
      await script('qec/engine.js'); await script('qec/sessions.js');
      const engine = await QEC.load('qec/stabilizer_qec.wasm');
      session = QECSessions.create(engine.rawExports, D);
      lights();
    })().catch(() => { say.textContent = 'The decoder didn’t load, so nothing can be fixed today. Sorry.'; });
  }
  /* Which light belongs to which check in the engine: same coordinates. */
  const lights = () => { const syn = session.syndrome(); let n = 0; session.stabs.forEach((s, i) => { if (s.type !== 'Z') return; checks[s.x + ',' + s.y].classList.toggle('on', !!syn[i]); n += syn[i]; }); return n; };
  const count = () => broken.reduce((a, b) => a + b, 0);
  function paint(i) { buttons[i].setAttribute('aria-pressed', !!broken[i]); buttons[i].classList.toggle('bad', !!broken[i]); }
  function report() {
    const b = count(), n = lights();
    say.textContent = !b ? 'Nothing is broken.' : `${b} broken, ${n} ${n === 1 ? 'light' : 'lights'} on.` + (n ? '' : ' The checks see nothing at all.');
  }
  async function flip(i) {
    await load(); if (!session || busy) return;
    box.classList.remove('won', 'lost'); buttons.forEach(b => b.classList.remove('guess'));
    session.toggle(i, 'X'); broken[i] ^= 1; paint(i); report();
  }
  fix.addEventListener('click', async () => {
    await load(); if (!session || busy) return;
    if (!count()) { say.textContent = 'Nothing is broken. Break something first.'; return; }
    busy = true; const r = session.decode(), n = r.cx.reduce((a, b) => a + b, 0);
    r.cx.forEach((v, i) => buttons[i].classList.toggle('guess', !!v));
    say.textContent = n ? `The decoder thinks you broke ${n === 1 ? 'this one' : 'these ' + n}.` : 'No lights, so the decoder thinks everything is fine.';
    setTimeout(() => {
      const lost = !!r.logical; broken.fill(0); session.clear(); buttons.forEach((b, i) => paint(i)); lights();
      box.classList.add(lost ? 'lost' : 'won'); busy = false;
      say.textContent = lost ? 'It guessed wrong. All the checks are quiet, so it thinks it got it right.' : 'Fixed. Good as new.';
    }, 1100);
  });
  clear.addEventListener('click', () => {
    if (busy) return; broken.fill(0); if (session) { session.clear(); lights(); } buttons.forEach((b, i) => { paint(i); b.classList.remove('guess'); });
    box.classList.remove('won', 'lost'); say.textContent = 'Nothing is broken yet.';
  });
  for (let y = 0; y <= SPAN; y += 2) for (let x = 0; x <= SPAN; x += 2) {
    const watches = (x + y) % 4 === 0, inner = x > 0 && x < SPAN && y > 0 && y < SPAN;
    if (!inner && !(watches ? (y === 0 || y === SPAN) && x > 0 && x < SPAN : (x === 0 || x === SPAN) && y > 0 && y < SPAN)) continue;
    const e = document.createElement('span'); e.className = 'check' + (watches ? '' : ' idle') + (x === 0 ? ' west' : x === SPAN ? ' east' : '') + (y === 0 ? ' north' : y === SPAN ? ' south' : '');
    e.style.cssText = at({ x, y }); if (watches) checks[x + ',' + y] = e; box.append(e);
  }
  if (box) {
    box.append(...buttons);
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '500px' }); io.observe(box); } else load();
  }

  /* ---------------------------------------------------------------- make zero out of ones */
  const form = document.getElementById('zero'), out = document.getElementById('zero-out');
  const squares = { 3: [1, 1, 1], 5: [1, 2], 7: [1, 2, 3], 11: [1, 1, 3], 13: [2, 3], 101: [1, 10] };
  const SUP = '²';
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('change', () => {
    const p = +new FormData(form).get('p'), s = squares[p], sum = s.reduce((a, b) => a + b * b, 0);
    const line = s.map(x => x + SUP).join(' + ') + ' = ' + sum + (sum === p ? '' : ` = ${sum / p} × ${p}`);
    out.textContent = `Adding ones: ${p} copies. With stretching: ${line.replace(/ /g, '\u00a0')}, so ${s.length} copies.` + (p === 3 ? ' (A draw. It gets better.)' : p === 101 ? ' (There it is.)' : '');
  });
})();
