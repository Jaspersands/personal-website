// the print on the wrapper, flat. 320 x 499.2 units; rendered at 1000 x 1560. node packart.cjs out.html [foil colour]
const fs = require('fs'); const { F } = require('./fronts.cjs'); const [, , out, foil = '#E0402E', ink = '#fff'] = process.argv;
const t = (s, x, y, size, w, o = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${w}" fill="${ink}" ${o}>${s}</text>`;
const n = 13, star = k => 'M' + Array.from({ length: n + 1 }, (_, i) => { const a = i * k / n * 2 * Math.PI; return `${(160 + 118 * Math.sin(a)).toFixed(2)} ${(330 - 118 * Math.cos(a)).toFixed(2)}`; }).join('L');
const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 499.2" width="1000" height="1560"><rect width="320" height="499.2" fill="${foil}"/>
<path stroke="${ink}" stroke-width="1" stroke-dasharray="5 4" d="M0 51.5H320"/>${t('Tear here', 22, 41, 13, 600)}<path fill="none" stroke="${ink}" stroke-width="1.6" d="M86 36.5h26m-5 -4.5l5 4.5-5 4.5"/>
${t('Jasper', 20, 118, 60, 700, 'letter-spacing="-2"')}${t('Sands', 20, 171, 60, 700, 'letter-spacing="-2"')}
<g transform="rotate(5 160 330)"><rect x="75" y="203" width="176" height="246" rx="3.5" fill="#1b0d0d" fill-opacity=".28" transform="translate(4 5)"/><rect x="75" y="203" width="176" height="246" rx="3.5" fill="#fff"/><image href="/home/user/personal-website/options/cards/img/portrait.jpg" x="82" y="210" width="162" height="195" preserveAspectRatio="xMidYMid slice"/><text x="82" y="423" font-size="13.5" font-weight="700" fill="#16213D" letter-spacing="-.2">Jasper Sands</text><text x="82" y="435.5" font-size="7.5" fill="#56607A">Quantum error correction</text><text x="244" y="423" font-size="13.5" font-weight="300" fill="#16213D" text-anchor="end">2</text></g>
${t('18', 20, 455, 38, 300, 'letter-spacing="-1"')}${t('cards', 20, 470, 13, 600)}
</svg>`;
fs.writeFileSync(out, `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="${fs.readFileSync(__dirname + '/fonts.txt', 'utf8').trim()}"><style>body{margin:0}text{font-family:'Libre Franklin'}#art{width:1000px;height:1560px}</style><body><div id="art">${art}</div>`);
