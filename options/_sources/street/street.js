/* Holds: mark the houses you like. They stay marked while you wander in and out. */
(() => {
  'use strict';
  const KEY = 'jasper-street-holds', lead = document.getElementById('lead'), hello = lead.textContent;
  let held = new Set();
  try { held = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { /* private window: holds just won't outlive the page */ }
  const list = n => n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
  function draw() {
    document.querySelectorAll('.keep').forEach(b => {
      const on = held.has(b.value), house = document.querySelector(`.street a[href="#n${b.value}"]`);
      b.setAttribute('aria-pressed', on); b.textContent = on ? 'On hold' : 'Hold it for me';
      const sign = house.querySelector('.hold');
      if (on && !sign) { const s = document.createElement('span'); s.className = 'hold'; s.textContent = 'hold'; house.append(s); }
      if (!on && sign) sign.remove();
    });
    const n = [...held].map(Number).sort((a, b) => a - b);
    lead.textContent = n.length ? `You’re holding ${n.length > 1 ? 'numbers' : 'number'} ${list(n)}. Tell me which one to move into, or which bits to steal from which.` : hello;
  }
  document.querySelectorAll('.keep').forEach(b => b.addEventListener('click', () => {
    held.has(b.value) ? held.delete(b.value) : held.add(b.value);
    try { localStorage.setItem(KEY, JSON.stringify([...held])); } catch (e) { /* see above */ }
    draw();
  }));
  draw();
})();

/* The little moving previews. Each one loads when it comes into view and rests when it leaves. */
(() => {
  'use strict';
  const button = document.getElementById('still'), clips = [...document.querySelectorAll('video[data-src]')], seen = new Set(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let still = calm;
  /* fetched whole and played from memory: some hosts can't serve a film in slices, and iPhones insist on slices */
  const load = v => v.ready || (v.ready = fetch(v.dataset.src).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => { v.src = URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type: 'video/mp4' })); }).catch(() => { v.removeAttribute('data-src'); }));
  const play = v => load(v).then(() => { if (v.src && !still && seen.has(v) && !document.hidden) v.play().catch(() => {}); });
  const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.add(e.target); setTimeout(() => { if (!still && seen.has(e.target)) play(e.target); }, 350); }     // a preview you only ride past isn't worth fetching
    else { seen.delete(e.target); e.target.pause(); } }), { threshold: .3 });
  clips.forEach(v => eye.observe(v));
  addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('here'), 400));
  const say = () => { button.textContent = still ? 'Play the previews' : 'Pause the previews'; };
  button.hidden = false; button.removeAttribute('aria-pressed'); say();
  button.addEventListener('click', () => { still = !still; say(); clips.forEach(v => still ? v.pause() : seen.has(v) && play(v)); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !still) seen.forEach(play); });
})();
