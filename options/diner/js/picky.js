/* picky.js: "I'm a picky eater". Switches sauce.css off and plain.css on, and slides everything apart until nothing touches.
   The plate on the switch grows until it is the page. */
(function () {
  'use strict';
  const root = document.documentElement, sw = document.getElementById('picky'), sw2 = document.getElementById('picky2'), sauce = document.getElementById('sauce'), plain = document.getElementById('no-sauce');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), say = t => { document.getElementById('announce').textContent = t; };
  let on = false, busy = false;

  // set on the loaded sheet, not the <link>: changing the link makes Safari fetch it again, and the page is measured half dressed
  const use = (link, q) => { if (link.sheet && link.sheet.media) link.sheet.media.mediaText = q; else link.media = q; };
  function apply(v) {
    on = v; root.classList.toggle('picky', v); use(sauce, v ? 'not all' : 'screen'); use(plain, v ? 'all' : 'print'); sw.setAttribute('aria-checked', v); sw2.setAttribute('aria-checked', v);
    if (window.Ketchup) Ketchup.clear();
  }
  // the address follows the switch, so the plain page can be shared and a refresh doesn't put the sauce back
  const mark = v => { if (v || location.hash === '#picky') try { history.replaceState(null, '', v ? '#picky' : location.pathname + location.search); } catch (e) { /* not allowed in here */ } };
  // what is on screen right now, top to bottom
  function onScreen() {
    const H = innerHeight; return [...document.querySelectorAll('.item, #switch-home, .sign, .contents, h2.script, .mat__head')].map(el => ({ el, r: el.getBoundingClientRect() })).filter(o => o.r.width && o.r.bottom > 40 && o.r.top < H - 90).sort((a, b) => a.r.top - b.r.top || a.r.left - b.r.left).slice(0, 12);
  }
  function keepPlace(anchor, y) { if (anchor && anchor.isConnected) { const n = anchor.getBoundingClientRect(); if (n.height) scrollBy({ top: n.top - y, behavior: 'instant' }); } }

  function flip(v, from) {
    if (busy || v === on) return;
    const items = onScreen(), src = (from && from.offsetParent !== null ? from : sw), knob = (src === sw ? sw.querySelector('.switch__plate') : src).getBoundingClientRect(), cx = knob.left + knob.width / 2, cy = knob.top + knob.height / 2;
    // stay beside whatever was pressed, or beside the thing nearest the top
    const near = src === sw ? document.getElementById('switch-home') : (items.find(o => o.el.contains(src)) || items[0] || {}).el, y0 = near ? Math.max(24, Math.min(innerHeight * .4, near.getBoundingClientRect().top)) : 0;
    const change = () => { apply(v); mark(v); keepPlace(near, y0); };
    say(v ? 'Everything is plain now. Nothing is touching.' : 'The sauce is back.');
    if (calm.matches || !document.startViewTransition) { change(); if (!calm.matches) slide(items); return; }
    busy = true; if (window.Ketchup) Ketchup.put();
    items.forEach((o, i) => { o.el.style.viewTransitionName = 'item' + i; });
    root.classList.add('switching');
    const vt = document.startViewTransition(change), far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 40, T = 980;
    const runs = [];
    vt.ready.then(() => {
      const mid = innerHeight / 2;
      runs.push(root.animate(v ? { clipPath: [`circle(${knob.width / 2}px at ${cx}px ${cy}px)`, `circle(${far}px at ${cx}px ${cy}px)`] } : { clipPath: ['circle(0px at 50% 50%)', `circle(${far * 1.2}px at 50% 50%)`] }, { duration: v ? 760 : 620, easing: 'cubic-bezier(.6,0,.3,1)', pseudoElement: '::view-transition-new(root)', fill: 'both' }));
      items.forEach((o, i) => {
        const a = o.r, b = o.el.getBoundingClientRect(), g = `::view-transition-group(item${i})`, gone = !b.width, k = v ? 1 : 1, dy = a.top + a.height / 2 - mid;
        const to = gone ? { x: a.left, y: a.top + dy * 2.2, w: a.width, h: a.height, op: 0 } : { x: b.left, y: b.top, w: b.width, h: b.height, op: 1 };
        const lean = (i % 2 ? 1 : -1) * (v ? 2.2 : 1.2);
        runs.push(root.animate([
          { transform: `translate(${a.left}px,${a.top}px)`, width: a.width + 'px', height: a.height + 'px', opacity: 1 },
          { transform: `translate(${a.left + (to.x - a.left) * .25}px,${a.top + (v ? dy * .16 : 0)}px) rotate(${lean}deg)`, width: a.width + 'px', height: a.height + 'px', opacity: 1, offset: .24, easing: 'cubic-bezier(.55,0,.2,1)' },
          { transform: `translate(${to.x}px,${to.y}px)`, width: to.w + 'px', height: to.h + 'px', opacity: to.op }
        ], { duration: T + i * 26, easing: 'cubic-bezier(.3,0,.3,1)', pseudoElement: g, fill: 'both' }));
      });
    }).catch(() => {});
    // while things slide, the browser's own overlay takes the taps. So a tap finishes the slide, and goes through if it was on something that holds still
    const hurry = e => {
      if (e.target !== root) return; const x = e.clientX, y = e.clientY; vt.skipTransition();
      vt.finished.then(() => requestAnimationFrame(() => { const t = document.elementFromPoint(x, y), b = t && t.closest('.counter button, .counter a, .switch button'); if (b) b.click(); }));
    };
    addEventListener('click', hurry);
    vt.finished.finally(() => { runs.forEach(a => a.cancel()); removeEventListener('click', hurry); items.forEach(o => { o.el.style.viewTransitionName = ''; }); root.classList.remove('switching'); busy = false; });
  }
  // browsers without view transitions: jump, then slide from the old spots
  function slide(items) { for (const o of items) { const b = o.el.getBoundingClientRect(); if (b.width && o.el.animate) o.el.animate([{ transform: `translate(${o.r.left - b.left}px,${o.r.top - b.top}px)` }, { transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.5,0,.2,1)' }); } }

  sw.addEventListener('click', () => flip(!on));
  sw2.addEventListener('click', () => { sw2.closest('dialog').close(); flip(!on, document.getElementById('menu-btn')); });
  document.querySelectorAll('[data-picky]').forEach(b => b.addEventListener('click', () => flip(true, b)));
  // opened as a plain page: start at the top, not at the switch. Safari jumps to #picky after loading, so it's off the address until then
  if (location.hash === '#picky') { apply(true); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* not allowed in here */ } addEventListener('load', () => { sw.blur(); sw.style.scrollMarginTop = 0; setTimeout(() => mark(on), 900); }); }
  window.Picky = { flip, get on() { return on; } };
})();
