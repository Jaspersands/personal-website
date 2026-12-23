SITE = '/home/user/personal-website/options/cards/'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w').write(s)
edit(SITE + 'main.js', [
    ("    setUrl('#set', true); table.inert = false;", "    setUrl('#binder', true); table.inert = false;"),
    ("  function fit() { if (!pack) return; const a = counter", "  let fitted = ''; const place = () => [box.offsetLeft, box.offsetTop, box.offsetWidth, counter.clientWidth, counter.clientHeight].join();\n  function fit() { if (!pack) return; fitted = place(); const a = counter"),
    ("    const dt = packLast ? Math.min(K.state === 'sealed' ? .05 : .1,", "    if (place() !== fitted) fit();                 // the lettering can arrive after the pack and push it along\n    const dt = packLast ? Math.min(K.state === 'sealed' ? .05 : .1,"),
])
print('ok')
