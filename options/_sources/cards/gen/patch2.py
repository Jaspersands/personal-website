SITE = '/home/user/personal-website/options/cards/'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w').write(s)
edit(SITE + 'foil.js', [
    ("      warm(name) { if (!lost && maps[name]) texture(name); },            // work the map out ahead of time",
     "      warm(name) { if (lost || !maps[name] || tex[name]) return; texture(name); if (kind) gl.bindTexture(gl.TEXTURE_2D, tex[kind]); },   // work a map out ahead of time, then hand the card on show its own back"),
])
print('ok')
