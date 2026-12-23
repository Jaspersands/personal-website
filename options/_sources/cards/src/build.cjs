// builds the site's index.html from the card parts. The output is plain readable HTML with no build step needed to serve it.
const fs = require('fs'); const { defs, C, front, back } = require('./parts.cjs');
const OUT = '/home/user/personal-website/options/cards/index.html'; const FONTS = fs.readFileSync(__dirname + '/fonts.txt', 'utf8').trim();
const ext = (h, t) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
const PROJECTS = [4, 5, 6, 7, 9, 10, 11, 18];
const pocket = c => `
      <li class="pocket" id="card-${c.id}">
        <article class="card" data-id="${c.id}" data-n="${c.n}" data-name="${c.name}"${c.foil ? ` data-foil="${c.foil}"` : ''}${c.finish ? ` data-finish="${c.finish}"` : ''}><div class="spin">
          ${front(c)}
          ${back(c)}
        </div></article>
        <a class="take" href="#card-${c.id}"${PROJECTS.includes(c.n) ? ' data-project' : ''}><span class="sr">Take out card ${c.n}, ${c.name}</span></a>${c.n === 3 ? '<span class="sticker" aria-hidden="true">New</span>' : ''}
      </li>`;
const page = (a, b, label) => `
    <ol class="page" start="${a}" aria-label="${label}">${C.filter(c => c.n >= a && c.n <= b).map(pocket).join('')}
    </ol>`;
const bars = require('./code128.cjs')('arXiv:2612.21838', 58);
const favicon = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#CADBE2"/><g transform="rotate(8 16 16)"><path fill="#fff" d="M7 4h18v24H7z"/><path fill="#E0402E" d="M9 6h14v15H9z"/><path fill="#16213D" d="M9 23h8v1.8H9z"/></g></svg>`).replace(/'/g, '%27');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jasper Sands, 18 cards</title>
<meta name="claude:search" content="Jasper Sands's personal website as a pack of eighteen cards. Tear the foil pack open, flip each card for the details and links, or browse all eighteen in a binder. Covers a new paper on the hidden subgroup problem, quantum error correction projects, a thesis on silicon qubits, write-ups, research groups, jobs, school, bike tours and contact details.">
<meta name="description" content="My work in quantum computing, on eighteen cards: a new paper, a simulator for error correction, Shor’s algorithm on a noisy machine, a thesis in Sydney, and the jobs and bike tours in between.">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#CADBE2">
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
<header class="bar">
  <h1>Jasper Sands</h1>
  <a class="btn quiet" href="#binder"><span>See all 18 cards</span></a>
</header>

<main>
<section class="counter" id="pack" aria-label="The pack">
  <div class="hello">
    <p class="line">My work in quantum computing, on eighteen cards.</p>
    <p class="act sealed-only"><button type="button" class="btn go" id="tear"><span>Tear it open</span></button> <span class="hint">or pull across the top yourself</span></p>
    <p class="act opened-only"><a class="btn go" href="#card-jasper"><span>Pick up the cards</span></a> <button type="button" class="btn" id="again"><span>Seal the pack again</span></button></p>
  </div>
  <div class="stage" id="stage">
    <div class="lies" aria-hidden="true"></div>
    <img class="lip" src="img/lip.webp" width="860" height="330" alt="" loading="lazy">
    <img class="still sealed-only" src="img/pack.webp" width="860" height="1342" alt="A sealed red foil pack of cards that says Jasper Sands, 18 cards, with a portrait on a card.">
    <img class="still opened-only" src="img/pack-open.webp" width="860" height="1342" alt="The same pack with the top torn off." loading="lazy">
    <img class="scrap opened-only" src="img/strip.webp" width="478" height="327" alt="" loading="lazy">
  </div>
  <canvas id="live" aria-hidden="true"></canvas>
</section>

<section class="binder" id="binder" aria-labelledby="binder-h">
  <div class="binder-top">
    <h2 id="binder-h">All eighteen</h2>
    <p id="binder-note"><span class="n-all">Tap a card to take it out, and tap it again to turn it over.</span><span class="n-flat">Front and back.</span><span class="n-five">The projects are cards 4 to 7, 9 to 11 and 18.</span><span class="n-done">You’ve seen all of them.</span><span class="n-none">There’s no card by that name.</span></p>
  </div>
  <nav class="tabs" aria-label="Straight to">
    <a href="#card-paper-back">The paper</a>
    <a href="#card-qec" id="projects" data-projects>Projects</a>
    <a href="#card-thesis-back">Thesis</a>
    <a href="#card-research-back">Research</a>
    <a href="#card-jobs-back">Jobs</a>
    <a href="#card-school-back">School</a>
    <a href="#card-bike">Bikes</a>
    <a href="#contact">Contact</a>
  </nav>
  <div class="cover">${page(1, 9, 'Cards 1 to 9')}
    <div class="spine" aria-hidden="true"><i></i><i></i><i></i></div>${page(10, 18, 'Cards 10 to 18')}
  </div>
</section>

<section class="wrapper" id="contact" aria-labelledby="contact-h">
  <div class="sheet">
    <div class="offer">
      <h2 id="contact-h">Contact</h2>
      <p class="terms">From July 2027 I’m looking for a <span class="nb">full-time</span> job in quantum computing or AI research.</p>
      <p class="mail"><a href="mailto:jaspersands02@gmail.com">jaspersands02<wbr>@gmail.com</a></p>
      <ul class="where">
        <li>${ext('https://jaspersands.com/assets/jaspersands_resume.pdf', 'Résumé')}</li>
        <li>${ext('https://jaspersands.com/assets/jaspersands_cv.pdf', 'CV')}</li>
        <li>${ext('https://github.com/Jaspersands', 'GitHub')}</li>
        <li>${ext('https://www.linkedin.com/in/jaspersands', 'LinkedIn')}</li>
      </ul>
      <p class="talk">I’m also happy to talk about the Vikings, Lego, Harry Potter or Formula 1. And I have a ${ext('https://sasperjands.substack.com', 'Substack')}, with three posts so far.</p>
    </div>
    <div class="scan">
      <a class="barcode" href="https://arxiv.org/abs/2612.21838" target="_blank" rel="noopener"><svg viewBox="-10 -6 ${bars.width + 20} 64" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path d="${bars.d}"/></svg><span>arXiv:2612.21838</span></a>
      <p>The barcode works. It’s the paper on card 3.</p>
    </div>
    <p class="legal">© 2026 Jasper Sands. <a href="#pack">Back to the pack</a></p>
  </div>
</section>
</main>
</div>

<div id="hand" class="hand" role="dialog" aria-modal="true" aria-labelledby="hand-name" tabindex="-1" hidden>
  <div class="litter" aria-hidden="true"><img class="l-pack" src="img/pack-open.webp" width="860" height="1342" alt="" loading="lazy"><img class="l-strip" src="img/strip.webp" width="478" height="327" alt="" loading="lazy"></div>
  <div class="hand-top"><p id="hand-name" aria-live="polite"></p><button type="button" class="btn quiet" id="put-back"><span>Put it back</span></button></div>
  <div class="hand-stage" id="hand-stage"><div class="pile" aria-hidden="true"><i></i><i></i><i></i></div><div class="slot under"></div><div class="slot top"></div></div>
  <p class="finish" id="finish"></p>
  <div class="hand-bar"><button type="button" class="btn quiet" id="prev"><span>Previous</span></button><button type="button" class="btn go" id="flip"><span>Turn it over</span></button><button type="button" class="btn quiet" id="next"><span>Next</span></button></div>
  <p class="keys">Arrow keys to move along.<br>Space to turn it over. Esc to put it back.</p>
</div>

<script src="foil.js"></script>
<script src="pack.js"></script>
<script src="main.js"></script>
</body>
</html>
`;
// the shared corner house (../back.js) is added to the built page by hand: a rebuild carries its tag over, with whatever settings it has now
const house = fs.existsSync(OUT) ? (fs.readFileSync(OUT, 'utf8').match(/<script src="\.\.\/back\.js"[^>]*><\/script>\n/) || [''])[0] : '';
fs.writeFileSync(OUT, html.replace('</body>\n</html>', () => house + '</body>\n</html>')); console.log('index.html', (html.length / 1024).toFixed(0) + ' KB', house.trim());
