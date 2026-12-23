# makes the staged street small enough to publish (at most 512 files) without changing what anyone sees.
# usage: python3 -I slim.py <stage folder> [biggest picture to embed, bytes]
# Works on the staged copy only. The sites in options/ stay as they are, each complete in its own folder.
import base64, collections, hashlib, json, os, re, shutil, subprocess, sys

R = os.path.abspath(sys.argv[1])
EMBED = int(sys.argv[2]) if len(sys.argv) > 2 else 12000
TEXT = re.compile(r'\.(html|js|mjs|css|json)$')
PIC = re.compile(r'\.(webp|png|gif|jpg|svg)$')
MIME = dict(webp='image/webp', png='image/png', gif='image/gif', jpg='image/jpeg', svg='image/svg+xml')
KEEP = {'clips', 'shots', 'current', 'lib'}


def read(p):
    return open(os.path.join(R, p), encoding='utf8').read()


def write(p, t):
    os.makedirs(os.path.dirname(os.path.join(R, p)), exist_ok=True)
    open(os.path.join(R, p), 'w', encoding='utf8').write(t)


def listing(top=''):
    return sorted(os.path.relpath(os.path.join(d, f), R) for d, _, fs in os.walk(os.path.join(R, top)) for f in fs)


def drop(p):
    os.remove(os.path.join(R, p))


def digest(p):
    return hashlib.sha256(open(os.path.join(R, p), 'rb').read()).hexdigest()


sites = [d for d in sorted(os.listdir(R)) if os.path.isfile(os.path.join(R, d, 'index.html')) and d not in KEEP]
start = len(listing())
note = collections.OrderedDict()

# 1. one copy of the physics engine and of the detector network, in lib/ (a site that changed a file gets its own copy of that file there)
count = 0
for kind in ('qec', 'csm'):
    groups = collections.defaultdict(list)
    for s in sites:
        for p in listing(s + '/' + kind):
            groups[p.split('/', 2)[2]].append(p)
    own = []
    for rest, ps in groups.items():
        most = collections.Counter(map(digest, ps)).most_common(1)[0][0]
        name = lambda p: rest if digest(p) == most else os.path.join(os.path.dirname(rest), p.split('/')[0] + '-' + os.path.basename(rest))
        for p in ps:
            to = os.path.join(R, 'lib', kind, name(p))
            if name(p) != rest:
                own.append((p.split('/')[0], rest, name(p)))
            if not os.path.exists(to):
                os.makedirs(os.path.dirname(to), exist_ok=True)
                shutil.copyfile(os.path.join(R, p), to)
                count -= 1
        for p in ps:
            drop(p)
            count += 1
    for s in sites:
        for p in listing(s):
            if TEXT.search(p):
                t = read(p)
                n = re.sub(r'''(["'`(])((?:\./)?)''' + kind + r'/(?!\s)', lambda m: m[1] + '../lib/' + kind + '/', t)
                for site, rest, new in own:
                    if site == s:
                        n = n.replace(f'../lib/{kind}/{rest}', f'../lib/{kind}/{new}')
                if n != t:
                    write(p, n)
    if own:
        print('  own copies kept in lib:', own)
for p in listing('lib/csm'):
    if p.endswith('csm-client.js'):
        t = read(p)
        write(p, re.sub(r"(['\"`])csm/", r"\1../lib/csm/", t))
note['shared engine'] = count

# 2. the encyclopedia's 26 article sources in one file
if os.path.isdir(os.path.join(R, 'wiki', 'source')):
    a = 'fetch(`source/${id}.txt`)'
    t = read('wiki/main.js')
    if t.count(a) == 1:
        src = {os.path.basename(p)[:-4]: read(p) for p in listing('wiki/source')}
        write('wiki/source.json', '{\n' + ',\n'.join(json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in src.items()) + '\n}\n')
        write('wiki/main.js', t.replace(a, "fetch('source.json').then(r => r.json()).then(all => new Response(all[id] ?? '', { status: id in all ? 200 : 404 }))"))
        for p in listing('wiki/source'):
            drop(p)
        note['article sources'] = len(src) - 1
    else:
        print('  the encyclopedia loads its sources differently now, left alone')

# 2b. its search thumbnails, looked up by name
small = [p for p in listing('wiki') if p.startswith('wiki/img/small/')]
if small:
    t, a = read('wiki/main.js'), '`img/${size}${img}.webp`'
    if t.count(a) == 1:
        table = {os.path.basename(p)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(os.path.join(R, p), 'rb').read()).decode() for p in small}
        t = t.replace(a, "(size === 'small/' && SMALL[img]) || " + a)
        write('wiki/main.js', t)
        write('wiki/small.js', '/* the thumbnails in search and in related articles */\nconst SMALL = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in table.items()) + '\n};\n')
        t = read('wiki/index.html')
        assert t.count('<script src="main.js" defer></script>') == 1
        write('wiki/index.html', t.replace('<script src="main.js" defer></script>', '<script src="small.js" defer></script>\n<script src="main.js" defer></script>'))
        for p in small:
            drop(p)
        note['search thumbnails'] = len(small)
    else:
        print('  the encyclopedia finds its thumbnails differently now, left alone', t.count(a))

# 2c. the time machine's year stylesheets move into its page
links = re.compile(r'<link rel="stylesheet" href="(eras/\d{4}\.css)"( data-year="\d{4}")((?: media="[^"]*")?)>')
if os.path.isdir(os.path.join(R, 'years')):
    t, j = read('years/index.html'), read('years/main.js')
    a = "'link[data-year]'"
    found = links.findall(t)
    if len(found) > 8 and j.count(a) == 1 and not any('</style' in read('years/' + f[0]) for f in found):
        t = links.sub(lambda m: f'<style{m[2]}{m[3]}>\n' + re.sub(r'url\((["\']?)\.\./', r'url(\1', read('years/' + m[1])).rstrip() + '\n</style>', t)
        write('years/index.html', t)
        write('years/main.js', j.replace(a, "'style[data-year]'"))
        for f in found:
            drop('years/' + f[0])
        note['year stylesheets'] = len(found)
    else:
        print('  the time machine loads its stylesheets differently now, left alone')

# 3. plain scripts that load one after another become one file
count = 0
for s in sites:
    page = s + '/index.html'
    t = read(page)
    runs = list(re.finditer(r'(?:<script src="(?!https?:|\.\./)[^"]+"( defer)?></script>\s*){2,}', t))
    for m in reversed(runs):
        tags = re.findall(r'<script src="([^"]+)"( defer)?></script>', m[0])
        # split where defer changes
        groups = []
        for src, d in tags:
            if groups and groups[-1][0] == d:
                groups[-1][1].append(src)
            else:
                groups.append((d, [src]))
        out = []
        for d, srcs in groups:
            local = [x for x in srcs if os.path.isfile(os.path.join(R, s, x))]
            bodies = {x: read(s + '/' + x) for x in local}
            used = {x for x in local if any(re.search(r'''["'`/]''' + re.escape(os.path.basename(x)) + r'''["'`?]''', u) for p in listing(s) if TEXT.search(p) and p != page for u in [read(p)])}
            if len(local) != len(srcs) or len(local) < 2 or used or any('currentScript' in b for b in bodies.values()):
                if used:
                    print('  scripts kept apart, one is also loaded another way:', s, sorted(used))
                out += [f'<script src="{x}"{d}></script>' for x in srcs]
                continue
            name = 'all.js' if not os.path.exists(os.path.join(R, s, 'all.js')) else 'all-2.js'
            strict = all(re.match(r'''(?:\s|/\*.*?\*/|//[^\n]*\n)*['"]use strict['"]''', b, re.S) for b in bodies.values())
            write(s + '/' + name, ("'use strict';\n" if strict else ';\n') + '\n;\n'.join(f'/* {x} */\n{b}' for x, b in bodies.items()) + '\n')
            for x in local:
                drop(s + '/' + x)
            count += len(local) - 1
            out.append(f'<script src="{name}"{d}></script>')
        t = t[:m.start()] + '\n'.join(out) + '\n' + t[m.end():]
    write(page, t)
note['joined scripts'] = count


# where a picture is mentioned: (file, start, end, its full path is written out there)
def mentions(s, pic, texts):
    base, rel = os.path.basename(pic), pic.split('/', 1)[1]
    out = []
    for f, t in texts.items():
        for m in re.finditer(r'(?<![\w-])' + re.escape(base) + r'(?![\w-])', t):
            i = m.start() - (len(rel) - len(base))
            ok = t[max(i, 0):m.end()] == rel and (i == 0 or t[i - 1] in '"\'`( ,/')
            lead = re.search(r'((?:\.\.?/)*)$', t[:i])[1] if ok else ''
            before = t[i - len(lead) - 1] if ok and i - len(lead) > 0 else ''
            if ok and before not in '"\'`( ,':
                ok = False
            out.append((f, i - len(lead), m.end(), ok, lead))
    return out


# 3b. the refrigerator's modules, bundled (three.js still comes from outside)
esbuild = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools-esbuild', 'node_modules', '.bin', 'esbuild')
js = os.path.join(R, 'fridge', 'js')
if os.path.isdir(js) and os.path.exists(esbuild):
    tmp = os.path.join(R, 'fridge', 'js-new')
    for entry in ('main.js', 'forge.js'):
        subprocess.run([esbuild, os.path.join(js, entry), '--bundle', '--format=esm', '--external:three', '--external:three/*', '--target=es2022', '--charset=utf8', '--log-level=warning', '--outfile=' + os.path.join(tmp, entry)], check=True)
    before = len(os.listdir(js))
    others = [f for f in os.listdir(js) if not f.endswith('.js')]
    if not others:
        shutil.rmtree(js)
        os.rename(tmp, js)
        note['refrigerator modules'] = before - 2
    else:
        shutil.rmtree(tmp)
        print('  refrigerator scripts left alone:', others)

# 3c. the booklet's models, all in one file
models, a = listing('bricks/models') if os.path.isdir(os.path.join(R, 'bricks', 'models')) else [], "script('models/' + name + '.js')"
if len(models) > 3:
    host = [p for p in listing('bricks') if p.endswith('.js') and a in read(p)]
    if len(host) == 1 and read(host[0]).count('models/') == 1:
        write('bricks/models.js', '\n;\n'.join(f'/* {os.path.basename(p)} */\n{read(p)}' for p in models))
        write(host[0], read(host[0]).replace(a, "script('models.js')"))
        for p in models:
            drop(p)
        note['booklet models'] = len(models) - 1
    else:
        print('  the booklet loads its models differently now, left alone', host)

# pictures whose address a script puts together from parts: those stay where they are
def assembled(s):
    pics = [p.split('/', 1)[1] for p in listing(s) if PIC.search(p)]
    out = set()
    for f in listing(s):
        if not f.endswith('.js'):
            continue
        t = read(f)
        for m in re.finditer(r'\.(?:webp|png|gif|jpg|svg)(?![\w-])', t):
            i, pat = m.start(), ''
            while i > 0 and m.start() - i < 600:
                c = t[i - 1]
                if c == '}':
                    depth, j = 1, i - 1
                    while j > 0 and depth:
                        j -= 1
                        depth += (t[j] == '}') - (t[j] == '{')
                    if j < 1 or t[j - 1] != '$':
                        break
                    pat, i = '.+' + pat, j - 1
                elif re.match(r'[\w./-]', c):
                    pat, i = re.escape(c) + pat, i - 1
                else:
                    break
            full = pat + re.escape(m[0])
            if '.+' not in pat and any(re.fullmatch(r'(?:.*/)?' + full, q) and len(pat) > 0 for q in pics) and not re.match(r'\\[.-]', pat):
                continue                      # an ordinary, complete name
            out |= {q for q in pics if re.search(full + '$', q)}
    return out


ASSEMBLED = {s: assembled(s) for s in sites}

# 4. photos that several sites share, once in lib/photos/
count = 0
groups = collections.defaultdict(list)
for s in sites:
    for p in listing(s):
        if PIC.search(p):
            groups[digest(p)].append(p)
for ps in groups.values():
    if len({p.split('/')[0] for p in ps}) < 2:
        continue
    done = []
    name = os.path.basename(ps[0])
    if os.path.exists(os.path.join(R, 'lib', 'photos', name)):
        name = ps[0].replace('/', '-')
    for p in ps:
        s = p.split('/')[0]
        texts = {f: read(f) for f in listing(s) if TEXT.search(f)}
        found = mentions(s, p, texts)
        if not found or p.split('/', 1)[1] in ASSEMBLED[s] or not all(x[3] for x in found) or os.path.getsize(os.path.join(R, p)) < EMBED:
            continue
        done.append((p, found, texts))
    if len(done) < 2:
        continue
    os.makedirs(os.path.join(R, 'lib', 'photos'), exist_ok=True)
    open(os.path.join(R, 'lib', 'photos', name), 'wb').write(open(os.path.join(R, ps[0]), 'rb').read())
    for p, found, texts in done:
        by = collections.defaultdict(list)
        for f, a, b, _, lead in found:
            by[f].append((a, b, lead))
        for f, xs in by.items():
            t = texts[f]
            for a, b, lead in sorted(xs, reverse=True):
                up = '../' * lead.count('../')
                t = t[:a] + up + '../lib/photos/' + name + t[b:]
            write(f, t)
        drop(p)
        count += 1
    count -= 1
note['shared photos'] = count

# 4b. a site's own small fonts move into its stylesheet
count = 0
for s in sites:
    fonts = [p for p in listing(s) if p.endswith('.woff2')]
    if len(fonts) < 4:
        continue
    texts = {f: read(f) for f in listing(s) if TEXT.search(f)}
    for p in fonts:
        rel = p.split('/', 1)[1]
        css = [f for f, t in texts.items() if f.endswith('.css') and re.search(r'url\(["\']?' + re.escape(rel) + r'["\']?\)', t)]
        other = [f for f, t in texts.items() if os.path.basename(p) in t and f not in css]
        page = s + '/index.html'
        texts[page] = re.sub(r'<link rel="preload" href="' + re.escape(rel) + r'"[^>]*>\n?', '', texts[page])
        if len(css) != 1 or any(os.path.basename(p) in texts[f] for f in other):
            print('  font left alone:', p)
            continue
        uri = 'data:font/woff2;base64,' + base64.b64encode(open(os.path.join(R, p), 'rb').read()).decode()
        texts[css[0]] = re.sub(r'url\(["\']?' + re.escape(rel) + r'["\']?\)', lambda m: 'url(' + uri + ')', texts[css[0]])
        drop(p)
        count += 1
    for f, t in texts.items():
        if read(f) != t:
            write(f, t)
note['embedded fonts'] = count

# 5. tiny pictures move into the page or stylesheet that shows them
count = 0
for s in sites:
    per = collections.Counter()
    for p in [p for p in listing(s) if PIC.search(p)]:
        size = os.path.getsize(os.path.join(R, p))
        if size > EMBED * 1.9 or p.split('/', 1)[1] in ASSEMBLED[s]:
            continue
        texts = {f: read(f) for f in listing(s) if TEXT.search(f)}
        found = mentions(s, p, texts)
        fine = bool(found) and len(found) * size < max(EMBED * 1.9, 24000)
        for f, a, b, ok, lead in found:
            t, before = texts[f], texts[f][max(0, a - 200):a]
            if f.endswith('.css'):
                ok = ok and re.search(r'''url\(\s*["']?$''', before)
            elif f.endswith(('.html', '.js')):
                tag = before[before.rfind('<'):]
                shown = re.match(r'<(img|source|image|video)\b', tag) and re.search(r'\b(src|poster)="$', tag)
                styled = f.endswith('.html') and re.search(r'\bstyle="[^"]*url\($', tag)
                ok = ok and (shown or styled)
            else:
                ok = False
            fine = fine and bool(ok) and per[f] < 60
        if not fine:
            continue
        uri = f'data:{MIME[p.rsplit(".", 1)[1]]};base64,' + base64.b64encode(open(os.path.join(R, p), 'rb').read()).decode()
        by = collections.defaultdict(list)
        for f, a, b, _, lead in found:
            by[f].append((a, b))
        for f, xs in by.items():
            t = texts[f]
            for a, b in sorted(xs, reverse=True):
                t = t[:a] + uri + t[b:]
                per[f] += 1
            write(f, t)
        drop(p)
        count += 1
note['embedded tiny pictures'] = count

# 6. a file nobody mentions
lone = 'lib/csm/models/csm-metrics.json'
if os.path.exists(os.path.join(R, lone)) and not any('csm-metrics' in read(f) for f in listing() if TEXT.search(f) and not f.startswith('current/')):
    drop(lone)
    note['unused'] = 1

for d, ds, fs in os.walk(R, topdown=False):
    if not os.listdir(d):
        os.rmdir(d)

# every path written out in full must lead somewhere
broken = []
for f in listing():
    if not re.search(r'\.(html|css)$', f) or f.startswith('current/'):
        continue
    t = read(f)
    refs = re.findall(r'''(?:\bsrc|\bposter)="([^"#?]+)"''', t) if f.endswith('.html') else []
    refs += re.findall(r'''url\(\s*["']?([^"')#?]+)''', t)
    for ref in refs:
        if re.match(r'(data:|https?:|//|blob:|#|%23)', ref) or '${' in ref:
            continue
        if not os.path.exists(os.path.join(R, os.path.dirname(f), ref)):
            broken.append((f, ref[:80]))
files = listing()
print(f'{start} files, now {len(files)}, {sum(os.path.getsize(os.path.join(R, p)) for p in files) / 1e6:.1f} MB |', ', '.join(f'{k} -{v}' for k, v in note.items()))
print('leading nowhere:', broken[:20])
print(collections.Counter(p.split('/')[0] if '/' in p else 'top' for p in files).most_common())
