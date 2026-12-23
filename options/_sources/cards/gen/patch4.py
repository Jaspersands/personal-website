SITE = '/home/user/personal-website/options/cards/'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w').write(s)
edit(SITE + 'style.css', [
    ("pointer-events: none; z-index: 60; display: none; }", "pointer-events: none; z-index: 3; display: none; } .falling #live { z-index: 60; }   /* in front of the cards only while it drops away */"),
])
edit(SITE + 'main.js', [
    ("    packRaf = 0; if (!pack || !pack.ok || root.classList.contains('opened')) return;\n",
     "    packRaf = 0; if (!pack || !pack.ok || root.classList.contains('opened') || (cur >= 0 && K.state === 'sealed')) return;      // covered by a card: rest\n"),
    ("    K.fall = 1e-6; const b = box", "    root.classList.add('falling'); K.fall = 1e-6; const b = box"),
    ("root.classList.add('opened'); root.classList.remove('has-gl'); packRaf = 0; }", "root.classList.add('opened'); root.classList.remove('has-gl', 'falling'); packRaf = 0; }"),
    ("sv: null, fall: 0 }); root.classList.add('has-gl'); fit(); packWake();", "sv: null, fall: 0 }); root.classList.remove('falling'); root.classList.add('has-gl'); fit(); packWake();"),
    ("const done = () => { busy = null; cur = -1; hand.hidden = true; hand.classList.remove('leaving'); putAway(c);", "const done = () => { busy = null; cur = -1; hand.hidden = true; hand.classList.remove('leaving'); putAway(c); packWake();"),
])
print('ok')
