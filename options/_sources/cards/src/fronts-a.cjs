const { r1, T, extrude, burst, dots, stripes, confetti, photo, svg, logo } = require('./lib.cjs');
const F = {};
const WHITE = '<rect width="350" height="490" fill="#fff"/>';

/* the base set: diagonal split, photo with a block shadow, name on a rising banner, position in a ball */
function base({ A, A2, B, B2, ink, hi, pic, name, size, len, strip, pos, posSize = 25, extra = '', nameSvg, tilt = '', seed = 3 }) {
  const [c1, c2] = confetti(11, 11, 328, 468, 70, seed, 5);
  const back = `${WHITE}<g ${tilt}><path fill="${A}" d="M11 11H339V479H11Z"/><path stroke="${A2}" stroke-width="3.4" fill="none" d="${stripes(11, 11, 328, 468, 11, -120)}" clip-path="url(#inner)"/>
  <path fill="${B}" d="M11 330L339 196V479H11Z"/><path fill="${B}" d="${dots(11, 176, 328, 156, 11, (u, v) => { const e = (330 - 134 * u - 176) / 156; const d = e - v; return d < 0 ? 0 : Math.max(0, 1.12 - d * 3.1); })}"/>
  <path fill="${hi}" d="${c1}"/><path stroke="#fff" stroke-width="3" d="${c2}"/>
  <path fill="${ink}" d="M46 48H321V370L46 405Z"/><path fill="#fff" d="M34 36H312V366L34 402Z"/></g>`;
  const front = `<g ${tilt}><path fill="none" stroke="${hi}" stroke-width="3" d="M40 42H306V358L40 392Z"/>
  <path fill="${ink}" d="M11 392L339 349V421L11 464Z"/><path fill="${B2}" d="M11 385L339 342V409L11 452Z"/><path fill="${hi}" d="M11 385L339 342V347L11 390ZM11 447L339 404V409L11 452Z"/>
  ${nameSvg || T(name, 175, 433, size, 'race', [{ s: ink, w: 11, dx: 2.5, dy: 3 }, { s: ink, w: 8 }, { f: '#fff' }], { anchor: 'middle', len, tf: 'rotate(-7.47 175 420)' })}
  ${T(strip, 330, 470, 14.5, 'ax', '#fff', { anchor: 'end' })}
  <circle cx="303" cy="50" r="27" fill="${ink}"/><circle cx="301" cy="47" r="26" fill="${hi}" stroke="#fff" stroke-width="3"/>${T(pos, 301, 47 + posSize * .37, posSize, 'anton', ink, { anchor: 'middle' })}
  ${logo(20, 20, 44)}${extra}</g>`;
  return svg(back, 'under') + pic + svg(front);
}

F[2] = { foil: null, html: base({ A: '#00A39B', A2: '#1FB8AE', B: '#FF5A3C', B2: '#E4192E', ink: '#17206E', hi: '#FFDB1F',
  pic: photo('portrait.jpg', 'Jasper smiling at the camera in a navy sweater over a light blue collared shirt.', 40, 42, 266, 338, 640, 814, ';clip-path:polygon(0 0,100% 0,100% 93.5%,0 100%)'),
  name: 'JASPER SANDS', size: 44, len: 312, strip: 'Columbia, on loan to Sydney', pos: 'MS',
  extra: `<path fill="#17206E" d="${burst(83, 341, 57, 43, 16, .1)}" transform="translate(3 4)"/><path fill="#FFDB1F" d="${burst(83, 341, 57, 43, 16, .1)}"/><g transform="rotate(-10 83 341)">${T('FREE', 83, 331, 20, 'anton', '#E4192E', { anchor: 'middle' })}${T('AGENT', 83, 352, 20, 'anton', '#E4192E', { anchor: 'middle' })}${T('JULY 2027', 83, 367, 14, 'ac', '#17206E', { anchor: 'middle' })}</g>` }) };

F[11] = { foil: null, html: base({ A: '#1F55D6', A2: '#3C70EA', B: '#E3202E', B2: '#17206E', ink: '#0E1550', hi: '#FFDB1F', seed: 11,
  pic: photo('oceanside.jpg', 'Jasper crossing the finish line with both arms thrown wide, on a red and black carpet with a crowd behind the barriers.', 40, 42, 266, 338, 416, 528, ';clip-path:polygon(0 0,100% 0,100% 93.5%,0 100%)'),
  name: 'OCEANSIDE', size: 50, len: 290, strip: 'Ironman 70.3, 2025', pos: 'TRI', posSize: 22,
  extra: `<path fill="#0E1550" d="${burst(92, 334, 66, 50, 18, .1)}" transform="translate(3 4)"/><path fill="#fff" d="${burst(92, 334, 66, 50, 18, .1)}"/><path fill="#E3202E" d="${burst(92, 334, 59, 45, 18, .1)}"/><g transform="rotate(-8 92 334)">${T('5:18', 92, 346, 44, 'race', [{ s: '#0E1550', w: 6 }, { f: '#FFDB1F' }], { anchor: 'middle' })}${T('HOURS', 92, 362, 14, 'ax', '#fff', { anchor: 'middle' })}</g>` }) };

/* 17: the error card. Same base design, printed off centre, with the first letters of the two names swapped. */
F[17] = { foil: null, html: base({ A: '#FF9A1F', A2: '#FFB04A', B: '#1C7FD1', B2: '#1E2F9E', ink: '#17206E', hi: '#FFE23A', seed: 5, tilt: 'transform="translate(-7 6) rotate(.9 175 245)"',
  pic: photo('pizzas.jpg', 'Jasper in a freezer aisle, looking very serious, holding out a stack of three frozen pizzas.', 34, 48, 266, 338, 640, 813, ';clip-path:polygon(0 0,100% 0,100% 93.5%,0 100%);transform:rotate(.9deg)'),
  strip: 'The essays', pos: 'W', posSize: 30,
  nameSvg: `<g transform="rotate(-7.47 175 420)">${['back', 'mid', 'top'].map((k, i) => `<g class="f-race" font-size="44"${i < 2 ? ' stroke="#17206E" fill="#17206E" stroke-linejoin="round" stroke-width="' + (i ? 8 : 11) + '"' : ' fill="#fff"'}${i ? '' : ' transform="translate(2.5 3)"'}><text class="sw sw-s" x="22" y="433">S</text><text x="46" y="433" textLength="120" lengthAdjust="spacingAndGlyphs">ASPER</text><text class="sw sw-j" x="182" y="433">J</text><text x="206" y="433" textLength="122" lengthAdjust="spacingAndGlyphs">ANDS</text></g>`).join('')}</g>` }) };

/* 1: checklist. Printed names here, real links laid over them in the page. */
F[1] = names => { const col = i => i < 9 ? 22 : 181, row = i => 98 + (i % 9) * 39.4;
  return { foil: null, html: svg(`${WHITE}<path fill="#FF8FBC" d="M11 11H339V479H11Z"/><path fill="#1B2FAE" d="M11 11H339V74H11Z"/><path fill="#FFD814" d="M11 74H339V80H11Z"/><path fill="#fff" d="M16 86H334V474H16Z"/>
  <path fill="#FFD3E4" d="${dots(16, 300, 318, 172, 9, (u, v) => Math.max(0, v * 1.15 - .28))}"/>
  ${T('CHECKLIST', 70, 61, 43, 'anton', [{ s: '#0E1550', w: 8, dx: 2, dy: 3 }, { s: '#0E1550', w: 6 }, { f: '#FFD814' }])}${logo(20, 22, 42)}${T('1 to 18', 330, 58, 19, 'ax', '#fff', { anchor: 'end' })}
  <path stroke="#1B2FAE" stroke-width=".8" d="${Array.from({ length: 8 }, (_, i) => `M22 ${r1(row(i) + 32.4)}H168M181 ${r1(row(i) + 32.4)}H328`).join('')}"/><path stroke="#1B2FAE" stroke-width="1.6" d="M174.5 94V452"/>
  ${names.map((n, i) => `<rect x="${col(i)}" y="${r1(row(i) + 6)}" width="14" height="14" fill="#fff" stroke="#1B2FAE" stroke-width="1.6"/><g class="f-ac" fill="#17206E"><text x="${col(i) + 37}" y="${r1(row(i) + 18.6)}" font-size="16.5" text-anchor="end">${i + 1}</text><text x="${col(i) + 43}" y="${r1(row(i) + 18.6)}" font-size="16.5">${n}</text></g><path class="tick tick-${i + 1}" d="M${col(i) + 1.5} ${r1(row(i) + 12)}c2 2 3 4 4.6 7.5c2.4-7 6.5-13.5 13-18.5" fill="none" stroke="#2347D9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
  ${T('Nobody has ever been happy to pull this card.', 175, 468, 14, 'ac', '#17206E', { anchor: 'middle' })}
  <g class="all-in" transform="rotate(-13 175 268)"><path fill="#fff" fill-opacity=".86" d="M42 222H308V314H42Z"/><path fill="none" stroke="#E3202E" stroke-width="7" d="M42 222H308V314H42Z"/><path fill="none" stroke="#E3202E" stroke-width="2" d="M50 230H300V306H50Z"/>${T('SET COMPLETE', 175, 287, 48, 'anton', '#E3202E', { anchor: 'middle', len: 232 })}</g>`) }; };

/* 3: the one-of-one. Gold foil comes from foil.js; this is the ink on top of it. */
F[3] = { foil: 'gold', html: svg(`<defs><path id="ring3" d="M175 366A154 154 0 1 1 175.1 366"/></defs>
  <path fill="none" stroke="#141A5E" stroke-width="2.4" d="M9 9H341V481H9Z"/><path fill="none" stroke="#141A5E" stroke-width=".9" d="M14 14H336V476H14Z"/>
  <circle cx="175" cy="212" r="165" fill="none" stroke="#141A5E" stroke-width="1.6"/><circle cx="175" cy="212" r="143" fill="none" stroke="#141A5E" stroke-width="1.6"/>
  <g class="f-ax" fill="#141A5E" font-size="15.2"><text><textPath href="#ring3" startOffset="0" textLength="960" lengthAdjust="spacing">Polynomial sequences and hidden subgroups in nilpotent groups ★ exact ★ </textPath></text></g>
  <g fill="#141A5E">${Array.from({ length: 13 }, (_, i) => `<circle cx="${r1(175 + 125 * Math.sin(i / 13 * 2 * Math.PI))}" cy="${r1(212 - 125 * Math.cos(i / 13 * 2 * Math.PI))}" r="6.4"/>`).join('')}</g>
  <path fill="#141A5E" d="M14 398H336V452H14Z"/>
  ${T('THE PAPER', 26, 442, 45, 'anton', '#FFE48A')}${T('Imran', 326, 421, 19, 'ax', '#FFE48A', { anchor: 'end' })}${T('&amp; Sands', 326, 442, 19, 'ax', '#FFE48A', { anchor: 'end' })}
  ${T('arXiv, 14 December 2026', 26, 470, 14, 'ax', '#141A5E')}
  ${T('1', 287, 60, 46, 'slab', '#141A5E', { anchor: 'end' })}${T('of', 299, 50, 16, 'script', '#141A5E', { anchor: 'middle' })}${T('1', 334, 60, 46, 'slab', '#141A5E', { anchor: 'end' })}
  ${logo(22, 22, 50)}`) };

module.exports = { F, WHITE, base };
