/* 1994.js: pictures that take their time. */
'use strict';
(window.YEARS = window.YEARS || {})[1994] = {
  greeting: 'Welcome to my home page.',
  label: 'Pages are gray, links are blue, and pictures arrive when they arrive.',
  photos: '-94.gif',

  enter(s) {
    const { $, $$, add } = s;
    for (const sec of $$('main > section')) add(document.createElement('hr'), sec, 'before');

    /* every photo sits in a sunken frame; the frame is there before the photo is */
    const KB = { bike: 146, rings: 78, oceanside: 109, ketchup: 55, laptop: 79, sourpatch: 126 };
    for (const fig of $$('.photo')) {
      const img = fig.querySelector('img'), frame = document.createElement('span'); frame.className = 'frame94';
      img.before(frame); frame.append(img); s.undo(() => { frame.before(img); frame.remove(); });
      const name = img.dataset.photo, size = KB[name]; if (!size) continue;
      const cap = fig.querySelector('figcaption');
      const row = add(`<span class="bigger"><button type="button" class="load">Bigger picture</button> <span class="size">(${size}K, ${Math.round(size * 1024 * 8 / 14400)} seconds if nobody calls)</span></span>`, cap);
      const b = row.querySelector('button');
      s.on(b, 'click', () => {
        const big = fig.classList.toggle('big'); b.textContent = big ? 'Smaller picture' : 'Bigger picture'; row.querySelector('.size').hidden = big;
        if (big && !s.still) img.addEventListener('load', () => img.animate({ clipPath: ['inset(0 0 100% 0)', 'inset(0 0 0% 0)'] }, { duration: 1500, easing: 'steps(12)' }), { once: true });
        img.src = 'img/' + name + (big ? '.jpg' : '-94.gif');
      });
      s.undo(() => fig.classList.remove('big'));
    }

    /* The portrait is an interlaced GIF: every eighth line first, drawn thick, then the gaps. */
    const img = $('.portrait img'), frame = img.parentNode, cap = $('.portrait figcaption');
    const again = add('<span class="bigger"><button type="button" class="load">Load it again at the speed of 1994</button> <span class="size">(24K, 14 seconds)</span></span>', cap);
    const arrive = ms => {
      const w = img.naturalWidth, h = img.naturalHeight; if (!w) return;
      frame.querySelectorAll('canvas').forEach(c => c.remove());
      const c = document.createElement('canvas'), g = c.getContext('2d'), rows = []; c.width = w; c.height = h; c.setAttribute('aria-hidden', 'true');
      for (const [from, step, thick] of [[0, 8, 8], [4, 8, 4], [2, 4, 2], [1, 2, 1]]) for (let y = from; y < h; y += step) rows.push([y, thick]);
      g.fillStyle = '#c0c0c0'; g.fillRect(0, 0, w, h); add(c, frame);
      let done = 0; const t0 = performance.now();
      const id = s.every(70, () => {
        const upto = Math.min(rows.length, Math.floor((performance.now() - t0) / ms * rows.length));
        for (; done < upto; done++) { const [y, k] = rows[done]; for (let j = 0; j < k && y + j < h; j++) g.drawImage(img, 0, y, w, 1, 0, y + j, w, 1); }
        if (done >= rows.length) { clearInterval(id); c.remove(); }
      });
    };
    s.on(again.querySelector('button'), 'click', () => arrive(14000));
    if (!s.still && !s.playing) {
      const go = () => { if (s.alive && img.src.endsWith('94.gif')) arrive(5200); };
      if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
    }

    add('<address>Jasper Sands<br>jaspersands02@gmail.com<br>Last updated some time between 1994 and 2027.</address>', $('#foot'));
    add('<p><a href="#top">Back to the top</a></p>', $('#foot'));
  }
};
