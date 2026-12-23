// the print on the wrapper, flat. 320 x 499.2 units; rendered at 1000 x 1560.
const { r1, T, extrude, burst, dots, stripes, confetti, logo } = require('./lib.cjs'); const { defs } = require('./parts.cjs'); const fs = require('fs');
const W = 320, H = 499.2, cx = 160, cy = 338;
const rays = Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10 + .06, b = a + Math.PI / 20, R = 520; return `M${cx} ${cy}L${r1(cx + R * Math.sin(a))} ${r1(cy - R * Math.cos(a))}L${r1(cx + R * Math.sin(b))} ${r1(cy - R * Math.cos(b))}Z`; }).join('');
const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1000" height="1560">
<rect width="${W}" height="${H}" fill="#FFD40E"/><path fill="#FFB500" d="${rays}"/>
<path fill="#E3202E" d="M0 104L320 62V214L0 262Z"/><path fill="#C2121F" d="${dots(0, 176, 320, 90, 9, (u, v) => { const e = (262 - 48 * u - 176) / 90; return v > e + .02 ? 0 : Math.max(0, .95 - (e - v) * 1.6); })}"/>
<path fill="#1B2FAE" d="M0 262L320 214V224L0 272Z"/><path fill="#fff" d="M0 104L320 62V66L0 108Z"/>
<path fill="#1B2FAE" d="M0 0H320V56H0Z"/><path fill="#fff" d="M0 56H320V59H0Z"/>
${[0, 1, 2, 3].map(i => `<g transform="translate(${10 + i * 78} 0)">${T('PULL', 6, 45, 20, 'anton', '#FFD814')}<path fill="#FFD814" d="M44 29.5h14v-5l10 9.2-10 9.2v-5H44z"/></g>`).join('')}
<g transform="rotate(-7.5 160 160)">${T('JASPER', 14, 157, 81, 'race', [...extrude(5, 7, 7, '#17206E', 7), { s: '#17206E', w: 8 }, { f: '#fff' }], { len: 288 })}
${T('SANDS', 52, 222, 81, 'race', [...extrude(5, 7, 7, '#17206E', 7), { s: '#17206E', w: 8 }, { f: '#FFE01F' }], { len: 252 })}</g>
<path fill="#17206E" d="${burst(160, 345, 118, 98, 26, .05)}" opacity=".0"/>
<g transform="rotate(-5 160 345)"><rect x="95" y="263" width="140" height="172" fill="#17206E" transform="translate(5 6)"/><rect x="95" y="263" width="140" height="172" fill="#fff"/><image href="/home/user/personal-website/options/cards/img/portrait.jpg" x="101" y="269" width="128" height="160" preserveAspectRatio="xMidYMin slice"/><path fill="#1B2FAE" d="M101 409H229V429H101Z"/>${T('MS, Columbia', 165, 424.5, 14, 'ax', '#fff', { anchor: 'middle' })}</g>
<g><path fill="#17206E" d="${burst(270, 300, 49, 38, 16)}" transform="translate(3 4)"/><path fill="#fff" d="${burst(270, 300, 49, 38, 16)}"/><path fill="#E3202E" d="${burst(270, 300, 44.5, 34.5, 16)}"/><g transform="rotate(9 270 300)">${T('18', 270, 305, 35, 'anton', '#FFE01F', { anchor: 'middle' })}${T('CARDS', 270, 320, 14, 'anton', '#fff', { anchor: 'middle' })}</g></g>
<g><path fill="#17206E" d="${burst(48, 394, 47, 38, 16, .1)}" transform="translate(3 4)"/><path fill="#fff" d="${burst(48, 394, 47, 38, 16, .1)}"/><path fill="#FF6FA9" d="${burst(48, 394, 42.5, 34.5, 16, .1)}"/><g transform="rotate(-10 48 394)">${T('1 STICK', 48, 393, 19, 'anton', '#17206E', { anchor: 'middle' })}${T('OF GUM', 48, 411, 16.5, 'anton', '#17206E', { anchor: 'middle' })}</g></g>
<path fill="#1B2FAE" d="M0 444L320 430V499.2H0Z"/><path fill="#fff" d="M0 444L320 430V433L0 447Z"/>
${T('TRADING CARDS', 14, 473, 27, 'anton', '#fff', { len: 172 })}${T('Series One', 306, 470, 24, 'script', '#FFD814', { anchor: 'end' })}
${logo(12, 64, 40)}
</svg>`;
fs.writeFileSync(process.argv[2], `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="${fs.readFileSync(__dirname + '/fonts.txt', 'utf8').trim()}"><link rel="stylesheet" href="/home/user/personal-website/options/cards/cards.css"><style>body{margin:0}.defs{position:absolute}#art{width:1000px;height:1560px}</style><body>${defs}<div id="art">${art}</div>`);
