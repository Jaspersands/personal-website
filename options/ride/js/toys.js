/* Two small things to play with on the signs: the paper's trick on a clock, and counting stripes for the thesis. */
'use strict';
(function (R) {
  const $ = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];
  const word = (n) => WORDS[n] || String(n), Word = (n) => word(n)[0].toUpperCase() + word(n).slice(1);

  /* ---------- the trick, on a clock ----------
     Every copy is worth 1. Stretching a copy by t makes it worth t squared. Get the sum back to 0 on a clock with p hours. */
  const CLOCKS = { 5: { by: [1, 2], best: 2 }, 7: { by: [1, 2, 3], best: 3 }, 11: { by: [1, 3], best: 3 }, 13: { by: [1, 2, 3], best: 2 }, 101: { by: [1, 10], best: 2 } };
  function clockToy(box) {
    let p = 5, used = [], shown = 0, raf = 0;
    const face = $('div'), adds = $('div', { className: 'adds' }), say = $('p', { className: 'say' }), hours = $('div', { className: 'hours' });
    say.setAttribute('aria-live', 'polite');
    const total = () => used.reduce((a, t) => a + t * t, 0);

    function dial() {
      const many = p > 20; let s = '<circle r="62" fill="#FFF6DE"/><circle r="62" fill="none" stroke="#E0A83A" stroke-width="4"/>';
      for (let i = 0; i < p; i++) {
        const a = i / p * R.TAU, x = Math.sin(a), y = -Math.cos(a), big = !many || i % 10 === 0;
        s += `<path d="M${(x * 58).toFixed(2)} ${(y * 58).toFixed(2)}L${(x * (big ? 51 : 54.5)).toFixed(2)} ${(y * (big ? 51 : 54.5)).toFixed(2)}" stroke="#17332A" stroke-width="${big ? 3 : 1}"/>`;
        if (big) s += `<text x="${(x * 40).toFixed(1)}" y="${(y * 40 + 5.6).toFixed(1)}" text-anchor="middle" font-size="${p > 11 ? 14 : 17}" font-weight="800" fill="${i ? '#17332A' : '#B5231F'}">${i}</text>`;
      }
      face.innerHTML = `<svg viewBox="-65 -65 130 130" role="img">${s}<g class="hand"><path d="M-2.6 9L0 -33L2.6 9Z" fill="#B5231F"/></g><circle r="4.4" fill="#17332A"/></svg>`;
    }
    function turn(now) {                                              // the hand goes round once for every trip round the clock
      const want = total(), d = want - shown; shown = R.calm || Math.abs(d) < 0.01 ? want : shown + d * 0.13;
      face.querySelector('.hand').setAttribute('transform', `rotate(${(shown / p * 360).toFixed(2)})`);
      if (p === 5) R.clockHand = shown;                               // the drawn street clock behind the sign follows along
      raf = shown === want ? 0 : requestAnimationFrame(turn);
    }
    function tell() {
      const sum = total(), n = used.length, at = sum % p, list = used.map((t) => t * t).join(' + ');
      let t;
      if (!n) t = 'The hand is at 0. Each copy moves it.';
      else if (at) t = `${list}${n > 1 ? ` = ${sum}` : ''}. The hand is at ${at}.`;
      else if (n === CLOCKS[p].best) t = `${list} = ${sum}, which is 0 here. ${Word(n)} copies. That’s the trick.`;
      else if (used.every((u) => u === 1)) t = `Zero again, but it took all ${word(n)} copies. Try stretching.`;
      else t = `Zero, with ${word(n)} copies. It can be done with ${word(CLOCKS[p].best)}.`;
      say.textContent = t; face.firstChild.setAttribute('aria-label', `A clock with ${p} hours. The hand is at ${at}.`);
      for (const b of adds.querySelectorAll('.add')) b.disabled = n && !at;
    }
    function set(q) {
      p = q; used = []; shown = 0; dial(); adds.textContent = '';
      for (const t of CLOCKS[p].by) adds.append($('button', { type: 'button', className: 'add', textContent: t === 1 ? 'Add a copy: +1' : `Stretched by ${t}: +${t * t}`, onclick() { used.push(t); tell(); if (!raf) turn(); } }));
      adds.append($('button', { type: 'button', className: 'again', textContent: 'Start over', onclick() { used = []; shown = total() % p; tell(); if (!raf) turn(); } }));
      for (const b of hours.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.textContent === p);
      tell(); turn(); if (box.isConnected) box.dispatchEvent(new Event('resized', { bubbles: true }));
    }
    hours.append($('span', { textContent: 'Hours' }));
    for (const q of Object.keys(CLOCKS)) hours.append($('button', { type: 'button', textContent: q, onclick() { set(+q); } }));
    const wrap = $('div', { className: 'clocktoy' }); wrap.append(face, adds, say, hours); box.append(wrap); set(5);
  }

  /* ---------- count the stripes ----------
     Synthetic pictures, and the small network from the thesis demo. The network (about 450 KB) loads after the first guess. */
  const RAMP = ['#10333B', '#1E5B5A', '#5E9C6E', '#E9C85A', '#FFF6D2'].map((h) => R.rgb(h).map((v) => v * 255));
  const script = (src) => new Promise((ok, no) => { const s = $('script', { src, onload: ok, onerror: no }); document.head.append(s); });
  function openNet() {
    return new Promise((ok, no) => {
      const w = new Worker('csm/csm-worker.js'); let wait = null; w.onerror = no;
      w.onmessage = ({ data: m }) => {
        if (m.type === 'loaded') ok((map) => new Promise((yes, fail) => { wait = [yes, fail]; const c = new Float32Array(map.img); w.postMessage({ type: 'run', name: 'compact', id: 1, img: c }, [c.buffer]); }));
        else if (m.type === 'error') (wait ? wait[1] : no)(new Error(m.message));
        else wait[0](window.CSMDecode.decodeLines(m.out.heat, 128, 128));
      };
      w.postMessage({ type: 'load', name: 'compact', url: new URL('csm/models/compact.json', document.baseURI).href });
    });
  }
  function stripeToy(box) {
    let map = null, rng = null, net = null, busy = false; const TURN = 'Your turn in front. How many stripes?';
    const cv = $('canvas', { width: 256, height: 256 }), g = cv.getContext('2d'), say = $('p', { className: 'say' }), nums = $('div', { className: 'nums' });
    cv.setAttribute('role', 'img'); say.setAttribute('aria-live', 'polite'); say.textContent = TURN;
    const small = $('canvas', { width: 128, height: 128 }), sg = small.getContext('2d');
    function draw(lines) {
      const im = sg.createImageData(128, 128);
      for (let i = 0; i < 16384; i++) { const v = R.clamp(map.img[i]) * 3.999, k = v | 0, t = v - k; for (let c = 0; c < 3; c++) im.data[i * 4 + c] = RAMP[k][c] + (RAMP[k + 1][c] - RAMP[k][c]) * t; im.data[i * 4 + 3] = 255; }
      sg.putImageData(im, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, 256, 256);
      if (lines) { g.lineCap = 'round'; for (const [w, c] of [[9, '#10333B'], [5, '#FF6A3D']]) { g.lineWidth = w; g.strokeStyle = c; for (const l of lines) { g.beginPath(); g.moveTo(l.xs * 2, l.ys * 2); g.lineTo(l.xe * 2, l.ye * 2); g.stroke(); } } }
    }
    function deal() {
      do map = window.CSMGen.generate(rng, 'clean'); while (map.label.n < 1 || map.label.n > 5);
      draw(); cv.setAttribute('aria-label', 'A grainy synthetic picture with a few slanted stripes in it'); say.textContent = TURN; ask();
    }
    function ask() {
      nums.textContent = '';
      for (let i = 1; i <= 5; i++) nums.append($('button', { type: 'button', textContent: i, onclick() { guess(i); } }));
    }
    async function guess(mine) {
      if (busy || !map) return; busy = true; const n = map.label.n; let its = null, lines = null; say.textContent = net ? 'Counting.' : 'Fetching the network.';
      try { if (!net) { await script('csm/csm-decode.js'); net = await openNet(); } lines = await net(map); its = lines.length; } catch (e) { net = null; }
      draw(lines);
      const s = (k) => (k === 1 ? '1 stripe' : `${k} stripes`), you = mine === n ? 'You got it' : `You said ${mine}`;
      say.textContent = its === null ? `There ${n === 1 ? 'is' : 'are'} ${s(n)}. ${you}. The network didn’t load, so it goes down as “did not start”.` : `There ${n === 1 ? 'is' : 'are'} ${s(n)}. ${you}. ${its === n ? (mine === n ? 'So did the network.' : 'The network got it.') : `The network said ${its}. It happens.`}`;
      nums.textContent = ''; const again = $('button', { type: 'button', textContent: 'Another one', onclick: deal }); nums.append(again); again.focus({ preventScroll: true }); busy = false;
    }
    const side = $('div'); side.append(say, nums); const wrap = $('div', { className: 'stripetoy' }); wrap.append(cv, side);
    const note = $('p', { className: 'small', textContent: 'The pictures are synthetic. Out of 2,000 new ones, the network got 99.65% exactly right. An old-fashioned line counter, tuned on the same maps, got 75.4%.' });
    const theirs = document.getElementById('theirs'); theirs.hidden = false;                   // whose network this is
    ask(); box.append(wrap, note);
    return () => { if (rng) return; rng = 1; script('csm/csm-gen.js').then(() => { rng = window.CSMGen.makeRng(20260907); deal(); }).catch(() => { wrap.remove(); note.remove(); theirs.hidden = true; }); };
  }

  /* called by ride.js; wake() is called when the wharf comes into view */
  R.toys = { start() { const a = document.getElementById('toy'), b = document.getElementById('stripes'); if (a) clockToy(a); if (b) R.toys.wake = stripeToy(b); }, wake() {} };
})(window.R);
