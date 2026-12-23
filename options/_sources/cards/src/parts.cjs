const { F, ROW } = require('./fronts.cjs'); const { C } = require('./backs.cjs');
const defs = `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><clipPath id="panel"><path d="M14 14H336V402H14Z"/></clipPath></defs></svg>`;
F[1] = F[1](C.map(c => c.short));
C.forEach(c => { if ((c.foil || null) !== F[c.n].foil) throw new Error('foil on card ' + c.n); });
const front = c => { const f = F[c.n]; return `<div class="face front">${f.foil ? `<div class="foil"><img src="img/foil-${f.foil}.webp" alt="" width="500" height="700" loading="lazy" decoding="async"></div>` : ''}${f.html}${c.n === 1 ? `<nav class="rows" aria-label="All eighteen cards">${C.map((k, i) => `<a href="#card-${k.id}" style="left:${i < 9 ? 5 : 51.5}%;top:${(ROW(i) / 4.9 - .6).toFixed(2)}%"><span class="sr">Card ${k.n}, ${k.name}</span></a>`).join('')}</nav>` : ''}<p class="sr">${c.alt}</p><div class="glare" aria-hidden="true"></div></div>`; };
const back = c => `<div class="face back" id="card-${c.id}-back" style="--col:${c.col}"><div class="stock" tabindex="0" role="region" aria-label="Back of card ${c.n}"><header class="bk-head"><div><h3>${c.name}</h3><p>${c.sub}</p></div><span class="num" aria-label="Number ${c.n}">${c.n}</span></header>${c.back}</div><p class="cont" aria-hidden="true">More below</p></div>`;
module.exports = { defs, C, F, front, back };
