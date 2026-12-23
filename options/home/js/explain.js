/* explain.js
   The small patch under "What was that up there?". Five knots by five, a real button on every knot. You break it,
   the decoder mends it, then you get to be the decoder. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const box = $('patch'), canvas = $('patch-canvas'), steps = $('steps');
  if (!box || !window.Blanket || !window.decoder) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), still = () => reduced.matches;
  const D = 5, TAU = Math.PI * 2;

  let mode = 'break', eng = null, last = null, secret = new Uint8Array(D * D), guess = new Uint8Array(D * D), showing = false, solvedAt = 0, timer = 0;
  const cloth = Blanket.create(canvas, { still, hidden: () => mode === 'guess', after: marks });

  /* ---------- the tabs ---------- */
  const GUESS = $('guess-text').innerHTML;
  const say = document.createElement('p'); say.className = 'patch-say'; say.setAttribute('aria-live', 'polite');
  const tabs = document.createElement('div'); tabs.className = 'tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Three steps');
  const list = [['break', 'Break it', 'step-break'], ['mend', 'Mend it', 'step-mend'], ['guess', 'Your turn', 'step-guess']].map(([key, name, id]) => {
    const b = document.createElement('button'), panel = $(id);
    b.type = 'button'; b.className = 'tab'; b.textContent = name; b.id = 'tab-' + key;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', id); panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', b.id);
    b.addEventListener('click', () => Blanket.onView(box, null, () => go(key))); tabs.appendChild(b);
    return { key, b, panel };
  });
  tabs.addEventListener('keydown', e => {
    const i = list.findIndex(t => t.b === document.activeElement), to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1 }[e.key];
    if (to === undefined) return; e.preventDefault(); const t = list[(to + 3) % 3]; t.b.focus(); go(t.key);
  });
  steps.prepend(say, tabs); steps.classList.add('live');
  function tab(key) { list.forEach(t => { const on = t.key === key; t.b.setAttribute('aria-selected', String(on)); t.b.tabIndex = on ? 0 : -1; t.panel.classList.toggle('now', on); }); }
  const tell = s => { if (say.textContent !== s) say.textContent = s; };
  // When the patch changes colours, the words for the two kinds of tile change with it.
  let turned = false;
  function flip(now) { cloth.swap(now); turned = !turned; $('kind-one').textContent = turned ? 'pink' : 'red'; $('kind-two').textContent = turned ? 'red' : 'pink'; }

  /* ---------- a button on every knot ---------- */
  const buttons = Array.from({ length: D * D }, (_, q) => {
    const b = document.createElement('button'); b.type = 'button'; b.tabIndex = q === 12 ? 0 : -1;
    b.setAttribute('aria-label', `Knot in row ${Math.floor(q / D) + 1}, column ${q % D + 1}`); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => tap(q));
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') cloth.hover = q; });
    b.addEventListener('pointerleave', () => { cloth.hover = null; });
    b.addEventListener('focus', () => buttons.forEach((o, k) => { o.tabIndex = k === q ? 0 : -1; }));
    b.addEventListener('keydown', e => {
      const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!s) return; e.preventDefault();
      const c = Math.min(D - 1, Math.max(0, q % D + s[0])), r = Math.min(D - 1, Math.max(0, Math.floor(q / D) + s[1])); buttons[r * D + c].focus();
    });
    box.appendChild(b); return b;
  });
  function lay() {
    const W = box.clientWidth, t = W / D;
    cloth.size(W, W); cloth.place({ d: D, t, ox: 0, oy: 0 });
    buttons.forEach((b, q) => { Object.assign(b.style, { width: t * 0.96 + 'px', height: t * 0.96 + 'px', left: (q % D + 0.02) * t + 'px', top: (Math.floor(q / D) + 0.02) * t + 'px' }); });
    cloth.paint();
  }
  const press = () => buttons.forEach((b, q) => b.setAttribute('aria-pressed', String(mode === 'guess' ? !!guess[q] : !!cloth.err[q])));

  /* ---------- what's going on, in one line ---------- */
  const WORDS = ['Nobody', 'One tile', 'Two tiles', 'Three tiles', 'Four tiles', 'Five tiles', 'Six tiles'];
  const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
  const awake = () => { const k = cloth.awake(); return (WORDS[k] || k + ' tiles') + (k < 2 ? ' is awake.' : ' are awake.'); };
  function report() {
    const broken = cloth.err.reduce((a, e) => a + (e ? 1 : 0), 0);
    if (mode === 'break' && !broken) tell('Everyone is asleep.');
    else if (mode === 'break' && !cloth.awake()) tell(`${COUNT[broken] || broken} broken knots and nobody woke up. ${cloth.session().decode().logical ? 'That’s the dangerous kind.' : 'No harm done, they cancel out.'}`);
    else tell(awake());
  }

  /* ---------- the three modes ---------- */
  function tap(q) {
    if (!eng) return;
    if (cloth.busy || showing) { cloth.kick(q, 0, 2.4); return; }               // it can't take one now, but it still gives
    if (mode === 'mend') go('break', true);
    cloth.toggle(q, 'X'); cloth.kick(q, 0, 2.4);
    if (mode === 'break') {
      const near = last !== null && last !== q && Math.abs(last % D - q % D) <= 1 && Math.abs(Math.floor(last / D) - Math.floor(q / D)) <= 1;
      if (near) cloth.link(last, q);
      last = cloth.err[q] ? q : null; press(); report();
    } else {
      guess[q] ^= 1; press(); report();
      if (!cloth.awake()) finish();
    }
  }
  let later = 0;
  function go(to, quiet) {
    clearInterval(later); if (!eng) return;
    // Pressed while the decoder is still stitching: finish that at once, then do what was asked.
    if (cloth.mending) {
      if (to === 'mend' && mode === 'mend') return;
      cloth.hurry(); later = setInterval(() => { if (!cloth.mending) go(to, quiet); }, 20); return;
    }
    clearTimeout(timer); showing = false; secret.fill(0); guess.fill(0); last = null;
    if (to === 'break') { mode = 'break'; tab('break'); if (!quiet) { cloth.clear(); } press(); report(); }
    if (to === 'mend') {
      const was = mode; mode = 'mend'; tab('mend');
      if (was === 'guess') cloth.clear();
      if (!cloth.err.some(Boolean)) { [11, 12].forEach(q => cloth.toggle(q, 'X')); cloth.link(11, 12); report(); timer = setTimeout(mend, still() ? 0 : 900); } else mend();
    }
    if (to === 'guess') { mode = 'guess'; tab('guess'); $('guess-text').innerHTML = GUESS; $('give-up').hidden = false; deal(); press(); report(); }
  }
  function mend() {
    const woke = cloth.awake();
    if (!woke) tell('Nobody has told it anything, so it does nothing.'); else tell(`It knows about ${woke === 1 ? 'one tile' : woke + ' tiles'}. That’s all it knows.`);
    cloth.mend({ draw: 1000, hold: 1300, pull: 600 }).then(r => {
      if (!r) return; press();
      if (r.logical) { flip(); tell('Wrong guess. The colors changed places, every tile is asleep, and nobody has any idea.'); } else tell('Good as new.');
    });
  }

  // Break two or three knots in secret. Only puzzles that wake somebody and that the decoder itself would get right.
  function deal() {
    for (;;) {
      cloth.clear(); secret.fill(0);
      const k = Math.random() < 0.55 ? 2 : 3; let left = k;
      while (left) { const q = Math.floor(Math.random() * D * D); if (!secret[q]) { secret[q] = 1; left--; } }
      secret.forEach((on, q) => { if (on) cloth.toggle(q, 'X'); });
      if (cloth.awake() >= 2 && !cloth.session().decode().logical) return;
    }
  }
  function finish() {
    const wrong = cloth.session().decode().logical;
    showing = true; solvedAt = performance.now(); $('give-up').hidden = true; cloth.wake();
    const same = secret.every((s, q) => s === guess[q]);
    timer = setTimeout(() => {
      if (wrong) { flip(); tell('Everyone is asleep, and it’s wrong.'); $('guess-text').textContent = 'The blue ones are mine, the crosses are yours. Together they make a line from one side to the other, so no tile has anything to complain about. It happens to my decoder too, just less often.'; }
      else { tell(same ? 'Spot on.' : 'Right, and not even the same knots.'); $('guess-text').textContent = same ? 'You got every knot from the tiles alone. Now do that again and again for as long as the computer is on.' : 'You flipped different knots from the ones I broke, and it still comes out right. All that matters is that nothing is left stretched from one side to the other.'; }
    }, still() ? 0 : 500);
  }
  function solve() {
    if (!eng || showing || cloth.busy) return;
    guess.fill(0); cloth.clear(); secret.forEach((on, q) => { if (on) cloth.toggle(q, 'X'); });
    showing = true; solvedAt = performance.now(); press(); $('give-up').hidden = true;
    tell('They were there.'); $('guess-text').textContent = 'The decoder never gets to look, either. It works it out from the tiles.';
    cloth.mend({ draw: 900, hold: 1800, pull: 500 });
  }

  // In your turn: your guesses are cross-stitches. When it's over, the knots I broke show up in blue under them.
  function marks(ctx, T, api) {
    if (mode !== 'guess') return;
    const t = api.t, C = api.C;
    if (showing) {
      const a = still() ? 1 : Math.min(1, Math.max(0, (T - solvedAt) / 260)), r = t * 0.34 * a;        // a frame can be stamped before the press that asked for it
      for (const [colour, extra] of [[C.white, t * 0.06], [C.blue, 0]]) { ctx.fillStyle = colour; ctx.beginPath(); secret.forEach((on, q) => { if (on) { ctx.moveTo(api.px[q] + r + extra, api.py[q]); ctx.arc(api.px[q], api.py[q], r + extra, 0, TAU); } }); ctx.fill(); }
    }
    ctx.lineCap = 'round';
    for (const [colour, w] of [[C.white, t * 0.17], [C.ink, t * 0.085]]) {
      ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.beginPath();
      guess.forEach((on, q) => { if (!on) return; const x = api.px[q], y = api.py[q], s = t * 0.14; ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); });
      ctx.stroke();
    }
  }

  steps.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) Blanket.onView(box, null, () => (b.dataset.do === 'solve' ? solve() : go(b.dataset.do))); });
  document.addEventListener('logical', () => flip(true));

  /* ---------- start ---------- */
  lay(); tab('break'); tell('Everyone is asleep.');
  let was = box.clientWidth, met = false;
  addEventListener('resize', () => { if (box.clientWidth !== was) { was = box.clientWidth; lay(); } });
  window.decoder.then(e => {
    eng = e; cloth.useEngine(e);
    new IntersectionObserver(en => {
      const e = en[en.length - 1], seen = e.intersectionRatio >= 0.35; cloth.onscreen = e.isIntersecting;
      // One knot goes by itself the first time you get here, so there is something to look at.
      if (seen && !met) { met = true; setTimeout(() => { if (mode === 'break' && !cloth.err.some(Boolean)) { cloth.toggle(7, 'X'); cloth.kick(7, 0, 2.4); last = 7; press(); report(); } }, still() ? 0 : 700); }
    }, { threshold: [0, 0.35] }).observe(box);
  }).catch(() => {                                                             // no decoder, no toy: the three steps become three paragraphs
    steps.classList.remove('live'); box.hidden = true; say.remove(); tabs.remove();
    steps.querySelectorAll('.buttons').forEach(b => { b.hidden = true; }); list.forEach(t => ['role', 'aria-labelledby'].forEach(a => t.panel.removeAttribute(a)));
  });
})();
