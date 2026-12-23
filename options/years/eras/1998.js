/* 1998.js: flames, a guestbook, a counter, a web ring and one song. */
'use strict';
(window.YEARS = window.YEARS || {})[1998] = {
  greeting: 'Welcome to my corner of the information superhighway',
  label: 'Homepages are free, modems are loud, and nothing is ever finished.',
  photos: '-98.gif',
  fonts: ['700 40px "Comic Relief"', '400 17px "Comic Relief"'],
  pictures: ['img/98/stars.png', 'img/98/barricade.png', 'img/98/sign.png', 'img/98/balls.png', 'img/98/new.png'],

  enter(s) {
    const { $, $$, add, page } = s, top = $('#top');
    const at = '<span class="at" aria-hidden="true"><i>@</i><i>@</i><i>@</i><i>@</i><i>@</i><i>@</i></span>';

    add(`<div class="marquee" aria-hidden="true"><span>Welcome to Jasper’s homepage<i>★</i>I wrote a paper<i>★</i>Sign my guestbook<i>★</i>This page is under construction and always will be<i>★</i>Hello to everybody on the quantum web ring<i>★</i>Please do not pick up the phone, I am downloading a picture of pizza</span></div>`, top, 'prepend');
    add(`<div class="webmaster">${at}<figure><img src="img/laptop-98.gif" width="240" height="180" alt="Jasper as a small kid at a big black laptop"><figcaption>the webmaster (actual photo)</figcaption></figure>${at}</div>`, $('.brand'), 'append');
    add(`<div class="works" role="img" aria-label="Under construction"><img class="sign" src="img/98/sign.png" alt=""><span class="barrier"><img src="img/98/barricade.png" alt=""></span><img class="sign" src="img/98/sign.png" alt=""></div>`, $('.brand'), 'append');
    add(`<p class="news"><span class="new"><img src="img/98/new.png" alt="NEW!"></span><a href="#paper">I wrote a paper!</a></p>`, $('.brand'), 'append');
    add('<li class="tenth"><a href="#guestbook">Guestbook</a></li>', $('.menu ul'), 'append');

    for (const sec of $$('main > section')) add(document.createElement('hr'), sec, 'before');

    /* ------------------------------ guestbook: stays in this browser */
    const book = add(`<div><hr><section id="guestbook"><h2>My guestbook</h2><div class="body">
      <form class="sign-it"><label>Your name<input name="who" maxlength="40" autocomplete="off" required></label><label>Your message<input name="what" maxlength="160" autocomplete="off" required></label><button>Sign it!</button></form>
      <ul class="entries"></ul><p class="aside">Entries are kept in your own browser and sent nowhere, so nobody will read yours. Very 1998.</p></div></section></div>`, $('main'), 'append');
    book.style.display = 'contents'; s.cls(book.querySelector('section'), 'guest');
    const list = book.querySelector('.entries'), house = [['a stray cosmic ray', 'hi!!! sorry about your bit'], ['the visitor counter', 'still 000012'], ['ketchup', 'we had some good years']];
    let mine = []; try { mine = JSON.parse(s.store.get('same-page-guests') || '[]').slice(0, 20); } catch (e) {}
    const show = () => { list.textContent = ''; for (const [who, what] of mine.concat(house)) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = who + ' wrote: '; li.append(b, what); list.append(li); } };
    show();
    s.on(book.querySelector('form'), 'submit', e => {
      e.preventDefault(); const f = e.target, who = f.who.value.trim(), what = f.what.value.trim(); if (!who || !what) return;
      mine.unshift([who, what]); mine.length = Math.min(mine.length, 20); s.store.set('same-page-guests', JSON.stringify(mine)); f.reset(); show();
    });

    /* ------------------------------ the bottom of the page */
    const foot = $('#foot');
    add(document.createElement('hr'), foot, 'prepend');
    const base = add(`<div>
      <p class="counted">You are visitor number<br><button type="button" class="counter" aria-label="000012"></button><br>and so was everybody else</p>
      <div class="ring"><p>This page belongs to the <b>Same Page web ring</b></p><button type="button" data-turn="-1">&lt;&lt; Previous</button><button type="button" data-turn="0">Random</button><button type="button" data-turn="1">Next &gt;&gt;</button></div>
      <div class="midi"><button type="button" class="song" aria-pressed="false">Play</button><span>ketchup.mid</span></div>
      <div class="badges"><img src="img/98/b-ketchup.png" alt="Ketchup now!"><img src="img/98/b-800.png" alt="Best in 800 × 600"><img src="img/98/b-ecc.png" alt="Error corrected"><img src="img/98/b-pizza.png" alt="Powered by pizza"><button type="button" class="to-book"><img src="img/98/b-guest.png" alt="Sign my guestbook"></button></div>
      <p class="best">Best viewed in 800 × 600, while nobody needs the phone.</p>
      <p><button type="button" class="plain hush" aria-pressed="false">Please stop the blinking</button></p></div>`, foot, 'append');

    const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abfgcd' };
    const BAR = { a: '4,2 16,2 13,5 7,5', b: '17,3 17,15 14,13 14,6', c: '17,16 17,28 14,25 14,18', d: '4,29 16,29 13,26 7,26', e: '3,16 3,28 6,25 6,18', f: '3,3 3,15 6,13 6,6', g: '5,15.500 7,14 13,14 15,15.500 13,17 7,17' };
    const digits = n => [...n].map(c => `<svg viewBox="0 0 20 31" aria-hidden="true">${Object.keys(BAR).map(k => `<polygon points="${BAR[k]}" fill="${SEG[c].includes(k) ? '#00ff00' : '#003300'}"/>`).join('')}</svg>`).join('');
    const counter = base.querySelector('.counter'); counter.innerHTML = digits('000012');
    s.on(counter, 'click', () => { counter.innerHTML = digits('000013'); s.after(700, () => { counter.innerHTML = digits('000012'); }); });
    s.on(base.querySelector('.ring'), 'click', e => { const b = e.target.closest('button'); if (!b) return; const k = +b.dataset.turn; if (k) s.turn(k); else { const all = [1994, 2004, 2007, 2010, 2013, 2016, 2020, 2023, 2026, 2027]; s.go(all[Math.floor(Math.random() * all.length)]); } });
    s.on(base.querySelector('.to-book'), 'click', () => { book.querySelector('section').scrollIntoView(); book.querySelector('input').focus({ preventScroll: true }); });
    const hush = base.querySelector('.hush');
    s.on(hush, 'click', () => { const calm = page.classList.toggle('calm'); hush.setAttribute('aria-pressed', calm); hush.textContent = calm ? 'Bring back the blinking' : 'Please stop the blinking'; });
    s.undo(() => page.classList.remove('calm'));

    this.flames(s); this.trail(s); this.song(s, base.querySelector('.song'));
  },

  /* The name burns. The old fire trick: every dot takes its heat from the one below, a little cooler and a little to the side. */
  flames(s) {
    const h1 = s.$('#name'); if (!h1.getBoundingClientRect().width) return;
    const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
    const g = canvas.getContext('2d'); if (!g) return;
    const PAL = []; for (let i = 0; i < 40; i++) { const t = i / 39; PAL.push([Math.min(255, 90 + t * 330), Math.min(255, Math.max(0, t * 380 - 95)), Math.max(0, t * 640 - 450), t < .1 ? 0 : Math.min(255, 70 + t * 420)]); }
    let W, H, heat, mask, face, img, out, ready = false;
    const build = () => {
      if (!s.alive) return; h1.classList.remove('burning');
      const box = h1.getBoundingClientRect(), css = getComputedStyle(h1), size = parseFloat(css.fontSize), cell = box.width < 560 ? 2 : 2.5;
      W = Math.ceil((box.width + 36) / cell); H = Math.ceil(box.height / cell);
      canvas.width = W; canvas.height = H; canvas.style.width = W * cell + 'px'; canvas.style.height = H * cell + 'px';
      const words = [], range = document.createRange(), node = h1.firstChild; for (const m of node.textContent.matchAll(/\S+/g)) { range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); const r = range.getBoundingClientRect(); words.push([m[0], (r.left - box.left + 18) / cell, (r.top - box.top) / cell]); }
      const draw = (c, ink, dx, dy) => { c.font = `700 ${size / cell}px "Comic Sans MS","Comic Sans","Comic Relief","Comic Neue",cursive`; const up = c.measureText('J').fontBoundingBoxAscent; c.fillStyle = ink; for (const [t, x, y] of words) c.fillText(t, x + dx, y + up + dy); };
      const a = new OffscreenLike(W, H), ag = a.getContext('2d', { willReadFrequently: true }); draw(ag, '#fff', 0, 0);
      const d = ag.getImageData(0, 0, W, H).data; mask = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) mask[i] = d[i * 4 + 3] > 110 ? 1 : 0;
      face = new OffscreenLike(W, H); const f = face.getContext('2d');
      for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0, -1], [1, 1], [2, 2]]) draw(f, '#550000', x, y);
      const asc = size / cell, ink = f.createLinearGradient(0, 0, 0, H); const lines = new Set(words.map(w => Math.round(w[2]))); let n = 0;
      for (const y of [...lines].sort((p, q) => p - q)) { const y0 = (y + asc * .28) / H, y1 = (y + asc * 1.12) / H; ink.addColorStop(Math.min(1, Math.max(0, y0)), '#ffffcc'); ink.addColorStop(Math.min(1, y0 + (y1 - y0) * .4), '#ffee22'); ink.addColorStop(Math.min(1, y0 + (y1 - y0) * .72), '#ff9900'); ink.addColorStop(Math.min(1, y1), '#ee2200'); n++; }
      draw(f, ink, 0, 0);
      heat = new Uint8Array(W * H); img = g.createImageData(W, H); out = img.data; ready = true; h1.classList.add('burning'); for (let i = 0; i < 40; i++) step(); paint();
    };
    const OffscreenLike = function (w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    let wind = 0;
    const step = () => {
      wind += (Math.random() - .5) * .3; wind = Math.max(-1, Math.min(1, wind));
      for (let i = 0; i < W * H; i++) if (mask[i] && Math.random() < .5) heat[i] = 39 - (Math.random() * 7 | 0);
      for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
        const v = heat[y * W + x], to = Math.max(0, Math.min(W - 1, x + Math.round((Math.random() - .5) * 2.4 + wind * .5))) + (y - 1) * W;
        if (mask[to]) continue; const c = v - (Math.random() * 3.6 | 0); heat[to] = c > 0 ? c : 0;
      }
    };
    const paint = () => { for (let i = 0; i < W * H; i++) { const p = PAL[heat[i]]; out[i * 4] = p[0]; out[i * 4 + 1] = p[1]; out[i * 4 + 2] = p[2]; out[i * 4 + 3] = mask[i] ? 0 : p[3]; } g.putImageData(img, 0, 0); g.drawImage(face, 0, 0); };
    h1.append(canvas); s.undo(() => { canvas.remove(); h1.classList.remove('burning'); });
    const start = () => { build(); if (!s.still) { let last = 0; s.loop(h1, t => { if (!ready || t - last < 62 || s.page.classList.contains('calm')) return; last = t; step(); paint(); }); } };
    (document.fonts ? document.fonts.load('700 40px "Comic Relief"').catch(() => {}) : Promise.resolve()).then(() => s.alive && start());
    let w0 = innerWidth, tid = 0; s.on(window, 'resize', () => { if (innerWidth === w0) return; w0 = innerWidth; ready = false; clearTimeout(tid); tid = setTimeout(build, 160); });
  },

  /* The name also follows the mouse, one letter at a time. */
  trail(s) {
    if (s.still || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const letters = [...'Jasper'].map(c => { const e = document.createElement('span'); e.className = 'letter'; e.setAttribute('aria-hidden', 'true'); e.textContent = c; e.style.opacity = 0; s.add(e, s.page); return { e, x: 0, y: 0 }; });
    let mx = 0, my = 0, raf = 0, on = false;
    const run = () => { raf = 0; if (!s.alive) return; let px = mx + 8, py = my + 12, far = 0; const calm = s.page.classList.contains('calm');
      letters.forEach((l, i) => { l.x += (px + (i ? 13 : 6) - l.x) * .34; l.y += (py - l.y) * .34; far += Math.abs(px - l.x) > 14 ? 1 : 0; l.e.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px)`; l.e.style.opacity = calm ? 0 : 1; px = l.x; py = l.y; });
      if (far || on) { on = false; raf = requestAnimationFrame(run); } };
    s.on(window, 'pointermove', e => { if (e.pointerType !== 'mouse') return; if (!mx) letters.forEach(l => { l.x = e.clientX; l.y = e.clientY; }); mx = e.clientX; my = e.clientY; on = true; if (!raf) raf = requestAnimationFrame(run); });
    s.undo(() => cancelAnimationFrame(raf));
  },

  /* ketchup.mid: eight bars, two squares and a triangle. Plays only when asked. */
  song(s, button) {
    const N = n => 440 * Math.pow(2, (n - 69) / 12), T = .205;
    const lead = [77, 81, 84, 81, 77, 81, 84, 0, 76, 79, 84, 79, 76, 79, 82, 0, 74, 77, 81, 77, 74, 77, 81, 0, 70, 74, 77, 74, 72, 76, 79, 0, 81, 0, 84, 0, 89, 0, 84, 81, 79, 0, 84, 0, 88, 0, 84, 79, 77, 81, 82, 86, 84, 82, 81, 79, 77, 0, 81, 0, 77, 0, 0, 0];
    const bass = [41, 48, 36, 43, 38, 45, 34, 36, 41, 48, 36, 43, 34, 36, 41, 41], chord = [[65, 69, 72], [64, 67, 72], [62, 65, 69], [62, 65, 70], [65, 69, 72], [64, 67, 72], [62, 65, 70], [65, 69, 72]];
    let ac = null, i = 0, next = 0, timer = 0;
    const note = (f, t, len, type, gain) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(gain, t); a.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + len); };
    const ahead = () => { while (next < ac.currentTime + .25) { const n = lead[i % 64], bar = Math.floor(i % 64 / 8), b = i % 8; if (n) note(N(n), next, .24, 'square', .045); if (b % 4 === 0) note(N(bass[bar * 2 + b / 4]), next, .3, 'triangle', .16); if (b % 4 === 2) chord[bar].forEach(c => note(N(c), next, .11, 'square', .016)); next += T; i++; } };
    const stop = () => { clearInterval(timer); timer = 0; if (ac) { ac.close().catch(() => {}); ac = null; } button.setAttribute('aria-pressed', 'false'); button.textContent = 'Play'; };
    s.on(button, 'click', () => { if (ac) return stop(); const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); i = 0; next = ac.currentTime + .06; ahead(); timer = setInterval(ahead, 90); button.setAttribute('aria-pressed', 'true'); button.textContent = 'Stop'; });
    s.on(document, 'visibilitychange', () => document.hidden && ac && stop()); s.undo(stop);
  }
};
