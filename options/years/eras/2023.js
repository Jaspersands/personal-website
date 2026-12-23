/* 2023.js: Jasper as a start-up. The mesh, the logos, the wall of love and the pricing table.
   Every quotation on the wall is Jasper's. So is every customer. */
'use strict';
(window.YEARS = window.YEARS || {})[2023] = {
  greeting: 'The memory layer for quantum computers',
  label: 'Everything goes in a lunchbox. The glass is frosted and the middle price glows.',
  fonts: ['600 60px Inter', '500 16px Inter', '400 16px Inter'],

  /* ------------------------------------------------ pictures for the big boxes, all of them true */
  art: {
    /* a chain of broken qubits, and the only two checks that notice */
    'stabilizer-qec'() {
      let o = ''; const W = 13, H = 5, g = 34, bad = new Set(['4,2', '5,2', '6,2', '7,2']);
      for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) if ((x + y) % 2) o += `<rect x="${30 + x * g}" y="${20 + y * g}" width="${g}" height="${g}" fill="rgba(167,139,250,.13)"/>`;
      for (const [x, y] of [[3, 2], [7, 1]]) o += `<rect x="${30 + x * g}" y="${20 + y * g}" width="${g}" height="${g}" fill="#ffd45e"/><circle cx="${47 + x * g}" cy="${37 + y * g}" r="46" fill="url(#g23)"/>`;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) o += `<circle cx="${30 + x * g}" cy="${20 + y * g}" r="${bad.has(x + ',' + y) ? 8.5 : 6.5}" fill="${bad.has(x + ',' + y) ? '#f0378f' : '#9c8fd0'}"/>`;
      return `<figure class="art"><svg viewBox="0 0 468 182" role="img" aria-label="Four broken qubits in a row light up only two checks, one at each end"><defs><radialGradient id="g23"><stop offset="0" stop-color="#ffd45e" stop-opacity=".5"/><stop offset="1" stop-color="#ffd45e" stop-opacity="0"/></radialGradient></defs>${o}</svg><figcaption>Four broken qubits, two lights. Good luck.</figcaption></figure>`;
    },
    /* Shor's algorithm on 35, with 0.1% noise: how often it lands on a right answer, by code distance */
    'ft-algorithms'() {
      const v = [.006, .288, .703, .775, .794, .79], X = i => 26 + i * 57, Y = a => 150 - a * 150, pts = v.map((a, i) => `${X(i)} ${Y(a).toFixed(1)}`);
      return `<figure class="art"><div class="plot"><svg viewBox="0 0 338 154" role="img" aria-label="Line chart. The share of runs that land on a right answer climbs from almost none at code distance 9 to 0.79 at distance 19"><defs><linearGradient id="a23" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a78bfa" stop-opacity=".55"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></linearGradient><linearGradient id="l23"><stop offset="0" stop-color="#f58ad0"/><stop offset="1" stop-color="#b79dff"/></linearGradient></defs><path d="M${pts.join('L')}L${X(5)} 150L${X(0)} 150z" fill="url(#a23)"/><path d="M26 150H311" stroke="rgba(255,255,255,.2)"/><path d="M${pts.join('L')}" fill="none" stroke="url(#l23)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(5)}" cy="${Y(.79)}" r="6.500" fill="#fff"/></svg><span class="peak" aria-hidden="true">0.79</span></div><p class="axis" aria-hidden="true">${v.map((a, i) => `<span style="left:${(X(i) / 3.38).toFixed(2)}%">${9 + 2 * i}</span>`).join('')}</p><figcaption>Shor’s algorithm on the number 35: how often it’s right, by code distance</figcaption></figure>`;
    },
    'q-search': () => '<figure class="art"><div class="dots23" role="img" aria-label="966 identical gray dots"></div><figcaption>One dot per idea. None of them lit up.</figcaption></figure>',
    whattheduck() {
      const f = x => Math.exp(-Math.pow((x - 170) / 66, 2) / 2) * 118 + Math.exp(-Math.pow((x - 330) / 70, 2) / 2) * 22, p = a => { let d = ''; for (let x = a; x <= 448; x += 6) d += (d ? 'L' : 'M') + x + ' ' + (150 - f(x)).toFixed(1); return d; };
      return `<figure class="art"><div class="plot"><svg viewBox="0 0 468 153" role="img" aria-label="A sketch of a bell-shaped curve of losses with the far end shaded: the bad days"><defs><linearGradient id="d23" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b7ae0" stop-opacity=".5"/><stop offset="1" stop-color="#8b7ae0" stop-opacity="0"/></linearGradient></defs><path d="${p(16)}L448 150L16 150z" fill="url(#d23)"/><path d="${p(298)}L448 150L298 150z" fill="#f0378f"/><path d="${p(16)}" fill="none" stroke="#c9bbff" stroke-width="3" stroke-linecap="round"/><path d="M298 ${(150 - f(298)).toFixed(1)}V44" stroke="#fff" stroke-width="1.500" stroke-dasharray="4 5"/></svg><span class="bad" aria-hidden="true">bad days start here</span></div><p class="ends" aria-hidden="true"><span>small loss</span><span>big loss</span></p><figcaption>A sketch. The real one has a bank in it.</figcaption></figure>`;
    }
  },

  enter(s) {
    const { $, $$, add, page } = s, top = $('#top'), brand = $('.brand');
    const arrow = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.500 8h11M9 3.500 13.500 8 9 12.500"/></svg>';
    const tick = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.500 8.500l3.600 3.700 7.400-8.400"/></svg>';

    add(`<a class="shipped" href="#paper"><b>New</b> We shipped a paper ${arrow}</a>`, brand, 'prepend');
    add('<p class="cta"><a href="#contact">Get started</a><a href="#pricing">See pricing</a></p>', brand);

    /* logos: the customers */
    const M = {
      left: '<path d="M8 2h7v11c0 2 1 3 3 3.500l4.500 1.300c1.500.5 2.500 1.700 2.500 3.200v2H8z"/>', oat: '<path d="M2 12h22c0 6-4 11-11 11S2 18 2 12zM6 10c0-2 2-3 3-2 0-3 4-4 5-1 2-2 5-1 5 3z"/>', drop: '<path d="M13 2c5 7 8 10.500 8 14.500a8 8 0 0 1-16 0C5 12.500 8 9 13 2z"/>', wheel: '<path fill-rule="evenodd" d="M13 1a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm0 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z"/><path d="M12.200 5h1.600v16h-1.600zM5 12.200h16v1.600H5zM7 8.200l1.100-1.100L19 18l-1.100 1.100zM17.900 7.100 19 8.200 8.100 19.100 7 18z"/>', pie: '<path d="M13 25 1.500 5.500C8.500.8 17.500.8 24.500 5.500zM9 8.500a2.200 2.200 0 1 0 0 .1zm9.500.5a2 2 0 1 0 0 .1zM15 15.500a2.100 2.100 0 1 0 0 .1z" fill-rule="evenodd"/>'
    };
    const mark = (k, flip) => `<svg viewBox="0 0 26 26" aria-hidden="true"${flip ? ' style="transform:scaleX(-1)"' : ''}>${M[k]}</svg>`;
    add(`<div class="trusted"><p>Trusted by</p><ul class="logos"><li style="font-family:Montserrat;font-weight:700;letter-spacing:-.04em">${mark('left', 1)}leftankle</li><li style="font-family:Montserrat;font-weight:700;letter-spacing:-.04em">${mark('left')}rightankle</li><li style="font-family:'League Gothic';font-size:1.45em;letter-spacing:.04em">${mark('oat')}OAT BRAN CO.</li><li style="font-family:Lobster;font-size:1.3em">${mark('drop')}Ketchup</li><li style="font-family:Rubik;font-weight:500">${mark('wheel')}one bicycle</li><li style="font-family:'Varela Round'">${mark('pie')}pepperoni</li></ul><small>(Both ankles have since canceled.)</small></div>`, brand, 'after');

    /* big round numbers */
    add('<div class="tile stat"><strong>6,200</strong><span>miles on a loaded bicycle</span></div>', $('.portrait'), 'after');
    add('<div class="tile stat"><strong>12</strong><span>years of gymnastics</span></div>', $('.portrait'), 'after');

    for (const q of ['.portrait', '#hello .text > p', '#idea .text > p', '#patch', '#paper .item', '#writing .item', '.ketchup', '.pull', '#projects .item', '.more', '.map', '#thesis .text', '#fun .item', '#fun .aside', '.laptop', '#work .list', '#outside .item']) $$(q).forEach(e => s.cls(e, 'tile'));
    for (const it of $$('#projects .item')) add(this.art[it.id](), it, 'prepend');
    const tones = [['#8b5cf6', '#5b21b6'], ['#ec4899', '#9d174d'], ['#3b82f6', '#1e3a8a'], ['#a855f7', '#be185d'], ['#6366f1', '#7e22ce'], ['#d946ef', '#6d28d9']];
    $$('#fun .item').forEach((it, i) => add(`<span class="glass" style="--a:${tones[i][0]};--b:${tones[i][1]}">${icon(it.id)}</span>`, it, 'prepend'));

    /* same five dots, two orders: the trick in the paper */
    const dot = (k, cx) => { const a = k / 5 * 2 * Math.PI - Math.PI / 2; return [cx + 62 * Math.cos(a), 76 + 62 * Math.sin(a)]; }, ring = (step, cx) => { let d = ''; for (let k = 0; k <= 5; k++) d += (k ? 'L' : 'M') + dot(k * step % 5, cx).map(v => v.toFixed(1)); return d; };
    const dots = cx => [0, 1, 2, 3, 4].map(k => { const [x, y] = dot(k, cx); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#fff"/>`; }).join('');
    add(`<figure class="stars"><svg viewBox="0 0 320 152" role="img" aria-label="Five dots on a circle joined in order make a pentagon. The same five dots joined two at a time make a star"><defs><linearGradient id="s23"><stop offset="0" stop-color="#a78bfa"/><stop offset="1" stop-color="#f58ad0"/></linearGradient></defs><g fill="none" stroke="url(#s23)" stroke-width="4" stroke-linejoin="round"><path d="${ring(1, 76)}"/><path d="${ring(2, 244)}"/></g>${dots(76)}${dots(244)}</svg><figcaption>Same five dots, counted in ones and in twos.</figcaption></figure>`, $('#paper .item [data-w="paper-2"]'), 'after');

    /* the wall of love */
    const love = [['I eat, sleep, and scroll just like any other human.', 'Founder'], ['At any dinner I was at, there were no leftovers.', 'Head of Growth'], ['I like to think I do a pretty good job at it (reviews mixed).', 'Verified human'], ['One might go as far as to say I was the pickiest eater of all time', 'Early adopter'], ['Throw whatever you got at me. The comments are open.', 'Customer Success'], ['I love food, I’m so excited to eat tomorrow.', 'Also the founder']];
    const card = ([q, r]) => `<div class="tile"><blockquote>“${q}”</blockquote><p class="who"><img src="img/portrait.jpg" alt="" width="40" height="40" loading="lazy"><span><b>Jasper Sands</b>${r}</span></p></div>`;
    const wall = add(`<section id="love"><h2>Loved by Jasper</h2><div class="wall"><div class="run">${love.map(card).join('')}<div style="display:contents" aria-hidden="true">${s.still ? '' : love.map(card).join('')}</div></div></div><button type="button" class="pausewall" aria-pressed="false">Hold still</button></section>`, $('#outside'), 'after');
    s.on(wall.querySelector('.pausewall'), 'click', e => { const on = wall.querySelector('.wall').classList.toggle('stop'); e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'Carry on' : 'Hold still'; });
    if (!s.still) new IntersectionObserver((e, io) => { if (!s.alive) return io.disconnect(); wall.querySelector('.run').style.animationPlayState = e[0].isIntersecting ? '' : 'paused'; }).observe(wall);

    /* the pricing table */
    const li = a => a.map(t => `<li>${tick}${t}</li>`).join('');
    const pricing = add(`<section id="pricing"><h2>Pricing</h2><div class="bill" role="group" aria-label="Billing"><button type="button" aria-pressed="false" data-b="month">Monthly</button><button type="button" aria-pressed="true" data-b="year">Yearly, save 0%</button></div><p class="billnote" role="status"></p><div class="body"><div class="tile price"><h3>Free</h3><strong>Say hi</strong><p class="per">$0, forever</p><ul>${li(['One email', 'This whole website', 'Pizza recommendations'])}</ul><a href="#contact">Say hi</a></div><div class="tile price hot"><span class="popular">Most popular (I hope)</span><h3>Pro</h3><strong>A job</strong><p class="per" data-per>July 2027, billed yearly</p><ul>${li(['Everything in Free', 'Full-time, not just at lunch', 'Quantum computing or AI research', 'Error correction included'])}</ul><a href="#contact">Hire me</a></div><div class="tile price"><h3>Enterprise</h3><strong>Let’s talk</strong><p class="per">Contact sales. Sales is me.</p><ul>${li(['Everything in Pro', 'A bigger desk', 'Priority support, which is also me'])}</ul><a href="#contact">Contact sales</a></div></div></section>`, $('#contact'), 'before');
    s.on(pricing.querySelector('.bill'), 'click', e => { const b = e.target.closest('button'); if (!b) return; pricing.querySelectorAll('.bill button').forEach(x => x.setAttribute('aria-pressed', x === b)); const m = b.dataset.b === 'month'; pricing.querySelector('[data-per]').textContent = m ? 'July 2027, then again in August' : 'July 2027, billed yearly'; pricing.querySelector('.billnote').textContent = m ? 'That’s twelve jobs a year. Please pick yearly.' : 'Thank you.'; });

    add('<p class="soc"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 2h6v8.500l3.700 3.200a2.700 2.700 0 0 1-3.500 4.100L7 12.500zM7 5h6"/></svg>SOC 2 compliant. I’m wearing both.</p>', $('#foot'));

    /* the light under your cursor */
    s.on(page, 'pointermove', e => { const t = e.target.closest('.tile'); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });
    s.undo(() => $$('[style*="--mx"]').forEach(t => { t.style.removeProperty('--mx'); t.style.removeProperty('--my'); }));

    /* the mesh: five colors pulling at each other, drawn very small and stretched */
    const cv = add('<canvas class="mesh" width="96" height="64" aria-hidden="true"></canvas>', page, 'prepend'), c = cv.getContext('2d'), W = 96, H = 64, im = c.createImageData(W, H), P = im.data;
    const col = [[94, 33, 208], [196, 32, 128], [35, 76, 224], [130, 48, 232], [24, 12, 58], [70, 16, 140]];
    const draw = t => {
      const a = t / 5200, pt = [[.16 + .1 * Math.sin(a), .16 + .1 * Math.cos(a * 1.3)], [.86 + .1 * Math.cos(a * .9), .24 + .14 * Math.sin(a * 1.1)], [.7 + .16 * Math.sin(a * .7 + 2), .78 + .1 * Math.cos(a)], [.4 + .16 * Math.cos(a * 1.2 + 1), .52 + .16 * Math.sin(a * .8)], [.5 + .2 * Math.sin(a * .6 + 4), .02], [.04, .8 + .12 * Math.sin(a * .9 + 3)]];
      let i = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const u = x / W + .06 * Math.sin(y / 9 + a * 2), v = y / H + .06 * Math.sin(x / 13 + a * 1.700); let r = 0, g = 0, b = 0, w = 0;
        for (let k = 0; k < 6; k++) { const dx = u - pt[k][0], dy = (v - pt[k][1]) * .8, d = dx * dx + dy * dy + .012, q = 1 / (d * d); r += col[k][0] * q; g += col[k][1] * q; b += col[k][2] * q; w += q; }
        P[i++] = r / w; P[i++] = g / w; P[i++] = b / w; P[i++] = 255;
      }
      c.putImageData(im, 0, 0);
    };
    draw(9000); let last = 0; if (!s.still) s.loop(cv, t => { if (t - last > 40) { last = t; draw(9000 + t); } });

    /* a little noise, so it looks expensive */
    const n = document.createElement('canvas'); n.width = n.height = 128; const nc = n.getContext('2d'), ni = nc.createImageData(128, 128); for (let k = 0; k < ni.data.length; k += 4) { const v = Math.random() * 255; ni.data[k] = ni.data[k + 1] = ni.data[k + 2] = v; ni.data[k + 3] = 16; } nc.putImageData(ni, 0, 0);
    add('<div class="grain" aria-hidden="true"></div>', page, 'prepend').style.backgroundImage = `url(${n.toDataURL()})`;
  }
};
