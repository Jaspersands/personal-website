/* 2016.js: a parallax, some counters, and three interruptions. None of them collects anything. */
'use strict';
(window.YEARS = window.YEARS || {})[2016] = {
  greeting: 'Scroll down. There is an arrow.',
  label: 'One enormous photo, and three things standing in front of it.',
  fonts: ['700 40px Montserrat', '400 17px "Open Sans"'],
  get pictures() { return [innerWidth > innerHeight ? 'img/bike-wide.webp' : 'img/bike-tall.webp']; },

  enter(s) {
    const { $, $$, add, floats } = s, top = $('#top');

    /* ------------------------------ the photo, and the things people put on photos */
    const hero = add('<div class="hero"><picture><source media="(orientation: portrait)" srcset="img/bike-tall.webp"><img src="img/bike-wide.webp" alt="Jasper from behind on a loaded touring bike, on a road running down to a turquoise lake and mountains"></picture></div>', top, 'prepend');
    add('<a class="ghost" href="#hello">Learn more</a>', $('.brand'));
    add('<a class="down" href="#hello" aria-label="Scroll down"><svg viewBox="0 0 34 34" aria-hidden="true"><path d="M5 11l12 12 12-12"/></svg></a>', top);
    const burger = add('<button type="button" class="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i><i></i></button>', top);
    const menu = on => { top.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', on); };
    s.on(burger, 'click', () => menu(!top.classList.contains('menu-open')));
    s.on($('.menu'), 'click', e => { if (e.target.closest('a')) menu(false); });
    s.on(document, 'keydown', e => { if (e.key === 'Escape' && top.classList.contains('menu-open')) { menu(false); burger.focus(); } });
    s.undo(() => top.classList.remove('menu-open'));

    add('<span class="ribbon16">New</span>', $('#paper .item'), 'prepend');
    for (const it of $$('#projects .item, #fun .item')) add(`<span class="round">${icon(it.id)}</span>`, it, 'prepend');
    const map = $('.map img'), screen = document.createElement('span'); screen.className = 'screen'; map.before(screen); screen.append(map); s.undo(() => { screen.before(map); screen.remove(); });

    /* ------------------------------ counters */
    const facts = [[966, 'ideas ruled out'], [0, 'breakthroughs'], [6200, 'miles by bicycle'], [11, 'loyal subscribers']];
    const band = add(`<div class="band"><img class="deep" src="img/rings-wide.webp" alt="" loading="lazy" width="1400" height="927"><dl>${facts.map(([n, t]) => `<div><dt>${t}</dt><dd data-n="${n}">${n.toLocaleString('en-US')}</dd></div>`).join('')}</dl></div>`, $('#projects'), 'after');
    if (!s.still) {
      const all = [...band.querySelectorAll('dd')]; all.forEach(d => { d.textContent = '0'; });
      s.seen(band, () => { const t0 = performance.now(), run = t => { if (!s.alive) return; const u = Math.min(1, (t - t0) / 1500), k = 1 - Math.pow(1 - u, 3); all.forEach(d => { d.textContent = Math.round(d.dataset.n * k).toLocaleString('en-US'); }); if (u < 1) requestAnimationFrame(run); }; requestAnimationFrame(run); }, { threshold: .4 });
    }
    add('<img class="deep" src="img/oceanside.jpg" alt="" loading="lazy" width="1120" height="528">', $('#contact'), 'prepend');

    /* ------------------------------ parallax: the photos scroll at their own pace */
    if (!s.still) {
      const layers = [[hero, hero.querySelector('img'), .22], [band, band.querySelector('.deep'), .16], [$('#contact'), $('#contact .deep'), .16]]; let raf = 0;
      const place = () => { raf = 0; const h = innerHeight; for (const [box, img, k] of layers) { const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > h) continue; const x = box === hero ? -r.top * k : (r.top + r.height / 2 - h / 2) * -k * .5; img.style.transform = `translate3d(0,${x.toFixed(1)}px,0)`; } };
      s.on(window, 'scroll', () => { if (!raf) raf = requestAnimationFrame(place); }, { passive: true }); place(); s.undo(() => cancelAnimationFrame(raf));
    }

    if (s.playing) return;                         // nobody wants pop-ups during the slide show

    /* ------------------------------ one: the cookie banner */
    let jar = null, chat = null;
    const lift = () => floats.style.setProperty('--over', jar && jar.isConnected ? jar.offsetHeight + 'px' : '0px');
    s.undo(() => floats.style.removeProperty('--over'));
    s.after(900, () => {
      jar = add('<div class="cookies in" role="region" aria-label="Cookie notice"><p>This site uses cookies. Chocolate chip, mostly, and one oat bran that nobody has touched.</p><div><button type="button" data-a="one">Accept one</button><button type="button" data-a="all">Accept all</button></div></div>', floats); lift();
      s.on(window, 'resize', lift);
      s.on(jar, 'click', e => { const b = e.target.closest('button'); if (!b) return; jar.querySelector('p').textContent = b.dataset.a === 'one' ? 'You took the big one. We saw that.' : 'There are none left. (There were never any. This page doesn’t set cookies.)'; jar.querySelector('div').remove(); lift(); s.after(2600, () => { jar.remove(); lift(); }); });
    });

    /* ------------------------------ two: the chat bubble */
    s.after(2200, () => {
      const answers = { 'Are you a person?': 'No. I’m a circle.', 'Can I talk to Jasper?': 'Yes, but not here. Try <a href="mailto:jaspersands02@gmail.com">jaspersands02@gmail.com</a>.', 'Who reads this?': 'Nobody. I’m not connected to anything.' };
      chat = add(`<div class="chat in"><div class="talk" role="region" aria-label="Chat" hidden><header>Chat with the website<small>Usually replies instantly, because it’s a script</small></header><div class="log" role="log"><p class="it">Hi there! How can I help you today?</p></div><div class="asks">${Object.keys(answers).map(q => `<button type="button">${q}</button>`).join('')}</div></div><button type="button" class="bubble" aria-expanded="false" aria-label="Open the chat">${icon('hello')}<b aria-hidden="true">1</b></button></div>`, floats);
      const talk = chat.querySelector('.talk'), log = chat.querySelector('.log'), bubble = chat.querySelector('.bubble');
      const open = on => { talk.hidden = !on; bubble.setAttribute('aria-expanded', on); bubble.setAttribute('aria-label', on ? 'Close the chat' : 'Open the chat'); const n = bubble.querySelector('b'); if (n) n.remove(); };
      s.on(bubble, 'click', () => open(talk.hidden));
      s.on(document, 'keydown', e => { if (e.key === 'Escape' && !talk.hidden) { open(false); bubble.focus(); } });
      s.on(chat.querySelector('.asks'), 'click', e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return; b.disabled = true;
        const me = document.createElement('p'); me.className = 'me'; me.textContent = b.textContent; log.append(me);
        const it = document.createElement('p'); it.className = 'it dots'; it.innerHTML = '<i></i><i></i><i></i>'; log.append(it); log.scrollTop = 1e4;
        s.after(s.still ? 0 : 900, () => { it.className = 'it'; it.innerHTML = answers[b.textContent]; log.scrollTop = 1e4; b.remove(); });
      });
    });

    /* ------------------------------ three: the pop-up, once you've shown interest */
    let asked = false;
    const beg = () => {
      if (asked || !s.alive) return;
      if (top.classList.contains('menu-open')) { s.after(1500, beg); return; }      // it can wait until the menu is shut
      asked = true;
      const was = document.activeElement, box = add('<div class="letter16 in" role="dialog" aria-label="Newsletter"><button type="button" class="x" aria-label="Close">×</button><h2>Wait! Before you go.</h2><p>You weren’t going anywhere, but join “my eleven loyal subscribers” anyway.</p><a href="https://sasperjands.substack.com" target="_blank" rel="noopener">Make it twelve</a><button type="button" class="no">No thanks, I’d rather know less about lunch</button></div>', floats);
      const shut = () => { if (!box.isConnected) return; box.remove(); if (was && was.focus && was !== document.body) was.focus({ preventScroll: true }); };
      s.on(box, 'click', e => { if (e.target.closest('button, a')) shut(); });
      s.on(document, 'keydown', e => { if (e.key === 'Escape') shut(); });
      /* a tap anywhere outside closes it too */
      s.after(50, () => s.on(document, 'pointerdown', e => { if (box.isConnected && !box.contains(e.target) && !e.target.closest('#dock')) shut(); }));
    };
    s.seen($('#writing'), () => s.after(1200, beg), { threshold: .12 });
  }
};
