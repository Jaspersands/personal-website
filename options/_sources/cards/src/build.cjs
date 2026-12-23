// builds the site's index.html from the card parts. The output is plain readable HTML with no build step needed to serve it.
const fs = require('fs'); const { defs, C, front, back } = require('./parts.cjs');
const OUT = '/home/user/personal-website/options/cards/index.html'; const FONTS = fs.readFileSync(__dirname + '/fonts.txt', 'utf8').trim();
const ext = (h, t) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
const PROJECTS = [4, 5, 6, 7, 18];
const { T, extrude, burst } = require('./lib.cjs');
const sticker = `<span class="sticker" aria-hidden="true"><svg viewBox="0 0 100 100"><path fill="#7A0B14" fill-opacity=".45" transform="translate(3 4)" d="${burst(50, 50, 48, 38, 16)}"/><path fill="#fff" d="${burst(50, 50, 48, 38, 16)}"/><path fill="#E3202E" d="${burst(50, 50, 44, 35, 16)}"/>${T('NEW', 50, 62, 33, 'anton', '#FFE01F', { anchor: 'middle' })}</svg></span>`;
const pocket = c => `
      <li class="pocket" id="card-${c.id}">
        <article class="card" data-id="${c.id}" data-n="${c.n}" data-name="${c.name}"${c.foil ? ` data-foil="${c.foil}"` : ''}${c.finish ? ` data-finish="${c.finish}"` : ''}><div class="spin">
          ${front(c)}
          ${back(c)}
        </div></article>
        <a class="take" href="#card-${c.id}"${PROJECTS.includes(c.n) ? ' data-project' : ''}><span class="sr">Take out card ${c.n}, ${c.name}</span></a>${c.n === 3 ? sticker : ''}
      </li>`;
const page = (a, b, label) => `
    <ol class="page" start="${a}" aria-label="${label}">${C.filter(c => c.n >= a && c.n <= b).map(pocket).join('')}
    </ol>`;
const bars = require('./code128.cjs')('arXiv:2612.21838', 58);
const title = `<svg viewBox="0 0 640 132" aria-hidden="true" focusable="false"><g transform="rotate(-3 320 66)">${T('MAIL-IN OFFER', 20, 98, 92, 'race', [...extrude(6, 7, 7, '#17206E', 8), { s: '#17206E', w: 10 }, { f: '#fff' }], { len: 590 })}</g></svg>`;
const favicon = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#FF8FBC"/><g transform="rotate(9 16 16)"><path fill="#17206E" d="M8.5 5h17v24h-17z"/><path fill="#fff" d="M6.500 3h17v24h-17z"/><path fill="#E3202E" d="M8.500 5h13v20h-13z"/><path fill="#FFD814" d="M8.500 18.500 21.500 14v11h-13z"/><path fill="#fff" d="M16.400 7.500h2.800v7.200c0 2.600-1.500 3.900-3.900 3.900-2 0-3.300-.9-3.800-2.700l2.500-.9c.2.8.6 1.200 1.200 1.200.8 0 1.200-.5 1.200-1.500z"/></g></svg>`).replace(/'/g, '%27');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jasper trading cards</title>
<meta name="claude:search" content="Jasper Sands's personal website as a foil pack of eighteen trading cards, some of them holographic, on a bubblegum-pink table. Tear the pack open, swipe through the stack, flip each card for true statistics and links, then browse all eighteen in a nine-pocket binder. Covers quantum error correction, a new paper on the hidden subgroup problem, projects, jobs, bike touring, gymnastics, triathlon, ketchup and how to get in touch.">
<meta name="description" content="One foil pack, eighteen trading cards, all of them Jasper Sands: quantum error correction, a new paper, four bike tours and a ketchup rookie card. Real statistics on the backs. Comes with gum.">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#FF8FBC">
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="cards.css">
<script>document.documentElement.classList.add('js'); try { if (localStorage.getItem('cards-opened') === 'true') document.documentElement.classList.add('opened'); } catch (e) { /* no memory, no problem */ }</script>
</head>
<body>
${defs}
<div id="table">
<svg class="sun" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M300 0H470L250 395H80ZM490 0H660L440 395H270ZM70 413H240L30 790H-140ZM260 413H430L220 790H50Z"/></svg>
<header class="bar">
  <h1>Jasper Sands</h1>
  <a class="btn quiet" href="#binder"><span>Skip to the binder</span></a>
</header>

<main>
<section class="counter" id="pack" aria-label="The pack">
  <div class="hello">
    <p class="line"><span>Catches errors in quantum computers.</span> <span>Comes with gum.</span></p>
    <p class="act sealed-only"><button type="button" class="btn go" id="tear"><span>Tear it open</span></button> <span class="hint">or pull across the top yourself</span></p>
    <p class="act opened-only"><a class="btn go" href="#card-jasper"><span>Pick up the stack</span></a> <button type="button" class="btn" id="again"><span>Open another pack</span></button></p>
  </div>
  <div class="stage" id="stage">
    <div class="lies" aria-hidden="true"></div>
    <img class="lip" src="img/lip.webp" width="860" height="330" alt="" loading="lazy">
    <img class="still sealed-only" src="img/pack.webp" width="860" height="1342" alt="A sealed foil pack of trading cards. Jasper Sands, Series One: 18 cards and 1 stick of gum.">
    <img class="still opened-only" src="img/pack-open.webp" width="860" height="1342" alt="The same pack with the top torn off." loading="lazy">
    <img class="scrap opened-only" src="img/strip.webp" width="478" height="327" alt="" loading="lazy">
  </div>
  <canvas id="live" aria-hidden="true"></canvas>
</section>

<section class="binder" id="binder" aria-labelledby="binder-h">
  <div class="binder-top">
    <h2 id="binder-h">The binder</h2>
    <p id="binder-note"><span class="n-all">All eighteen, in order. Tap one to take it out. The gold one is new: <a href="#card-paper-back">the paper</a>.</span><span class="n-flat">All eighteen cards, front and back.</span><span class="n-five">Cards 4 to 7 are the projects. Card 18 has the side projects. Tap one.</span><span class="n-done">That’s the whole set. There is no prize.</span><span class="n-none">No card by that name was ever printed. These eighteen were.</span></p>
  </div>
  <nav class="tabs" aria-label="Straight to">
    <a href="#card-paper-back">The paper</a>
    <a href="#card-qec" id="projects" data-projects>Projects</a>
    <a href="#card-thesis-back">Thesis</a>
    <a href="#card-jasper-back">Jobs and school</a>
    <a href="#card-essays-back">Essays</a>
    <a href="#contact">Email</a>
  </nav>
  <div class="cover">${page(1, 9, 'Cards 1 to 9')}
    <div class="spine" aria-hidden="true"><i></i><i></i><i></i></div>${page(10, 18, 'Cards 10 to 18')}
  </div>
</section>

<section class="wrapper" id="contact" aria-labelledby="contact-h">
  <div class="sheet">
    <div class="offer">
      <h2 id="contact-h"><span class="sr">Mail-in offer</span>${title}</h2>
      <div class="coupon">
        <p class="terms"><span>Send in one (1) email.</span> <span>Get one (1) Jasper, full-time.</span></p>
        <p><span class="s">Good for one job in quantum computing or AI research.</span> <span class="s">Please allow until July 2027 for delivery.</span></p>
        <p class="mail"><span>Address your envelope to</span> <a href="mailto:jaspersands02@gmail.com">jaspersands02<wbr>@gmail.com</a></p>
        <p id="boxes">Please rush me</p>
        <ul class="where" aria-labelledby="boxes">
          <li>${ext('https://jaspersands.com/assets/jaspersands_resume.pdf', 'Résumé')}</li>
          <li>${ext('https://jaspersands.com/assets/jaspersands_cv.pdf', 'CV')}</li>
          <li>${ext('https://github.com/Jaspersands', 'GitHub')}</li>
          <li>${ext('https://www.linkedin.com/in/jaspersands', 'LinkedIn')}</li>
          <li>${ext('https://sasperjands.substack.com', 'Substack')}</li>
        </ul>
        <p>No job necessary to enter. Letters about the Minnesota Vikings, Lego, Harry Potter and Formula 1 also accepted.</p>
      </div>
      <figure class="prize"><img src="img/yogurt.jpg" width="560" height="656" alt="Jasper as a toddler in green corduroy, looking straight at the camera with a yogurt mustache." loading="lazy"><figcaption>Product shown is an earlier model.</figcaption></figure>
    </div>
    <div class="who">
      <h3>Who’s in the pack</h3>
      <p><b>Net contents:</b> Jasper Sands, master’s student in computer science at Columbia.</p>
      <p><b>Directions:</b> Apply to quantum computers. They make errors constantly, and looking at a qubit to check on it ruins it. Jasper works out what went wrong without looking.</p>
      <p><b>Storage:</b> Sydney, Australia, until May 2027. Thesis in progress.</p>
      <p><b>Also contains:</b> Twelve years of gymnastics and about 6,200 miles of bike touring. May contain traces of ketchup.</p>
    </div>
    <div class="odds">
      <table><caption>Odds, per pack</caption><tbody>
        <tr><th scope="row">Any card you like</th><td>1 in 1</td></tr>
        <tr><th scope="row">The gold one-of-one</th><td>1 in 1</td></tr>
        <tr><th scope="row">A misprint</th><td>1 in 1</td></tr>
        <tr><th scope="row">A breakthrough (card 6)</th><td>0 in 966</td></tr>
      </tbody></table>
      <p>All packs are the same pack.</p>
    </div>
    <div class="food">
      <h3>Ingredients</h3>
      <img src="img/foodgroups.jpg" width="720" height="537" alt="A takeout tray with broccoli and chicken, an apple, a banana and chocolate milk. Two fists hold a knife and fork upright behind it." loading="lazy">
      <p>“All five food groups: chicken, broccoli, apple, banana, chocolate milk”</p>
      <p>May contain oat bran. Packed in a facility that also handles ketchup.</p>
    </div>
    <div class="returns">
      <h3>Returns policy</h3>
      <p>“You are a new person every single second (this is my official position on anything I’ve said in the past).”</p>
      <a class="barcode" href="https://arxiv.org/abs/2612.21838" target="_blank" rel="noopener"><svg viewBox="-10 -6 ${bars.width + 20} 64" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path d="${bars.d}"/></svg><span>arXiv:2612.21838</span></a>
      <p class="scans">The barcode works. It’s the paper from card 3.</p>
    </div>
    <div class="chew" id="chew">
      <button type="button" id="gum" aria-expanded="false" aria-controls="bubble"><img src="img/gum.webp" width="440" height="587" alt="A pink stick of bubblegum, snapped across the middle and dusted with sugar." loading="lazy"><span class="btn"><span>Chew the gum</span></span></button>
      <div class="bubble" id="bubble" hidden><svg viewBox="0 0 380 400" aria-hidden="true" focusable="false"><defs><radialGradient id="gumball" cx=".40" cy=".34" r=".68"><stop offset="0" stop-color="#FFB4D1"/><stop offset=".52" stop-color="#FF8FBB"/><stop offset=".84" stop-color="#F4669F"/><stop offset="1" stop-color="#D24480"/></radialGradient></defs><path fill="#C63A74" d="M146 356C128 366 134 388 154 390C164 400 186 393 194 396C212 401 236 396 240 380C246 366 232 352 214 356Z"/><path fill="#E86A9F" d="M156 364C146 370 150 380 162 380C172 384 184 376 178 368Z"/><circle cx="190" cy="190" r="180" fill="url(#gumball)"/><path fill="#fff" fill-opacity=".82" d="M105.3 43.6L107.1 43.6L109.0 43.6L111.1 43.6L113.4 43.6L115.7 43.6L118.2 43.6L114.3 47.0L110.5 50.7L106.8 54.5L103.2 58.5L99.8 62.7L96.4 67.0L93.2 67.0L90.1 67.0L87.2 67.0L84.5 67.0L81.9 67.0L79.6 67.0L83.5 62.7L87.6 58.5L91.9 54.5L96.2 50.7L100.7 47.0ZM120.5 43.6L123.2 43.6L126.0 43.6L128.9 43.6L131.9 43.6L135.0 43.6L138.2 43.6L135.4 47.0L132.7 50.7L130.0 54.5L127.4 58.5L124.9 62.7L122.5 67.0L118.3 67.0L114.3 67.0L110.4 67.0L106.6 67.0L102.9 67.0L99.4 67.0L102.7 62.7L106.0 58.5L109.5 54.5L113.1 50.7L116.8 47.0ZM76.6 70.4L79.1 70.4L81.7 70.4L84.5 70.4L87.5 70.4L90.6 70.4L93.9 70.4L90.8 75.0L87.7 79.8L84.8 84.7L82.1 89.7L79.4 94.8L77.0 100.1L73.1 100.1L69.4 100.1L65.9 100.1L62.6 100.1L59.5 100.1L56.7 100.1L59.6 94.8L62.7 89.7L65.9 84.7L69.4 79.8L72.9 75.0ZM97.0 70.4L100.6 70.4L104.4 70.4L108.3 70.4L112.3 70.4L116.4 70.4L120.7 70.4L118.4 75.0L116.3 79.8L114.2 84.7L112.2 89.7L110.3 94.8L108.5 100.1L103.5 100.1L98.6 100.1L93.8 100.1L89.3 100.1L84.9 100.1L80.6 100.1L83.0 94.8L85.6 89.7L88.2 84.7L91.0 79.8L94.0 75.0Z"/><path fill="#fff" fill-opacity=".20" d="M330 262A160 160 0 0 1 214 348A178 178 0 0 0 330 262Z"/><path fill="none" stroke="#FFC6DD" stroke-opacity=".7" stroke-width="3" d="M341 262A168 168 0 0 1 118 342"/></svg><p>“You probably feel like you know me a bit better now. But I don’t know you any better. So if you read this, you’re now obligated to tell me a deep, dark secret. I await.”</p></div>
    </div>
    <p class="legal">© 2026 Jasper Sands. Series One. No cash value. Do not eat the cards. <a href="#pack">Back to the pack</a></p>
  </div>
</section>
</main>
</div>

<div id="hand" class="hand" role="dialog" aria-modal="true" aria-labelledby="hand-name" tabindex="-1" hidden>
  <svg class="sun" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M300 0H470L250 395H80ZM490 0H660L440 395H270ZM70 413H240L30 790H-140ZM260 413H430L220 790H50Z"/></svg>
  <div class="litter" aria-hidden="true"><img class="l-pack" src="img/pack-open.webp" width="860" height="1342" alt="" loading="lazy"><img class="l-strip" src="img/strip.webp" width="478" height="327" alt="" loading="lazy"><img class="l-gum" src="img/gum.webp" width="440" height="587" alt="" loading="lazy"></div>
  <div class="hand-top"><p id="hand-name" aria-live="polite"></p><button type="button" class="btn" id="put-back"><span>Put it back</span></button></div>
  <div class="hand-stage" id="hand-stage"><div class="pile" aria-hidden="true"><i></i><i></i><i></i></div><div class="slot under"></div><div class="slot top"></div></div>
  <p class="finish" id="finish"></p>
  <div class="hand-bar"><button type="button" class="btn" id="prev"><span>Previous</span></button><button type="button" class="btn go" id="flip"><span>Flip it over</span></button><button type="button" class="btn" id="next"><span>Next</span></button></div>
  <p class="keys">Arrow keys to move along.<br>Space to flip. Esc to put it back.</p>
</div>

<script src="foil.js"></script>
<script src="pack.js"></script>
<script src="main.js"></script>
</body>
</html>
`;
// the shared corner house (../back.js) is added to the built page by hand: a rebuild carries its tag over, with whatever settings it has now
const house = fs.existsSync(OUT) ? (fs.readFileSync(OUT, 'utf8').match(/<script src="\.\.\/back\.js"[^>]*><\/script>\n/) || [''])[0] : '';
fs.writeFileSync(OUT, html.replace('</body>\n</html>', () => house + '</body>\n</html>')); console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
