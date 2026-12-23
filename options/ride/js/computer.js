/* The bike computer (an LCD drawn dot by dot) and the route map behind its Map button. */
'use strict';
(function (R) {
  const { clamp } = R, $ = (s) => document.querySelector(s);

  /* drawn road -> real miles. In New York and Sydney the bike stays indoors, so the count stands still. */
  const MILES = [[0, 0], [R.AT.south, 1500], [R.AT.montana, 4700], [R.AT.icefields, 5700], [R.AT.newyork, 6200]];
  R.miles = (x) => { if (x <= 0) return 0; for (let i = 1; i < MILES.length; i++) if (x < MILES[i][0]) { const [a, m] = MILES[i - 1], [b, n] = MILES[i]; return m + (n - m) * (x - a) / (b - a); } return 6200; };
  const LEGS = [
    { id: 'holland', at: 0, name: 'Amsterdam to Barcelona', year: 2018, note: '2018, 1,500 miles' },
    { id: 'south', at: R.AT.south, name: 'Savannah to Los Angeles', year: 2019, note: '2019, 3,200 miles' },
    { id: 'montana', at: R.AT.montana, name: 'Montana Rockies', year: 2021, note: '2021, 1,000 miles' },
    { id: 'icefields', at: R.AT.icefields, name: 'Jasper to Banff', year: 2025, note: '2025, 500 miles' },
    { id: 'newyork', at: R.AT.newyork, name: 'New York', year: 2025, note: 'Off the bike' },
    { id: 'sydney', at: R.AT.sydney, name: 'Sydney', year: 2026, note: 'Off the bike' }];
  R.legs = LEGS; R.legAt = (x) => { let l = LEGS[0]; for (const k of LEGS) if (x >= k.at) l = k; return l; };

  /* ---------- the display ---------- */
  /* 5 by 7 dots, one number per column, lowest bit at the top */
  const DOTS = { A: [126, 17, 17, 17, 126], B: [127, 73, 73, 73, 54], C: [62, 65, 65, 65, 34], D: [127, 65, 65, 34, 28], E: [127, 73, 73, 73, 65], F: [127, 9, 9, 9, 1], G: [62, 65, 73, 73, 122], H: [127, 8, 8, 8, 127], I: [0, 65, 127, 65, 0], J: [32, 64, 65, 63, 1], K: [127, 8, 20, 34, 65], L: [127, 64, 64, 64, 64], M: [127, 2, 12, 2, 127], N: [127, 4, 8, 16, 127], O: [62, 65, 65, 65, 62], P: [127, 9, 9, 9, 6], Q: [62, 65, 81, 33, 94], R: [127, 9, 25, 41, 70], S: [70, 73, 73, 73, 49], T: [1, 1, 127, 1, 1], U: [63, 64, 64, 64, 63], V: [31, 32, 64, 32, 31], W: [63, 64, 56, 64, 63], X: [99, 20, 8, 20, 99], Y: [7, 8, 112, 8, 7], Z: [97, 81, 73, 69, 67], ' ': [0, 0, 0, 0, 0] };
  const SEG = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];
  const lcd = $('#lcd'), g = lcd.getContext('2d'); let w = 0, h = 0, last = '', saying = 0;
  function digit(n, x, y, W, H, t) {                                                              // seven slanted bars; the dark ones show faintly, like the real thing
    const bar = (on, p) => { g.globalAlpha = on ? 1 : 0.07; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](x + q[0] - (q[1] - H) * 0.09, y + q[1])); g.fill(); };
    const s = n < 0 ? '0000000' : SEG[n], a = t / 2, m = H / 2, e = 0.7;
    const hz = (yy) => [[a + e, yy], [t + e, yy - a], [W - t - e, yy - a], [W - a - e, yy], [W - t - e, yy + a], [t + e, yy + a]], vt = (xx, y0, y1) => [[xx, y0 + e], [xx + a, y0 + a + e], [xx + a, y1 - a - e], [xx, y1 - e], [xx - a, y1 - a - e], [xx - a, y0 + a + e]];
    bar(+s[0], hz(a)); bar(+s[1], vt(W - a, a, m)); bar(+s[2], vt(W - a, m, H - a)); bar(+s[3], hz(H - a)); bar(+s[4], vt(a, m, H - a)); bar(+s[5], vt(a, a, m)); bar(+s[6], hz(m)); g.globalAlpha = 1;
  }
  function dots(str, x, y, d) { for (const ch of str.toUpperCase()) { const c = DOTS[ch]; if (!c) { x += d * 6; continue; } for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) if (c[i] >> j & 1) g.fillRect(x + i * d, y + j * d, d * 0.86, d * 0.86); x += d * 6; } return x; }
  R.computer = {
    size() { const r = lcd.getBoundingClientRect(), k = Math.min(3, window.devicePixelRatio || 1); w = r.width; h = r.height; lcd.width = w * k; lcd.height = h * k; g.setTransform(k, 0, 0, k, 0, 0); last = ''; },
    show(x, snacks) {
      const m = Math.round(R.miles(x)), leg = R.legAt(x), key = m + '|' + leg.id + '|' + snacks; if (key === last || !w) return; last = key;
      clearTimeout(saying); saying = setTimeout(() => lcd.setAttribute('aria-label', `${m.toLocaleString('en-US')} miles, ${leg.year}, ${leg.name}${snacks ? `, ${snacks} eaten` : ''}`), 400);
      g.clearRect(0, 0, w, h); g.fillStyle = '#1B2620'; const s = String(m).padStart(4), H = 23, W = 13.5;
      for (let i = 0; i < 4; i++) digit(s[i] === ' ' ? -1 : +s[i], 9 + i * 17.5, 6, W, H, 3.1);
      if (m > 999) g.fillRect(9 + 14.6, 28.2, 2, 3.4);
      dots('MI', 81, 20, 1.3);
      const y = String(leg.year), x1 = w - 8 - 4 * 10.6; if (x1 > 78) for (let i = 0; i < 4; i++) digit(+y[i], x1 + i * 10.6, 6, 8.2, 14, 2);
      if (snacks && w > 190) { const n = String(snacks), X = 108; g.beginPath(); g.arc(X, 13.4, 5.2, 0, R.TAU); g.arc(X, 13.4, 2, 0, R.TAU, true); g.fill(); for (let i = 0; i < n.length; i++) digit(+n[i], X + 8.5 + i * 10.6, 6, 8.2, 14, 2); }
      const name = leg.name, d = Math.min(1.5, (w - 17) / (name.length * 6)); dots(name, 9, 43 - 7 * d + 1, d);
    },
  };

  /* ---------- the route map ---------- */
  const map = $('#map'), route = $('#route');
  R.map = {
    build(stops, go) {
      for (const leg of LEGS) {
        const li = document.createElement('li'), P = R.light(leg.at + (leg.id === 'holland' ? 26 : 16)), dark = P.night > 0.55; li.className = `mapleg leg-${leg.id}${dark ? ' night' : ''}`;
        li.style.backgroundColor = R.css(dark ? R.mix(P.gC, P.sky[1], 0.35) : R.mix(P.sky[2], [1, 1, 1], 0.35));
        li.innerHTML = `<h3>${leg.name}<span>${leg.note}</span></h3><ol></ol>`;
        stops.forEach((s, i) => {
          if (R.legAt(s.x) !== leg) return; const a = document.createElement('a'), it = document.createElement('li'), pic = document.createElement('span'), name = document.createElement('span'), at = document.createElement('span');
          a.href = '#' + s.id; a.dataset.stop = s.id; pic.className = 'thumb'; pic.style.setProperty('--c', i % 11); pic.style.setProperty('--r', Math.floor(i / 11)); name.className = 'name'; name.innerHTML = `<b${/-/.test(s.name) ? ' class="nb"' : ''}>${s.name}</b>`; at.className = 'at'; at.textContent = s.at; name.append(at); a.append(pic, name);
          if (leg.at < R.AT.newyork) { const mi = document.createElement('span'); mi.className = 'mi'; mi.textContent = Math.round(R.miles(s.x)).toLocaleString('en-US') + ' mi'; a.append(mi); }
          a.addEventListener('click', (e) => { e.preventDefault(); map.close(); go(s.id); }); it.append(a); li.querySelector('ol').append(it);
        });
        route.append(li);
      }
      $('#mapclose').addEventListener('click', () => map.close());
      map.addEventListener('click', (e) => { if (e.target === map) map.close(); });                  // a tap outside
    },
    open(x) {
      let here = null, best = 1e9; for (const a of route.querySelectorAll('a')) { a.classList.remove('here'); a.removeAttribute('aria-current'); const s = R.stops.find((q) => q.id === a.dataset.stop), d = Math.abs(s.x - x); if (d < best) { best = d; here = a; } }
      map.showModal(); if (here) { here.classList.add('here'); here.setAttribute('aria-current', 'location'); here.scrollIntoView({ block: 'center' }); }
    },
  };
})(window.R);
