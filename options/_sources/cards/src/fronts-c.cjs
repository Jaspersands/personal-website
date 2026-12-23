const { r1, T, W, extrude, burst, dots, stripes, confetti, photo, svg, logo, seeded } = require('./lib.cjs');
const { F } = require('./fronts-b.cjs');
const WHITE = '<rect width="350" height="490" fill="#fff"/>';
const star = (cx, cy, R, rot = 0) => burst(cx, cy, R, R * .42, 5, rot);

/* 10: full-bleed photo, the premium look, with an odometer. */
{
  const wheel = (x, a, b, c, red) => `<g><rect x="${x}" y="418" width="26" height="42" fill="${red ? '#C81A26' : '#16181C'}"/>${T(b, x + 13, 451, 32, 'ax', '#fff', { anchor: 'middle' })}<path fill="#000" fill-opacity=".45" d="M${x} 418h26v7h-26zM${x} 453h26v7h-26z"/><path fill="#fff" fill-opacity=".2" d="M${x} 433h26v3h-26z"/></g>`;
  F[10] = { foil: null, html: photo('bike.jpg', 'Jasper from behind on a loaded touring bike, neon yellow shirt and red pack, the road falling toward a turquoise lake under glaciated peaks.', 0, 0, 350, 490, 760, 1064) + svg(`<path fill="none" stroke="#fff" stroke-width="2" d="M10 10H340V480H10Z"/>
  ${T('Bike touring', 24, 78, 66, 'script', [{ s: '#fff', w: 10 }, { f: '#D81E2C' }], { len: 274, tf: 'rotate(-3 175 60)' })}<path d="M58 96C130 84 210 82 306 80C230 88 150 94 96 104Z" fill="#D81E2C" stroke="#fff" stroke-width="3" paint-order="stroke"/>
  <rect x="17" y="410" width="158" height="58" rx="4" fill="#D7DADF"/><rect x="20" y="413" width="152" height="52" rx="3" fill="#0B0C0E"/>${wheel(24, '', '0')}${wheel(53, '', '6')}${wheel(82, '', '2')}${wheel(111, '', '0')}${wheel(140, '', '0', '', 1)}
  ${T('miles, four tours,', 184, 438, 17, 'ax', '#fff')}${T('one set of legs', 184, 459, 17, 'ax', '#fff')}${logo(286, 356, 44)}`) };
}

/* 12: the card itself has a stress fracture. */
{
  const pines = (y, h, n, seed, x0 = 11, x1 = 339) => { const r = seeded(seed); let d = ''; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1) + (r() - .5) * 8, H = h * (.55 + .6 * r()), w = H * .2; d += `M${r1(x)} ${r1(y - H)}l${r1(w * .55)} ${r1(H * .3)}h${r1(-w * .2)}l${r1(w * .5)} ${r1(H * .32)}h${r1(-w * .25)}l${r1(w * .55)} ${r1(H * .4)}h${r1(-w * 2.3)}l${r1(w * .55)} ${r1(-H * .4)}h${r1(-w * .25)}l${r1(w * .5)} ${r1(-H * .32)}h${r1(-w * .2)}Z`; } return d; };
  const buoy = (x, y, s, c, d) => `<path fill="${c}" d="M${x} ${y - 30 * s}L${x + 17 * s} ${y}H${x - 17 * s}Z"/><path fill="${d}" d="M${x} ${y - 30 * s}L${x + 17 * s} ${y}H${x + 3 * s}Z"/><path fill="#fff" fill-opacity=".5" d="M${x - 20 * s} ${y + 1}h${40 * s}l${-7 * s} ${5 * s}h${-26 * s}Z"/>`;
  const scene = `<path fill="#fff" d="M0 0H350V490H0Z"/><path fill="#FFD34D" d="M11 11H339V260H11Z"/><path fill="#FFE48C" d="M11 11H339V120H11Z"/><path fill="#FFF4C2" d="M11 11H339V60H11Z"/><circle cx="252" cy="150" r="38" fill="#fff"/>
  <path fill="#7FB9D6" d="M11 214L48 176L74 190L118 138L150 166L176 150L222 196L262 168L300 192L339 160V280H11Z"/><path fill="#B9DDED" d="M118 138L150 166L176 150L196 170L170 168L150 186L128 164L104 170Z"/>
  <path fill="#3E86AE" d="M11 246L60 204L96 226L150 190L206 236L258 208L339 244V290H11Z"/><path fill="#1D5B78" d="M11 262L88 236L170 262L250 240L339 266V296H11Z"/>
  <path fill="#0F4A3E" d="${pines(290, 42, 34, 4)}M11 284H339V296H11Z"/>
  <path fill="#1FA3CC" d="M11 292H339V479H11Z"/><path fill="#5CC4E2" d="M11 292H339V298H11ZM30 312h150l-20 5h-140ZM196 330h140v5h-120ZM24 352h110l-18 6h-92ZM170 372h150l-16 7h-160ZM40 400h170l-22 8h-156Z"/><path fill="#fff" fill-opacity=".75" d="M214 304h76l-10 4h-60ZM224 317h58l-8 5h-44ZM232 334h42l-8 5h-28Z"/>
  ${buoy(92, 336, .62, '#FF6A13', '#D94C00')}${buoy(150, 372, .95, '#FF6A13', '#D94C00')}${buoy(262, 424, 1.55, '#FF6A13', '#D94C00')}
  <path fill="#17206E" d="M11 430H339V479H11Z"/>${T('LAKE PLACID', 24, 70, 57, 'anton', [{ s: '#17206E', w: 9, dx: 2, dy: 3 }, { s: '#17206E', w: 7 }, { f: '#fff' }], { len: 302 })}${T('Ironman, 2025', 26, 462, 22, 'ax', '#fff')}`;
  const crack = [[226, -2], [214, 44], [236, 74], [196, 128], [214, 166], [172, 214], [196, 262], [150, 306], [166, 352], [122, 398], [136, 440], [108, 492]];
  const L = crack.map(p => p.join(' ')).join('L');
  const tape = (x, y, w, a) => { const r = seeded(x + y); const edge = (n, sx, s) => Array.from({ length: n }, (_, i) => `L${r1(sx + s * (2 + 4 * r()))} ${r1((s > 0 ? n - i : i) * 38 / n)}`).join(''); return `<g transform="translate(${x} ${y}) rotate(${a})"><path fill="#0B2030" fill-opacity=".25" d="M2 4H${w + 2}V42H2Z"/><path fill="#F6EFE3" d="M0 0H${w}${edge(9, w, -1)}L${w} 38H0${edge(9, 0, 1)}Z"/><path stroke="#D9CDB8" stroke-width=".8" d="${Array.from({ length: 9 }, (_, i) => `M3 ${4 + i * 4}H${w - 3}`).join('')}"/><path stroke="#E9DFCE" stroke-width=".8" d="${Array.from({ length: Math.floor(w / 5) }, (_, i) => `M${5 + i * 5} 2V36`).join('')}"/><path fill="#fff" fill-opacity=".5" d="M2 1H${w - 2}V6H2Z"/></g>`; };
  F[12] = { foil: null, html: svg(`<rect width="350" height="490" fill="#2A1B22"/><defs><g id="scene12">${scene}</g><clipPath id="c12a"><path d="M-5 -5H226L${L}L108 495H-5Z"/></clipPath><clipPath id="c12b"><path d="M226 -5H360V500H108L${[...crack].reverse().map(p => p.join(' ')).join('L')}Z"/></clipPath></defs>
  <g clip-path="url(#c12a)"><use href="#scene12"/><path d="M${L}" fill="none" stroke="#fff" stroke-width="5"/></g><g transform="translate(6 7) rotate(1.1 350 245)"><g clip-path="url(#c12b)"><use href="#scene12"/><path d="M${L}" fill="none" stroke="#fff" stroke-width="5"/></g></g>
  ${tape(112, 186, 150, -9)}${tape(84, 330, 140, 7)}
  <g transform="rotate(-11 180 410)"><rect x="60" y="384" width="236" height="50" rx="4" fill="none" stroke="#E3202E" stroke-width="5"/>${T('INJURED LIST', 178, 423, 38, 'anton', '#E3202E', { anchor: 'middle', len: 214 })}</g>${logo(284, 440, 34)}`) };
}

/* 13: rookie card. */
F[13] = { foil: null, html: svg(`${WHITE}<path fill="#FFC20E" d="M11 11H339V479H11Z"/><path fill="#FFD54A" d="${dots(11, 250, 328, 226, 13, (u, v) => .25 + v * .8)}"/>
  <path fill="#C9101C" d="M11 11H339V128C326 128 326 196 314 196S302 130 288 130S276 160 264 160S252 122 236 122S222 146 208 146S196 118 176 118S158 236 142 236S126 124 108 124S94 152 82 152S70 120 56 120S42 182 28 182S20 140 11 140Z"/><path fill="#E8303A" d="M20 16H330V24H20ZM139 200c0 14 1 24 4 24s3-10 3-24zM25 150c0 12 1 22 3 22s3-10 3-22z"/>`, 'under') +
  photo('ketchup.jpg', 'Jasper as a small child in a white T-shirt, looking up from the table. A plate of apple and banana in the background, a plate of ketchup in front.', 25, 100, 300, 269, 815, 730, ';border:1.4cqw solid #fff;box-sizing:border-box;transform:rotate(-1.6deg);box-shadow:.9cqw 1.2cqw 0 rgba(94,10,18,.55)') +
  svg(`${T('Ketchup', 175, 82, 78, 'shrik', [{ s: '#5E0A12', w: 14, dx: 3, dy: 4 }, { s: '#5E0A12', w: 11 }, { f: '#fff' }], { anchor: 'middle', len: 282, tf: 'rotate(-3 175 60)' })}
  <path fill="#5E0A12" d="${burst(268, 388, 74, 57, 18)}" transform="translate(4 5)"/><path fill="#fff" d="${burst(268, 388, 74, 57, 18)}"/><path fill="#C9101C" d="${burst(268, 388, 66, 51, 18)}"/><g transform="rotate(-9 268 388)">${T('ROOKIE', 268, 397, 33, 'anton', '#FFE01F', { anchor: 'middle' })}${T('CARD', 268, 415, 16, 'ax', '#fff', { anchor: 'middle' })}</g>
  ${T('Dips everything', 26, 412, 23, 'ax', '#5E0A12')}${T('Bats: spoon', 26, 437, 17, 'ax', '#5E0A12')}${T('Throws: crusts', 26, 459, 17, 'ax', '#5E0A12')}${logo(288, 440, 40)}`) };

/* 14: rainbow stripes, stars, a very large laptop. */
{
  const bands = ['#E3202E', '#FF7A14', '#FFD21C', '#16A05A', '#1F55D6'];
  F[14] = { foil: null, html: svg(`${WHITE}<path fill="#EAF6FF" d="M11 11H339V479H11Z"/>${bands.map((c, i) => `<path fill="none" stroke="${c}" stroke-width="13" d="M${-6} ${356 + i * 13}H${196 + i * 5}Q${268 + i * 13} ${356 + i * 13} ${268 + i * 13} ${270}V-10" clip-path="url(#inner)"/>`).join('')}`, 'under') +
    photo('laptop.jpg', 'Jasper as a small child in a racing-car T-shirt at a big black laptop, with a handwritten sheet about hamsters beside it.', 24, 26, 268, 314, 720, 844, ';border:1.2cqw solid #fff;box-sizing:border-box;box-shadow:0 0 0 .7cqw #17206E') +
    svg(`<defs><linearGradient id="bow" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="326.4" y2="418.2">${bands.map((c, i) => `<stop offset="${.1 + i * .16}" stop-color="${c}"/><stop offset="${.1 + (i + 1) * .16}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
  <g transform="rotate(-6 175 400)">${W('FUTURE', [{ s: '#17206E', w: 13, dx: 3, dy: 4 }, { s: '#17206E', w: 11 }, { s: '#fff', w: 5 }, { f: 'url(#bow)' }])}${W('STARS', [{ s: '#17206E', w: 13, dx: 3, dy: 4 }, { s: '#17206E', w: 11 }, { s: '#fff', w: 5 }, { f: 'url(#bow)' }], 'translate(0 58)')}</g>
  <path fill="#FFD21C" stroke="#17206E" stroke-width="3" stroke-linejoin="round" d="${star(52, 440, 25, -.2)}"/><path fill="#fff" stroke="#17206E" stroke-width="3" stroke-linejoin="round" d="${star(302, 352, 19, .25)}"/><path fill="#FFD21C" stroke="#17206E" stroke-width="2.6" stroke-linejoin="round" d="${star(278, 40, 17, .1)}"/>${logo(26, 28, 42)}`) };
}

/* 15: sour-sugar foil. */
F[15] = { foil: 'ice', html: svg(`<path fill="#fff" fill-rule="evenodd" d="M0 0H350V490H0ZM11 11V479H339V11Z"/><path fill="#7BE000" fill-opacity=".10" d="M11 11H339V479H11Z"/><path fill="#0E4D12" d="M36 38H322V392H36Z"/>`, 'under') +
  photo('sourpatch.jpg', 'Jasper, eyes closed, hugging a shoulder-high red Sour Patch Kid statue in a candy shop.', 30, 32, 286, 354, 760, 941, ';border:1.3cqw solid #fff;box-sizing:border-box') +
  svg(`${T('Dream', 24, 394, 78, 'shrik', [{ s: '#0E4D12', w: 15, dx: 3, dy: 4 }, { s: '#0E4D12', w: 12 }, { s: '#fff', w: 5 }, { f: '#FF2E87' }], { len: 226, tf: 'rotate(-6 175 400)' })}${T('Team', 128, 452, 78, 'shrik', [{ s: '#0E4D12', w: 15, dx: 3, dy: 4 }, { s: '#0E4D12', w: 12 }, { s: '#fff', w: 5 }, { f: '#FF2E87' }], { len: 200, tf: 'rotate(-6 175 400)' })}
  <path fill="#FFE01F" stroke="#0E4D12" stroke-width="3" d="${burst(66, 432, 42, 33, 14)}"/><g transform="rotate(-8 66 432)">${T('Jasper', 66, 430, 15, 'ax', '#0E4D12', { anchor: 'middle' })}${T('and Red', 66, 446, 15, 'ax', '#0E4D12', { anchor: 'middle' })}</g>${logo(270, 38, 42)}`) };

/* 16: comeback player. */
F[16] = { foil: null, html: svg(`${WHITE}<path fill="#2FB4E8" d="M11 11H339V479H11Z"/><path fill="#57C6F0" d="${dots(11, 11, 328, 300, 12, (u, v) => .95 - v * 1.0)}"/><path fill="#17206E" d="M18 120H342V421H18Z" clip-path="url(#inner)"/>`, 'under') +
  photo('cheesecake.jpg', 'Deadpan selfie: Jasper beside a homemade cheesecake on the stove, in a black T-shirt that says Silicon Valley Bank, 2023, Risk Management Team.', 11, 112, 324, 302, 860, 802, ';border:1.3cqw solid #fff;box-sizing:border-box') +
  svg(`${T('COMEBACK', 22, 70, 62, 'anton', [{ s: '#17206E', w: 11, dx: 2, dy: 3 }, { s: '#17206E', w: 8 }, { f: '#FFE01F' }], { len: 236, tf: 'skewX(-9) translate(12 0)' })}${T('PLAYER', 30, 106, 32, 'anton', [{ s: '#17206E', w: 8, dx: 1.5, dy: 2 }, { s: '#17206E', w: 6 }, { f: '#fff' }], { len: 110, tf: 'skewX(-9) translate(14 0)' })}
  
  <path fill="#17206E" d="${burst(284, 150, 62, 48, 16)}" transform="translate(3 4)"/><path fill="#E3202E" d="${burst(284, 150, 62, 48, 16)}"/><g transform="rotate(9 284 150)">${T('NOT', 284, 141, 20, 'anton', '#fff', { anchor: 'middle' })}${T('SCARED', 284, 163, 23, 'anton', '#FFE01F', { anchor: 'middle' })}${T('any more', 284, 178, 13.5, 'ax', '#fff', { anchor: 'middle' })}</g>
  <path fill="#E3202E" d="M11 428L339 412V479H11Z"/><path fill="#FFE01F" d="M11 428L339 412V418L11 434Z"/>${T('CHEESECAKE', 175, 467, 41, 'race', [{ s: '#17206E', w: 7, dx: 2, dy: 2 }, { f: '#fff' }], { anchor: 'middle', len: 290, tf: 'rotate(-2.2 175 450)' })}${logo(22, 366, 42)}`) };

/* 18: four on one card, like they did when they were not sure who would make it. */
{
  const P = [[16, 72], [179, 72], [16, 254], [179, 254]], pw = 155, ph = 174;
  const gate = (x, y, l, bg, fg = '#fff') => `<rect x="${x}" y="${y}" width="25" height="25" fill="${bg}" stroke="#fff" stroke-width="1.6"/>${T(l, x + 12.5, y + 19, 18, 'ax', fg, { anchor: 'middle' })}`;
  const qw = `<path fill="#1B2FAE" d="M0 0H155V174H0Z"/><path stroke="#8EA2FF" stroke-width="2" d="M0 38.5H155M0 74.5H155M0 110.5H155"/>${[['H', '#E2A400'], ['Z', '#E2A400'], ['T', '#5A6078'], ['Y', '#5A6078'], ['S', '#12A150']].map(([l, b], i) => gate(8 + i * 28.5, 26, l, b)).join('')}${[['X', '#12A150'], ['H', '#12A150'], ['Z', '#E2A400'], ['H', '#E2A400'], ['S', '#12A150']].map(([l, b], i) => gate(8 + i * 28.5, 62, l, b)).join('')}${[['X', '#12A150'], ['H', '#12A150'], ['H', '#12A150'], ['Z', '#12A150'], ['S', '#12A150']].map(([l, b], i) => gate(8 + i * 28.5, 98, l, b)).join('')}`;
  const f1 = `<path fill="#E3202E" d="M0 0H155V174H0Z"/><path fill="#F5474F" d="M0 30H70V36H0ZM0 52H44V56H0ZM0 76H30V81H0Z"/><path fill="#3A3D45" d="M0 118H155V174H0Z"/><path fill="#fff" d="M0 118H155V122H0Z"/>
   <path fill="#0B0C10" fill-opacity=".35" d="M8 131H150V137H8Z"/>
   <path fill="#FFD814" d="M10 72h20v5h-6l3 20 26-4c3-13 12-17 24-17l6 0c3 8 8 12 14 13l30 6 21 9v6H16l-2-9-3-12 5-12h-6Z"/><path fill="#E0A800" d="M27 101l45-4 30 6 44 1v10H16l-1-7Z"/><path fill="#17206E" d="M56 91c2-9 9-14 18-14l5 0 3 6-9 8Z"/>
   <path fill="none" stroke="#17206E" stroke-width="3.4" d="M71 92c4-10 22-12 31-1"/><circle cx="84" cy="86" r="6.5" fill="#fff"/><path fill="#17206E" d="M84 83h7v4h-6z"/>
   <circle cx="36" cy="113" r="17.5" fill="#14161B"/><circle cx="36" cy="113" r="8.5" fill="#C6CAD2"/><circle cx="36" cy="113" r="3" fill="#14161B"/><circle cx="121" cy="113" r="16" fill="#14161B"/><circle cx="121" cy="113" r="7.6" fill="#C6CAD2"/><circle cx="121" cy="113" r="2.8" fill="#14161B"/><path fill="#17206E" d="M138 109h15v5h-14z"/>`;
  const tdf = `<path fill="#3DB6EA" d="M0 0H155V174H0Z"/><circle cx="28" cy="34" r="15" fill="#FFE01F"/><path fill="#2E7D5B" d="M0 150L46 66L64 88L98 24L155 118V174H0Z"/><path fill="#fff" d="M98 24L113 49L104 46L98 56L91 46L85 49Z"/><path fill="#1E5F44" d="M98 24L155 118V174H120C128 130 104 100 112 74Z"/>
   <path fill="none" stroke="#E9EBEF" stroke-width="7" stroke-linejoin="round" d="M30 176C60 160 120 160 118 146S52 138 54 122S110 118 108 104S72 98 76 86S100 80 99 70"/><path fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="4 4" d="M30 176C60 160 120 160 118 146S52 138 54 122S110 118 108 104S72 98 76 86"/>
   <g fill="none" stroke="#17206E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(50 118) rotate(-7)"><circle cx="0" cy="18" r="9"/><circle cx="27" cy="18" r="9"/><path d="M0 18l8-13h14l5 13M8 5l6 13 8-13M14 18H0M6 3h5"/><path stroke="#E3202E" stroke-width="5.5" d="M9 1l11-9"/><path stroke-width="3.4" stroke="#17206E" d="M9 2l8 4-3 10"/><path stroke="#F2C49B" stroke-width="3" d="M19-7l5 9"/><circle cx="24" cy="-12" r="3.6" fill="#fff" stroke="none"/></g>`;
  const tile = (x, y, l, v) => `<rect x="${x + 1.5}" y="${y + 2}" width="22" height="22" rx="2.5" fill="#8A3B00"/><rect x="${x}" y="${y}" width="22" height="22" rx="2.5" fill="#FFEBC4"/>${T(l, x + 10.5, y + 17, 17, 'ax', '#17206E', { anchor: 'middle' })}`;
  const cp = `<path fill="#FF7A14" d="M0 0H155V174H0Z"/><path stroke="#FF9440" stroke-width="1.4" d="${[0, 1, 2, 3, 4, 5, 6].map(i => `M${7.5 + i * 23.4} 0V174`).join('')}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `M0 ${10 + i * 23.4}H155`).join('')}"/>${'JASPER'.split('').map((l, i) => tile(8 + i * 23.4, 34.2, l)).join('')}${'ANDS'.split('').map((l, i) => tile(8 + 2 * 23.4, 57.6 + i * 23.4, l)).join('')}`;
  const names = ['QWordle', 'F1 Helper', 'Tour Helper', 'CrossplayAI'];
  F[18] = { foil: null, html: svg(`${WHITE}<path fill="#17206E" d="M8 8H342V482H8Z"/><path fill="#FFD814" d="M8 8H342V64H8Z"/>${T('UTILITY PLAYERS', 175, 54, 43, 'anton', '#17206E', { anchor: 'middle', len: 262, tf: 'translate(22 0)' })}${logo(18, 14, 46)}
  ${[qw, f1, tdf, cp].map((a, i) => `<g transform="translate(${P[i][0]} ${P[i][1]})"><svg width="${pw}" height="${ph}" viewBox="0 0 155 174">${a}</svg><path fill="none" stroke="#fff" stroke-width="3" d="M0 0H155V174H0Z"/><path fill="#fff" d="M10 146H145L139 168H4Z"/>${T(names[i], 74.5, 163.5, 17.5, 'race', '#17206E', { anchor: 'middle' })}</g>`).join('')}
  ${T('Side projects have to share a card.', 175, 460, 16.5, 'ax', '#fff', { anchor: 'middle' })}`) };
}
module.exports = { F };
