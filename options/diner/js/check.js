/* check.js: the guest check. Press + on something and it gets written down; "Order up" turns the shorthand into links. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  // code: what the server writes. amt: a number that is true of the dish, just not money.
  const MENU = {
    paper:       { code: '1 SPECIAL', amt: 2, name: 'Polynomial sequences and hidden subgroups in nilpotent groups', links: [['arXiv', 'https://arxiv.org/abs/2612.21838'], ['PDF', 'https://arxiv.org/pdf/2612.21838']] },
    qec:         { code: 'PAN PIZ, 1 PEP OFF', amt: 27500000, name: 'stabilizer-qec', links: [['Website', 'https://qcompiler.jaspersands.com/'], ['Code', 'https://github.com/Jaspersands/quantum-simulator-qec'], ['Report', 'https://qcompiler.jaspersands.com/report/report.html']] },
    ft:          { code: 'WAFF 11×13', amt: 143, name: 'ft-algorithms', links: [['Website', 'https://ft.jaspersands.com/'], ['Code', 'https://github.com/Jaspersands/ft-algorithms'], ['Report', 'https://ft.jaspersands.com/report/report.html']] },
    qsearch:     { code: 'TOAST, BURNT', amt: 966, name: 'Q-Search', links: [['Website', 'https://qsearch.jaspersands.com/'], ['Code', 'https://github.com/Jaspersands/qsearch']] },
    duck:        { code: 'DUCK, STILL LIVE', amt: 1, name: 'WhatTheDuck', links: [['Code', 'https://github.com/ShayManor/WhatTheDuck'], ['Slides', 'https://github.com/ShayManor/WhatTheDuck/blob/main/docs/iQuHack_2026_presentation.pdf']] },
    thesis:      { code: 'BACON, COUNT IT', amt: 'MKT', name: 'The thesis', links: [['The paper it builds on', 'https://arxiv.org/abs/2607.20871']] },
    qwordle:     { code: 'SOUP O.T.D.', amt: 6, name: 'QWordle', links: [['Play', 'https://qwordle.jaspersands.com']] },
    f1:          { code: 'FAST FOOD, FAST', amt: 1, name: 'F1 Fantasy Helper', links: [['Open', 'https://f1.jaspersands.com']] },
    tdf:         { code: 'FRIES, UPHILL', amt: 1, name: 'Tour de France Fantasy Helper', links: [['Open', 'https://tdf.jaspersands.com']] },
    crossplay:   { code: 'WORD SAL, NO DRSG', amt: 1, name: 'CrossplayAI', links: [['Open', 'https://crossplay.jaspersands.com']] },
    compression: { code: 'RDCTN, V. SMALL', amt: 16, name: 'LLM-based lossless compression', links: [['Code', 'https://github.com/Jaspersands/LLMcompression'], ['Write-up', 'https://jaspersands.com/assets/practical-llm-based-lossless-compression.pdf']] },
    chips:       { code: 'CHIPS, NOISY', amt: 'LOSS', name: 'Noise-aware adiabatic simulation', links: [['Write-up', 'https://jaspersands.com/assets/noise-aware-adiabatic-ansatz.pdf'], ['Code', 'https://github.com/Jaspersands/digitized-adiabatic-tfim']] },
    yogurt:      { code: 'YOG, LIVE', amt: 1, name: 'HyperAMR', links: [['Paper', 'https://jaspersands.com/assets/hyperamr_paper.pdf']] },
    sliders:     { code: '2 SLIDERS', amt: 2, name: 'Two talks', links: [['Matrix product states', 'https://jaspersands.com/assets/mps_presentation.pdf'], ['Quantum signal processing', 'https://jaspersands.com/assets/qsvt_presentation.pdf']] },
    memoir:      { code: 'CHZCAKE, PROUD', amt: 1, name: 'Memoir of a reformed picky eater', links: [['Read it', 'https://sasperjands.substack.com/p/memoir-of-a-reformed-picky-eater']] },
    humanity:    { code: 'PUDDING, OLD', amt: 25, name: 'Humanity was never the goal', links: [['Read it', 'https://sasperjands.substack.com/p/humanity-was-never-the-goal']] },
    bonus:       { code: 'MINTS', amt: 1, name: 'Bonus food photos for all my super fans', links: [['Look', 'https://sasperjands.substack.com/p/bonus-photos-for-all-my-super-fans']] },
    bikes:       { code: 'BAGEL TO GO, FAR', amt: 6200, name: 'The bike trips', links: [['Memoir of a reformed picky eater', 'https://sasperjands.substack.com/p/memoir-of-a-reformed-picky-eater']] }
  };
  const box = $('check'), paper = $('check-paper'), lines = $('check-lines'), sum = $('check-sum'), order = $('check-order'), pad = $('pad'), padLines = $('pad-lines');
  const buttons = [...document.querySelectorAll('.add[data-add]')], say = t => { $('announce').textContent = t; };
  let picks = [];
  try { picks = JSON.parse(localStorage.getItem('jaspers-check') || '[]').filter(k => MENU[k]); } catch (e) { /* no memory, no problem */ }
  const save = () => { try { localStorage.setItem('jaspers-check', JSON.stringify(picks)); } catch (e) { /* fine */ } };
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const fmt = n => typeof n === 'number' ? n.toLocaleString('en-US') : n;

  /* the pad on the table: the last few things written down */
  function drawPad(fresh) {
    const big = innerWidth >= 1380, show = picks.slice(big ? -8 : -5); padLines.replaceChildren();
    if (!picks.length) { const l = el('span', 'pen'); padLines.append(l); Pen.write(l, big ? '1 WATER' : 'WATER', { fit: 'xMin' }); }
    show.forEach((k, i) => { const l = el('span', 'pen'); padLines.append(l); Pen.write(l, MENU[k].code, { fit: 'xMin', min: big ? 128 : 0, animate: fresh && i === show.length - 1, delay: 120 }); });
    if (picks.length) pad.dataset.count = picks.length; else delete pad.dataset.count;
    $('pad-count').textContent = picks.length ? `, ${picks.length} ${picks.length === 1 ? 'item' : 'items'}` : ', empty';
  }
  function drawButtons() { for (const b of buttons) { const on = picks.includes(b.dataset.add); b.setAttribute('aria-pressed', on); } }

  function sumRow(label, text, cls, o) { const d = el('div', cls), l = el('span', '', label), p = el('span', 'pen'); d.append(l, p); const v = el('span', 'vh', text); l.append(' ', v); Pen.write(p, text, o); return d; }
  function drawCheck(animate) {
    let t = 0; const go = (n, text, o) => { t = Math.max(t, Pen.write(n, text, Object.assign({ animate, delay: t }, o)) || 0); };
    lines.replaceChildren(); order.hidden = true; lines.hidden = sum.hidden = false; $('order-up').hidden = $('tear').hidden = false; $('order-up').textContent = 'Order up';
    if (!picks.length) { const li = el('li'), a = el('span', 'pen'), b = el('span', 'pen pen--amt'); li.append(el('span', 'vh', 'One water, no charge. Nothing ordered yet.'), a, b); lines.append(li); go(a, '1 WATER', { fit: 'xMin' }); go(b, 'N/C', { fit: 'xMax' }); }
    const hurry = Math.max(1, picks.reduce((n, k) => n + MENU[k].code.length + 3, 0) / 26), quick = { speed: 1.1 * hurry, least: 26 / hurry, gap: 16 / hurry };      // a long order gets written faster
    for (const k of picks) {
      const m = MENU[k], li = el('li'), a = el('span', 'pen'), b = el('span', 'pen pen--amt'), x = el('button');
      x.type = 'button'; x.setAttribute('aria-label', `Cross out ${m.name}`); x.onclick = () => { toggle(k); drawCheck(false); (lines.querySelector('button') || $('order-up')).focus(); };
      li.append(a, b, x); lines.append(li); go(a, m.code, { fit: 'xMin', ...quick }); go(b, fmt(m.amt), { fit: 'xMax', ...quick });
    }
    const total = picks.reduce((s, k) => s + (typeof MENU[k].amt === 'number' ? MENU[k].amt : 0), 0), noise = Math.round(total * .032);
    sum.replaceChildren(sumRow('Subtotal', fmt(total), '', { animate, delay: t }), sumRow('Noise, 3.2%', fmt(noise), '', { animate, delay: t + 260 }), sumRow('You owe', '$0', 'due', { animate, delay: t + 620, speed: .12 }));
    const n = el('div'); n.append(el('small', '', picks.length ? 'None of these numbers are dollars. I’m on “a student’s salary ($0)”, so it’s on the house.' : 'Press the + on anything and I’ll write it down.')); sum.append(n);
  }
  function orderUp() {
    if (!order.hidden) { drawCheck(false); return; }
    order.replaceChildren(); lines.hidden = sum.hidden = true; order.hidden = false; $('tear').hidden = false; $('order-up').textContent = 'Back to the scribbles';
    const h = el('p', '', picks.length ? 'Here you go. Careful, the plates are hot.' : 'One water. You could also order something.'); h.style.fontWeight = 700; order.append(h);
    for (const k of picks) { const m = MENU[k], d = el('div'), p = el('p'); d.append(el('h3', '', m.name), p); for (const [t, u] of m.links) { const a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; p.append(a); } order.append(d); }
    if (window.Kitchen) Kitchen.bell();
  }
  function toggle(k) {
    const on = !picks.includes(k); picks = on ? picks.concat(k) : picks.filter(x => x !== k); save(); drawButtons(); drawPad(on);
    say(on ? `${MENU[k].name} is on your check.` : `${MENU[k].name} is off your check.`);
    if (on && window.Kitchen) Kitchen.scribble(); if (on && pad.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) pad.animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(-2deg)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }
  function side(back, instant) {
    const swap = () => { $('check-front').hidden = back; $('check-back').hidden = !back; (back ? $('turn-back') : $('turn-over')).focus({ preventScroll: true }); };
    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    paper.classList.remove('turning'); void paper.offsetWidth; paper.classList.add('turning'); setTimeout(swap, 245); setTimeout(() => paper.classList.remove('turning'), 520);
  }
  function open(back) { if (!box.open) box.showModal(); side(!!back, true); if (!back) { drawCheck(true); $('order-up').focus({ preventScroll: true }); } box.scrollTop = 0; }

  function tear() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, front = $('check-front');
    const done = () => { picks = []; save(); drawButtons(); drawPad(); drawCheck(!still); say('Torn up. Your check is empty.'); };
    if (still || !front.animate) return done();
    if (window.Kitchen) Kitchen.rip();
    // two halves of the same paper, falling apart
    const r = front.getBoundingClientRect(), zig = []; for (let i = 0; i <= 14; i++) zig.push([i / 14 * 100, 46 + (i % 2 ? 3.5 : -2) + Math.sin(i * 2.3) * 2]);
    const top = front.cloneNode(true), bot = front.cloneNode(true), P = a => 'polygon(' + a.map(p => p.map(v => v.toFixed(1) + '%').join(' ')).join(',') + ')';
    top.style.clipPath = P([[0, 0], ...[[100, 0]], ...zig.slice().reverse()]); bot.style.clipPath = P([...zig, [100, 100], [0, 100]]);
    for (const n of [top, bot]) { n.removeAttribute('id'); n.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); n.setAttribute('aria-hidden', 'true'); n.inert = true; Object.assign(n.style, { position: 'absolute', left: 0, top: 0, width: r.width + 'px', height: r.height + 'px', zIndex: 3 }); paper.append(n); }
    front.style.visibility = 'hidden';
    top.animate([{ transform: 'none' }, { transform: 'translate(-34px,-8px) rotate(-7deg)', offset: .35 }, { transform: 'translate(-120px,120vh) rotate(-38deg)' }], { duration: 900, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' });
    bot.animate([{ transform: 'none' }, { transform: 'translate(30px,12px) rotate(6deg)', offset: .3 }, { transform: 'translate(140px,120vh) rotate(44deg)' }], { duration: 820, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' }).onfinish = () => { top.remove(); bot.remove(); front.style.visibility = ''; done(); };
  }

  for (const b of buttons) b.addEventListener('click', () => toggle(b.dataset.add));
  pad.addEventListener('click', () => open()); $('order-up').addEventListener('click', orderUp); $('turn-over').addEventListener('click', () => side(true)); $('turn-back').addEventListener('click', () => { side(false); drawCheck(false); }); $('tear').addEventListener('click', tear);
  document.querySelectorAll('[data-check="back"]').forEach(b => b.addEventListener('click', () => open(true)));
  document.querySelectorAll('.check__row [data-pen]').forEach(n => Pen.write(n, n.dataset.pen));
  let wide = innerWidth >= 1380; addEventListener('resize', () => { const w = innerWidth >= 1380; if (w !== wide) { wide = w; drawPad(); } });
  drawButtons(); drawPad();
  window.Check = { open, redraw: drawPad };
})();
