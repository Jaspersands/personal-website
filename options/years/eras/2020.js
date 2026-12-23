/* 2020.js: a dark mode with a launch event, a countdown, and a microphone that never works. */
'use strict';
(window.YEARS = window.YEARS || {})[2020] = {
  greeting: 'I hope this page finds you well',
  label: 'Everything is soft, gray and slightly pressed. Dark mode gets an announcement.',
  fonts: ['500 40px Rubik', '400 17px Rubik'],

  enter(s) {
    const { $, $$, add, page } = s, brand = $('.brand');

    /* a dial that turns by itself: how long until the job hunt is urgent. A year is one lap. */
    const days = Math.ceil((Date.UTC(2027, 6, 1) - Date.now()) / 864e5), left = Math.max(0, days), R = 45, C = 2 * Math.PI * R;
    if (left > 0) add(`<div class="ring20"><svg viewBox="0 0 101 101" aria-hidden="true"><circle cx="50.500" cy="50.500" r="${R}" style="stroke-width:5" stroke-dasharray="${(C * Math.min(1, left / 365)).toFixed(1)} ${C.toFixed(1)}"/></svg><p><strong>${left}</strong> ${left === 1 ? 'day' : 'days'} until I need a job</p></div>`, brand, 'prepend');

    const moon = '<path d="M13.500 2.500a8 8 0 1 0 4 11.500 7 7 0 0 1-4-11.500z"/>', sun = '<circle cx="10" cy="10" r="4.200"/><path d="M9.200.8h1.600v3H9.200zM9.200 16.200h1.600v3H9.200zM.8 9.200h3v1.600h-3zM16.200 9.200h3v1.600h-3zM3 4.100l1.100-1.100 2.100 2.100-1.100 1.100zM13.800 14.900l1.100-1.100 2.100 2.100-1.100 1.100zM14.900 6.200l-1.100-1.100 2.100-2.100 1.100 1.100zM5.100 13.800l1.100 1.100-2.100 2.100-1.100-1.100z"/>';
    const news = add(`<div class="news20"><b>Introducing dark mode</b><span>All the words you love, now harder to find in the morning.</span><button type="button" class="flip" role="switch" aria-checked="false" aria-label="Dark mode"><i aria-hidden="true"><svg viewBox="0 0 20 20">${sun}</svg></i></button></div>`, brand);
    const flip = news.querySelector('.flip'), line = news.querySelector('span');
    const dark = on => { page.classList.toggle('night', on); flip.setAttribute('aria-checked', on); flip.querySelector('svg').innerHTML = on ? moon : sun; line.textContent = on ? 'It is the same page, but dark. Please tell your friends.' : 'All the words you love, now harder to find in the morning.'; s.store.set('same-page-night', on ? 'on' : 'off'); };
    s.on(flip, 'click', () => dark(!page.classList.contains('night')));
    if (s.store.get('same-page-night') === 'on') dark(true);
    s.undo(() => page.classList.remove('night'));

    const mute = add(`<div class="mute"><button type="button" aria-pressed="false" aria-label="Unmute"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M4 3l16 18"/></svg></button><span role="status">You’re on mute.</span></div>`, brand);
    const lines = ['You’re still on mute.', 'We can see you talking.', 'No, still nothing.', 'You’re on mute.']; let n = 0;
    s.on(mute.querySelector('button'), 'click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', 'true'); s.after(260, () => b.setAttribute('aria-pressed', 'false')); mute.querySelector('span').textContent = lines[n++ % lines.length]; });

    for (const img of $$('.photo img')) { const w = document.createElement('span'); w.className = 'well'; img.before(w); w.append(img); s.undo(() => { w.before(img); w.remove(); }); }
    for (const it of $$('#projects .item, #fun .item')) add(`<span class="cell">${icon(it.id)}</span>`, it, 'prepend');
    for (const li of $$('.tours li')) { const miles = parseInt(li.querySelector('b').textContent.replace(/\D/g, ''), 10); add(`<span class="track" style="--m:${(miles / 3200 * 92).toFixed(1)}" aria-hidden="true"></span>`, li); }
  }
};
