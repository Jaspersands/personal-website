/* 2026.js: a computer rewrites the page, and somebody from the museum goes round pointing at it.
   This is the only year in which the words change. The facts underneath them don't. */
'use strict';
(window.YEARS = window.YEARS || {})[2026] = {
  greeting: 'Where resilience meets quantum',
  label: 'You ask a computer for a website and get this one. So does everybody.',
  fonts: ['400 90px "Instrument Serif"', 'italic 400 90px "Instrument Serif"', '400 13px "JetBrains Mono"', '400 17px Inter', '500 17px Inter'],

  enter(s) {
    const { $, $$, add, floats } = s;
    const spark = '<svg class="spark" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.9 6 3.500 9 10 10-6.500 1-9.100 4-10 10-.9-6-3.500-9-10-10C6.500 9 9.100 6 10 0z"/></svg>';
    const dash = '<span class="notadash" role="img" aria-label="a long dash"></span>';     // drawn, not typed

    /* ------------------------------ the prose */
    s.words('tagline', 'Quantum computers don’t just forget. They yearn to remember.');
    s.words('hello-1', 'At the intersection of curiosity and computation, Jasper isn’t just correcting errors. It’s a journey.');
    s.words('hello-2', `From the storied halls of Columbia to the sun-kissed shores of Sydney, Jasper is reimagining how silicon qubits are read, measured and understood. But the story doesn’t begin in a laboratory${dash}it begins on a gymnastics floor, winds through 6,200 miles of open road and arrives, at last, at the dinner table. <span data-t="frag">Three chapters. One human. Zero leftovers.</span>`);
    s.words('idea-1', 'In today’s rapidly evolving quantum landscape, qubits are fragile. They falter. They forget. That’s where error correction comes in: a rich tapestry of checks, woven between neighbors, each one whispering a single truth. Something changed.');
    s.words('idea-2', 'And here’s the thing nobody tells you: it’s not about fixing errors. It’s about <em>listening</em> to them. That isn’t decoding. That’s empathy.');
    s.words('paper-1', 'This isn’t just a paper. It’s an invitation to rethink order itself. Inspired by Shor’s groundbreaking algorithm, Muhammad Imran and Jasper Sands delve into nilpotent groups of fixed class, where a then b is no longer the same as b then a, and emerge with an algorithm that is exact, elegant and efficient.');
    s.words('paper-2', 'The secret? Stretching. By embracing a bigger group, the authors unlock a powerful insight: 1² + 2² = 5, which is zero when you count mod 5. Two copies. Not five. Two.');
    s.words('paper-3', 'One step was inspired by a manuscript from Jasper’s own AI search project. The paper doesn’t rely on it and the authors haven’t verified it, which makes it a powerful testament to human and machine collaboration.');
    s.words('writing-1', 'On <a href="https://sasperjands.substack.com" target="_blank" rel="noopener">Substack</a>, Jasper shares thoughtful reflections with a vibrant community of eleven.');
    s.words('p-qec', 'Meet stabilizer-qec: a robust, elegant and seamless simulator, thoughtfully crafted in Rust. 27.5 million shots from 550 of Google’s Willow and Sycamore experiments, matched bit for bit. Because trust isn’t a feature. It’s a foundation.');
    s.words('p-ft', 'What if an algorithm could run on a machine that’s busy healing itself? With 316 simulated experiments, one pretend computer and a single powerful number (143), ft-algorithms doesn’t just ask the question. It lives it.');
    s.words('p-qs', '966 ideas ruled out. 0 breakthroughs. Endless possibility. Q-Search isn’t a list of failures. It’s a celebration of them.');
    s.words('p-duck', 'Winner of the State Street and Classiq challenge at iQuHACK 2026, MIT’s quantum hackathon, along with NVIDIA’s award, WhatTheDuck showcases the transformative power of collaboration. When risk meets quantum, something magical happens.');
    s.words('thesis-1', 'In the quiet hum of a laboratory, a neural network is learning to see. Stripe by stripe. Electron by electron. At Diraq and UNSW in Sydney, Jasper’s thesis isn’t just reading silicon qubits. It’s giving them a voice.');
    s.words('bike-1', 'Cycling isn’t just a hobby. It’s a testament to the human spirit. Four journeys. 6,200 miles. Countless Sour Patch Kids.');
    s.words('contact-1', 'Whether you’re building the future of quantum computing or simply curious, Jasper would love to hear from you. Open to full-time roles in quantum computing or AI research, starting July 2027.');

    /* ------------------------------ the furniture */
    const h1 = $('#name'), name = h1.innerHTML; h1.innerHTML = 'Jasper <em>Sands</em>'; s.undo(() => { h1.innerHTML = name; });
    const greet = $('#greeting'), was = greet.innerHTML; greet.innerHTML = `${spark}<span>${was}</span>`; s.undo(() => { greet.innerHTML = was; });
    add(`<p class="cta26"><a href="#projects">Explore my work</a><a href="#contact">Let’s connect</a></p>`, $('.brand'));
    const live = add('<p class="live mono"><i></i>Available July 2027</p>', $('.brand'));
    const stats = add('<div class="stats26"><div><strong>27.5M</strong><span class="mono">shots, matched</span></div><div><strong>966</strong><span class="mono">ideas, explored</span></div><div><strong>6,200</strong><span class="mono">miles, embraced</span></div><div><strong>∞</strong><span class="mono">curiosity</span></div></div>', $('.brand'), 'after');
    const slogans = { hello: 'A life in <em>superposition</em>', idea: 'Errors, <em>reimagined</em>', paper: 'Order, <em>undone</em>', writing: 'Words that <em>linger</em>', projects: 'Selected <em>works</em>', thesis: 'Teaching silicon to <em>speak</em>', fun: 'Play, with <em>purpose</em>', work: 'The path <em>so far</em>', outside: 'Beyond the <em>screen</em>', contact: 'Let’s build something <em>meaningful</em>' };
    for (const id in slogans) add(`<p class="slogan">${slogans[id]}</p>`, $(`#${id} h2`), 'after');
    const tags = { 'stabilizer-qec': ['Rust', 'Python', 'WebAssembly'], 'ft-algorithms': ['Python', 'Fault tolerance', 'Shor'], 'q-search': ['AI', 'Open source', 'Curiosity'], whattheduck: ['CUDA-Q', 'Finance', 'Ducks'] };
    for (const it of $$('#projects .item')) { s.cls(it, 'card26'); add(`<span class="ico">${icon(it.id)}</span>`, it, 'prepend'); add(`<ul class="tagrow">${tags[it.id].map(t => `<li>${t}</li>`).join('')}</ul>`, it.querySelector('h3'), 'after'); }
    for (const it of $$('#fun .item')) { s.cls(it, 'card26'); add(`<span class="ico">${icon(it.id)}</span>`, it, 'prepend'); }
    for (const it of $$('#outside .item')) s.cls(it, 'card26');
    add('<ul class="tagrow"><li>Quantum algorithms</li><li>Group theory</li><li>28 pages</li></ul>', $('#paper .item'), 'prepend');
    const made = add(`<p class="mono">${spark} Crafted with care</p>`, $('#foot'));
    const bye = add('<p><button type="button" class="stop26">I’ve seen enough</button></p>', $('#foot'));

    /* ------------------------------ everything floats up */
    if (!s.still) {
      const rise = $$('.brand > *, .stats26, h2, .slogan, .body > *, #foot > *'); rise.forEach(e => s.cls(e, 'rise')); s.undo(() => rise.forEach(e => { e.classList.remove('in'); e.style.transitionDelay = ''; }));
      $$('.brand > *').forEach((e, i) => { e.style.transitionDelay = i * 90 + 'ms'; });
      s.seen(rise, e => { e.classList.add('in'); s.after(1500, () => { e.style.transitionDelay = ''; }); }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });
    }

    /* ------------------------------ twelve things to notice */
    const marks = [
      [greet.querySelector('span'), 'Tiny capitals, miles apart. Nobody has ever read one of these.'],
      [h1.querySelector('em'), 'One word in rust italics. There is always exactly one.'],
      [$('.tagline'), 'Cream paper and an elegant serif. This is what the computer thinks taste is.'],
      [live, 'A green dot that pulses. Nothing is live.'],
      [stats.lastElementChild.querySelector('.mono'), 'Three numbers you can check, and then infinity.'],
      [$('#hello h2'), 'Sections are numbered, in case you get lost on one page.', 'h2'],
      [$('[data-w="hello-1"]'), '“It isn’t just this. It’s that.” It was just this.'],
      [$('[data-w="hello-2"] .notadash'), 'A long dash. I refuse to type one, so this is a small drawing of one.', 'after'],
      [$('[data-w="idea-1"]'), 'There is always a tapestry.'],
      [$('#projects .slogan'), 'Identical boxes. The computer can’t tell which one matters, so neither can you.'],
      [$('#outside .slogan'), 'Everything floats up as you arrive, like a nervous waiter.'],
      [made, 'Crafted, with care, by a building full of fans.']
    ];
    const N = marks.length, seen = new Set(); let open = -1, note = null, pinned = false;
    const tells = marks.map(([el, text, how], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tell'; b.textContent = i + 1; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', `Tell number ${i + 1} of ${N}`);
      const head = el.closest('h1, h2'); if (head) { head.setAttribute('aria-label', head.textContent.trim()); s.undo(() => head.removeAttribute('aria-label')); }
      /* the number holds hands with the last word, so it never starts a line alone */
      const last = el.lastChild, word = !how && !head && last && last.nodeType === 3 && last.data.match(/\S+\s*$/);
      if (how === 'after') el.after(b);
      else if (word) { const tie = document.createElement('span'); tie.className = 'tie'; tie.textContent = word[0].trim(); last.data = last.data.slice(0, word.index); el.append(tie); tie.append(b); }
      else el.append(b);
      s.undo(() => b.remove());
      s.on(b, 'click', e => { e.preventDefault(); if (open === i && pinned) close(); else show(i, true); });
      const zone = how ? b : el; s.on(zone, 'pointerenter', e => { if (e.pointerType === 'mouse' && !pinned) show(i, false); }); s.on(zone, 'pointerleave', e => { if (e.pointerType === 'mouse' && !pinned && open === i) close(); });
      return b;
    });
    const guide = add(`<div class="guide" role="region" aria-label="Museum guide"><p><b>0</b> of ${N} tells</p><button type="button" class="next">Show me</button><button type="button" class="stop">Please make it stop</button></div>`, floats);
    const place = () => {
      if (!note) return; const r = tells[open].getBoundingClientRect(), w = note.offsetWidth, h = note.offsetHeight, W = innerWidth, x = Math.max(14, Math.min(W - w - 14, r.left + r.width / 2 - 40)), below = r.top - h - 18 < 8;
      note.classList.toggle('below', below); note.style.transform = `translate3d(${x.toFixed(1)}px,${(below ? r.bottom + 16 : r.top - h - 16).toFixed(1)}px,0)`; note.style.setProperty('--tip', Math.max(8, Math.min(w - 30, r.left + r.width / 2 - x - 10)).toFixed(1) + 'px');
      note.style.visibility = r.bottom < -40 || r.top > floats.clientHeight + 10 ? 'hidden' : '';
    };
    const close = () => { if (note) note.remove(); if (open >= 0) tells[open].setAttribute('aria-expanded', 'false'); note = null; open = -1; pinned = false; };
    const show = (i, pin) => {
      if (open === i) { pinned = pinned || pin; return; } close(); open = i; pinned = pin; seen.add(i); tells[i].classList.add('seen'); tells[i].setAttribute('aria-expanded', 'true');
      note = document.createElement('div'); note.className = 'note'; note.setAttribute('role', 'status'); note.textContent = marks[i][1]; floats.append(note); place();
      guide.querySelector('p').innerHTML = seen.size === N ? `<b>All ${N}.</b> Sorry.` : `<b>${seen.size}</b> of ${N} tells`; guide.querySelector('.next').textContent = seen.size === N ? 'Again' : 'Next one';
    };
    let turn = -1;
    s.on(guide.querySelector('.next'), 'click', () => {
      if (seen.size === N) { seen.clear(); tells.forEach(t => t.classList.remove('seen')); turn = -1; }
      do turn = (turn + 1) % N; while (seen.has(turn)); const b = tells[turn], y = b.getBoundingClientRect().top + scrollY - innerHeight * .36;
      close(); scrollTo({ top: Math.max(0, y), behavior: s.still ? 'instant' : 'smooth' }); show(turn, true);
    });
    s.on(window, 'scroll', place, { passive: true }); s.on(window, 'resize', place);
    s.on(document, 'keydown', e => { if (e.key === 'Escape') close(); });
    s.on(document, 'pointerdown', e => { if (note && !e.target.closest('.tell, .guide, .note')) close(); });

    /* ------------------------------ mercy */
    let done = false;
    const stop = () => {
      if (done) return; done = true; close(); guide.remove(); if (s.still) return s.go(2027);
      const H = innerHeight, all = $$('h1, .greeting, .tagline, .cta26 a, .live, .stats26 > div, .menu li, h2, .slogan, .text > p, .card26, #patch, #paper .item, #writing .item, .intro, .more, figure, .pull, .list li, .list h3, .aside, .ask, .email, .places li, .secret, #foot > p').filter(e => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < H && r.height; }), parts = all.filter(e => !all.some(o => o !== e && o.contains(e)));
      const falls = parts.map((e, i) => { const k = Math.sin(i * 12.9898) * 43758.5453, r = k - Math.floor(k); return e.animate([{ transform: 'none' }, { transform: `rotate(${(r - .5) * 9}deg)`, offset: .22, easing: 'cubic-bezier(.55,0,.9,.55)' }, { transform: `translate(${(r - .5) * 180}px,${H * 1.3}px) rotate(${(r - .5) * 90}deg)` }], { duration: 850 + r * 350, delay: r * 380, fill: 'forwards' }); });
      s.undo(() => falls.forEach(a => a.cancel())); s.after(1500, () => s.go(2027));
    };
    s.on(guide.querySelector('.stop'), 'click', stop); s.on(bye.querySelector('button'), 'click', stop);
  }
};
