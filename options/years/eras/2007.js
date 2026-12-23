/* 2007.js: gloss, wet floors, a tag cloud, and a vowel that fell off the logo. */
'use strict';
(window.YEARS = window.YEARS || {})[2007] = {
  greeting: 'Now with rounded corners',
  label: 'Start-ups drop a vowel, buttons look wet, and nothing ever leaves beta.',
  fonts: ['400 60px "Varela Round"'],

  enter(s) {
    const { $, $$, add, page } = s;
    add('<div class="rays" aria-hidden="true"></div>', page, 'prepend');

    /* ------------------------------ the logo: jasp(e)r, and the e is over there on the floor */
    const h1 = $('#name'), logo = document.createElement('div'), was = h1.innerHTML;
    const word = '<span class="a">jasp</span><span class="gone">e</span><span class="b">r</span><span class="sands">sands</span>';
    logo.className = 'logo'; h1.before(logo); logo.append(h1); h1.setAttribute('aria-label', 'Jasper Sands'); h1.innerHTML = word;
    s.undo(() => { logo.before(h1); logo.remove(); h1.innerHTML = was; h1.removeAttribute('aria-label'); });
    add(`<div class="mirror" aria-hidden="true">${word}</div>`, logo);
    const N = 20, star = Array.from({ length: N * 2 }, (_, i) => { const a = Math.PI * i / N, r = i % 2 ? 40 : 49; return (50 + Math.cos(a) * r).toFixed(1) + ',' + (50 + Math.sin(a) * r).toFixed(1); }).join(' ');
    add(`<svg class="beta" viewBox="0 0 100 100" role="img" aria-label="Beta"><defs><linearGradient id="g07" x2="0" y2="1"><stop stop-color="#ffc247"/><stop offset=".49" stop-color="#ff9a17"/><stop offset=".5" stop-color="#f27400"/><stop offset="1" stop-color="#ff9b26"/></linearGradient></defs><polygon points="${star}" fill="rgba(0,50,90,.35)" transform="translate(1.500 2.500)"/><polygon points="${star}" fill="url(#g07)" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/><text x="50" y="59" text-anchor="middle" font-family="Varela Round, Arial, sans-serif" font-size="26" fill="#fff" stroke="#b34d00" stroke-width="3.500" paint-order="stroke" stroke-linejoin="round" transform="rotate(-14 50 50)">BETA</text></svg>`, logo);
    const e = add('<button type="button" class="e" aria-label="Put the e back"><i aria-hidden="true">e</i></button>', logo);
    let busy = false;
    s.on(e, 'click', () => {
      if (busy) return; busy = true; e.classList.add('up');
      const size = parseFloat(getComputedStyle(logo).fontSize), letter = e.querySelector('i'), still = s.still, ms = still ? 0 : 420, hold = 1500;
      const left = [...logo.querySelectorAll('.a')], right = [...logo.querySelectorAll('.b, .sands')];
      /* where the e would sit if it had never left: the boxes minus their paddings, and the logo's own letter-spacing */
      letter.style.transform = 'none'; const P = left[0].getBoundingClientRect(), L = letter.getBoundingClientRect(); letter.style.transform = '';
      const room = L.width - size * (.2 + .062), dx = P.right - size * .12 - room / 2 - L.left - size * .1, dy = P.top + size * .06 - L.top - size * .1;
      const go = (els, to) => els.map(x => x.animate([{ transform: 'none' }, { transform: to }], { duration: ms, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' }));
      const A = go(left, `translateX(${-room / 2}px)`), B = go(right, `translateX(${room / 2}px)`);
      const home = 'translate(-.1em,.16em) rotate(74deg)', put = `translate(${dx}px,${dy}px) rotate(0deg)`;
      const C = letter.animate(still ? [{ transform: put }, { transform: put }] : [{ transform: home }, { transform: `translate(${dx * .55}px,${dy - size * .75}px) rotate(20deg)`, offset: .55 }, { transform: put }], { duration: still ? 1 : 620, easing: 'ease-in-out', fill: 'forwards' });
      s.after(620 + hold, () => { [...A, ...B].forEach(a => { a.reverse(); }); C.reverse(); s.after(380, () => e.classList.remove('up')); s.after(700, () => { [...A, ...B, C].forEach(a => a.cancel()); busy = false; }); });
    });

    add('<div class="calls"><a class="go" href="#contact">Say hi, it’s free!</a><a class="go pale" href="#idea">Take the tour</a></div>', $('.brand'));

    /* ------------------------------ a glass ball for everything */
    const colors = { hello: '', idea: 'violet', paper: 'red', writing: 'orange', projects: 'lime', thesis: '', fun: 'pink', work: 'violet', outside: 'lime', contact: 'orange', qwordle: 'lime', f1: 'red', tdf: 'orange', crossplay: 'violet', aslingo: '', qubityield: 'pink', 'stabilizer-qec': '', 'ft-algorithms': 'orange', 'q-search': 'violet', whattheduck: 'lime' };
    const ball = id => `<span class="ball ${colors[id]}">${icon(id)}</span>`;
    for (const sec of $$('main > section')) add(ball(sec.id), sec.querySelector('h2'), 'prepend');
    for (const it of $$('#projects .item, #fun .item')) add(ball(it.id), it, 'prepend');

    /* ------------------------------ the floor is wet */
    for (const fig of $$('.photo')) {
      const img = fig.querySelector('img'), w = document.createElement('span'); w.className = 'shine'; img.before(w); w.append(img);
      const wet = document.createElement('span'), copy = img.cloneNode(); wet.className = 'wet'; copy.removeAttribute('data-photo'); copy.alt = ''; wet.setAttribute('aria-hidden', 'true');
      /* flipped: line its bottom edge up with the floor */
      wet.append(copy); w.append(wet); s.undo(() => { w.before(img); w.remove(); });
    }

    /* ------------------------------ ten stars, two and a half of them earned */
    const path = 'M15 2l4 8.600 9.300 1.200-6.900 6.500 1.800 9.300L15 23l-8.200 4.600 1.800-9.300L1.700 11.800 11 10.600z';
    const starSVG = f => `<svg viewBox="0 0 30 30" aria-hidden="true"><defs><linearGradient id="s07${f * 10}"><stop offset="${f}" stop-color="#ffb400"/><stop offset="${f}" stop-color="#dfe8ed"/></linearGradient></defs><path d="${path}" fill="url(#s07${f * 10})" stroke="${f ? '#d98200' : '#b3c4ce'}" stroke-linejoin="round"/><path d="M15 4l3.200 6.900 7.300 1c-6 2.200-14 3-20.800 1.200l.5-1.200 6.600-1z" fill="#fff" opacity=".55"/></svg>`;
    const rate = add(`<div class="rate"><div class="stars" role="group" aria-label="Rate picky eating">${Array.from({ length: 10 }, (_, i) => `<button type="button" aria-label="${i + 1} out of 10">${starSVG(i < 2 ? 1 : i === 2 ? .5 : 0)}</button>`).join('')}</div><p class="votes faded" role="status">Average rating: 2.5 out of 10.</p></div>`, $('#writing .body'));
    const flash = el => { el.classList.add('faded'); el.classList.remove('now'); void el.offsetWidth; el.classList.add('now'); };
    s.on(rate, 'click', ev => { const b = ev.target.closest('button'); if (!b) return; const n = [...b.parentNode.children].indexOf(b) + 1, v = rate.querySelector('.votes'); v.textContent = n === 10 ? 'You’ve clearly never tried it. The average hasn’t moved.' : `Thanks for voting ${n}! The average is still 2.5.`; flash(v); });
    for (const st of $$('.status')) { const mo = new MutationObserver(() => flash(st)); mo.observe(st, { childList: true, characterData: true, subtree: true }); s.undo(() => { mo.disconnect(); st.classList.remove('faded', 'now'); }); }

    /* ------------------------------ the cloud */
    const tags = [['qubits', 5, 'idea'], ['pizza', 2, 'writing'], ['ducks', 2, 'projects'], ['error correction', 4, 'idea'], ['Rust', 2, 'projects'], ['ketchup', 3, 'writing'], ['Shor’s algorithm', 3, 'projects'], ['bicycles', 4, 'outside'], ['bacteria', 1, 'projects'], ['nilpotent groups', 3, 'paper'], ['Sydney', 2, 'thesis'], ['ankles', 1, 'outside'], ['silicon', 3, 'thesis'], ['Sour Patch Kids', 2, 'outside'], ['Lego', 1, 'outside'], ['hire me', 5, 'contact'], ['footnotes', 1, 'writing']];
    add(`<div class="cloud"><h2>Popular tags</h2><p>${tags.map(([t, n, to]) => `<a class="t${n}" href="#${to}">${t}</a>`).join(' ')}</p></div>`, $('#fun'), 'before');

    add('<p>jaspr is still in beta. Funding to date: “a student’s salary ($0)”.</p>', $('#foot'));
  }
};
