import re
SITE = '/home/user/personal-website/options/cards/'
def edit(path, pairs):
    s = open(path).read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:90])
        s = s.replace(a, b)
    open(path, 'w').write(s)
edit(SITE + 'main.js', [
    ("if (fixed) finishEl.append(' It was worth more before.'); }", "if (fixed) finishEl.append(Object.assign(document.createElement('span'), { textContent: 'It was worth more before.' })); }"),
    ("b.onclick = async () => { mustAsk = false; try { await Tilt.requestPermission(); } catch (e) { /* not allowed in this frame; a finger still works */ } if (cur >= 0) caption(); }; return b; }",
     "b.onclick = async () => { mustAsk = false; let said = ''; try { said = await Tilt.requestPermission(); } catch (e) { /* not allowed in this frame */ } if (cur < 0) return; caption(); if (said !== 'granted' && side === 'front') finishEl.textContent = 'Your phone said no. A finger works too.'; }; return b; }"),
])
edit(SITE + 'style.css', [
    (".finish button { display: inline-flex; }", ".finish button { display: inline-flex; } .finish .btn + span { display: inline-block; margin: 6px 0 0 14px; }"),
    (".who p + p, .food p + p, .odds p { margin-top: 10px; }", ".who p + p, .food p + p, .odds p { margin-top: 10px; } .wrapper p { text-wrap: pretty; }"),
])
for f in ('src/fronts-b.cjs', 'src/fronts-c.cjs'):
    s = open(f).read(); t, n = re.subn(r'<path[^>]*opacity="0"[^>]*/>', '', s); assert n == 1, (f, n); open(f, 'w').write(t)
print('ok')
