/* the eighteen fronts. One layout for all of them: white border, one picture, a line of type underneath. */
const { r1, seeded } = require('./lib.cjs');
const INK = '#16213D', PX = 14, PY = 14, PW = 322, PH = 388, CX = 175, CY = 208;
const F = {};
const t = (s, x, y, size, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${size}"${o.w ? ` font-weight="${o.w}"` : ''} fill="${o.f || INK}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.op ? ` fill-opacity="${o.op}"` : ''}>${s}</text>`;
const svg = inner => `<svg class="art" viewBox="0 0 350 490" aria-hidden="true" focusable="false">${inner}</svg>`;
const FRAME = `<path fill="#fff" fill-rule="evenodd" d="M0 0H350V490H0ZM${PX} ${PY}V${PY + PH}H${PX + PW}V${PY}Z"/>`;
const PANEL = `M${PX} ${PY}h${PW}v${PH}h${-PW}Z`;
const foot = (n, name, line) => `${t(name, PX, 438, 27, { w: 700, ls: '-.4' })}${t(line, PX, 462, 14.5, { w: 450, f: '#56607A' })}${t(n, 336, 438, 27, { w: 300, a: 'end' })}`;
const img = (src, alt, pos = '50% 50%') => `<img class="photo" src="img/${src}" alt="${alt}" loading="lazy" decoding="async" style="left:4%;top:2.857%;width:92%;height:79.184%;object-position:${pos}">`;
const art = (n, name, line, col, inner, foil) => ({ foil: foil || null, col, html: svg(`${FRAME}${col && !foil ? `<path fill="${col}" d="${PANEL}"/>` : ''}<g clip-path="url(#panel)">${inner}</g>${foot(n, name, line)}`) });
const pic = (n, name, line, src, alt, pos, over = '') => ({ foil: null, html: img(src, alt, pos) + svg(`${FRAME}<g clip-path="url(#panel)">${over}</g>${foot(n, name, line)}`) });

/* 1: the list. The rows are links once the card is in your hand (parts.cjs puts them on top). */
const ROW = i => 29 + (i % 9) * 41.4, COL = i => i < 9 ? 26 : 188;
F[1] = names => art(1, 'Checklist', 'A tick for every card you’ve seen', '#EEF2F4', `<path stroke="${INK}" stroke-opacity=".22" stroke-width="1" d="${Array.from({ length: 8 }, (_, i) => `M26 ${r1(ROW(i) + 38)}H162M188 ${r1(ROW(i) + 38)}H324`).join('')}"/>${names.map((n, i) => `<rect x="${COL(i)}" y="${r1(ROW(i) + 10)}" width="15" height="15" fill="#fff" stroke="${INK}" stroke-width="1.2"/>${t(i + 1, COL(i) + 38, ROW(i) + 23, 13, { w: 400, a: 'end', f: '#56607A' })}${t(n, COL(i) + 44, ROW(i) + 23, 13.6, { w: 600 })}<path class="tick tick-${i + 1}" d="M${COL(i) + 3} ${r1(ROW(i) + 17.5)}l3.6 4L${COL(i) + 12.5} ${r1(ROW(i) + 12.5)}" fill="none" stroke="#D8352A" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`);

F[2] = pic(2, 'Jasper Sands', 'Quantum error correction', 'portrait.jpg', 'Jasper smiling, in a blue shirt and a dark sweater.', '50% 20%');

/* 3: gold foil. The star is worked out in foil.js; these are its thirteen pegs. */
F[3] = art(3, 'The paper', 'Imran and Sands, arXiv, December 2026', null, `<g fill="${INK}">${Array.from({ length: 13 }, (_, i) => `<circle cx="${r1(175 + 125 * Math.sin(i / 13 * 2 * Math.PI))}" cy="${r1(212 - 125 * Math.cos(i / 13 * 2 * Math.PI))}" r="6"/>`).join('')}</g>`, 'gold');

/* 4: a real distance-7 rotated surface code. Tiles are windows onto the foil. The three red qubits are X errors on
   (5,7) (7,7) (9,7); the two yellow tiles are exactly the checks the simulator says they light. */
{
  const u = 20, ox = 35, oy = 68, X = k => ox + k * u, Y = k => oy + k * u, g = 1.6; let holes = '', tx = '', tz = '', lit = '', q = '';
  for (let y = 0; y <= 14; y += 2) for (let x = 0; x <= 14; x += 2) {
    const inner = x > 0 && x < 14 && y > 0 && y < 14, odd = ((x + y) / 2) % 2 === 1; let T = '';
    if (inner) T = odd ? 'X' : 'Z'; else if ((x === 0 || x === 14) && y > 0 && y < 14 && odd) T = 'X'; else if ((y === 0 || y === 14) && x > 0 && x < 14 && !odd) T = 'Z'; if (!T) continue;
    const rr = u - g, d = x === 0 ? `M${X(1) - g} ${Y(y) - rr}A${rr} ${rr} 0 0 0 ${X(1) - g} ${Y(y) + rr}Z` : x === 14 ? `M${X(13) + g} ${Y(y) - rr}A${rr} ${rr} 0 0 1 ${X(13) + g} ${Y(y) + rr}Z` : y === 0 ? `M${X(x) - rr} ${Y(1) - g}A${rr} ${rr} 0 0 1 ${X(x) + rr} ${Y(1) - g}Z` : y === 14 ? `M${X(x) - rr} ${Y(13) + g}A${rr} ${rr} 0 0 0 ${X(x) + rr} ${Y(13) + g}Z` : `M${X(x) - rr} ${Y(y) - rr}h${2 * rr}v${2 * rr}h${-2 * rr}Z`;
    holes += d; if (T === 'X') tx += d; else tz += d; if ((x === 10 && y === 6) || (x === 4 && y === 8)) lit += d;
  }
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) q += `M${X(2 * i + 1) - 4.6} ${Y(2 * j + 1)}a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0`;
  const err = [[5, 7], [7, 7], [9, 7]].map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="8.6" fill="#D8352A" stroke="#fff" stroke-width="2"/>`).join('');
  F[4] = art(4, 'stabilizer-qec', 'A simulator for error correction', null, `<path fill="#24407F" fill-rule="evenodd" d="${PANEL}${holes}"/><path fill="#24407F" fill-opacity=".3" d="${tx}"/><path fill="#fff" fill-opacity=".2" d="${tz}"/><path fill="#FFD23F" d="${lit}"/><path fill="#fff" d="${q}"/>${err}`, 'lattice');
}

/* 5: 143 foil dots, 11 across and 13 down. */
{
  const D = { x: 33, y: 37.6, d: 28.4, r: 11.6 }; let holes = '';
  for (let j = 0; j < 13; j++) for (let i = 0; i < 11; i++) holes += `M${r1(D.x + i * D.d - D.r)} ${r1(D.y + j * D.d)}a${D.r} ${D.r} 0 1 0 ${2 * D.r} 0a${D.r} ${D.r} 0 1 0 ${-2 * D.r} 0`;
  F[5] = art(5, 'ft-algorithms', 'Shor’s algorithm on a noisy machine', null, `<path fill="#E2563A" fill-rule="evenodd" d="${PANEL}${holes}"/>`, 'dots');
}

/* 6: 966 crosses cut through to the foil: 23 across, 42 down. One pattern tile is one cross. */
{
  const w = 13, h = 8.8, x0 = r1(CX - 23 * w / 2), y0 = r1(CY - 42 * h / 2);
  F[6] = art(6, 'Q-Search', 'One cross for every idea ruled out', null, `<defs><pattern id="cross6" patternUnits="userSpaceOnUse" x="${x0}" y="${y0}" width="${w}" height="${h}"><path stroke="#000" stroke-width="2.3" stroke-linecap="round" d="M3 1.8l6.8 5.2m0 -5.2l-6.8 5.2"/></pattern><mask id="cut6" maskUnits="userSpaceOnUse" x="0" y="0" width="350" height="490"><path fill="#fff" d="M0 0H350V490H0Z"/><rect x="${x0}" y="${y0}" width="${23 * w}" height="${r1(42 * h)}" fill="url(#cross6)"/></mask></defs><path fill="#1D5446" d="${PANEL}" mask="url(#cut6)"/>`, 'crosses');
}

/* 7: the trophy, path traced. */
F[7] = { foil: 'streaks', html: `<img class="photo" src="img/duck.webp" alt="" width="720" height="1033" loading="lazy" decoding="async" style="left:4%;top:2.857%;width:92%;height:79.184%;object-position:50% 38%">` + svg(`${FRAME}${foot(7, 'WhatTheDuck', 'Winner, iQuHACK 2026 challenge')}`) };

/* 8: a synthetic charge-stability map with seven lines in it. */
F[8] = pic(8, 'The thesis', 'Counting electrons with a neural network', 'map.webp', '', '50% 50%');

/* 9: you only have to store the words the model would not have guessed. */
{
  const L = [['Once upon a time', 0], ['there was a', 0], ['lighthouse', 1], ['that was afraid', 1], ['of the', 0], ['dark.', 0]];
  F[9] = art(9, 'Compression', 'Store only the words it can’t guess', '#EDB83D', `<g font-size="35" letter-spacing="-.8">${[[['Once upon a time', 0]], [['there was a', 0]], [['lighthouse', 1]], [['who was', 0]], [['afraid', 1], ['of the', 0]], [['dark', 1]]].map((ln, i) => `<text x="34" y="${84 + i * 50}">${ln.map(([w, on]) => `<tspan font-weight="${on ? 800 : 400}" fill="${INK}"${on ? '' : ' fill-opacity=".34"'}>${w} </tspan>`).join('')}</text>`).join('')}</g>`);
}

/* 10: energy levels of a small quantum system, dragged from one end to the other. The lowest two nearly touch. */
{
  const N = 90, X = i => 14 + i / N * 322, lev = []; // four spins in a transverse field, exact: H = -(1-s) sum X - s sum ZZ (open chain)
  const n = 4, dim = 16; const H = s => { const M = Array.from({ length: dim }, () => new Float64Array(dim)); for (let a = 0; a < dim; a++) { let d = 0; for (let k = 0; k < n - 1; k++) d += ((a >> k) & 1) === ((a >> (k + 1)) & 1) ? 1 : -1; M[a][a] = -s * d; for (let k = 0; k < n; k++) M[a][a ^ (1 << k)] -= (1 - s); } return M; };
  const eig = M => { for (let sweep = 0; sweep < 14; sweep++) for (let p = 0; p < dim; p++) for (let q = p + 1; q < dim; q++) { if (Math.abs(M[p][q]) < 1e-11) continue; const th = (M[q][q] - M[p][p]) / (2 * M[p][q]), T = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(T * T + 1), s = T * c; for (let k = 0; k < dim; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = c * a - s * b; M[k][q] = s * a + c * b; } for (let k = 0; k < dim; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = c * a - s * b; M[q][k] = s * a + c * b; } } return M.map((r, i) => r[i]).sort((a, b) => a - b); };
  for (let i = 0; i <= N; i++) lev.push(eig(H(i / N)));
  const Yv = e => 208 - e * 42, line = k => 'M' + lev.map((v, i) => `${r1(X(i))} ${r1(Yv(v[k]))}`).join('L');
  F[10] = art(10, 'Adiabatic', 'Noise-aware ansatz, with Kate Bonner', '#4C5E9E', `<g fill="none" stroke="#fff">${Array.from({ length: 15 }, (_, k) => `<path stroke-opacity=".6" stroke-width="1.3" d="${line(k + 1)}"/>`).join('')}<path stroke="#FFD23F" stroke-width="4.5" stroke-linecap="round" d="${line(0)}"/></g>`);
}

/* 11: a tree in the hyperbolic plane (Poincare disk): 13 classes, each branching twice. */
{
  const R = 150, add = (z, w) => { const [a, b] = z, [c, d] = w, nr = a + c, ni = b + d, dr = 1 + a * c + b * d, di = a * d - b * c, m = dr * dr + di * di; return [(nr * dr + ni * di) / m, (ni * dr - nr * di) / m]; };
  const P = z => `${r1(CX + z[0] * R)} ${r1(CY + z[1] * R)}`; const col = ['#FFD23F', '#fff', '#F39A7E', '#A9D8D0']; let lines = '', dots = '';
  const walk = (z, dir, step, depth, c) => { const kids = depth === 0 ? 0 : 3; for (let k = 0; k < kids; k++) { const a = dir + (k - 1) * .92, w = [Math.tanh(step / 2) * Math.cos(a), Math.tanh(step / 2) * Math.sin(a)], y = add(z, w); const pts = Array.from({ length: 9 }, (_, i) => P(add(z, [Math.tanh(step * i / 16) * Math.cos(a), Math.tanh(step * i / 16) * Math.sin(a)]))); lines += 'M' + pts.join('L'); const back = add([-y[0], -y[1]], z), nd = Math.atan2(-back[1], -back[0]); const r = Math.max(1, 11 * (1 - y[0] * y[0] - y[1] * y[1])); dots += `<circle cx="${P(y).split(' ')[0]}" cy="${P(y).split(' ')[1]}" r="${r1(r)}" fill="${c}"/>`; walk(y, nd, step, depth - 1, c); } };
  for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * Math.PI - Math.PI / 2, s = 1.6, y = [Math.tanh(s / 2) * Math.cos(a), Math.tanh(s / 2) * Math.sin(a)]; lines += `M${CX} ${CY}L${P(y)}`; const c = col[i % 4 === 0 && i === 12 ? 1 : i % 4]; dots += `<circle cx="${P(y).split(' ')[0]}" cy="${P(y).split(' ')[1]}" r="6" fill="${c}"/>`; walk(y, a, 1.6, 3, c); }
  F[11] = art(11, 'HyperAMR', 'Bacterial DNA in hyperbolic space', '#2C6E63', `<circle cx="${CX}" cy="${CY}" r="${R}" fill="#1F5148"/><path fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8" d="${lines}"/>${dots}<circle cx="${CX}" cy="${CY}" r="7" fill="#fff"/>`);
}

/* 12: six research groups, six pictures. */
{
  const w = 161, h = 388 / 3, cell = (i, bg, a) => `<g transform="translate(${PX + (i % 2) * w} ${r1(PY + Math.floor(i / 2) * h)})"><path fill="${bg}" d="M0 0h${w + .5}v${r1(h + .5)}H0Z"/><g transform="translate(${w / 2} ${r1(h / 2)})">${a}</g></g>`;
  const dot = `<path fill="#F4C9BC" d="M-46 8h92v26h-92Z"/><path fill="none" stroke="#fff" stroke-width="5" d="M-46 -2h28M18 -2h28M0 -38v18"/><circle cx="0" cy="8" r="13" fill="#FFD23F"/><path stroke="${INK}" stroke-width="3" stroke-linecap="round" d="M0 15V1m-4.5 4.5L0 1l4.5 4.5" fill="none"/>`;
  const mail = `<path fill="#fff" d="M-40 -26h80v52h-80Z"/><path fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" d="M-40 -26L0 6L40 -26"/><circle cx="36" cy="24" r="15" fill="#D8352A"/><path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M30.5 18.5l11 11m0 -11l-11 11"/>`;
  const crop = `<path fill="none" stroke="#fff" stroke-width="4" d="M-50 34Q-34 -4 -14 -14M-22 38Q-14 4 -5 -14M22 38Q14 4 5 -14M50 34Q34 -4 14 -14M0 38V-14"/><circle cx="30" cy="-30" r="12" fill="#FFD23F"/><path stroke="#fff" stroke-width="2.5" d="M-60 -14H60"/>`;
  const helix = `<g fill="none" stroke-width="5" stroke-linecap="round">${[0, 1, 2, 3].map(k => `<path stroke="#fff" d="M${-48 + k * 26} 18C${-40 + k * 26} -34 ${-26 + k * 26} -34 ${-22 + k * 26} 18"/>`).join('')}${[0, 1, 2].map(k => `<path stroke="#FFD23F" d="M${-22 + k * 26} 18q2 8 0 0"/>`).join('')}</g>`;
  const house = `<path fill="#fff" d="M-32 30V-4L0 -32L32 -4V30Z"/><path fill="#4C5E9E" d="M-18 4h36M-18 13h36" stroke="#4C5E9E" stroke-width="4"/><path stroke="#4C5E9E" stroke-width="4" d="M-18 22h22"/>`;
  const talk = `<path fill="#fff" d="M-46 -30h56v32h-38l-10 11v-11h-8Z"/><path fill="#FFD23F" d="M-8 8h54v28h-8v11l-10 -11h-36Z"/>`;
  F[12] = art(12, 'Research', 'Six groups in three cities', '#fff', [cell(0, '#D8664C', dot), cell(1, '#7FB0CC', mail), cell(2, '#3F7D5E', crop), cell(3, '#8A6FA8', helix), cell(4, '#EDB83D', house), cell(5, '#4C5E9E', talk)].join(''));
}

/* 13: five jobs, newest on top. */
{
  const h = 388 / 5, J = [['Smack Technologies', 2026, '#24407F', '<circle r="25" fill="none" stroke="#fff" stroke-width="2.5"/><circle r="13" fill="none" stroke="#fff" stroke-width="2.5"/><path fill="#fff" fill-opacity=".45" d="M0 0L17.7 -17.7A25 25 0 0 1 25 0Z"/><path stroke="#fff" stroke-width="2.5" d="M0 0L17.7 -17.7"/><circle cx="-9" cy="-14" r="4" fill="#FFD23F"/>'], ['Highnote', 2024, '#D8664C', '<rect x="-30" y="-19" width="60" height="38" rx="5" fill="#fff"/><path fill="#16213D" d="M-30 -10h60v9h-60Z"/><path stroke="#D8664C" stroke-width="4" d="M-22 10h20"/>'], ['Mindtrip', 2023, '#3F7D5E', '<path fill="#fff" d="M0 28C-14 8 -18 2 -18 -8A18 18 0 0 1 18 -8C18 2 14 8 0 28Z"/><circle cy="-8" r="7" fill="#3F7D5E"/>'], ['Bugcrowd', 2020, '#EDB83D', '<path stroke="#16213D" stroke-width="3" stroke-linecap="round" fill="none" d="M-15 -8l-12 -7M-16 2h-14M-14 11l-12 8M15 -8l12 -7M16 2h14M14 11l12 8M-5 -20l-6 -8M5 -20l6 -8"/><ellipse cy="2" rx="16" ry="21" fill="#D8352A"/><path stroke="#16213D" stroke-width="2.5" d="M0 -14V23"/><path fill="#16213D" d="M-11 -14A13 10 0 0 1 11 -14Z"/>'], ['Sparkiverse', 2020, '#7FB0CC', '<path fill="#5B8F3C" d="M0 -26L25 -13L0 0L-25 -13Z"/><path fill="#8A5A34" d="M-25 -13L0 0V28L-25 15Z"/><path fill="#6E4526" d="M25 -13L0 0V28L25 15Z"/>']];
  F[13] = art(13, 'Jobs', 'Five so far', '#fff', J.map(([n, y, c, a], i) => { const dark = c === '#EDB83D' || c === '#7FB0CC', f = dark ? INK : '#fff'; return `<g transform="translate(${PX} ${r1(PY + i * h)})"><path fill="${c}" d="M0 0H322V${r1(h + .5)}H0Z"/>${t(n, 18, 37, 21, { w: 650, f, ls: '-.3' })}${t(y, 18, 57, 14, { w: 450, f })}<g transform="translate(278 ${r1(h / 2)})">${a}</g></g>`; }).join(''));
}

/* 14: the quantum Fourier transform on three qubits, in chalk. */
{
  const Y = [120, 208, 296], G = (x, q, l) => `<rect x="${x - 19}" y="${Y[q] - 19}" width="38" height="38" fill="#2F4F46" stroke="#F3F1E7" stroke-width="2.2"/>${t(l, x, Y[q] + 8, 22, { w: 500, f: '#F3F1E7', a: 'middle' })}`;
  const C = (x, c, q, l) => `<path stroke="#F3F1E7" stroke-width="2.2" d="M${x} ${Y[c]}V${Y[q]}"/><circle cx="${x}" cy="${Y[c]}" r="5" fill="#F3F1E7"/>${G(x, q, l)}`;
  const cr = q => `M306 ${Y[q] - 7}l14 14m0 -14l-14 14`;
  F[14] = art(14, 'School', 'Columbia, WashU, DIS Copenhagen', '#2F4F46', `<path stroke="#F3F1E7" stroke-width="2.2" d="M30 120H336M30 208H336M30 296H336"/>${G(56, 0, 'H')}${C(102, 1, 0, 'S')}${C(148, 2, 0, 'T')}${G(192, 1, 'H')}${C(236, 2, 1, 'S')}${G(280, 2, 'H')}<path stroke="#FFD23F" stroke-width="2.6" d="M313 120V296"/><path stroke="#FFD23F" stroke-width="3" stroke-linecap="round" d="${cr(0)}${cr(2)}"/>`);
}

F[15] = pic(15, 'Bike tours', 'About 6,200 miles in four trips', 'bike.jpg', 'Jasper from behind on a loaded touring bike, the road falling toward a turquoise lake under glaciated peaks.', '50% 82%');
F[16] = pic(16, 'Still rings', 'Twelve years of gymnastics', 'rings.jpg', 'Jasper on the still rings in a maroon singlet, legs swung out to one side, in a dark arena.', '40% 50%');
F[17] = pic(17, 'Triathlon', 'Oceanside 70.3, 5 hours 18', 'oceanside.jpg', 'Jasper finishing the Oceanside Ironman 70.3 with both arms out wide.', '50% 40%');

/* 18: four small sites. */
{
  const w = 161, h = 194, gate = (x, y, l, bg) => `<rect x="${x}" y="${y}" width="24" height="24" fill="${bg}"/>${t(l, x + 12, y + 17.5, 15, { w: 650, f: '#fff', a: 'middle' })}`;
  const G = '#3F8F5F', Yl = '#D49A1E', K = '#7A8296', rows = [['H' + 'Z' + 'T' + 'Y' + 'S', [Yl, Yl, K, K, G]], ['XHZHS', [G, G, Yl, Yl, G]], ['XHHZS', [G, G, G, G, G]]];
  const qw = `<path fill="#E9EDF1" d="M0 0h162v195H0Z"/>${rows.map(([s, c], j) => s.split('').map((l, i) => gate(14.5 + i * 27, 38 + j * 34, l, c[i])).join('')).join('')}`;
  const f1 = `<path fill="#D8352A" d="M0 0h162v195H0Z"/><path fill="#16213D" d="M0 146h162v49H0Z"/><g transform="translate(5 26)"><path fill="#fff" d="M10 72h20v5h-6l3 20 26-4c3-13 12-17 24-17l6 0c3 8 8 12 14 13l30 6 21 9v6H16l-2-9-3-12 5-12h-6Z"/><circle cx="84" cy="84" r="6.5" fill="#FFD23F"/><circle cx="36" cy="113" r="17" fill="#16213D" stroke="#fff" stroke-width="2.5"/><circle cx="121" cy="113" r="15.5" fill="#16213D" stroke="#fff" stroke-width="2.5"/></g>`;
  const tdf = `<path fill="#A9CFE0" d="M0 0h162v195H0Z"/><circle cx="34" cy="38" r="15" fill="#FFD23F"/><path fill="#3F7D5E" d="M0 160L48 78L66 98L102 34L162 128V195H0Z"/><path fill="#fff" d="M102 34L118 59L108 56L102 66L94 56L88 59Z"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" d="M30 195C60 176 122 178 120 164S54 156 56 140S112 136 110 122S76 116 80 104S102 98 101 88"/>`;
  const tile = (x, y, l) => `<rect x="${x}" y="${y}" width="22" height="22" rx="2" fill="#FFF3DA"/>${t(l, x + 11, y + 16.5, 15, { w: 650, a: 'middle' })}`;
  const cp = `<path fill="#E2563A" d="M0 0h162v195H0Z"/>${'JASPER'.split('').map((l, i) => tile(11.5 + i * 23.4, 38, l)).join('')}${'ANDS'.split('').map((l, i) => tile(11.5 + 2 * 23.4, 61.4 + i * 23.4, l)).join('')}`;
  F[18] = art(18, 'Side projects', 'Four small sites, made for fun', '#fff', [qw, f1, tdf, cp].map((a, i) => `<svg x="${PX + (i % 2) * w}" y="${PY + Math.floor(i / 2) * h}" width="${w}" height="${h}" viewBox="0 0 161 194">${a}</svg>`).join(''));
}
module.exports = { F, INK, ROW, COL };
