#!/usr/bin/python3.12
"""Look at a site in WebKit (the engine behind Safari and every iPhone browser).
   xvfb-run -a -s "-screen 0 1440x900x24" /usr/bin/python3.12 -I wk.py <folder> [--size phone|small|desktop|tablet] [--n 6] [--wait 3000] [--pause 700]
        [--hash x] [--at 0,1200,css] [--js file.js] [--out name] [--ua safari|phone]
   --js: a file of steps, one per line:  js <code> | wait <ms> | shot <name> | click <css> | scroll <y|css>
   Writes peek/wk-<slug>-<size>[-out].jpg and prints every script error, failed request and console error."""
import sys, os, json, re, threading, http.server, socketserver, subprocess, functools, time, urllib.parse
sys.stdout.reconfigure(line_buffering=True)
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, Gdk, GLib, WebKit2 as W

a = sys.argv[1:]
def opt(n, d=None): return a[a.index('--' + n) + 1] if '--' + n in a else d
folder = os.path.abspath(a[0]); slug = os.path.basename(folder.rstrip('/')); root = os.path.abspath(opt('root', os.path.dirname(folder)))
size = opt('size', 'phone'); WW, HH = dict(phone=(390, 780), small=(360, 640), desktop=(1440, 900), tablet=(820, 900), pane=(700, 900))[size]
OUT = '/tmp/claude-0/s/409494755769/scratchpad/kit/tmp/paper/shots/wk/'; tag = f"wk-{slug}-{size}" + ('-' + opt('out') if opt('out') else '')
MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.wasm': 'application/wasm', '.txt': 'text/plain', '.csv': 'text/csv', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg'}

class H(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *k): pass
    def do_GET(self):
        if self.path.split('?')[0].endswith('.woff2') and os.environ.get('SLOWFONT'): time.sleep(float(os.environ['SLOWFONT']))  # typefaces that arrive late
        p = urllib.parse.unquote(self.path.split('?')[0].split('#')[0]); p = p + 'index.html' if p.endswith('/') else p
        f = os.path.realpath(os.path.join(root, p.lstrip('/')))
        if not f.startswith(os.path.realpath(root)) or not os.path.isfile(f):
            if 'favicon' not in p: print('404', p)
            self.send_response(404); self.send_header('Content-Length', '0'); self.end_headers(); return
        d = open(f, 'rb').read(); r = re.match(r'bytes=(\d+)-(\d*)', self.headers.get('Range') or ''); n = len(d)
        if r: s = int(r[1]); e = min(int(r[2] or n - 1), n - 1); d = d[s:e + 1]; self.send_response(206); self.send_header('Content-Range', f'bytes {s}-{e}/{n}')
        else: self.send_response(200)
        self.send_header('Content-Type', MIME.get(os.path.splitext(f)[1], 'application/octet-stream')); self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Length', str(len(d))); self.end_headers()
        try: self.wfile.write(d)
        except Exception: pass
class S(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True; request_queue_size = 64
srv = S(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()

HOOK = """(() => { const send = m => { try { webkit.messageHandlers.log.postMessage(String(m).slice(0, 500)); } catch (e) {} };
 addEventListener('error', e => { if (e.message) send('ERROR ' + e.message + ' @ ' + String(e.filename).split('/').slice(-2).join('/') + ':' + e.lineno); else if (e.target && e.target !== window) send('NOT LOADED ' + (e.target.currentSrc || e.target.src || e.target.href || e.target.tagName)); }, true);
 addEventListener('unhandledrejection', e => send('REJECTED ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)));
 for (const k of ['error', 'warn']) { const o = console[k]; console[k] = function (...x) { send(k.toUpperCase() + ' ' + x.map(v => v && v.stack || String(v)).join(' ')); return o.apply(this, x); }; } })();"""
ucm = W.UserContentManager(); ucm.register_script_message_handler('log'); seen = {}
def heard(_, r):
    m = r.get_js_value().to_string(); seen[m] = seen.get(m, 0) + 1
    if seen[m] == 1: print(' ', m)
ucm.connect('script-message-received::log', heard)
ucm.add_script(W.UserScript.new(HOOK, W.UserContentInjectedFrames.ALL_FRAMES, W.UserScriptInjectionTime.START, None, None))
ctx = W.WebContext.new_ephemeral(); view = W.WebView(web_context=ctx, user_content_manager=ucm); st = view.get_settings()
UA = {'phone': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Mobile/15E148 Safari/604.1', 'safari': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15'}
st.set_user_agent(UA[opt('ua', 'safari' if size == 'desktop' else 'phone')]); st.set_enable_webgl(True); st.set_enable_developer_extras(False)
st.set_hardware_acceleration_policy(W.HardwareAccelerationPolicy.ALWAYS if opt('gpu', '1') == '1' else W.HardwareAccelerationPolicy.NEVER)
gs = Gtk.Settings.get_default()
for k, v in {'gtk-xft-antialias': 1, 'gtk-xft-hinting': 0, 'gtk-xft-hintstyle': 'hintnone', 'gtk-xft-rgba': 'none'}.items(): gs.set_property(k, v)   # letters sit where they belong, as on a phone, instead of snapping to whole pixels
DPR = int(os.environ.get('GDK_SCALE', '1'))
win = Gtk.Window(type=Gtk.WindowType.POPUP); win.set_decorated(False); win.set_default_size(WW, HH); win.resize(WW, HH); win.move(0, 0); win.add(view); win.show_all()
loop = GLib.MainLoop()
def spin(ms): GLib.timeout_add(ms, loop.quit); loop.run()
def js(code, wait=20000):
    box = {}
    def done(v, res):
        try: box['v'] = v.call_async_javascript_function_finish(res).to_json(0)
        except Exception as e: box['v'] = None; print('  js failed:', str(e)[:300], '<-', code[:80])
        loop.quit()
    t = GLib.timeout_add(wait, loop.quit); view.call_async_javascript_function(code, -1, None, None, None, None, done); loop.run()
    if 'v' not in box: print('  no answer in', wait, 'ms:', code[:80])
    else: GLib.source_remove(t)
    return json.loads(box['v']) if box.get('v') else None
files = []
def shot(name):
    spin(60); f = f'{OUT}{tag}-{name}.png'
    subprocess.run(['import', '-window', 'root', '-crop', f'{WW * DPR}x{HH * DPR}+0+0', '+repage', f], check=False, stderr=subprocess.DEVNULL); files.append(f)
def failed(v, ev, uri, err): print('LOAD FAILED', uri, err.message)
view.connect('load-failed', failed); view.connect('web-process-terminated', lambda v, r: print('WEB PROCESS DIED', r))
t0 = time.time(); view.load_uri(f"http://127.0.0.1:{srv.server_address[1]}/{os.path.relpath(folder, root)}/index.html" + ('#' + opt('hash') if opt('hash') else ''))
loaded = {}
def changed(v, ev):
    if ev == W.LoadEvent.FINISHED: loaded['t'] = time.time() - t0; loop.quit()
view.connect('load-changed', changed); g = GLib.timeout_add(60000, loop.quit); loop.run()
spin(int(opt('wait', 3000)))
info = js("return {h: document.documentElement.scrollHeight, w: document.documentElement.scrollWidth - innerWidth, iw: innerWidth, ih: innerHeight, dpr: devicePixelRatio, gl: (() => { try { const g = document.createElement('canvas').getContext('webgl2'); return g ? g.getParameter(g.VERSION) : 'none' } catch (e) { return String(e) } })(), t: document.title}")
print(slug, size, 'load', round(loaded.get('t', -1), 1), 's', info)
if info is None: sys.exit(1)
TO = "const q = %s; const y = isNaN(q) ? document.querySelector(q)?.getBoundingClientRect().top + scrollY - 60 : +q; scrollTo({top: y, behavior: 'instant'}); return scrollY;"
if opt('js'):
    for line in open(opt('js')).read().split('\n'):
        k, _, v = line.strip().partition(' ')
        if not k or k.startswith('#'): continue
        if k == 'js': r = js(v if 'return' in v else v + ';return null'); r is not None and print('  js →', json.dumps(r, ensure_ascii=False)[:700])
        elif k == 'wait': spin(int(v))
        elif k == 'shot': shot(v)
        elif k == 'scroll': js(TO % json.dumps(v)); spin(int(opt('pause', 700)))
        elif k == 'click':
            r = js("const e = [...document.querySelectorAll(%s)].find(e => e.checkVisibility?.() ?? true); if (!e) return 'none'; e.scrollIntoView({block: 'nearest', behavior: 'instant'}); const b = e.getBoundingClientRect(), o = {bubbles: true, cancelable: true, composed: true, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, pointerId: 1, pointerType: 'touch', isPrimary: true, button: 0}; e.dispatchEvent(new PointerEvent('pointerdown', {...o, buttons: 1})); e.dispatchEvent(new PointerEvent('pointerup', o)); e.click(); return e.textContent.trim().slice(0, 60);" % json.dumps(v)); print('  click', v, '→', r); spin(int(opt('pause', 700)))
else:
    n = int(opt('n', 6)); ats = opt('at').split(',') if opt('at') else [round((info['h'] - HH) * i / max(1, n - 1)) for i in range(n)]
    for i, at in enumerate(ats): js(TO % json.dumps(str(at))); spin(int(opt('pause', 700))); shot(i)
if files:
    cols = min(6 if WW < 500 else 3, len(files))
    subprocess.run(['montage', *files, '-tile', f'{cols}x', '-geometry', f'{380 if WW < 500 else 800}x+8+8', '-background', '#888', '-quality', '86', f'{OUT}{tag}.jpg']); print(f'{OUT}{tag}.jpg', len(files))
more = {m: c for m, c in seen.items() if c > 1}
if more: print('repeated:', {m[:80]: c for m, c in more.items()})
srv.shutdown(); os._exit(0)
