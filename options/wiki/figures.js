/* The figures that do something. main.js calls Figures.start(article) whenever an article or a section is opened.
   Every figure is already on the page as a still picture; this file replaces the picture with a working one. */
window.Figures = (() => {
  'use strict';
  let api, $, $$, el, esc, icon;
  const make = {};
  const clock = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const spell = n => 'none one two three four five six seven eight nine ten'.split(' ')[n] || String(n);
  // how far along a slider is, for the blue part of its track
  const fill = s => s.style.setProperty('--at', ((s.value - s.min) / (s.max - s.min)) * 100 + '%');
  addEventListener('input', e => {
    if (e.target.type === 'range') fill(e.target);
  });
  const cap = text => text[0].toUpperCase() + text.slice(1);
  const plural = (n, one, many = one + 's') => `${spell(n)} ${n === 1 ? one : many}`;
  const loaded = new Map();
  const script = src => {
    if (!loaded.has(src))
      loaded.set(
        src,
        new Promise((ok, no) => {
          const s = document.createElement('script');
          s.src = src;
          s.onload = ok;
          s.onerror = () => no(new Error('could not load ' + src));
          document.head.append(s);
        })
      );
    return loaded.get(src);
  };
  let engine = null;
  const decoder = () =>
    (engine ||= script('qec/engine.js')
      .then(() => script('qec/sessions.js'))
      .then(() => window.QEC.load('qec/stabilizer_qec.wasm')));

  /* ---------- what has been done to Figure 1, for the logs ---------- */
  const you = `~2026-${10000 + Math.floor(Math.random() * 89999)}-${1 + Math.floor(Math.random() * 97)}`;
  const log = [];
  const entry = l =>
    `<li${l.bad ? ' class="log-bad"' : ''}><time>${clock(l.at)}</time> ${l.bot ? '<a href="#user-syndromebot">SyndromeBot</a>' : `<b class="log-you">${you}</b>`} <span class="log-sum">(${esc(l.text)})</span>${l.bad ? ' <span class="tag">(Tag: Logical error)</span>' : ''}</li>`;
  function write(bot, text, bad = false) {
    const last = log[0];
    if (!bot && last && !last.bot && last.open) {
      last.text = text;
      last.at = new Date();
    } else log.unshift({ bot, text, bad, at: new Date(), open: !bot });
    if (bot && log[1]) log[1].open = false;
    if (log.length > 40) log.pop();
    $$('.fig-log ol').forEach(o => {
      o.innerHTML = log.slice(0, 4).map(entry).join('');
    });
  }

  /* ---------- the surface code, with a decoder on patrol ---------- */
  make.patch = async f => {
    const eng = await decoder(),
      d = 7,
      s = window.QECSessions.create(eng.rawExports, d),
      NS = 'http://www.w3.org/2000/svg';
    const svg = $('svg.patch', f),
      tiles = $$('.tile', svg),
      stage = $('.fig-stage', f),
      err = new Uint8Array(d * d); // 1 = bit flip, 2 = phase flip
    svg.setAttribute('role', 'group');
    svg.setAttribute(
      'aria-label',
      'A patch of 49 qubits in seven rows of seven. Use the arrow keys to move between qubits and Enter to break one.'
    );
    const marks = $('.marks', svg);
    marks.innerHTML = s.stabs
      .map(
        t =>
          `<path class="bang" transform="translate(${t.x + (t.x === 0 ? 0.42 : t.x === 2 * d ? -0.42 : 0)} ${t.y + (t.y === 0 ? 0.42 : t.y === 2 * d ? -0.42 : 0)})" d="M-.09-.36h.18l-.04.44h-.1zM-.085.18h.17v.17h-.17z"/>`
      )
      .join('');
    const bangs = [...marks.children];
    bangs.forEach(b => {
      b.style.display = 'none';
    });
    $('.qubits', svg).innerHTML = s.qubits
      .map(
        (q, i) =>
          `<g class="q" role="button" aria-pressed="false" tabindex="${i === 24 ? 0 : -1}" transform="translate(${q.x} ${q.y})"><circle class="hit-area" r=".94"/><circle class="qubit" r=".32"/><text class="let" y=".27"></text></g>`
      )
      .join('');
    const nodes = $$('.q', svg);
    let pauli = 1,
      patrol = true,
      timer = 0,
      bar = null,
      lost = false,
      busy = false;
    f.classList.add('live');
    const side = el(`<div class="fig-side">
      <p class="fig-status" role="status"></p><div class="countdown" aria-hidden="true"><i></i></div>
      <div class="row" role="group" aria-label="Presets"><span class="row-label">Suggestions for vandals</span><button class="btn" type="button" data-n="1">One qubit</button><button class="btn" type="button" data-n="3">Three in a row</button><button class="btn" type="button" data-n="4">Four in a row</button><button class="btn" type="button" data-n="7">A whole row</button></div>
      <div class="row" role="group" aria-label="Kind of error"><span class="row-label">Kind of error</span><button class="btn" type="button" data-p="1" aria-pressed="true">Bit flip (X)</button><button class="btn" type="button" data-p="2" aria-pressed="false">Phase flip (Z)</button></div>
      <label class="check"><input type="checkbox" checked> SyndromeBot is on patrol</label>
      <div class="row"><button class="btn" type="button" data-now disabled>Revert now</button></div></div>`);
    $('.fig-status', f).remove();
    stage.after(side);
    $('figcaption', f).before(
      el(
        '<div class="fig-log"><b class="log-title">Recent changes to this figure</b><ol><li>None. The patch is in good condition.</li></ol></div>'
      )
    );
    if (log.length) $('.fig-log ol', f).innerHTML = log.slice(0, 4).map(entry).join('');
    $('figcaption', f).innerHTML =
      '<b>Figure 1.</b> A patch of surface code with 49 qubits (dots) and 48 checks (tiles). Select a qubit to break it, or draw along a row. This is the only part of Jasperpedia that readers can damage.';
    const status = $('.fig-status', side),
      now = $('[data-now]', side),
      say = (html, bad) => {
        status.innerHTML = html;
        status.classList.toggle('bad', !!bad);
      };
    const count = () => err.reduce((n, e) => n + (e ? 1 : 0), 0);
    const name = i => `Qubit in row ${Math.floor(i / d) + 1}, column ${(i % d) + 1}`;
    function draw() {
      const syn = s.syndrome();
      let lit = 0;
      tiles.forEach((t, i) => {
        t.classList.toggle('lit', !!syn[i]);
        bangs[i].style.display = syn[i] ? '' : 'none';
        lit += syn[i] ? 1 : 0;
      });
      nodes.forEach((n, i) => {
        n.classList.toggle('bad', !!err[i]);
        n.setAttribute('aria-pressed', !!err[i]);
        n.setAttribute('aria-label', name(i) + (err[i] ? ', broken' : ''));
        $('.let', n).textContent = ['', 'X', 'Z', 'Y'][err[i]];
      });
      return lit;
    }
    function tell() {
      const lit = draw(),
        n = count();
      now.disabled = !n;
      if (!n) {
        say('All 48 checks are satisfied, and for once they are right.');
        return;
      }
      say(
        lit
          ? `<b>${cap(plural(lit, 'check has', 'checks have'))} lit up.</b> ${lit === 1 ? 'It knows' : 'They know'} that something nearby has changed, but not what. ${patrol ? 'SyndromeBot is on its way.' : 'SyndromeBot is on a break.'}`
          : `<b>${cap(plural(n, 'qubit is', 'qubits are'))} broken and no check has noticed.</b>`
      );
    }
    function wait() {
      // SyndromeBot arrives two and a half seconds after the last change
      clearTimeout(timer);
      bar?.cancel();
      bar = null;
      if (!patrol || !count()) return;
      if (!api.calm.matches)
        bar = $('.countdown i', side).animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], {
          duration: 2600,
          easing: 'linear'
        });
      timer = setTimeout(revert, 2600);
    }
    function fresh() {
      s.clear();
      err.fill(0);
      lost = false;
      svg.classList.remove('lost');
      $$('.fixed', svg).forEach(x => x.remove());
    }
    function set(i, on) {
      if (busy) return;
      if (lost) fresh();
      const has = !!(err[i] & pauli);
      if (has === on) return;
      s.toggle(i, pauli === 1 ? 'X' : 'Z');
      err[i] ^= pauli;
    }
    function changed() {
      if (busy) return;
      const n = count();
      if (n) write(false, `broke ${plural(n, 'qubit')}`);
      tell();
      wait();
    }
    function revert() {
      clearTimeout(timer);
      bar?.cancel();
      if (!count() || busy) return;
      const n = count(),
        lit = s.syndrome().some(Boolean),
        r = s.decode(),
        touched = [];
      busy = true;
      for (let i = 0; i < d * d; i++)
        if (r.cx[i] || r.cz[i]) {
          touched.push(i);
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('class', 'fixed');
          c.setAttribute('cx', s.qubits[i].x);
          c.setAttribute('cy', s.qubits[i].y);
          c.setAttribute('r', '.74');
          marks.append(c);
        }
      const left = err.map((e, i) => e ^ (r.cx[i] ? 1 : 0) ^ (r.cz[i] ? 2 : 0)),
        rest = left.filter(Boolean).length;
      s.applyCorrection(r.cx, r.cz);
      now.disabled = true;
      if (r.logical) {
        err.set(left);
        lost = true;
        busy = false;
        draw();
        svg.classList.add('lost');
        write(
          true,
          lit ? `Reverted edits by ${you} to the last good version` : 'All checks satisfied, nothing to do',
          true
        );
        now.disabled = false;
        now.textContent = 'Start again';
        say(
          `<b>All 48 checks are satisfied. The stored qubit is now wrong. SyndromeBot has not noticed.</b>${touched.length ? ` It added ${plural(touched.length, 'error')} of its own to your ${spell(n)}, and together they reach from one side to the other.` : ''}`,
          true
        );
        return;
      }
      say(lit ? 'SyndromeBot is reverting your edit.' : 'SyndromeBot sees nothing to revert.');
      write(true, lit ? `Reverted ${plural(n, 'edit')} by ${you} to the last good version` : 'All checks satisfied, nothing to do');
      setTimeout(
        () => {
          busy = false;
          fresh();
          draw();
          say(
            !lit
              ? '<b>No check noticed.</b> Your edits cancel one another out, so SyndromeBot did nothing, and nothing needed doing.'
              : rest
              ? '<b>Reverted.</b> SyndromeBot took a different route from yours and arrived in the same place, which counts. The stored qubit is unharmed.'
              : `<b>Reverted.</b> The stored qubit is unharmed. SyndromeBot was never told what you did.`
          );
        },
        api.calm.matches ? 500 : 1100
      );
      draw();
      tiles.forEach(t => t.classList.remove('lit'));
      bangs.forEach(b => {
        b.style.display = 'none';
      });
    }
    now.onclick = () => {
      if (lost) {
        fresh();
        now.textContent = 'Revert now';
        tell();
        say('The stored qubit has been replaced with another one. Nobody will mention it.');
      } else revert();
    };
    side.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.p) {
        pauli = +b.dataset.p;
        $$('[data-p]', side).forEach(x => x.setAttribute('aria-pressed', x === b));
      }
      if (b.dataset.n && !busy) {
        const n = +b.dataset.n;
        fresh();
        now.textContent = 'Revert now';
        const mid = 3;
        for (let i = 0; i < n; i++) {
          const k = n === 1 ? 24 : pauli === 1 ? mid * d + i : i * d + mid;
          set(k, true);
        }
        changed();
      }
    });
    $('input', side).onchange = e => {
      patrol = e.target.checked;
      if (!lost) {
        tell();
        wait();
      }
    };
    // pointer: tap to break or mend one, draw sideways (or any way with a mouse) to do several
    const at = e => {
      const m = svg.getScreenCTM().inverse(),
        x = e.clientX * m.a + m.e,
        y = e.clientY * m.d + m.f,
        c = Math.round((x - 1) / 2),
        r = Math.round((y - 1) / 2);
      return c < 0 || r < 0 || c >= d || r >= d || Math.hypot(x - 2 * c - 1, y - 2 * r - 1) > 0.98 ? -1 : r * d + c;
    };
    let drag = null;
    svg.addEventListener('pointerdown', e => {
      const q = at(e);
      if (q < 0 || busy || e.button) return;
      drag = { q, on: lost || !(err[q] & pauli), x: e.clientX, y: e.clientY, moved: false };
    });
    svg.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 12) return;
        drag.moved = true;
        try {
          svg.setPointerCapture(e.pointerId);
        } catch (x) {
          /* fine */
        }
        now.textContent = 'Revert now';
        set(drag.q, drag.on);
        clearTimeout(timer);
      }
      const q = at(e);
      if (q >= 0) set(q, drag.on);
      draw();
    });
    svg.addEventListener('pointerup', () => {
      if (!drag) return;
      if (!drag.moved) {
        now.textContent = 'Revert now';
        set(drag.q, drag.on);
        focusOn(drag.q);
      }
      drag = null;
      changed();
    });
    svg.addEventListener('pointercancel', () => {
      if (drag?.moved) changed();
      drag = null;
    });
    const focusOn = (i, go) => {
      nodes.forEach((n, k) => {
        n.tabIndex = k === i ? 0 : -1;
      });
      if (go) nodes[i].focus();
    };
    svg.addEventListener('keydown', e => {
      const i = nodes.indexOf(document.activeElement);
      if (i < 0) return;
      const r = Math.floor(i / d),
        c = i % d;
      const to = {
        ArrowLeft: c ? i - 1 : i,
        ArrowRight: c < d - 1 ? i + 1 : i,
        ArrowUp: r ? i - d : i,
        ArrowDown: r < d - 1 ? i + d : i,
        Home: r * d,
        End: r * d + d - 1
      }[e.key];
      if (to !== undefined) {
        e.preventDefault();
        focusOn(to, true);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        now.textContent = 'Revert now';
        set(i, lost || !(err[i] & pauli));
        changed();
      }
    });
    draw();
    say('All 48 checks are satisfied. Nobody has vandalized this patch yet.');
  };

  /* ---------- does a bigger patch help? ---------- */
  make.trials = async f => {
    const eng = await decoder(),
      D = [3, 5, 7],
      S = D.map(d => window.QECSessions.create(eng.rawExports, d)),
      WANT = 5000;
    let p = 0.05,
      run = 0,
      got = [
        [1000, 36],
        [1000, 25],
        [1000, 17]
      ]; // measured beforehand, until this device has its own
    const stage = $('.fig-stage', f);
    stage.innerHTML = `<label class="slider"><span>Noise</span><input type="range" min="1" max="20" value="5" aria-label="Noise, in percent"><output>5%</output></label>
      <p class="chart-title">How often SyndromeBot gets it wrong</p><ol class="bars">${D.map(d => `<li><span class="bar-name">${d} × ${d} patch</span><span class="bar"></span><span class="bar-num"></span></li>`).join('')}</ol><p class="fig-readout" role="status"></p>`;
    $('figcaption', f).innerHTML =
      '<b>Figure 2.</b> Five thousand broken patches of each size, repaired on your device whenever the noise is changed. Each qubit is flipped with the chance shown.';
    fill($('input', stage));
    const input = $('input', stage),
      out = $('output', stage),
      bars = $$('.bar', stage),
      nums = $$('.bar-num', stage),
      say = $('.fig-readout', stage);
    const paint = () =>
      got.forEach(([n, bad], i) => {
        const r = n ? bad / n : 0;
        bars[i].style.width = `calc((100% - 70px) * ${Math.min(1, r / 0.42)})`;
        nums[i].textContent = (100 * r).toFixed(1) + '%';
      });
    function go() {
      const me = ++run;
      got = D.map(() => [0, 0]);
      say.textContent = 'Breaking patches.';
      const step = () => {
        if (me !== run) return;
        if (!f.isConnected) return;
        const t0 = performance.now();
        let done = true;
        while (performance.now() - t0 < 11) {
          done = true;
          D.forEach((d, i) => {
            if (got[i][0] >= WANT) return;
            done = false;
            const s = S[i];
            for (let k = 0; k < 6; k++) {
              s.clear();
              for (let q = 0; q < d * d; q++) if (Math.random() < p) s.toggle(q, 'X');
              got[i][1] += s.decode().logical ? 1 : 0;
              got[i][0]++;
            }
          });
          if (done) break;
        }
        paint();
        if (!done) {
          requestAnimationFrame(step);
          return;
        }
        const [a, , c] = got.map(([n, b]) => b / n),
          pc = Math.round(p * 100) + '%';
        say.innerHTML =
          c < a * 0.8
            ? `<b>At ${pc} noise, bigger is better.</b> The largest patch fails least often.`
            : c > a * 1.12
              ? `<b>At ${pc} noise, bigger is worse.</b> The largest patch mainly offers more places to break.`
              : `<b>At ${pc} noise it hardly matters</b> how big the patch is. Somewhere around here is the threshold.`;
      };
      requestAnimationFrame(step);
    }
    let wait = 0;
    input.oninput = () => {
      p = input.value / 100;
      out.textContent = input.value + '%';
      clearTimeout(wait);
      wait = setTimeout(go, 90);
    };
    paint();
    seen(f, go);
  };
  // run once, the first time something is on screen
  function seen(node, fn) {
    const o = new IntersectionObserver(
      E => {
        if (E.some(e => e.isIntersecting)) {
          o.disconnect();
          fn();
        }
      },
      { rootMargin: '80px' }
    );
    o.observe(node);
  }

  /* ---------- star polygons: the same dots in a different order ---------- */
  const pt = (i, n, r) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  const WORDS = { 5: 'Five', 7: 'Seven', 11: 'Eleven', 13: 'Thirteen', 17: 'Seventeen' };
  make.star = f => {
    let p = 11,
      k = 4,
      anim = 0;
    const svg = $('svg', f),
      side = $('.fig-side', f),
      dots = $('.dots', svg),
      star = $('.star', svg);
    side.innerHTML = `<div class="row" role="group" aria-label="Number of values, p"><span class="row-label">Values, <i>p</i></span>${[5, 7, 11, 13, 17].map(n => `<button class="btn square" type="button" data-p="${n}" aria-pressed="${n === p}">${n}</button>`).join('')}</div>
      <label class="slider"><span>Step, <i>θ</i></span><input type="range" min="1" max="10" value="4" aria-label="Step, theta"><output>4</output></label><p class="fig-readout" aria-live="polite"></p>`;
    fill($('input', side));
    const input = $('input', side),
      out = $('output', side),
      read = $('.fig-readout', side);
    function show(quiet) {
      cancelAnimationFrame(anim);
      const order = Array.from({ length: p }, (_, i) => (i * k) % p),
        P = order.concat(0).map(i => pt(i, p, 100));
      star.setAttribute('d', P.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('') + 'Z');
      dots.innerHTML = Array.from({ length: p }, (_, i) => {
        const [x, y] = pt(i, p, 100),
          [a, b] = pt(i, p, 119);
        return `<circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><text x="${a.toFixed(1)}" y="${(b + 5).toFixed(1)}">${i}</text>`;
      }).join('');
      read.innerHTML = `${WORDS[p]} values, visited in steps of ${k}: <span class="order">${order.map(i => `<span>${i}</span>`).join(', ')}</span>.${k === 1 ? ' This is the ordinary order.' : k === p - 1 ? ' This is the ordinary order, backwards.' : ''}`;
      svg.setAttribute('aria-label', `${WORDS[p]} dots on a circle, joined in steps of ${k}.`);
      star.style.strokeDasharray = '';
      star.style.strokeDashoffset = '';
      star.style.fillOpacity = '';
      if (quiet || api.calm.matches) return;
      const len = star.getTotalLength(),
        t0 = performance.now(),
        T = 1500,
        spans = $$('.order span', read),
        C = $$('.dot', dots);
      star.style.strokeDasharray = len;
      star.style.fillOpacity = 0;
      const tick = t => {
        const u = Math.min(1, (t - t0) / T),
          at = Math.floor(u * p);
        star.style.strokeDashoffset = len * (1 - u);
        C.forEach(c => c.classList.remove('now'));
        spans.forEach((s, i) => s.classList.toggle('later', i > at));
        if (u < 1) {
          C[order[at]]?.classList.add('now');
          anim = requestAnimationFrame(tick);
        } else {
          star.style.strokeDasharray = '';
          star.style.strokeDashoffset = '';
          star.style.fillOpacity = '';
        }
      };
      anim = requestAnimationFrame(tick);
    }
    side.addEventListener('click', e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      p = +b.dataset.p;
      $$('[data-p]', side).forEach(x => x.setAttribute('aria-pressed', x === b));
      input.max = p - 1;
      k = Math.min(k, p - 1);
      input.value = k;
      fill(input);
      out.textContent = k;
      show();
    });
    input.oninput = () => {
      k = +input.value;
      out.textContent = k;
      show();
    };
    show(true);
    seen(f, () => show());
  };

  /* ---------- zero out of ones ---------- */
  const SHORT = { 3: [1, 1, 1], 5: [1, 2], 7: [1, 2, 3], 11: [1, 1, 3], 13: [2, 3], 101: [1, 10] };
  make.zero = f => {
    let p = 5,
      used = [],
      timer = 0;
    const svg = $('svg', f),
      side = $('.fig-side', f),
      group = $('.dots', svg);
    const hops = el('<svg><g class="hops"></g></svg>').firstElementChild;
    $$('.hop', svg).forEach(h => h.remove());
    group.before(hops);
    side.innerHTML = `<p class="fig-status sum" role="status"></p><div class="row" role="group" aria-label="Hours on the clock, p"><span class="row-label">Hours on the clock, <i>p</i></span>${Object.keys(
      SHORT
    )
      .map(n => `<button class="btn square" type="button" data-p="${n}" aria-pressed="${+n === p}">${n}</button>`)
      .join('')}</div>
      <div class="row thetas" role="group" aria-label="Use a copy"></div><div class="row"><button class="btn" type="button" data-auto="new">Show the short way</button><button class="btn" type="button" data-auto="old">Show the old way</button><button class="btn" type="button" data-clear>Start again</button></div>`;
    const say = $('.sum', side),
      thetas = $('.thetas', side),
      total = () => used.reduce((a, t) => a + t * t, 0);
    // the way from one hour to another: a shallow curve for a short hop, a lane inside the dial for a long one
    const at = (hour, r) =>
      pt(hour, p, r)
        .map(v => v.toFixed(1))
        .join(' ');
    const arc = (a, b) => {
      const span = (b - a) / p;
      if (span <= 0.5) {
        const bend = 96 * Math.cos(Math.PI * span) - Math.min(26, 6 + 80 * span);
        return `M${at(a, 96)}Q${at((a + b) / 2, bend)} ${at(b, 96)}`;
      }
      const steps = Math.ceil(span * 72);
      return Array.from({ length: steps + 1 }, (_, i) => {
        const t = i / steps;
        return (i ? 'L' : 'M') + at(a + (b - a) * t, 96 - 26 * Math.sin(Math.PI * t));
      }).join('');
    };
    function dial() {
      const big = p > 20;
      group.innerHTML = Array.from({ length: p }, (_, i) => {
        const [x, y] = pt(i, p, 100),
          [a, b] = pt(i, p, 121);
        return `<circle class="dot${i ? '' : ' home'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i ? (big ? 1.8 : 5) : 8}"/>${!big || (i % 10 === 0 && i < 100) ? `<text x="${a.toFixed(1)}" y="${(b + 5).toFixed(1)}">${i}</text>` : ''}`;
      }).join('');
      const T = Array.from({ length: Math.min(10, (p - 1) / 2) }, (_, i) => i + 1);
      thetas.innerHTML =
        `<span class="row-label">Use a copy, stretched by <i>θ</i></span>` +
        T.map(
          t =>
            `<button class="btn square" type="button" data-t="${t}" aria-label="Stretch by ${t}, which adds ${t * t}"><i>θ</i> = ${t}</button>`
        ).join('');
    }
    const sum = () =>
      used.length > 12
        ? `1 + 1 + 1 + … + 1 = ${total()}`
        : used.map(t => `${t}<sup>2</sup>`).join(' + ') + ` = ${total()}`;
    function show(moved) {
      let a = 0,
        o = '';
      used.forEach((t, i) => {
        const b = a + ((t * t) % p);
        o += `<path class="hop${i < used.length - 1 ? ' old' : ''}" d="${arc(a, b)}"/>`;
        a = b % p;
      });
      const [x, y] = pt(a, p, 100);
      hops.innerHTML = o + `<circle class="hand" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/>`;
      const h = $('.hop:last-of-type', hops);
      if (moved && h && !api.calm.matches && used.length < 13) {
        const L = h.getTotalLength();
        h.style.strokeDasharray = L;
        h.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 420, easing: 'ease-out' }).onfinish =
          () => {
            h.style.strokeDasharray = '';
          };
      }
      const n = used.length,
        z = n && total() % p === 0,
        best = SHORT[p].length;
      say.innerHTML = !n
        ? `Every copy adds its label to the total. Get the hand back to 0 on a clock with ${p} hours, using as few copies as possible.`
        : z
          ? `<b>${sum()}, which is zero.</b> ${n === best ? `${n === 2 ? 'Two' : 'Three'} copies, and it cannot be done with fewer.` : `It took ${spell(n)} copies. It can be done with ${spell(best)}.`}${n < p ? ` Adding ones takes ${p}.` : ''}`
          : `${sum()}${total() >= p ? `, which is ${total() % p}` : ''}. ${cap(plural(n, 'copy', 'copies'))} so far.`;
      f.classList.toggle('zeroed', !!z);
    }
    function play(list, ms) {
      clearTimeout(timer);
      used = [];
      show();
      let i = 0;
      const next = () => {
        used.push(list[i++]);
        show(true);
        if (i < list.length) timer = setTimeout(next, ms);
      };
      timer = setTimeout(next, api.calm.matches ? 0 : 350);
    }
    side.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      clearTimeout(timer);
      if (b.dataset.p) {
        p = +b.dataset.p;
        $$('[data-p]', side).forEach(x => x.setAttribute('aria-pressed', x === b));
        used = [];
        dial();
        show();
      } else if (b.dataset.t) {
        if (used.length && total() % p === 0) used = [];
        if (used.length < 101) used.push(+b.dataset.t);
        show(true);
      } else if (b.dataset.auto) {
        const l = b.dataset.auto === 'new' ? SHORT[p] : Array(p).fill(1);
        if (api.calm.matches) {
          used = l.slice();
          show();
        } else play(l, l.length > 20 ? 45 : l.length > 6 ? 240 : 650);
      } else {
        used = [];
        show();
      }
    });
    dial();
    show();
  };

  /* ---------- 966 ideas ---------- */
  make.crosses = f => {
    const N = 966,
      svg = $('svg', f),
      field = $('.field', svg),
      NS = svg.namespaceURI,
      pick = document.createElementNS(NS, 'rect');
    pick.setAttribute('class', 'pick');
    pick.setAttribute('width', 12);
    pick.setAttribute('height', 12);
    pick.style.display = 'none';
    svg.append(pick);
    const ui = el(
      `<div><div class="idea-row"><label class="slider"><span>Idea no.</span><input type="range" min="1" max="${N}" value="1" aria-label="Idea number"><output>1</output></label><p class="fig-readout" role="status">Look up any idea to see how it went.</p></div><label class="check"><input type="checkbox"> Show only breakthroughs</label></div>`
    );
    $('.legend', f).before(ui);
    const input = $('[type=range]', ui),
      out = $('output', ui),
      read = $('.fig-readout', ui),
      only = $('[type=checkbox]', ui);
    const show = n => {
      pick.style.display = '';
      pick.setAttribute('x', ((n - 1) % 42) * 10 - 1);
      pick.setAttribute('y', Math.floor((n - 1) / 42) * 10 - 1);
      input.value = n;
      fill(input);
      out.textContent = n;
      read.innerHTML = `<b>No. ${n}.</b> Ruled out.`;
    };
    input.oninput = () => {
      if (only.checked) {
        only.checked = false;
        only.onchange();
      }
      show(+input.value);
    };
    const from = e => {
      if (only.checked) return;
      const r = svg.getBoundingClientRect(),
        c = Math.floor(((e.clientX - r.left) / r.width) * 42),
        w = Math.floor(((e.clientY - r.top) / r.height) * 23);
      if (c >= 0 && c < 42 && w >= 0 && w < 23) show(w * 42 + c + 1);
    };
    svg.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') from(e);
    });
    svg.addEventListener('click', from);
    const none = document.createElementNS(NS, 'text');
    none.setAttribute('class', 'empty-note');
    none.setAttribute('x', 210);
    none.setAttribute('y', 120);
    none.textContent = 'Showing 0 of 966.';
    only.onchange = () => {
      field.style.display = only.checked ? 'none' : '';
      pick.style.display = 'none';
      if (only.checked) {
        svg.append(none);
        read.textContent = 'Nothing to look up.';
      } else {
        none.remove();
        read.textContent = 'Look up any idea to see how it went.';
      }
    };
  };

  /* ---------- the line chart: read values off with a pointer or the arrow keys ---------- */
  make.ft = f => {
    const D = [9, 11, 13, 15, 17, 19],
      A = [0.006, 0.288, 0.703, 0.775, 0.794, 0.79],
      B = [0.003, 0.222, 0.549, 0.607, 0.612, null],
      stage = $('.fig-stage', f),
      svg = $('.chart', f),
      cursor = $('.cursor', svg);
    const tip = el('<div class="chart-tip" hidden></div>');
    stage.style.position = 'relative';
    stage.append(tip);
    let on = -1;
    const show = i => {
      on = i;
      if (i < 0) {
        cursor.innerHTML = '';
        tip.hidden = true;
        return;
      }
      const x = 46 + i * 62;
      cursor.innerHTML = `<line x1="${x}" x2="${x}" y1="24" y2="232"/>`;
      tip.innerHTML = `<b>Distance ${D[i]}</b><br><span class="key s1"></span>Cultivated ${A[i].toFixed(3)}<br><span class="key s2"></span>Injected ${B[i] === null ? 'not run' : B[i].toFixed(3)}`;
      tip.hidden = false;
      const s = svg.getBoundingClientRect(),
        b = stage.getBoundingClientRect(),
        k = s.width / 392,
        px = x * k;
      const left = px + tip.offsetWidth + 16 < b.width ? px + 12 : px - tip.offsetWidth - 12;
      tip.style.left = Math.max(0, left) + 'px';
      tip.style.top = s.top - b.top + (i < 2 ? 44 : 86) * k + 'px';
    };
    const at = e => {
      const r = svg.getBoundingClientRect();
      return Math.max(0, Math.min(5, Math.round((((e.clientX - r.left) / r.width) * 392 - 46) / 62)));
    };
    svg.addEventListener('pointermove', e => show(at(e)));
    svg.addEventListener('pointerdown', e => show(at(e)));
    svg.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse') show(-1);
    });
    svg.tabIndex = 0;
    svg.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(Math.min(5, on + 1));
      else if (e.key === 'ArrowLeft') show(Math.max(0, on - 1));
      else return;
      e.preventDefault();
    });
    svg.addEventListener('blur', () => show(-1));
  };

  /* ---------- counting stripes, against a neural network ---------- */
  const FIRST = {
    n: 5,
    net: 5,
    old: 6,
    lines: [
      [28, 104, 21, 64],
      [44, 101, 39, 61],
      [61, 104, 53, 56],
      [78, 104, 73, 62],
      [96, 104, 90, 61]
    ]
  };
  const VIRIDIS = [
    [68, 1, 84],
    [72, 40, 120],
    [62, 73, 137],
    [49, 104, 142],
    [38, 130, 142],
    [31, 158, 137],
    [53, 183, 121],
    [109, 205, 89],
    [180, 222, 44],
    [253, 231, 37]
  ];
  make.csm = f => {
    const box = $('.csm-map', f),
      side = $('.fig-side', f);
    let net = null,
      map = null,
      truth = FIRST,
      score = null,
      round = 0;
    side.innerHTML = `<p class="fig-readout" role="status"></p><div class="row guess" role="group" aria-label="Your count"></div><div class="row"><button class="btn" type="button" data-next hidden>Another map</button></div><div class="tally" hidden></div>`;
    const read = $('.fig-readout', side),
      guess = $('.guess', side),
      next = $('[data-next]', side),
      tally = $('.tally', side);
    const overlay = L => {
      $('svg', box)?.remove();
      if (L)
        box.append(
          el(
            `<svg viewBox="0 0 128 128" aria-hidden="true">${L.map(l => `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`).join('')}</svg>`
          )
        );
    };
    function ask() {
      overlay(null);
      read.innerHTML = `<b>${round ? 'And this one?' : 'How many stripes are there?'}</b> Count the bright, nearly vertical ones. Each is one electron.`;
      guess.innerHTML = Array.from(
        { length: 10 },
        (_, i) => `<button class="btn square" type="button" data-g="${i + 1}">${i + 1}</button>`
      ).join('');
      guess.hidden = false;
      next.hidden = true;
    }
    guess.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) reveal(+b.dataset.g);
    });
    function reveal(g) {
      const t = truth,
        ok = x => x === t.n;
      score ||= [0, 0, 0];
      round++;
      [g, t.net, t.old].forEach((x, i) => {
        score[i] += ok(x) ? 1 : 0;
      });
      overlay(t.lines);
      guess.hidden = true;
      next.hidden = false;
      next.textContent = 'Another map';
      read.innerHTML = `<b>There ${t.n === 1 ? 'is' : 'are'} ${t.n}.</b> You said ${g}. The neural network said ${t.net}. The older method said ${t.old}.`;
      tally.hidden = false;
      tally.innerHTML = `<table class="wikitable"><caption>Right so far</caption><tbody><tr><th scope="row">You</th><td class="num">${score[0]} of ${round}</td></tr><tr><th scope="row">Neural network</th><td class="num">${score[1]} of ${round}</td></tr><tr><th scope="row">Older method</th><td class="num">${score[2]} of ${round}</td></tr></tbody></table>`;
    }
    next.onclick = async () => {
      next.disabled = true;
      if (!net) read.innerHTML = 'Fetching the network. It is small, but it has to come from somewhere.';
      try {
        if (!net) {
          for (const s of ['csm-gen', 'csm-decode', 'csm-client']) await script(`csm/${s}.js`);
          net = await window.CSM.create('csm/');
        }
        for (let i = 0; i < 6; i++) {
          map = net.newMap('clean');
          if (map.label.n >= 1 && map.label.n <= 10) break;
        }
        const r = await net.count(map);
        truth = { n: map.label.n, net: r.n, old: r.classical, lines: r.lines.map(l => [l.xs, l.ys, l.xe, l.ye]) };
        paint(map.img);
        ask();
      } catch (e) {
        read.textContent = 'The network could not be fetched. The first map is all there is.';
      }
      next.disabled = false;
    };
    function paint(img) {
      let c = $('canvas', box);
      if (!c) {
        c = document.createElement('canvas');
        c.width = c.height = 128;
        c.setAttribute('role', 'img');
        $('img', box).replaceWith(c);
      }
      c.setAttribute('aria-label', 'A new synthetic charge-stability map');
      const g = c.getContext('2d'),
        d = g.createImageData(128, 128);
      for (let i = 0; i < img.length; i++) {
        const v = Math.max(0, Math.min(0.9999, img[i])) * 9,
          a = VIRIDIS[Math.floor(v)],
          b = VIRIDIS[Math.floor(v) + 1],
          t = v % 1;
        for (let k = 0; k < 3; k++) d.data[i * 4 + k] = a[k] + (b[k] - a[k]) * t;
        d.data[i * 4 + 3] = 255;
      }
      g.putImageData(d, 0, 0);
    }
    $('figcaption', f).innerHTML =
      '<b>Figure 1.</b> A charge-stability map. It is synthetic: a program drew it, stripes and noise included. The network is Sands’s small copy of one by <a class="ext" href="https://arxiv.org/abs/2607.20871" target="_blank" rel="noopener">Vallabhapurapu and others</a>. It runs on your device.';
    ask();
  };

  /* ---------- lists of what has happened ---------- */
  make.contribs = f => {
    f.innerHTML = log.some(l => l.bot)
      ? `<p>Since this page was opened:</p><ul class="mine">${log
          .filter(l => l.bot)
          .map(entry)
          .join('')}</ul>`
      : '<p>SyndromeBot has made no edits since you arrived. It is waiting at <a href="#surface-code">Figure 1</a>.</p>';
  };
  make.recent = f => {
    const u = $('.mine', f);
    if (log.length) u.innerHTML = log.map(entry).join('');
    else u.innerHTML = '<li>Nothing has been broken yet. <a href="#surface-code">Figure 1</a> is open.</li>';
  };
  const AGAIN = ['contribs', 'recent'];

  make.onthisday = f => {
    const ul = $('ul', f),
      items = $$('li', ul),
      t = new Date(),
      day = (m, d) => (Date.UTC(2025, m, d) - Date.UTC(2025, 0, 1)) / 864e5,
      today = day(t.getMonth(), t.getDate()),
      label = `${t.getDate()} ${api.MONTHS[t.getMonth()]}`;
    const near = items
        .map(li => {
          const [, m, d] = li.dataset.date.split('-').map(Number),
            g = Math.abs(day(m - 1, d) - today);
          return { li, gap: Math.min(g, 365 - g) };
        })
        .sort((a, b) => a.gap - b.gap),
      hit = near.filter(x => !x.gap);
    ul.replaceChildren(...(hit.length ? hit : near.slice(0, 3)).map(x => x.li));
    ul.before(
      el(
        `<p class="today"><b>${label}</b>${hit.length ? '' : ': Nothing has happened on this day yet. The nearest things that have:'}</p>`
      )
    );
    if (!hit.length)
      $$('li', ul)
        .sort((a, b) => (a.dataset.date < b.dataset.date ? -1 : 1))
        .forEach(li => ul.append(li));
  };

  /* ---------- comparing two revisions ---------- */
  make.history = async f => {
    const list = $('.revs', f),
      rows = $$('li', list),
      bar = $('.compare', f),
      all = await api.loadCommits().catch(() => null);
    if (!all) return;
    const btn = el('<button class="btn" type="button">Compare selected revisions</button>'),
      diff = el(
        '<div class="diff" role="region" aria-label="Difference between revisions" tabindex="-1" hidden></div>'
      );
    bar.prepend(btn);
    bar.after(diff);
    const chosen = n => $(`input[name=${n}]:checked`, list)?.value,
      index = id => all.findIndex(c => c[0] === id);
    const mark = () => {
      const a = chosen('old'),
        b = chosen('new');
      rows.forEach(r => {
        const v = $('input', r).value;
        r.classList.toggle('picked', v === a || v === b);
      });
    };
    list.addEventListener('change', mark);
    mark();
    btn.onclick = () => {
      let i = index(chosen('old')),
        j = index(chosen('new'));
      if (i === j) {
        diff.hidden = false;
        diff.innerHTML = '<p>These are the same revision. Nothing changed.</p>';
        return;
      }
      if (i < j) [i, j] = [j, i];
      const A = all[i],
        B = all[j],
        hours = (new Date(B[1].replace(' ', 'T')) - new Date(A[1].replace(' ', 'T'))) / 36e5,
        gap = i - j - 1,
        days = Math.floor(hours / 24);
      const wa = new Set(A[2].toLowerCase().match(/[\p{L}\p{N}'’-]+/gu)),
        wb = new Set(B[2].toLowerCase().match(/[\p{L}\p{N}'’-]+/gu)),
        lit = (t, other) =>
          esc(t).replace(/[\p{L}\p{N}'’-]+(?![^&\s]*;)/gu, w => (other.has(w.toLowerCase()) ? w : `<mark>${w}</mark>`));
      const time =
          hours < 1
            ? plural(Math.max(1, Math.round(hours * 60)), 'minute')
            : hours < 48
              ? plural(Math.round(hours), 'hour')
              : plural(days, 'day'),
        side = (c, k, o) =>
          `<div class="diff-${k}"><b>Revision as of ${api.stamp(c[1])}</b><p>${lit(c[2], o)}</p></div>`;
      diff.innerHTML = `<div class="diff-pair">${side(A, 'old', wb)}${side(B, 'new', wa)}</div><p class="diff-gap">${gap ? `(${gap === 1 ? 'One intermediate revision' : gap + ' intermediate revisions'} by the same user not shown)` : '(No intermediate revisions)'} Time spent: ${time}.</p>`;
      diff.hidden = false;
      diff.focus({ preventScroll: true });
      const r = diff.getBoundingClientRect();
      if (r.top < 70 || r.top > innerHeight - 160) scrollTo({ top: r.top + scrollY - 120 });
    };
  };

  /* ---------- giving ---------- */
  const THANKS = {
    job: 'Thank you. This is the largest of the amounts available.',
    interview: 'Thank you. You have already done the background reading.',
    question: 'Thank you. An answer will be attempted.',
    secret: 'Thank you. You and Jasper are now even.'
  };
  make.appeal = f => {
    const to = $('.give-to', f),
      first = to.innerHTML;
    to.setAttribute('role', 'status');
    $$('.amount', f).forEach(a =>
      a.addEventListener('click', () => {
        const s = decodeURIComponent(a.href.split('subject=')[1]);
        to.innerHTML = `<b>${THANKS[a.dataset.give]}</b> If no email window has opened, write to <a href="${a.href}">jaspersands02@gmail.com</a> and call it “${esc(s)}”.`;
      })
    );
  };
  make.search = f => {
    f.innerHTML = '<p>Type something into the search field at the top of the page.</p>';
  };

  function start(node, a) {
    if (!api) {
      api = a;
      ({ $, $$, el, esc, icon } = a);
    }
    for (const f of [...(node.matches('[data-figure]') ? [node] : []), ...$$('[data-figure]', node)]) {
      const n = f.dataset.figure;
      if (!make[n] || f.closest('.sec-body[hidden]') || (f.dataset.live && !AGAIN.includes(n))) continue;
      f.dataset.live = 'yes';
      Promise.resolve()
        .then(() => make[n](f))
        .catch(e => {
          console.info(`Figure ${n} stays still: ${e.message}`);
        });
    }
    $$('.turn-slot:empty', node).forEach(s => {
      const b = el('<button class="btn" type="button">Turn the page around</button>'),
        cell = s.closest('td'),
        note = $('.infobox-caption', cell),
        first = note.innerHTML;
      s.append(b);
      b.onclick = () => {
        const on = $('img', cell).classList.toggle('turned');
        b.textContent = on ? 'Turn it back' : 'Turn the page around';
        note.innerHTML = on ? 'The report, turned around. The result is still not on it.' : first;
      };
    });
  }
  return { start };
})();
