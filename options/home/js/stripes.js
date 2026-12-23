/* stripes.js
   You against the network. The pictures come from the generator the thesis demo was trained on, so they are synthetic
   and the right answer is known. The two small networks (csm/) are only fetched when you get near this section. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const game = $('game'), canvas = $('map'); if (!game) return;
  const ctx = canvas.getContext('2d'), answers = $('answers'), verdict = $('verdict'), next = $('next-map'), ask = $('ask');
  const buttons = Array.from(answers.querySelectorAll('button')), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const WORD = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'], word = k => WORD[k] || String(k), Word = k => word(k)[0].toUpperCase() + word(k).slice(1);
  let csm = Promise.resolve(null), awake = false, gen = null, rng = null, round = 0, map = null, reading = null, done = true, anim = 0, patience = 7000;
  const score = { you: 0, net: 0, old: 0 };

  /* ---------- colouring a picture ---------- */
  // Value 0 to 1 goes white, blush, tomato, ink. Nothing much happening is blush, so the picture is a square of cloth.
  const RAMP = (stops => { const t = new Uint8Array(256 * 3); for (let i = 0; i < 256; i++) { const v = i / 255; let k = 0; while (k < stops.length - 2 && v > stops[k + 1][0]) k++; const [a, A] = stops[k], [b, B] = stops[k + 1], f = Math.min(1, Math.max(0, (v - a) / (b - a))); for (let j = 0; j < 3; j++) t[i * 3 + j] = A[j] + (B[j] - A[j]) * f; } return t; })(
    [[0, [255, 236, 239]], [0.16, [255, 213, 220]], [0.3, [255, 190, 196]], [0.6, [255, 75, 43]], [1, [28, 16, 36]]]);
  const small = document.createElement('canvas'); small.width = small.height = 128;
  function paint(m) {
    const c = small.getContext('2d'), im = c.createImageData(128, 128), sorted = Float32Array.from(m.img).sort(), lo = sorted[Math.floor(sorted.length * 0.02)], hi = sorted[Math.floor(sorted.length * 0.995)];
    for (let i = 0; i < m.img.length; i++) { const v = Math.round(255 * Math.min(1, Math.max(0, (m.img[i] - lo) / (hi - lo || 1)))); im.data[i * 4] = RAMP[v * 3]; im.data[i * 4 + 1] = RAMP[v * 3 + 1]; im.data[i * 4 + 2] = RAMP[v * 3 + 2]; im.data[i * 4 + 3] = 255; }
    c.putImageData(im, 0, 0); picture();
  }
  function picture() { ctx.imageSmoothingEnabled = false; ctx.drawImage(small, 0, 0, 512, 512); }
  // The network's lines, drawn from the bottom of the picture up.
  function drawLines(lines) {
    const t0 = performance.now(), dur = reduced.matches ? 1 : 420, lag = reduced.matches ? 0 : 110; cancelAnimationFrame(anim); ctx.lineCap = 'round';
    (function step(T) {
      picture(); let more = false;
      for (const [colour, w] of [['#ffffff', 15], ['#1f35ff', 8]]) lines.forEach((l, i) => {
        const p = Math.min(1, Math.max(0, (T - t0 - i * lag) / dur)); if (p < 1) more = true; if (p <= 0) return;
        ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(l.xs * 4 + 2, l.ys * 4 + 2); ctx.lineTo((l.xs + (l.xe - l.xs) * p) * 4 + 2, (l.ys + (l.ye - l.ys) * p) * 4 + 2); ctx.stroke();
      });
      if (more) anim = requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- a round ---------- */
  // Two readable pictures to warm up, then a bad one, then whatever comes.
  function deal() {
    const kind = round < 2 ? 'clean' : round === 2 ? (rng.random() < 0.5 ? 'unstable' : 'unclear') : rng.choiceP(['clean', 'degraded', 'unstable', 'unclear'], [0.62, 0.16, 0.12, 0.1]);
    let m; do { m = gen.generate(rng, kind); } while (round < 2 && (m.label.n < 2 || m.label.n > 5) || kind === 'unstable' && m.label.n < 2);
    return m;
  }
  function newRound() {
    cancelAnimationFrame(anim); map = deal(); round++; done = false; paint(map);
    ask.textContent = 'How many stripes?'; verdict.textContent = round === 1 ? 'You against the network. It gets the same picture you do.' : awake ? 'The network has its answer. Yours?' : 'Here’s another one.';
    buttons.forEach(b => { b.disabled = false; b.classList.remove('picked'); b.removeAttribute('aria-pressed'); }); next.classList.add('off'); game.classList.remove('done');
    canvas.setAttribute('aria-label', 'A grainy synthetic picture with some faint, nearly vertical stripes');
    const m = map; reading = csm.then(c => c && Promise.all([c.screen(m), c.count(m)])).catch(() => null);
  }
  async function answer(b) {
    if (done) return; done = true;
    buttons.forEach(o => { o.disabled = true; }); b.classList.add('picked'); b.setAttribute('aria-pressed', 'true');
    const pass = b.hasAttribute('data-reject'), mine = pass ? -1 : +b.textContent, bad = map.label.unstable || map.label.unclear, truth = bad ? -1 : map.label.n;
    // The two networks may still be on their way. Say so, and after a while go on without them.
    const slow = setTimeout(() => { verdict.textContent = 'You were faster. The network is still downloading.'; }, 350);
    const r = await Promise.race([reading, new Promise(ok => setTimeout(ok, patience, null))]); clearTimeout(slow); if (!r) patience = 2500;
    const refuses = r && r[0].clean < 0.5, theirs = r ? (refuses ? -1 : r[1].n) : null, old = r ? r[1].classical : null;
    const me = mine === truth, it = theirs === truth;
    if (me) score.you++; if (it) score.net++; if (old === truth) score.old++;
    $('score-you').textContent = score.you; $('score-net').textContent = r ? score.net : '–'; $('score-old').textContent = r ? score.old : '–';
    if (r && !refuses) drawLines(r[1].lines);
    const said = theirs === -1 ? 'refused to count' : `counted ${word(theirs)}`;
    let title, text;
    if (bad) {
      const why = map.label.unstable ? 'A charge jumped partway through the scan, so from there down every stripe has shifted.' : 'It’s too much of a mess for a count to mean anything.';
      title = me ? 'Good call.' : 'Trick question.'; text = why;
      if (r) text += it ? (me ? ' The network wouldn’t touch it either.' : ' The network refused to answer.') + (old >= 0 ? ` The old line counter said ${word(old)} with a straight face.` : '') : ` The network fell for it and counted ${word(theirs)}.`;
    } else {
      title = `${Word(truth)}.`;
      if (truth === 0) title = 'None at all.';
      text = !r ? (me ? 'You got it.' : `You said ${pass ? 'it can’t be read' : word(mine)}.`)
        : me && it ? 'You both got it.'
        : me ? `You got it. The network ${said}. That doesn’t happen often.`
        : it ? `The network got it. You ${pass ? 'gave up on it' : 'said ' + word(mine)}.`
        : `You ${pass ? 'gave up on it' : 'said ' + word(mine)} and the network ${said}. Nobody comes out of this well.`;
      if (r && old !== truth && it) text += ` The old line counter said ${word(old)}.`;
    }
    ask.textContent = title; verdict.textContent = text; next.classList.remove('off'); game.classList.add('done');
    if (document.activeElement === document.body || answers.contains(document.activeElement)) next.focus({ preventScroll: true });
  }
  answers.addEventListener('click', e => { const b = e.target.closest('button'); if (b) answer(b); });
  next.addEventListener('click', () => {
    newRound(); buttons[0].focus({ preventScroll: true });
    // Back to the top of the picture, with the numbers clear of the menu button if the window allows it.
    const top = canvas.getBoundingClientRect().top, low = buttons.filter(b => !b.hasAttribute('data-reject')).pop().getBoundingClientRect().bottom;
    if (top < 0) window.scrollTo({ top: scrollY + top - Math.max(8, Math.min(40, innerHeight - 88 - (low - top))), behavior: reduced.matches ? 'auto' : 'smooth' });
  });

  /* ---------- fetched on the way here ---------- */
  buttons.forEach(b => { b.disabled = true; });
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  let begun = false;
  async function begin() {
    if (begun) return; begun = true;
    try {
      await script('csm/csm-gen.js'); gen = window.CSMGen; rng = gen.makeRng((Date.now() & 0xffffff) ^ 0x1ce);
    } catch (_) { game.hidden = true; return; }
    // The first picture doesn't wait for the networks, which are a good megabyte.
    csm = Promise.all([script('csm/csm-decode.js'), script('csm/csm-client.js')]).then(() => window.CSM.create('csm/')).then(c => { awake = true; return c; }).catch(() => null);
    newRound();
  }
  if ('IntersectionObserver' in window) new IntersectionObserver((en, ob) => { if (en.some(x => x.isIntersecting)) { ob.disconnect(); begin(); } }, { rootMargin: '900px 0px' }).observe(canvas); else begin();
})();
