p = '/home/user/personal-website/options/cards/main.js'; s = open(p).read()
a = "    else if (side === 'front') { finishEl.textContent = c.finish; if (c.foil && mustAsk && !calm.matches) finishEl.append(' ', askButton()); }"
assert s.count(a) == 1
s = s.replace(a, "    else if (side === 'front') { const live = foil && foil.ok && !calm.matches; finishEl.textContent = live ? c.finish : c.finish.replace(/ Tilt.*/, ''); if (c.foil && live && mustAsk) finishEl.append(' ', askButton()); }   // a printed foil cannot be tilted, so do not ask")
open(p, 'w').write(s); print('ok')
