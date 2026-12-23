"""round of small fixes: foil warmed up early, calmer idle loop, slanted focus rings, small type raised, favicon pulled out for a look"""
import re
import urllib.parse

SITE = '/home/user/personal-website/options/cards/'
WORK = '/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/cards/'


def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w').write(s)


edit(SITE + 'main.js', [
    ("""  let foil = null, foilTried = false;
  function foilOn(c) {
    if (!foilTried && c && c.foil && !calm.matches && window.Foil) { foilTried = true; foil = Foil.create(2); }
""", """  let foil = null, foilTried = false; const later = window.requestIdleCallback || (f => setTimeout(f, 300));
  function readyFoil() { if (foilTried || calm.matches || !window.Foil) return; foilTried = true; foil = Foil.create(2); }
  /* cut all five foils while nobody is looking, so the first shiny card does not stutter */
  function warmFoil() { readyFoil(); if (!foil) return; const kinds = cards.filter(c => c.foil).map(c => c.foil); let k = 0; const one = () => { if (k < kinds.length) { foil.warm(kinds[k++]); later(one); } }; later(one); }
  function foilOn(c) {
    if (c && c.foil) readyFoil();
"""),
    ("""  const later = window.requestIdleCallback || (f => setTimeout(f, 600));
  addEventListener('load', () => later(() => { $$('img[loading]', binder).forEach(i => { i.loading = 'eager'; }); if (!calm.matches) later(() => { if (cur < 0) foilOn(null); }); }));""",
     """  addEventListener('load', () => later(() => { $$('img[loading]', binder).forEach(i => { i.loading = 'eager'; }); later(warmFoil); }));"""),
    ("""    packRaf = 0; if (!pack || !pack.ok || root.classList.contains('opened')) return; const dt""",
     """    packRaf = 0; if (!pack || !pack.ok || root.classList.contains('opened')) return;
    if (K.state === 'sealed' && !K.auto && !pull.on && K.want <= K.f + .001 && t - packLast < 30 && Math.abs(K.gx - K.px) + Math.abs(K.gy - K.py) < .02) { if (K.onScreen && !document.hidden) packRaf = requestAnimationFrame(packStep); return; }   // just breathing: 30 frames a second will do
    const dt"""),
    ("Math.min(K.state === 'sealed' ? .034 : .1,", "Math.min(K.state === 'sealed' ? .05 : .1,"),
])

edit(SITE + 'style.css', [
    (".btn:active { transform: translate(2px, 2px); }",
     ".btn:focus-visible { outline: none; } .btn:focus-visible::before, #gum:focus-visible .btn::before { outline: 3px solid var(--ink); outline-offset: 3px; } .btn.go:focus-visible::before { box-shadow: none; } #gum:focus-visible { outline: none; }\n.btn:active { transform: translate(2px, 2px); }"),
])

edit(WORK + 'src/fronts-a.cjs', [
    ("T('JULY 2027', 83, 366, 12.5, 'ac'", "T('JULY 2027', 83, 367, 14, 'ac'"),
    ("T('HOURS', 92, 361, 13, 'ax'", "T('HOURS', 92, 362, 14, 'ax'"),
    ("175, 468, 13.5, 'ac', '#17206E'", "175, 468, 14, 'ac', '#17206E'"),
])

html = open(SITE + 'index.html').read()
uri = re.search(r'rel="icon" href="data:image/svg\+xml,([^"]*)"', html).group(1)
open(WORK + 'gen/fav.svg', 'w').write(urllib.parse.unquote(uri))
open(WORK + 'gen/fav.html', 'w').write('<body style="margin:20px;background:#dfe3ea"><img src="fav.svg" width="16"> <img src="fav.svg" width="32"> <img src="fav.svg" width="64"> <img src="fav.svg" width="256">')
print('patched')
