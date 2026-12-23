/* 2013.js: long shadows, worked out from the outline of each icon. */
'use strict';
(window.YEARS = window.YEARS || {})[2013] = {
  greeting: 'No leather was used on this page',
  label: 'Leather and shadows are out. Then one shadow comes back, very long.',
  fonts: ['100 60px Lato', '300 20px Lato'],

  /* A long shadow is the shape dragged down a diagonal. Every edge of the outline sweeps out a parallelogram; together they are the shadow. */
  shadowOf(name) {
    this.done = this.done || {}; if (this.done[name]) return this.done[name];
    const NS = 'http://www.w3.org/2000/svg', host = document.createElementNS(NS, 'svg'); host.innerHTML = ICONS[name];
    const FAR = 700, out = [];
    host.querySelectorAll('path, circle, rect').forEach(el => {
      if (el.getAttribute('opacity') === '0') return;
      /* the few icons that are turned: turn the points too */
      let turn = null; for (let p = el; p && p !== host; p = p.parentNode) { const m = /rotate\((-?[\d.]+) ([\d.]+) ([\d.]+)\)/.exec(p.getAttribute('transform') || ''); if (m) turn = m.slice(1).map(Number); }
      const loops = [];
      if (el.tagName === 'circle') { const x = +el.getAttribute('cx'), y = +el.getAttribute('cy'), r = +el.getAttribute('r'); loops.push(Array.from({ length: 41 }, (_, i) => [x + Math.cos(i * Math.PI / 20) * r, y + Math.sin(i * Math.PI / 20) * r])); }
      else if (el.tagName === 'rect') { const x = +el.getAttribute('x'), y = +el.getAttribute('y'), w = +el.getAttribute('width'), h = +el.getAttribute('height'); loops.push([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]); }
      else for (const part of el.getAttribute('d').split(/(?=M)/)) {
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', part); const L = p.getTotalLength(), n = Math.max(8, Math.ceil(L / 1.1)), pts = [];
        for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(L * i / n); pts.push([q.x, q.y]); } loops.push(pts);
      }
      const lineOnly = el.closest('[stroke]') && (el.getAttribute('fill') === 'none' || el.closest('[fill="none"]')), w = lineOnly ? +(el.getAttribute('stroke-width') || el.closest('[stroke-width]').getAttribute('stroke-width')) : .5;
      let d = '';
      for (const pts of loops) {
        const P = turn ? pts.map(([x, y]) => { const a = turn[0] * Math.PI / 180, dx = x - turn[1], dy = y - turn[2]; return [turn[1] + dx * Math.cos(a) - dy * Math.sin(a), turn[2] + dx * Math.sin(a) + dy * Math.cos(a)]; }) : pts;
        for (let i = 1; i < P.length; i++) {
          let a = P[i - 1].map(v => Math.round(v * 20) / 20), b = P[i].map(v => Math.round(v * 20) / 20); const side = (b[0] - a[0]) - (b[1] - a[1]);
          if (Math.abs(side) < .04) continue; if (side < 0) [a, b] = [b, a];           // all wound the same way, or two sweeps would cancel each other out
          d += `M${a}L${b}l${FAR} ${FAR}L${a[0] + FAR} ${a[1] + FAR}z`;
        }
      }
      out.push(`<path d="${d}" stroke-width="${w}"/>`);
    });
    return this.done[name] = `<g fill="var(--s)" stroke="var(--s)" stroke-linejoin="round">${out.join('')}</g>`;
  },
  long(name) { return `<span class="long" aria-hidden="true"><svg viewBox="0 0 64 64" fill="currentColor">${this.shadowOf(name)}${ICONS[name]}</svg></span>`; },

  enter(s) {
    const { $, $$, add } = s;

    /* the portrait moves up into the masthead */
    const fig = $('.portrait'), mark = document.createComment(''), img = fig.querySelector('img'), disc = document.createElement('span'); disc.className = 'disc';
    fig.before(mark); $('.brand').prepend(fig); img.before(disc); disc.append(img); s.undo(() => { disc.before(img); disc.remove(); mark.replaceWith(fig); });

    add('<span class="corner" aria-hidden="true"><b>New</b></span>', $('#paper'));
    $$('#writing .item').forEach((it, i) => { s.cls(it, 'tile'); add(this.long(['writing', 'more', 'paper'][i]), it, 'prepend'); });
    for (const it of $$('#projects .item, #fun .item')) { s.cls(it, 'tile'); add(this.long(it.id), it, 'prepend'); }

    /* two inks for the bicycle */
    const bike = $('.bike img'), duo = document.createElement('span'); duo.className = 'duo'; bike.before(duo); duo.append(bike); s.undo(() => { duo.before(bike); duo.remove(); });

    /* the tours become a bar chart: 3,200 miles is full width */
    for (const li of $$('.tours li')) { const b = li.querySelector('b'), miles = parseInt(b.textContent.replace(/\D/g, ''), 10); b.style.setProperty('--m', (miles / 3200 * 78).toFixed(1)); s.undo(() => b.removeAttribute('style')); }
  }
};
