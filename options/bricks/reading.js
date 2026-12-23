/* reading.js: the three small machines on the reading pages. They wake up when you get to their page. */
(function (root) {
  'use strict';
  const $ = (q, el = document) => el.querySelector(q), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const button = (text, go) => { const b = el('button', 'b', text); b.type = 'button'; b.addEventListener('click', go); return b; };
  const Reading = { open(id, tools) { if (id === 'thesis') stripes(tools); if (id === 'factory') studs(); if (id === 'paper') zero(tools); } };

  /* ---------- bag 4: count the stripes ---------- */
  let countStarted = false;
  function stripes({ script }) {
    if (countStarted) return; countStarted = true;
    const cv = $('#map'), x = cv.getContext('2d'), go = $('#map-go'), ask = $('#map-ask'), keys = $('#map-keys'), N = 64, S = cv.width / N; let csm = null, map = null, answer = null, score = { you: 0, it: 0, old: 0, n: 0 }, busy = false;
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)), rgb = c => `rgb(${c.join(' ')})`, LOW = [30, 51, 100], MID = [108, 63, 166], HIGH = [255, 211, 64];
    const ramp = t => t < 0.5 ? mix(LOW, MID, t * 2) : mix(MID, HIGH, (t - 0.5) * 2);
    /* the picture, 64 by 64 round studs. rows: how much of it has been scanned */
    function paint(img, rows = N) {
      x.fillStyle = rgb(LOW); x.fillRect(0, 0, cv.width, cv.height);
      for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) {
        let v = 0; if (img) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) v += img[(j * 2 + a) * 128 + i * 2 + b] / 4; else v = 0.1 + 0.1 * ((i * 7 + j * 13) % 5) / 5;
        const t = Math.max(0, Math.min(1, (v - 0.12) * 1.25)); x.fillStyle = rgb(ramp(t)); x.fillRect(i * S, j * S, S, S); x.fillStyle = rgb(mix(ramp(t), [255, 255, 255], 0.16)); x.beginPath(); x.arc((i + 0.5) * S, (j + 0.5) * S, S * 0.33, 0, 7); x.fill();
      }
    }
    const blank = () => paint(null); blank();
    function lines(list) { x.lineCap = 'round'; for (const pass of [[9, '#17130F'], [5, '#F5005E']]) { x.lineWidth = pass[0]; x.strokeStyle = pass[1]; for (const l of list) { x.beginPath(); x.moveTo(l.xs * 4, l.ys * 4); x.lineTo(l.xe * 4, l.ye * 4); x.stroke(); } } }
    async function next() {
      if (busy) return; busy = true; go.hidden = true; keys.hidden = true;
      try {
        if (!csm) { ask.textContent = 'Fetching the network.'; for (const f of ['csm-gen', 'csm-decode', 'csm-client']) await script('csm/' + f + '.js'); csm = await CSM.create('csm/'); }
        let r; for (let k = 0; k < 9; k++) { map = csm.newMap('clean'); r = await csm.count(map); if (map.label.n >= 2 && map.label.n <= 10) break; }
        answer = { net: r.n, old: r.classical, lines: r.lines, truth: map.label.n };
      } catch (e) { ask.textContent = 'The network did not load. The numbers below still hold.'; go.hidden = false; go.textContent = 'Try again'; busy = false; return; }
      ask.textContent = 'How many stripes?'; let row = 0; const scan = () => { row = still.matches ? N : row + 2; paint(map.img, Math.min(N, row)); if (row < N) requestAnimationFrame(scan); }; scan();
      keys.textContent = ''; for (let i = 1; i <= 10; i++) keys.append(button(String(i), () => guess(i))); keys.hidden = false; busy = false;
    }
    function guess(g) {
      lines(answer.lines); const right = answer.truth; score.n++; if (g === right) score.you++; if (answer.net === right) score.it++; if (answer.old === right) score.old++;
      const s = n => n === 1 ? '1 stripe' : n + ' stripes'; ask.textContent = `${g === right ? 'Right' : 'Not quite'}: ${s(right)}. You said ${g}, the network said ${answer.net}, the old line counter said ${answer.old}.` + (score.n > 1 ? ` Score out of ${score.n}: you ${score.you}, network ${score.it}, old counter ${score.old}.` : '');
      keys.textContent = ''; const b = button('Another', next); keys.append(b); b.focus({ preventScroll: true });
    }
    go.addEventListener('click', next);
  }

  /* ---------- bag 5: 143 studs ---------- */
  let studsStarted = false;
  function studs() {
    if (studsStarted) return; studsStarted = true;
    const N = 143, box = $('#studs143 .studs'), range = $('#studs143 input'), ask = $('#studs143 .ask'), sum = el('p', 'sum'), ring = el('b', 'ring'), cells = Array.from({ length: N }, () => el('i')); box.append(...cells, ring, sum);
    function set() {
      const n = +range.value, rows = Math.floor(N / n), over = N % n, S = Math.min(24, Math.floor(box.clientWidth / 20 * 2) / 2); if (!S) return;
      box.style.setProperty('--s', S + 'px'); box.classList.toggle('whole', !over); ring.style.width = n * S + 'px'; ring.style.height = rows * S + 'px';
      cells.forEach((c, i) => { const x = i % n, y = Math.floor(i / n), out = i >= rows * n; c.style.transform = `translate(${x * S}px, ${y * S + (out ? S * 0.7 : 0)}px)`; c.className = out ? 'over' : ''; });
      sum.innerHTML = `${n} × ${rows}` + (over ? ` <span>+ ${over}</span>` : '');
      ask.textContent = !over ? (n === 11 ? 'Nothing left over. 143 is 11 × 13.' : 'Nothing left over. The same rectangle, lying down.') : `${over} left over.` + (over === n - 1 ? ' One stud short.' : '');
      range.setAttribute('aria-valuetext', `${n} studs in a row, ${rows} full rows`);
    }
    range.addEventListener('input', () => { set(); root.Sound.click(+range.value / 6, 0.5); }); new ResizeObserver(set).observe(box);
  }

  /* ---------- bag 6: make zero ---------- */
  let zeroStarted = false;
  function zero({ wide }) {
    if (zeroStarted) return; zeroStarted = true;
    const PRIMES = [5, 7, 11, 13, 101], BEST = { 5: [1, 2], 7: [1, 2, 3], 11: [1, 1, 3], 13: [2, 3], 101: [1, 10] }, MOST = { 5: 4, 7: 5, 11: 5, 13: 5, 101: 10 };
    const PAINT = [0, 'magenta', 'yellow', 'teal', 'orange', 'lime', 'purple', 'red', 'green', 'sky', 'yellow'], WORDS = ['no', 'one', 'two', 'three'];
    const box = $('#zero'), tray = $('.tray', box), keys = $('#zero-keys'), say = $('#zero-say'), pri = $('.primes', box), LOOK = { yaw: 20, pitch: 36 };
    let p = 5, picked = [];

    /* a drawing of some bricks, S pixels to a stud. Without WebGL, the same thing from straight above */
    function drawing(list, S, w, d) {
      const y = LOOK.yaw * Math.PI / 180, q = LOOK.pitch * Math.PI / 180, W = Math.ceil((w * Math.cos(y) + d * Math.sin(y)) * S) + 8, H = Math.ceil((1.42 * Math.cos(q) + (w * Math.sin(y) + d * Math.cos(y)) * Math.sin(q)) * S) + 8, stage = root.Booklet && Booklet.stage, scale = Math.min(2, devicePixelRatio || 1);
      if (stage) return stage.r.picture(list, W, H, scale * 1.25, { ...LOOK, pad: 3, max: S, ink: Math.max(0.7, Math.min(1.35, S * 0.06)), shadow: 0 });
      const c = el('canvas'), x = c.getContext('2d'); c.width = w * S * scale; c.height = d * S * scale; c.style.width = w * S + 'px'; c.style.height = d * S + 'px'; x.scale(S * scale, S * scale); x.lineWidth = 0.07;
      for (const [n, colour, a, , b] of list) { const k = +n.split(' ')[1].split('x')[0]; x.fillStyle = root.Plastic.css(colour); x.fillRect(a, b, k, k); x.strokeRect(a + 0.035, b + 0.035, k - 0.07, k - 0.07); for (let i = 0; i < k * k; i++) { x.beginPath(); x.arc(a + i % k + 0.5, b + Math.floor(i / k) + 0.5, 0.29, 0, 7); x.stroke(); } }
      return c;
    }
    const square = (k, S) => drawing([[`brick ${k}x${k}`, PAINT[k], 0, 0, 0]], S, k, k);

    pri.append(...PRIMES.map(q => button(String(q), () => { p = q; picked = []; draw(true); }))); pri.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-label', PRIMES[i] + ' counts as zero'));
    const old = el('div', 'row'), own = el('div', 'row own'), oldCap = el('p', 'cap'), ownCap = el('p', 'cap'), ownBox = el('div', 'laid'); old.append(oldCap); own.append(ownCap, ownBox); tray.textContent = ''; tray.append(old, own);
    let S = 24, shownP = 0, shownS = 0;

    function draw(fresh) {
      const W = tray.clientWidth; if (!W) return; S = p === 101 ? Math.min(20, W / 26) : Math.min(34, W / 13.5);
      pri.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', PRIMES[i] === p)); const sum = picked.reduce((s, k) => s + k * k, 0), left = sum % p, won = sum > 0 && !left;
      if (shownP !== p || shownS !== S) {                // the old way: p copies, one stud each
        const cols = p === 101 ? 17 : p > 7 ? Math.ceil(p / 2) : p, G = 1.32, list = Array.from({ length: p }, (_, i) => ['brick 1x1', 'white', (i % cols) * G, 0, Math.floor(i / cols) * G]);
        old.querySelectorAll('canvas').forEach(c => c.remove()); old.append(drawing(list, S, (cols - 1) * G + 1, (Math.ceil(p / cols) - 1) * G + 1)); old.lastChild.setAttribute('aria-hidden', 'true'); shownP = p; shownS = S; parts(); fresh = true; const most = square(MOST[p], S); ownBox.style.minHeight = parseFloat(most.style.height) + 14 + 'px';
      }
      oldCap.textContent = `The old way: ${p} copies`; ownCap.textContent = 'With stretching' + (picked.length ? `: ${picked.length} ${picked.length > 1 ? 'copies' : 'copy'}` : '');
      if (fresh) { ownBox.textContent = ''; picked.forEach((k, i) => lay(k, i)); }
      own.classList.toggle('won', won); keys.classList.toggle('off', won || picked.length > 2); keys.querySelectorAll('button').forEach(b => { b.disabled = won || picked.length > 2; });
      const eq = picked.map(k => `${k}²`).join(' + '), times = sum / p, over = sum - left;
      say.textContent = !picked.length ? `Counting mod ${p}, so ${p} studs are zero. So are ${2 * p}. Pick a brick.` : won ? `${eq} = ${sum}.${times > 1 ? ` That’s ${times} × ${p}, so it’s zero,` : ' That’s zero,'} with ${WORDS[picked.length]} bricks. The old way needs ${p}.` : `${eq} = ${sum}.` + (over ? ` Take away ${over} and ${left} ${left > 1 ? 'are' : 'is'} left.` : ' Not zero yet.') + (picked.length > 2 ? ' That’s all three bricks.' : '');
      again.hidden = !picked.length; again.textContent = won ? 'Again' : 'Start over'; show.hidden = won || picked.length < 3;
    }
    function lay(k, i) { const b = el('button', 'brick'); b.type = 'button'; b.setAttribute('aria-label', `Take away the ${k} by ${k} brick`); b.append(square(k, S)); b.addEventListener('click', () => { picked.splice([...ownBox.children].indexOf(b), 1); draw(true); }); ownBox.append(b); return b; }
    const fall = (b, wait = 0) => { if (!still.matches) b.animate([{ transform: 'translateY(-70px)' }, { transform: 'none', offset: 0.62, easing: 'ease-out' }, { transform: 'translateY(-5px)', offset: 0.8, easing: 'ease-in' }, { transform: 'none' }], { duration: 330, delay: wait, easing: 'cubic-bezier(.5,0,1,1)', fill: 'backwards' }); };
    const hop = () => { if (!still.matches) [...ownBox.children].forEach((b, i) => b.animate([{ transform: 'none' }, { transform: 'translateY(-14px)', easing: 'ease-in' }, { transform: 'none' }], { duration: 300, delay: 380 + i * 90, easing: 'ease-out' })); };
    function add(k) { picked.push(k); const b = lay(k); fall(b); setTimeout(() => Sound.click(k, 1), still.matches ? 0 : 190); draw(); if (picked.reduce((s, x) => s + x * x, 0) % p === 0) hop(); }
    function parts() {                                   // the bricks you can have, all to the same scale
      const s = Math.min(p === 101 ? 5.4 : 11, tray.clientWidth / (p === 101 ? 72 : 39)); keys.textContent = '';
      for (let k = 1; k <= MOST[p]; k++) { const b = button('', () => add(k)); b.className = 'b pick'; b.setAttribute('aria-label', `Add a ${k} by ${k} brick, ${k * k} stud${k > 1 ? 's' : ''}`); b.append(square(k, s), el('span', '', `${k}×${k}`)); keys.append(b); }
    }
    const again = button('Start over', () => { picked = []; draw(true); keys.querySelector('button').focus({ preventScroll: true }); }), show = button('Show me one that works', () => { picked = BEST[p].slice(); draw(true); [...ownBox.children].forEach((b, i) => fall(b, i * 130)); hop(); });
    const last = el('div', 'keys'); last.append(show, again); say.after(last);
    let W = 0; new ResizeObserver(() => { if (tray.clientWidth !== W) { W = tray.clientWidth; draw(true); } }).observe(tray); draw(true);
  }
  root.Reading = Reading;
})(window);
