/* 2027.js: the quiet one. A link opens its part of the page where it stands. That's all there is. */
'use strict';
(window.YEARS = window.YEARS || {})[2027] = {
  greeting: 'This space is available from July 2027.',
  label: 'Not here yet, so this one is a guess. Or a request.',
  fonts: ['400 60px "STIX Two Text"', '600 21px "STIX Two Text"'],

  /* which parts belong together: the explanation comes along with Hello */
  with: { hello: ['hello', 'idea'], idea: ['hello', 'idea'] },

  enter(s) {
    const { $, $$, add, page } = s, parts = $$('main > section:not(#contact)');
    add('<p class="rest">Everything else is one tap away.</p>', $('.menu'), 'prepend');
    const all = add('<li><button type="button">All of it</button></li>', $('.menu ul')).firstElementChild;
    const links = $$('.menu a'); links.forEach(a => { a.setAttribute('aria-expanded', 'false'); s.undo(() => a.removeAttribute('aria-expanded')); });
    this.sync = () => {
      const n = parts.filter(p => p.classList.contains('open')).length; page.classList.toggle('reading', n > 0);
      links.forEach(a => { const t = page.querySelector(a.getAttribute('href')); a.setAttribute('aria-expanded', !!t && t.classList.contains('open')); });
      all.textContent = n === parts.length ? 'None of it' : 'All of it';
    };
    s.on(all, 'click', () => { const on = all.textContent === 'All of it'; parts.forEach(p => p.classList.toggle('open', on)); this.sync(); });
    s.undo(() => { parts.forEach(p => p.classList.remove('open')); page.classList.remove('reading'); });
  },

  /* a link was followed: open that part and close the others */
  reveal(id, s) {
    if (id === 'contact' || !s.$(`main > #${id}`)) return; const show = this.with[id] || [id];
    s.$$('main > section:not(#contact)').forEach(p => p.classList.toggle('open', show.includes(p.id))); this.sync();
  }
};
