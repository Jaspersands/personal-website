/* icons.js: one set of silhouettes, 64 x 64, drawn for this page.
   2007 puts them on glass balls, 2010 behind gloss, 2013 gives them long shadows, 2020 presses them in. */
'use strict';
(() => {
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const line = (d, w = 6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* a gear: n teeth between two radii, with a hole */
  const gear = (cx, cy, n, r1, r2, hole, turn = 0) => {
    const p = []; const step = Math.PI * 2 / n;
    for (let i = 0; i < n; i++) for (const [f, r] of [[-.27, r1], [-.17, r2], [.17, r2], [.27, r1]]) { const a = turn + (i + f) * step; p.push((cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1)); }
    return `<path fill-rule="evenodd" d="M${p.join('L')}ZM${cx + hole} ${cy}a${hole} ${hole} 0 1 0 ${-2 * hole} 0a${hole} ${hole} 0 1 0 ${2 * hole} 0Z"/>`;
  };
  window.ICONS = {
    hello: '<path fill-rule="evenodd" d="M13 10h38a6 6 0 0 1 6 6v23a6 6 0 0 1-6 6H34L21 56V45h-8a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6zM21 23.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM32 23.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM43 23.500a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>',
    idea: [14, 32, 50].map(y => [14, 32, 50].map(x => x === 32 && y === 32 ? '<path fill-rule="evenodd" d="M32 22.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zM32 28a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"/>' : dot(x, y, 6)).join('')).join(''),
    paper: '<path fill-rule="evenodd" d="M15 6h22l14 14v36a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3zM35 11v11h11zM20 30v4h24v-4zM20 38v4h24v-4zM20 46v4h15v-4z"/>',
    writing: '<path d="M44.500 7.500a4 4 0 0 1 5.700 0l6.300 6.300a4 4 0 0 1 0 5.700l-4.800 4.800-12-12zM36.600 15.400l12 12L23.300 52.700l-12-12zM9 44.400L19.600 55 6 58z"/>',
    projects: '<path fill-rule="evenodd" d="M18 14h28a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4zM24 24v16h16V24z"/>' + [21, 32, 43].map(v => `<path d="M${v - 2} 6h4v7h-4zM${v - 2} 51h4v7h-4zM6 ${v - 2}h7v4H6zM51 ${v - 2}h7v4h-7z"/>`).join(''),
    thesis: line('M9 25l7-8 9 10 9-11 9 10 8-9 5 7', 4.5) + [13, 24, 35, 46].map(x => line(`M${x + 3} 33l-4 23`, 5)).join('') + dot(16, 17, 4) + dot(34, 16, 4) + dot(51, 17, 4),
    fun: '<g transform="rotate(-12 32 32)"><path fill-rule="evenodd" d="M17 9h30a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H17a8 8 0 0 1-8-8V17a8 8 0 0 1 8-8zM21 17a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zM43 17a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zM32 27.800a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zM21 38.600a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zM43 38.600a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400z"/></g>',
    work: '<path fill-rule="evenodd" d="M24 9h16a5 5 0 0 1 5 5v4h9a4 4 0 0 1 4 4v10H37v-3H27v3H6V22a4 4 0 0 1 4-4h9v-4a5 5 0 0 1 5-5zM24 14v4h16v-4zM6 36h21v4h10v-4h21v14a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z"/>',
    outside: '<g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="15.500" cy="42" r="10.500"/><circle cx="48.500" cy="42" r="10.500"/><path d="M15.500 42l9-19h17l-10 19h-16l11.500-15M31.500 42L23 19.500M18.500 19h9M48.500 42l-8.500-23h7.500"/></g>',
    contact: '<path d="M9 13h46a3 3 0 0 1 2.700 1.700L32 35 6.300 14.700A3 3 0 0 1 9 13zM6 20.500l26 20.300 26-20.300V48a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z"/>',
    qwordle: [8, 25, 42].map((y, r) => [8, 25, 42].map((x, c) => `<rect x="${x}" y="${y}" width="14" height="14" rx="2.500"${(r + c) % 3 === 1 ? '' : r === 2 && c === 2 ? '' : ' opacity=".5"'}/>`).join('')).join(''),
    f1: '<path d="M11 6h5v52h-5z"/>' + [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => (r + c) % 2 ? '' : `<path d="M${16 + c * 10} ${9 + r * 8.500 + Math.sin(c * 1.1) * 2.500}l10 ${(Math.sin((c + 1) * 1.1) - Math.sin(c * 1.1)) * 2.500}v8.500l-10 ${-(Math.sin((c + 1) * 1.1) - Math.sin(c * 1.1)) * 2.500}z"/>`).join('')).join('') + line('M16 9.200c10 6 20 5 40-1.200v33.500c-20 6.500-30 7-40 1.500', 2.6),
    tdf: '<path fill-rule="evenodd" d="M24 13l9 15 6-9 21 36H4zM24 21.500l-6.500 11 4.500 3.500 3.500-3.500 4 2.500 1-1.700z"/>' + '<path d="M42 5h2.500v14H42zM44.500 5l10 4-10 4z"/>',
    crossplay: [[24, 5], [5, 24], [24, 24], [43, 24], [24, 43]].map(([x, y], i) => i === 2 ? `<path fill-rule="evenodd" d="M${x + 2.500} ${y}h11a2.500 2.500 0 0 1 2.500 2.500v11a2.500 2.500 0 0 1-2.500 2.500h-11a2.500 2.500 0 0 1-2.500-2.500v-11a2.500 2.500 0 0 1 2.500-2.500zM${x + 5} ${y + 5}v6h6v-6z"/>` : `<rect x="${x}" y="${y}" width="16" height="16" rx="2.500"/>`).join(''),
    aslingo: '<path d="M16.500 13.500a4.200 4.200 0 0 1 8.400 0v14.800a3.500 3.500 0 0 1 6.900-1 3.500 3.500 0 0 1 6.800 1V11a4.300 4.300 0 0 1 8.600 0v25.500l4.200-5.800a4 4 0 0 1 6.500 4.700L47.200 49.500C44.500 55 39 58.500 32 58.500c-9.500 0-15.500-6-15.500-15.500z"/>',
    qubityield: '<path fill-rule="evenodd" d="M34 6h20a4 4 0 0 1 4 4v20a4 4 0 0 1-1.200 2.800L33.800 56.800a4 4 0 0 1-5.600 0L7.200 35.800a4 4 0 0 1 0-5.600L31.200 7.200A4 4 0 0 1 34 6zM47 12.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zM29 24.500l-9 9 3 3 9-9zM36.500 32l-9 9 3 3 9-9z"/>',
    'stabilizer-qec': '<path d="M14 14h12v12H14zM38 14h12v12H38zM26 26h12v12H26zM14 38h12v12H14zM38 38h12v12H38z"/><path d="M26 12a6 6 0 0 1 12 0zM26 52a6 6 0 0 0 12 0zM12 26a6 6 0 0 0 0 12zM52 26a6 6 0 0 1 0 12z"/>',
    'ft-algorithms': gear(25, 26, 10, 14.5, 19.5, 6, .1) + gear(47, 47, 8, 8.6, 12.6, 3.8, .35),
    'q-search': '<path fill-rule="evenodd" d="M27 7a20 20 0 1 0 11.300 36.500L52 57.200a3.700 3.700 0 0 0 5.200-5.200L43.500 38.300A20 20 0 0 0 27 7zM27 14a13 13 0 1 1 0 26 13 13 0 0 1 0-26zM21.200 24l3 3-3 3 2.800 2.800 3-3 3 3 2.800-2.800-3-3 3-3-2.800-2.800-3 3-3-3z"/>',
    whattheduck: '<path fill-rule="evenodd" d="M38 8a11.500 11.500 0 0 1 11.300 9.500l8.200 2.300c1.300.4 1.400 2.200.2 2.800L49 26.800c-.8 2.800-1.700 4.300-1.200 6.700.9 1.700 1.700 3.700 1.700 6C49.500 49.500 41 56 28 56 14.500 56 6 49 6 38.500c0-3.300.8-6.300 2-8.500 5.300 3.300 13 3.200 18.700.3 2-1 2.500-2.500 1.300-4.600A11.500 11.500 0 0 1 38 8zM41 15a2.700 2.700 0 1 0 0 5.400A2.700 2.700 0 0 0 41 15z"/>',
    more: '<path fill-rule="evenodd" d="M8 12h20c2 0 3.500 1 4 2.500C32.500 13 34 12 36 12h20v38H37c-2.500 0-4 1-5 3-1-2-2.500-3-5-3H8zM13 17v28h15c.8 0 1.500.1 2 .3V20c0-2-1-3-3-3z"/>'
  };
  window.icon = (name, cls = 'icon') => `<svg class="${cls}" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">${ICONS[name] || ''}</svg>`;
})();
