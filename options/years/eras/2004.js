/* 2004.js: turns the sections into posts and builds the sidebar. */
'use strict';
(window.YEARS = window.YEARS || {})[2004] = {
  greeting: 'Quantum computers, bicycles and lunch',
  label: 'Everyone has a blog. Screens are 800 pixels wide, so blogs are 760.',
  fonts: ['700 36px "Fira Sans"'],
  pictures: ['img/04/header.jpg', 'img/04/lines.png'],

  enter(s) {
    const { $, $$, add, page } = s;
    const by = {
      hello: 'Stuck to the top of the page since day one', idea: 'Posted by Jasper in Quantum',
      paper: 'Posted by Jasper on Monday, December 14, 2026', writing: 'Posted by Jasper on Friday, December 4, 2026',
      projects: 'Posted by Jasper in Projects', thesis: 'Posted by Jasper from Sydney', fun: 'Posted by Jasper instead of sleeping',
      work: 'Posted by Jasper in Work and school', outside: 'Posted by Jasper from a bicycle', contact: 'Posted by Jasper. Please read this one'
    };
    for (const sec of $$('main > section')) {
      const p = add(`<p class="posted"><span>${by[sec.id]}</span><a href="#${sec.id}">Permalink</a> | <button type="button" aria-expanded="false">Comments (0)</button> | TrackBack (0)</p>`, sec);
      const c = add('<p class="comments" hidden>Comments are closed. All of them were about online poker.</p>', sec);
      s.on(p.querySelector('button'), 'click', e => { c.hidden = !c.hidden; e.currentTarget.setAttribute('aria-expanded', !c.hidden); });
    }

    /* December 2026 starts on a Tuesday. The two linked days are real. */
    const now = new Date(), today = now.getFullYear() === 2026 && now.getMonth() === 11 ? now.getDate() : 0, linked = { 4: ['#writing', 'Humanity was never the goal'], 14: ['#paper', 'The paper'] };
    let cells = '<tr><td></td><td></td>';
    for (let d = 1; d <= 31; d++) { cells += `<td${d === today ? ' class="today"' : ''}>${linked[d] ? `<a href="${linked[d][0]}" title="${linked[d][1]}">${d}</a>` : d}</td>`; if ((d + 2) % 7 === 0) cells += '</tr><tr>'; }
    cells += '<td></td><td></td></tr>';

    const side = add(`<aside class="sidebar" aria-label="Sidebar">
      <div class="side"><h3>About me</h3><p><img class="mini" src="img/portrait-98.gif" width="200" height="219" alt="">Jasper Sands, on “my areas of mediocre expertise, computer science, math, and physics”.</p></div>
      <div class="side" style="clear:both"><h3>Right now</h3><p>Current mood: <b>picky</b><br>Current location: <b>Sydney</b><br>Current music: <b>this dial</b></p></div>
      <div class="side"><h3>Calendar</h3><table class="cal"><caption>December 2026</caption><thead><tr>${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${cells}</tbody></table></div>
      <div class="side"><h3>Recent entries</h3><ul>
        <li><a href="#paper">Polynomial sequences and hidden subgroups in nilpotent groups</a></li>
        <li><a href="#writing">Humanity was never the goal</a></li>
        <li><a href="#writing">Memoir of a reformed picky eater</a></li></ul></div>
      <div class="side"><h3>Archives</h3><ul class="archives"></ul></div>
      <div class="side ads"><h3>Ads by me</h3><div>
        <p><a href="#idea">Free qubits</a>25 in stock. You break them, I fix them.</p>
        <p><a href="https://ft.jaspersands.com/" target="_blank" rel="noopener">Need 143 factored?</a>Pretend quantum computer available. So is long division.<i>ft.jaspersands.com</i></p>
        <p><a href="https://qsearch.jaspersands.com/" target="_blank" rel="noopener">966 ideas, one price</a>Tested. Confirmed not to work.<i>qsearch.jaspersands.com</i></p>
        <p><a href="#contact">Gymnast seeks desk job</a>Some quantum computing. Available July 2027.</p></div></div>
      <div class="side"><h3>Blogroll</h3><ul>
        <li><a href="https://sasperjands.substack.com" target="_blank" rel="noopener">Sasper Jands</a></li>
        <li><a href="https://qcompiler.jaspersands.com/" target="_blank" rel="noopener">stabilizer-qec</a></li>
        <li><a href="https://ft.jaspersands.com/" target="_blank" rel="noopener">ft-algorithms</a></li>
        <li><a href="https://qsearch.jaspersands.com/" target="_blank" rel="noopener">Q-Search</a></li>
        <li><a href="https://github.com/Jaspersands" target="_blank" rel="noopener">GitHub</a></li></ul></div>
      <div class="side"><h3>Photo album</h3><div class="album">${[['bike', 'outside', 'A loaded bicycle in the mountains'], ['ketchup', 'writing', 'A small child and a plate of ketchup'], ['rings', 'outside', 'Still rings'], ['laptop', 'fun', 'A small child at a big laptop'], ['oceanside', 'outside', 'A triathlon finish'], ['sourpatch', 'outside', 'A hug for a giant candy statue']].map(([n, to, alt]) => `<a href="#${to}"><img src="img/${n}.jpg" loading="lazy" width="90" height="90" alt="${alt}"></a>`).join('')}</div></div>
      <div class="side poll"><h3>Poll</h3><p>What’s for lunch?</p><div class="skin-box"><button type="button">Cheese pizza</button><button type="button">Pepperoni pizza</button><button type="button">Something else</button></div><p role="status" class="out"></p></div>
      <div class="side quiz"><h3>Quiz</h3><p>Which qubit are you? Pick one.</p><div class="skin-box"><button type="button">0</button><button type="button">1</button></div><p role="status" class="out"></p></div>
      <div class="side quote"><h3>Quote of the day</h3><p class="q"></p><p><button type="button" class="plain">Another day, please</button></p></div>
      <div class="side"><h3>Wish list</h3><p><a href="#contact">1 full-time job, July 2027</a><br>Quantity desired: 1<br>Received: 0</p></div>
      <div class="side"><h3>Text size</h3><div class="size-box"><button type="button" data-size="1" aria-label="Small text" aria-pressed="false">A</button><button type="button" data-size="2" aria-label="Normal text" aria-pressed="true">A</button><button type="button" data-size="3" aria-label="Large text" aria-pressed="false">A</button></div></div>
      <div class="side"><h3>Pick a theme</h3><div class="skin-box"><button type="button" data-skin="1" aria-pressed="true">Blue</button><button type="button" data-skin="2" aria-pressed="false">Other blue</button></div></div>
      <div class="side"><h3>Statistics</h3><p>Posts: 10<br>Comments: 0<br>TrackBacks: 0<br>Color schemes: 11</p></div>
      <div class="side"><div class="badges80"><img src="img/04/b1.png" alt="Blog since lunch"><img src="img/04/b2.png" alt="XML, probably"><img src="img/04/b3.png" alt="CSS, mostly"><img src="img/04/b4.png" alt="Ketchup free"><img src="img/04/b5.png" alt="Qubits: 25"><img src="img/04/b6.png" alt="966 ideas, 0 hits"></div></div>
      <div class="side"><h3>Disclaimer</h3><p>The opinions on this page are mine. Nobody else wanted them.</p></div>
    </aside>`, $('main'), 'after');
    /* on a wide screen it floats beside the posts, so it has to come first */
    const wide = matchMedia('(min-width: 830px)'), place = () => $('main')[wide.matches ? 'before' : 'after'](side); place(); s.on(wide, 'change', place);

    const poll = side.querySelector('.poll'), quiz = side.querySelector('.quiz');
    s.on(poll, 'click', e => { const b = e.target.closest('button'); if (b) poll.querySelector('.out').innerHTML = (b.textContent === 'Something else' ? 'Thanks. That was counted as pizza.' : 'Thanks for voting!') + '<span class="bar">Pizza 100%</span>'; });
    s.on(quiz, 'click', e => { if (e.target.closest('button')) quiz.querySelector('.out').innerHTML = '<b>You are both!</b> You’re a qubit in superposition. You’re sensitive, you hate being looked at, and you’ll have forgotten this in a second.'; });
    const quotes = ['I know all the foods I like, and anything I don’t like, I hate.', 'Maybe I was just early on the keto wave.', 'I have come to the conclusion that taste is the most overrated sense. Feel free to debate me on this.', 'Just because I became an adventurous eater doesn’t mean I became an adventurous cook.', 'SEUs (stray cosmic rays flipping computer bits, funniest part of our universe)', 'AI has not solved writing yet. It’s pretty clunky.'];
    const qbox = side.querySelector('.quote'); let qn = now.getDate() % quotes.length; const say = () => { qbox.querySelector('.q').textContent = `“${quotes[qn]}”`; }; say();
    s.on(qbox.querySelector('button'), 'click', () => { qn = (qn + 1) % quotes.length; say(); });

    const list = side.querySelector('.archives');
    for (const y of [1994, 1998, 2007, 2010, 2013, 2016, 2020, 2023, 2026, 2027]) { const li = document.createElement('li'); li.innerHTML = `<button type="button">${y}</button>`; li.firstChild.addEventListener('click', () => s.go(y)); list.append(li); }

    const press = (box, b) => box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const sizes = side.querySelector('.size-box'), skins = side.querySelector('.skin-box');
    s.on(sizes, 'click', e => { const b = e.target.closest('button'); if (!b) return; press(sizes, b); page.classList.remove('size1', 'size2', 'size3'); page.classList.add('size' + b.dataset.size); });
    s.on(skins, 'click', e => { const b = e.target.closest('button'); if (!b) return; press(skins, b); page.classList.toggle('skin2', b.dataset.skin === '2'); });
    s.undo(() => page.classList.remove('size1', 'size2', 'size3', 'skin2'));

    add('<p>Powered by oat bran. Best read when you should be doing something else.</p>', $('#foot'));
  }
};
