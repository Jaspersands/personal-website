/* 2010.js: a lamp you can switch off, icons you can annoy, and the hardware. */
'use strict';
(window.YEARS = window.YEARS || {})[2010] = {
  greeting: 'Bound in genuine imitation leather',
  label: 'Touch screens are new, so everything looks like a thing you can touch.',
  fonts: ['400 60px Lobster', '400 24px "League Gothic"'],
  pictures: ['linen', 'leather', 'wood', 'cork', 'paper', 'torn'].map(n => `img/10/${n}.webp`),

  enter(s) {
    const { $, $$, add, page } = s;

    /* ------------------------------ the lamp */
    add('<div class="dark" aria-hidden="true"></div>', page);
    const lamp = add('<button type="button" class="lamp" role="switch" aria-checked="true"><i aria-hidden="true"></i><span>Lamp</span></button>', $('#top'), 'prepend'), hello = $('#greeting'), was = hello.textContent;
    s.on(lamp, 'click', () => { const out = page.classList.toggle('lights-out'); lamp.setAttribute('aria-checked', !out); hello.textContent = out ? 'This line glows in the dark' : was; });
    s.undo(() => page.classList.remove('lights-out'));

    /* ------------------------------ small hardware, all drawn */
    add('<svg class="clip" viewBox="0 0 30 74" aria-hidden="true"><path d="M8 24V60a7 7 0 0 0 14 0V13a9.500 9.500 0 0 0-19 0v45" transform="translate(2 1)" fill="none" stroke="#6d747a" stroke-width="4" stroke-linecap="round"/><path d="M8 24V60a7 7 0 0 0 14 0V13a9.500 9.500 0 0 0-19 0v45" transform="translate(1.500 .5)" fill="none" stroke="#dfe5e9" stroke-width="2" stroke-linecap="round"/></svg>', $('#hello'));
    /* a rubber stamp, not pressed evenly */
    add(`<svg class="stamp" viewBox="0 0 170 74" role="img" aria-label="Stamp: right every time"><defs><filter id="ink10" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.500"/><feComposite in="SourceGraphic" operator="in"/></filter></defs><g filter="url(#ink10)" fill="none" stroke="#b3201a"><rect x="4" y="4" width="162" height="66" rx="8" stroke-width="5"/><rect x="11" y="11" width="148" height="52" rx="4" stroke-width="1.800"/><text x="85" y="34" text-anchor="middle" fill="#b3201a" stroke="none" font-family="League Gothic, Impact, sans-serif" font-size="25" letter-spacing="1.500">RIGHT EVERY</text><text x="85" y="58" text-anchor="middle" fill="#b3201a" stroke="none" font-family="League Gothic, Impact, sans-serif" font-size="25" letter-spacing="1.500">SINGLE TIME</text></g></svg>`, $('#paper'));
    ['', 'b', 'g', 'y'].forEach((c, i) => add(`<span class="pin ${c}" aria-hidden="true"></span>`, $$('#outside .item')[i].querySelector('.photo')));
    /* a stamp with a bicycle on it, cancelled in advance */
    const holes = []; for (let i = 0; i <= 8; i++) for (const y of [0, 116]) holes.push(`<circle cx="${i * 12}" cy="${y}" r="3.600"/>`); for (let i = 1; i < 10; i++) for (const x of [0, 96]) holes.push(`<circle cx="${x}" cy="${i * 11.6}" r="3.600"/>`);
    add(`<div class="post" role="img" aria-label="A postage stamp with a bicycle, postmarked July 2027"><svg viewBox="0 0 96 116" aria-hidden="true"><defs><mask id="perf10"><rect width="96" height="116" fill="#fff"/><g fill="#000">${holes.join('')}</g></mask></defs><g mask="url(#perf10)"><rect width="96" height="116" fill="#fffdf6"/><rect x="9" y="9" width="78" height="98" fill="#2f6f8f"/><circle cx="66" cy="34" r="11" fill="#ffd36b"/><path d="M9 72l20-27 13 15 14-22 31 38v31H9z" fill="#174a63"/><path d="M9 88h78v19H9z" fill="#c8a25d"/><g transform="translate(24 57) scale(.72)" color="#fffdf6" fill="currentColor">${ICONS.outside}</g><text x="14" y="25" font-family="League Gothic, Impact, sans-serif" font-size="17" fill="#fffdf6">6200 mi</text></g><g fill="none" stroke="#2a2220" stroke-width="1.600" opacity=".72" transform="rotate(-14 4 92)"><circle cx="4" cy="92" r="28"/><circle cx="4" cy="92" r="19"/><path d="M34 82c10-5 18 5 28 0s18 5 28 0M34 92c10-5 18 5 28 0s18 5 28 0M34 102c10-5 18 5 28 0s18 5 28 0"/><text x="4" y="89" text-anchor="middle" stroke="none" fill="#2a2220" font-family="League Gothic, Impact, sans-serif" font-size="13">JULY</text><text x="4" y="102" text-anchor="middle" stroke="none" fill="#2a2220" font-family="League Gothic, Impact, sans-serif" font-size="13">2027</text></g></svg></div>`, $('#contact .body'), 'prepend');

    /* tear-off calendars: the last word is the year */
    for (const i of $$('#work .list i')) { const html = i.innerHTML, w = i.textContent.split(' '); i.innerHTML = (w.length > 1 ? `<small>${w.slice(0, -1).join(' ')} </small>` : '<small>all of </small>') + w[w.length - 1]; s.undo(() => { i.innerHTML = html; }); }

    /* ------------------------------ icons on the shelf */
    const look = { 'stabilizer-qec': ['#6fc1f0', '#0d4f96'], 'ft-algorithms': ['#ffb65c', '#b84400'], 'q-search': ['#b79af0', '#4b2596'], whattheduck: ['#ffe26a', '#d69a00'], qwordle: ['#a4d95e', '#3d7f0f'], f1: ['#ff8375', '#a80f0a'], tdf: ['#ffd95a', '#d18700'], crossplay: ['#7fd3c8', '#0d6e66'], aslingo: ['#ff9ac2', '#b32464'], qubityield: ['#a8b6c2', '#3b4c5b'] };
    const badge = { 'q-search': '966', whattheduck: '1', qwordle: '6' };
    for (const it of $$('#projects .item, #fun .item')) {
      const [a, b] = look[it.id], live = it.closest('#fun');
      add(`<span class="stand"><span class="app" style="--c1:${a};--c2:${b}">${icon(it.id)}${badge[it.id] ? `<span class="badge" aria-hidden="true">${badge[it.id]}</span>` : ''}</span></span>`, it, 'prepend');
      if (!live) continue;
    }
    const fun = $('#fun'), tip = add('<p class="tip"><button type="button">Press and hold an icon.</button></p>', $('#fun .aside'), 'before').firstChild;
    let hold = 0, since = 0;
    const jiggle = on => {
      s.cls(fun, 'jiggle'); fun.classList.toggle('jiggle', on); tip.textContent = on ? 'Go on, then. Delete one.' : 'Press and hold an icon.';
      fun.querySelectorAll('.app .x').forEach(x => x.remove());
      if (on) { since = performance.now(); fun.querySelectorAll('.app').forEach(app => { const x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.style.padding = 0; x.textContent = '×'; x.setAttribute('aria-label', 'Delete ' + app.closest('.item').querySelector('h3').textContent); app.append(x); }); }
    };
    s.on(tip, 'click', () => jiggle(!fun.classList.contains('jiggle')));      // the same thing for a keyboard
    s.on(fun, 'pointerdown', e => { const app = e.target.closest('.app'); if (!app || e.target.closest('.x')) return; clearTimeout(hold); hold = s.after(480, () => jiggle(true)); });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) s.on(fun, t, () => clearTimeout(hold));
    s.on(fun, 'contextmenu', e => { if (e.target.closest('.app')) e.preventDefault(); });
    s.on(fun, 'click', e => {
      const x = e.target.closest('.x');
      if (x) { const app = x.closest('.app'); app.classList.add('gone'); s.after(1500, () => { app.classList.remove('gone'); tip.textContent = 'It came back. They always do.'; }); return; }
      const app = e.target.closest('.app'); if (!app || performance.now() - since < 700) return;
      if (fun.classList.contains('jiggle')) jiggle(false); else { const a = app.closest('.item').querySelector('h3 a'); if (a) a.click(); }
    });
    s.on(document, 'keydown', e => { if (e.key === 'Escape' && fun.classList.contains('jiggle')) jiggle(false); });
    s.undo(() => fun.classList.remove('jiggle'));
  }
};
