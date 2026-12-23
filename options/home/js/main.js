/* main.js
   The rest of the blanket: hems and photo frames you can poke, the menu, the strip of photos, the ant, the eyes in
   the big number, the duck. */
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s), $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const root = document.documentElement, page = $('#page');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  const tile = () => page.clientWidth / parseFloat(getComputedStyle($('#hello')).getPropertyValue('--n'));

  /* ---------- hems and frames ---------- */
  const moon = (parent, cls, k) => { const m = el('span', 'moon ' + cls, parent); m.style.setProperty('--k', k); el('i', '', m); el('i', '', m); return m; };
  function hems() {
    const n = Math.round(page.clientWidth / tile());
    $$('.hem').forEach(h => {
      if (+h.dataset.n === n) return;
      h.dataset.n = n; h.textContent = ''; h.classList.add('live'); h.setAttribute('aria-hidden', 'true');
      for (let k = +h.dataset.start; k < n; k += 2) moon(h, '', k);
    });
  }
  // Same rule as the code itself: every other tile gets a half-moon, and opposite sides are off by one.
  function frames() {
    $$('.scallop').forEach(f => {
      const cs = getComputedStyle(f), w = +cs.getPropertyValue('--w'), h = +cs.getPropertyValue('--h'), key = w + 'x' + h;
      if (f.dataset.key === key) return;
      f.dataset.key = key; $$('.moon', f).forEach(m => m.remove());
      for (let k = 0; k < w; k++) moon(f, k % 2 ? 'top' : 'bottom', k);
      for (let k = 0; k < h; k++) moon(f, k % 2 ? 'right' : 'left', k);
    });
  }
  hems(); frames();
  let was = page.clientWidth;
  addEventListener('resize', () => { if (page.clientWidth !== was) { was = page.clientWidth; hems(); frames(); } });

  // Poke one and the whole edge ripples, starting from there.
  function ripple(m) {
    const all = $$('.moon', m.parentNode), b = m.getBoundingClientRect(), side = m.classList.contains('left') || m.classList.contains('right');
    if (reduced.matches) return;
    all.forEach(o => {
      const c = o.getBoundingClientRect(), far = Math.hypot(c.left - b.left, c.top - b.top) / tile();
      if (far > 16) return;
      const flat = o.classList.contains('left') || o.classList.contains('right'), s = v => flat ? `scaleX(${v})` : `scaleY(${v})`, k = 1 / (1 + far * 0.09);
      o.animate([{ transform: s(1) }, { transform: s(1 + 0.75 * k), offset: 0.22 }, { transform: s(1 - 0.5 * k), offset: 0.5 }, { transform: s(1 + 0.22 * k), offset: 0.74 }, { transform: s(1) }], { duration: 620, delay: far * 34, easing: 'ease-out' });
      if (far < 2.5 && !side) $$('i', o).forEach(i => i.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)', offset: 0.12 }, { transform: 'scaleY(1)', offset: 0.88 }, { transform: 'scaleY(0)' }], { duration: 1500 - far * 200, delay: 60 + far * 90 }));
    });
  }
  document.addEventListener('pointerdown', e => { const m = e.target.closest && e.target.closest('.moon'); if (m) ripple(m); });

  /* ---------- menu ---------- */
  const menu = $('#menu'), openIt = $('#menu-button'), sheet = $('#menu-sheet');
  function show(on, focusBack) {
    sheet.hidden = !on;
    if (on) {                                                                  // as many tiles as the list needs, or as the window has room for
      sheet.style.setProperty('--h', 2);
      const s = sheet.offsetWidth / +getComputedStyle(sheet).getPropertyValue('--w'), need = Math.ceil($('ul', sheet).scrollHeight / s - 0.1);
      sheet.style.setProperty('--h', Math.max(4, Math.min(need, Math.floor((sheet.getBoundingClientRect().bottom - s / 2 - 12) / s)))); frames();
    }
    openIt.setAttribute('aria-expanded', String(on)); openIt.textContent = on ? 'Close' : 'Menu';
    if (on) $('a', sheet).focus({ preventScroll: true }); else if (focusBack) openIt.focus({ preventScroll: true });
  }
  openIt.addEventListener('click', () => show(sheet.hidden, true));
  document.addEventListener('pointerdown', e => { if (!sheet.hidden && !menu.contains(e.target)) show(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !sheet.hidden) show(false, true); });
  menu.addEventListener('focusout', e => { if (!sheet.hidden && e.relatedTarget && !menu.contains(e.relatedTarget)) show(false); });
  sheet.addEventListener('click', e => { if (e.target.closest('a')) show(false); });
  // While you read on, the button gets out of the way of the words. Scroll up a little, or reach the end, and it is back.
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY; if (Math.abs(y - lastY) < 10) return;
    menu.classList.toggle('away', y > lastY && y > 120 && sheet.hidden && !menu.contains(document.activeElement) && y + innerHeight < document.documentElement.scrollHeight - 60); lastY = y;
  }, { passive: true });
  menu.addEventListener('focusin', () => menu.classList.remove('away'));

  /* ---------- the patches under the chart ---------- */
  $$('#bars li').forEach(li => {
    const d = +li.style.getPropertyValue('--d'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); let red = '', pink = '';
    svg.setAttribute('viewBox', `0 0 ${2 * d} ${2 * d}`); svg.setAttribute('aria-hidden', 'true');
    window.Blanket.checksOf(d).forEach(c => {
      if (c.gap) return;
      const shape = !c.side ? `M${c.x - 1} ${c.y - 1}h2v2h-2z` : c.side === 'top' ? `M${c.x - 1} 1a1 1 0 0 1 2 0z` : c.side === 'bottom' ? `M${c.x - 1} ${2 * d - 1}a1 1 0 0 0 2 0z` : c.side === 'left' ? `M1 ${c.y - 1}a1 1 0 0 0 0 2z` : `M${2 * d - 1} ${c.y - 1}a1 1 0 0 1 0 2z`;
      if (c.type === 'Z') red += shape; else pink += shape;
    });
    svg.innerHTML = `<path class="p" d="${pink}"/><path class="r" d="${red}"/>`; li.appendChild(svg);
  });

  /* ---------- 143 tiles ---------- */
  // Factoring, for people who have a floor to tile. Pick a width; whatever doesn't fill a row is blue.
  const fold = $('#fold-box');
  if (fold) {
    const cv = $('#fold-canvas'), g = cv.getContext('2d'), N = 143, css = getComputedStyle(root), at = Array.from({ length: N }, () => ({ x: 0, y: 0 }));
    let across = +$('#fold-width').value, W = 0, H = 0, dpr = 1, raf = 0, cell = 0, ox = 0, oy = 0, fresh = true;
    const goal = () => { const rows = Math.ceil(N / across), c = Math.min(W / across, H / rows); return { c, ox: 0, oy: H - rows * c }; };
    function draw() {
      raf = 0; const G = goal(), k = fresh || reduced.matches ? 1 : 0.17; fresh = false; let far = Math.abs(G.c - cell) + Math.abs(G.ox - ox) + Math.abs(G.oy - oy);
      cell += (G.c - cell) * k; ox += (G.ox - ox) * k; oy += (G.oy - oy) * k;
      const spare = N % across, red = css.getPropertyValue('--one').trim(), pink = css.getPropertyValue('--two').trim(), blue = css.getPropertyValue('--cobalt').trim();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      for (let i = 0; i < N; i++) {
        const a = at[i], tx = i % across, ty = Math.floor(i / across), e = k === 1 ? 1 : 0.1 + 0.13 * (i / N); a.x += (tx - a.x) * e; a.y += (ty - a.y) * e; far += (Math.abs(tx - a.x) + Math.abs(ty - a.y)) * 0.2;
        const loose = i >= N - spare, gap = loose ? cell * 0.05 : -0.2;                // the spare ones lie loose, so you can count them
        g.fillStyle = loose ? blue : (tx + ty) % 2 ? pink : red; g.fillRect(ox + a.x * cell + gap, oy + a.y * cell + gap, cell - gap * 2, cell - gap * 2);
      }
      if (far > 0.4) go(); else { cell = G.c; ox = G.ox; oy = G.oy; at.forEach((a, i) => { a.x = i % across; a.y = Math.floor(i / across); }); }
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const sizeUp = () => { W = fold.clientWidth; H = fold.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); fresh = true; go(); };
    $('#fold-width').addEventListener('input', e => {
      across = +e.target.value; const spare = N % across, down = Math.floor(N / across);
      $('#fold-say').textContent = spare ? `${across} across, ${down} down, and ${spare === 1 ? 'one tile' : spare + ' tiles'} to spare.` : `${across} across, ${down} down, none to spare. That’s all factoring is.`; go();
    });
    sizeUp(); addEventListener('resize', () => { if (fold.clientWidth !== W) sizeUp(); }); document.addEventListener('logical', () => setTimeout(go, 60));
  }

  /* ---------- the zeros in 27,500,000 are watching ---------- */
  const zeros = $$('#number .o').map(z => { const p = el('span', 'pupil', z); return { z, p }; });
  function look(x, y) {
    zeros.forEach(({ z, p }) => {
      const b = z.getBoundingClientRect(), dx = x - (b.left + b.width / 2), dy = y - (b.top + b.height / 2), L = Math.hypot(dx, dy) || 1, k = Math.min(1, L / 260);
      p.style.transform = `translate(${(dx / L * k * 0.085).toFixed(3)}em, ${(dy / L * k * 0.12).toFixed(3)}em)`;
    });
  }
  let watching = false, queued = 0;
  if (zeros.length) {
    const number = $('#number');
    new IntersectionObserver(en => { watching = en[0].isIntersecting; }, { rootMargin: '200px 0px' }).observe(number);
    addEventListener('pointermove', e => { if (watching && !queued) queued = requestAnimationFrame(() => { queued = 0; look(e.clientX, e.clientY); }); }, { passive: true });
    // With nothing to follow (a phone), they follow the page instead.
    addEventListener('scroll', () => { if (watching && !queued && matchMedia('(hover: none)').matches) queued = requestAnimationFrame(() => { queued = 0; look(innerWidth * 0.5, innerHeight * 0.95); }); }, { passive: true });
    number.addEventListener('pointerdown', () => { if (!reduced.matches) zeros.forEach(({ p }, i) => p.animate([{ scale: '1 1' }, { scale: '1.15 .06', offset: 0.4 }, { scale: '1 1' }], { duration: 260, delay: i * 45 })); });
  }

  /* ---------- the duck ---------- */
  const duckling = $('#duckling'), duck = $('#duck'); let diving = false;
  if (duckling) {
    new IntersectionObserver(en => { duck.style.animationPlayState = en[0].isIntersecting ? 'running' : 'paused'; }).observe(duckling);
    duckling.addEventListener('click', () => {
      if (diving || reduced.matches) return; diving = true;
      const down = 'translateY(26px) rotate(-84deg)', a = duck.animate([
        { transform: 'translateY(0) rotate(0deg)', easing: 'cubic-bezier(.5,0,.4,1)' }, { transform: 'translateY(-6px) rotate(7deg)', offset: 0.08, easing: 'cubic-bezier(.6,0,.3,1)' },
        { transform: down, offset: 0.26, easing: 'ease-in-out' }, { transform: 'translateY(30px) rotate(-79deg)', offset: 0.4, easing: 'ease-in-out' }, { transform: 'translateY(24px) rotate(-88deg)', offset: 0.56, easing: 'ease-in-out' },
        { transform: down, offset: 0.72, easing: 'cubic-bezier(.5,0,.3,1)' }, { transform: 'translateY(8px) rotate(6deg)', offset: 0.88, easing: 'ease-in-out' }, { transform: 'translateY(0) rotate(0deg)' }], { duration: 3000 });
      $$('.foot', duck).forEach((f, i) => f.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${i ? -26 : 26}deg)` }, { transform: 'rotate(0)' }], { duration: 300, iterations: 6, delay: 800 }));
      const drop = $('.water.front .hem'); setTimeout(() => ripple($$('.moon', drop)[Math.floor($$('.moon', drop).length * 0.62)]), 620);
      a.onfinish = () => { diving = false; };
    });
  }

  /* ---------- the photos, and what walks past them ---------- */
  const strip = $('#strip'), back = $('#eat-back'), on = $('#eat-on');
  if (strip) {
    const stops = () => $$('figure, .memoir', strip).map(f => f.offsetLeft - strip.firstElementChild.offsetLeft - parseFloat(getComputedStyle(strip.firstElementChild).paddingLeft));
    const slide = dir => { const x = strip.scrollLeft, all = stops(), to = dir > 0 ? all.find(s => s > x + 12) : all.reverse().find(s => s < x - 12); strip.scrollTo({ left: to === undefined ? (dir > 0 ? strip.scrollWidth : 0) : to, behavior: reduced.matches ? 'auto' : 'smooth' }); };
    back.addEventListener('click', () => slide(-1)); on.addEventListener('click', () => slide(1));
    strip.addEventListener('keydown', e => { if (e.target !== strip) return; if (e.key === 'ArrowRight') { e.preventDefault(); slide(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1); } });
    // Drag it with a mouse too.
    let grab = null;
    strip.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button && !e.target.closest('a')) { grab = { x: e.clientX, at: strip.scrollLeft }; strip.setPointerCapture(e.pointerId); strip.classList.add('grabbed'); e.preventDefault(); strip.focus({ preventScroll: true }); } });
    strip.addEventListener('pointermove', e => { if (grab) strip.scrollLeft = grab.at - (e.clientX - grab.x); });
    const drop = () => { grab = null; strip.classList.remove('grabbed'); }; strip.addEventListener('pointerup', drop); strip.addEventListener('pointercancel', drop);

    /* An ant goes where the food is. It walks as you scroll, three legs at a time like a real one. */
    const ant = $('#ant'), antSay = $('#ant-say'), way = $('#antway');
    ant.innerHTML = `<svg viewBox="0 0 120 84" aria-hidden="true"><g class="legs a"><path d="M52 48L38 30L22 78"/><path d="M66 50L70 34L62 80"/><path d="M74 48L88 34L100 78"/></g><g class="legs b"><path d="M54 48L46 34L36 79"/><path d="M62 50L64 32L78 80"/><path d="M76 48L92 30L112 77"/></g>
      <ellipse cx="28" cy="42" rx="25" ry="17" transform="rotate(-9 28 42)"/><ellipse cx="65" cy="46" rx="16" ry="10"/><circle cx="92" cy="38" r="14"/><path class="feeler" d="M100 28L106 12L118 8M103 32L114 20L120 24"/><circle class="shine" cx="97" cy="36" r="4"/></svg>`;
    let x = 0, target = 0, step = 0, going = 0, seen = false;
    const reach = () => way.clientWidth - 72;
    // It climbs over every half-moon of the hem below: height under the front legs, height under the back legs.
    const bump = u => { const t = tile(), k = Math.floor(u / t), dx = u - (k + 0.5) * t; return k % 2 === 0 && k * t < way.clientWidth ? Math.sqrt(Math.max(0, t * t / 4 - dx * dx)) : 0; };
    const place = () => { const m = x + 36, a = (bump(m - 16) + bump(m - 26) + bump(m - 6)) / 3, b = (bump(m + 16) + bump(m + 26) + bump(m + 6)) / 3, dir = target < x - 0.5 ? -1 : 1; ant.style.transform = `translate(${x.toFixed(1)}px, ${(-(a + b) / 2).toFixed(1)}px) rotate(${(Math.atan2(a - b, 32) * 0.8).toFixed(3)}rad) scaleX(${dir})`; };
    const wiggle = () => { const s = Math.sin(step / 9) * 13; ant.style.setProperty('--a', s.toFixed(1) + 'deg'); ant.style.setProperty('--b', (-s).toFixed(1) + 'deg'); };
    function walk() {
      going = 0; const gap = target - x, v = Math.sign(gap) * Math.min(Math.abs(gap), Math.max(1.4, Math.abs(gap) * 0.09));
      x += v; step += Math.abs(v); place(); wiggle(); if (Math.abs(target - x) > 0.5) going = requestAnimationFrame(walk);
    }
    const follow = () => { const room = strip.scrollWidth - strip.clientWidth, f = room > 0 ? strip.scrollLeft / room : 0; back.disabled = f < 0.004; on.disabled = f > 0.996; target = 12 + f * (reach() - 24); if (ant.dataset.gone) return; if (reduced.matches) { x = target; place(); } else if (!going) going = requestAnimationFrame(walk); };
    strip.addEventListener('scroll', follow, { passive: true }); x = 12; follow(); place();
    ant.addEventListener('click', () => {
      if (ant.dataset.gone) return; ant.dataset.gone = '1';
      antSay.textContent = 'You found a bug.';
      // It walks clean across the blanket, one side to the other. No tile notices. You know what that means by now.
      const cross = () => { antSay.textContent = 'You found a bug. It walked across the blanket and not one tile noticed.'; document.dispatchEvent(new CustomEvent('logical')); setTimeout(() => { delete ant.dataset.gone; x = -90; follow(); }, 1400); };
      if (reduced.matches) { cross(); return; }
      setTimeout(() => {
        const t0 = performance.now(), from = x, to = way.clientWidth + 90, ms = Math.max(1600, (to - from) * 3.2);
        (function run(T) { const p = Math.min(1, Math.max(0, (T - t0) / ms)); const nx = from + (to - from) * p; step += (nx - x) * 0.8; target = to; x = nx; place(); wiggle(); if (p < 1) requestAnimationFrame(run); else cross(); })(t0);
      }, 900);
    });
  }

  /* ---------- wrong turns ---------- */
  function lost() {
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) {}
    if (!id || document.getElementById(id)) return;
    window.scrollTo({ top: 0, behavior: 'instant' }); $('#hero-say').textContent = `There’s no #${id.slice(0, 24)} here. I even looked under the blanket.`;
  }
  lost(); addEventListener('hashchange', lost);

  /* ---------- small things ---------- */
  const size = window.heroCloth && window.heroCloth.d; if (size && innerWidth >= 1000) { $('#label-size').textContent = $('#label-size-2').textContent = size; }
  const icon = $('link[rel="icon"]'), was0 = icon && icon.href;
  document.addEventListener('logical', () => { if (icon) icon.href = root.classList.contains('swapped') ? was0.replace(/%23ff4b2b/g, '%23_').replace(/%23ff9fae/g, '%23ff4b2b').replace(/%23_/g, '%23ff9fae') : was0; });
})();
