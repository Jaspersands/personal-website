const { r1, T, W, extrude, burst, dots, stripes, confetti, photo, svg, logo } = require('./lib.cjs');
const { F, WHITE } = require('./fronts-a.cjs');
const fs = require('fs');

/* 4: a real distance-7 rotated surface code. Tiles are windows onto the foil. The three red qubits are X errors on
   (5,7) (7,7) (9,7); the two yellow tiles are exactly the checks the simulator says they light. */
{
  const u = 20, ox = 35, oy = 40, X = k => ox + k * u, Y = k => oy + k * u; let holes = '', tx = '', tz = '', lit = '', q = '';
  const S = [];
  for (let y = 0; y <= 14; y += 2) for (let x = 0; x <= 14; x += 2) {
    const inner = x > 0 && x < 14 && y > 0 && y < 14, odd = ((x + y) / 2) % 2 === 1; // odd = X-type
    if (inner) S.push([x, y, odd ? 'X' : 'Z']);
    else if ((x === 0 || x === 14) && y > 0 && y < 14 && odd) S.push([x, y, 'X']);
    else if ((y === 0 || y === 14) && x > 0 && x < 14 && !odd) S.push([x, y, 'Z']);
  }
  const g = 1.6; // gap
  for (const [x, y, t] of S) {
    let d; const rr = u - g;
    if (x === 0) d = `M${X(1) - g} ${Y(y) - rr}A${rr} ${rr} 0 0 0 ${X(1) - g} ${Y(y) + rr}Z`;
    else if (x === 14) d = `M${X(13) + g} ${Y(y) - rr}A${rr} ${rr} 0 0 1 ${X(13) + g} ${Y(y) + rr}Z`;
    else if (y === 0) d = `M${X(x) - rr} ${Y(1) - g}A${rr} ${rr} 0 0 1 ${X(x) + rr} ${Y(1) - g}Z`;
    else if (y === 14) d = `M${X(x) - rr} ${Y(13) + g}A${rr} ${rr} 0 0 0 ${X(x) + rr} ${Y(13) + g}Z`;
    else d = `M${X(x) - rr} ${Y(y) - rr}h${2 * rr}v${2 * rr}h${-2 * rr}Z`;
    holes += d; if (t === 'X') tx += d; else tz += d;
    if ((x === 10 && y === 6) || (x === 4 && y === 8)) lit += d;
  }
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) q += `M${X(2 * i + 1) - 4.4} ${Y(2 * j + 1)}a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0`;
  const err = [[5, 7], [7, 7], [9, 7]].map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="9.5" fill="#E3202E" stroke="#fff" stroke-width="2.4"/><path d="M${X(x) - 3.6} ${Y(y) - 3.6}l7.2 7.2m0 -7.2l-7.2 7.2" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  F[4] = { foil: 'lattice', tiles: S, html: svg(`<path fill="#fff" fill-rule="evenodd" d="M0 0H350V490H0ZM11 11V479H339V11Z"/><path fill="#1B2FAE" fill-rule="evenodd" d="M11 11H339V479H11Z${holes}"/>
  <path fill="#FF2E87" fill-opacity=".38" d="${tx}"/><path fill="#00B7E0" fill-opacity=".34" d="${tz}"/><path fill="#FFE01F" d="${lit}"/><path fill="#fff" d="${q}"/>${err}
  <path fill="#E3202E" d="M11 447H339V479H11Z"/>
  ${T('27.5', 20, 436, 104, 'anton', [...extrude(5, 6, 5, '#E3202E'), { s: '#0E1550', w: 5 }, { f: '#FFE01F' }], { len: 166 })}
  ${T('MILLION', 200, 385, 40, 'anton', [{ s: '#0E1550', w: 6, dx: 1.5, dy: 2 }, { f: '#fff' }], { len: 126 })}${T('SHOTS', 200, 434, 53, 'anton', [{ s: '#0E1550', w: 6, dx: 1.5, dy: 2 }, { f: '#fff' }], { len: 126 })}
  ${T('stabilizer-qec', 21, 470, 21, 'ax', '#fff')}${T('Decoder', 329, 470, 15, 'ax', '#fff', { anchor: 'end' })}`) };
}

/* 5: 143 foil dots, 11 across and 13 down. Count them. */
{
  let holes = ''; const D = { x: 29, y: 32, dx: 29.2, dy: 26, r: 11.5 };
  for (let j = 0; j < 13; j++) for (let i = 0; i < 11; i++) holes += `M${r1(D.x + i * D.dx - D.r)} ${r1(D.y + j * D.dy)}a${D.r} ${D.r} 0 1 0 ${2 * D.r} 0a${D.r} ${D.r} 0 1 0 ${-2 * D.r} 0`;
  F[5] = { foil: 'dots', html: svg(`<path fill="#fff" fill-rule="evenodd" d="M0 0H350V490H0ZM11 11V479H339V11Z"/><path fill="#FF5B14" fill-rule="evenodd" d="M11 11H339V479H11Z${holes}"/>
  
  <path fill="#17206E" d="M11 446H339V479H11Z"/>
  ${T('143', 18, 438, 92, 'slab', [...extrude(6, 6, 6, '#17206E', 5), { s: '#17206E', w: 5 }, { f: '#FFE01F' }], { len: 172 })}
  ${T('= 11 × 13', 206, 436, 30, 'race', [{ s: '#17206E', w: 6 }, { f: '#fff' }], { len: 126 })}${T('NOT PRIME', 206, 402, 23, 'anton', [{ s: '#17206E', w: 5 }, { f: '#fff' }], { len: 126 })}
  ${T('ft-algorithms', 21, 470, 21, 'ax', '#fff')}${T('Shor', 329, 470, 15, 'ax', '#FFE01F', { anchor: 'end' })}`) };
}

/* 6: ballpark scoreboard, and exactly 966 crosses (42 x 23) in the grass. */
{
  let x = '', n = 0; for (let j = 0; j < 23; j++) for (let i = 0; i < 42; i++) { x += `M${r1(18.6 + i * 7.5)} ${r1(228.4 + j * 9.1)}l3.8 3.8m0 -3.8l-3.8 3.8`; n++; }
  if (n !== 966) throw new Error('crosses');
  const plate = (px, d, w = 50) => `<rect x="${px}" y="112" width="${w}" height="70" fill="#07261A"/><rect x="${px}" y="112" width="${w}" height="35" fill="#0C3324"/><path stroke="#04160F" stroke-width="1.6" d="M${px} 147h${w}"/>${T(d, px + w / 2, 173, 70, 'anton', '#F4F1E4', { anchor: 'middle' })}<circle cx="${px + w / 2 - 14}" cy="112" r="2.6" fill="#C9CFC4"/><circle cx="${px + w / 2 + 14}" cy="112" r="2.6" fill="#C9CFC4"/>`;
  F[6] = { foil: null, html: svg(`${WHITE}<path fill="#127A44" d="M11 11H339V479H11Z"/><path fill="#22A35F" d="${[0, 1, 2, 3].map(i => `M${11 + i * 94} 479L${95 + i * 64} 214h32L${58 + i * 94} 479Z`).join('')}" clip-path="url(#inner)"/>
  <path fill="#0B3D2A" d="M11 11H339V214H11Z"/><path fill="none" stroke="#F4F1E4" stroke-width="2" d="M19 19H331V206H19Z"/>
  ${T('Q-SEARCH', 175, 62, 41, 'bungee', '#F4F1E4', { anchor: 'middle', len: 270 })}
  ${T('WON', 72, 99, 18, 'ax', '#FFD814', { anchor: 'middle' })}${T('LOST', 229, 99, 18, 'ax', '#FFD814', { anchor: 'middle' })}
  ${plate(47, '0')}<path fill="#F4F1E4" d="M112 143h24v8h-24z"/>${plate(150, '9')}${plate(204, '6')}${plate(258, '6')}
  <path stroke="#F4FFF4" stroke-opacity=".86" stroke-width="1.5" d="${x}"/>
  <path fill="#0B3D2A" d="M11 440H339V479H11Z"/>${T('No breakthrough yet', 175, 468, 24, 'race', '#FFD814', { anchor: 'middle' })}`) };
}

/* 7: ray-traced like it is 1995. */
F[7] = { foil: 'streaks', html: svg(`${W('CHAMPIONS', [{ s: '#17206E', w: 15, dx: 3, dy: 4 }, { s: '#17206E', w: 12 }, { s: '#fff', w: 6 }, { f: 'url(#sunset)' }])}`) + `<img class="photo" src="img/duck.webp" alt="" width="720" height="1033" loading="lazy" decoding="async" style="left:4%;top:3.4%;width:92%;height:94.28%">` + svg(`<path fill="none" stroke="#17206E" stroke-width="2.5" d="M14 14H336V476H14Z"/>
  <path fill="#E3202E" d="M14 421L336 398V476H14Z"/><path fill="#FFD814" d="M14 421L336 398V403L14 426Z"/>
  ${T('WhatTheDuck', 172, 457, 52, 'script', [{ s: '#17206E', w: 9, dx: 2, dy: 3 }, { s: '#17206E', w: 7 }, { f: '#fff' }], { anchor: 'middle', len: 268, tf: 'rotate(-4 175 440)' })}
  <circle cx="295" cy="160" r="29" fill="#E3202E" stroke="#fff" stroke-width="3"/>${T('20', 295, 160, 24, 'race', '#fff', { anchor: 'middle' })}${T('26', 295, 179, 24, 'race', '#fff', { anchor: 'middle' })}`) };

/* 8: the pinstripes are a synthetic charge-stability map with seven lines in it, so the number is 7. */
F[8] = { foil: null, html: `<img class="photo" src="img/jersey.webp" alt="" width="656" height="936" loading="lazy" decoding="async" style="left:3.14%;top:2.24%;width:93.72%;height:95.52%">` + svg(`<path fill="#fff" fill-rule="evenodd" d="M0 0H350V490H0ZM11 11V479H339V11Z"/>
  <defs><clipPath id="neck"><path d="M11 11H339V200H11Z"/></clipPath></defs>
  <g clip-path="url(#neck)"><path fill="none" stroke="#17206E" stroke-opacity=".28" stroke-width="2" stroke-dasharray="5 3" d="M96 11Q86 40 11 62M254 11Q264 40 339 62"/><ellipse cx="175" cy="2" rx="92" ry="48" fill="#17206E"/><ellipse cx="175" cy="0" rx="86" ry="43" fill="#fff"/><ellipse cx="175" cy="-2" rx="80" ry="38" fill="#E3202E"/><ellipse cx="175" cy="-7" rx="73" ry="34" fill="#C9CEDF"/><path fill="#AEB5CC" d="M102 -7A73 34 0 0 0 248 -7Q175 40 102 -7Z"/></g>
  ${logo(159, 11, 32)}
  ${W('THESIS', [{ s: '#17206E', w: 9, dx: 1.5, dy: 2 }, { s: '#fff', w: 5 }, { s: '#D51F30', w: 2.4 }])}
  <g class="f-grad" font-size="292" text-anchor="middle">${[['#17206E', 29, 3, 4], ['#fff', 20, 0, 0], ['#D51F30', 11, 0, 0]].map(([s, w, dx, dy]) => `<text x="${175 + dx}" y="${388 + dy}" stroke="${s}" fill="${s}" stroke-width="${w}" stroke-linejoin="round">7</text>`).join('')}</g>
  <path fill="#17206E" d="M11 432L339 408V479H11Z"/><path fill="#FFD814" d="M11 424L339 400V408L11 432Z"/>
  ${T('TOP PROSPECT 2027', 175, 456, 29, 'race', '#fff', { anchor: 'middle', len: 296, tf: 'rotate(-4.2 175 446)' })}${T('Diraq and UNSW Sydney', 328, 473, 14, 'ax', '#FFD814', { anchor: 'end' })}`) };

/* 9: a photo through a gymnastics ring. */
{
  const rays = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, b = a + Math.PI / 24, R = 480; return `M175 252L${r1(175 + R * Math.sin(a))} ${r1(252 - R * Math.cos(a))}L${r1(175 + R * Math.sin(b))} ${r1(252 - R * Math.cos(b))}Z`; }).join('');
  F[9] = { foil: null, html: svg(`${WHITE}<path fill="#FFD21C" d="M11 11H339V479H11Z"/><path fill="#FFB300" d="${rays}" clip-path="url(#inner)"/>`, 'under') + photo('rings.jpg', 'Jasper on the still rings in a maroon singlet, legs swung out to one side, in a dark arena.', 44, 121, 262, 262, 640, 640, ';border-radius:50%') +
    `<img class="photo" src="img/ring.webp" alt="" width="700" height="980" loading="lazy" decoding="async" style="left:0;top:0;width:100%;height:100%">` + svg(`<path fill="#8E1B2C" d="M11 409H339V479H11Z"/><path fill="#5E0F1C" d="M11 409H339V414H11Z"/>
  ${T('RING LEADER', 175, 446, 46, 'anton', [{ s: '#3E0710', w: 7, dx: 2, dy: 3 }, { s: '#3E0710', w: 5 }, { f: '#FFD21C' }], { anchor: 'middle', len: 282 })}${T('Gymnast, twelve years', 175, 470, 17, 'ax', '#fff', { anchor: 'middle' })}${logo(22, 22, 46)}`) };
}
module.exports = { F };
