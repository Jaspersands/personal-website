/* small.js: the thesis map, the chart's readout and the star's button. */
const $ = (q, el = document) => el.querySelector(q), calm = matchMedia('(prefers-reduced-motion: reduce)');
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });

/* ---------- the charge map (synthetic), read by the two little networks in csm/ ---------- */
const box = $('#map'), cv = $('canvas', box), ctx = cv.getContext('2d'), title = $('.verdict b', box), line = $('.verdict span', box), [fresh, bump] = box.querySelectorAll('button');
const STOPS = [[0, 23, 22, 74], [.28, 37, 48, 174], [.55, 120, 140, 232], [.78, 214, 230, 246], [1, 250, 205, 96]];
const LUT = Array.from({ length: 256 }, (_, i) => { const t = i / 255; let k = 0; while (k < STOPS.length - 2 && t > STOPS[k + 1][0]) k++; const a = STOPS[k], b = STOPS[k + 1], f = (t - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * f); });
let csm = null, map = null, busy = 0; const small = document.createElement('canvas'); small.width = small.height = 128; const sx = small.getContext('2d');
function rows(m, upto) { const im = sx.createImageData(128, 128); for (let i = 0; i < 128 * 128; i++) { const on = i < upto * 128, c = LUT[Math.max(0, Math.min(255, Math.round(m.img[i] * 255)))]; im.data.set(on ? [...c, 255] : [23, 22, 74, 255], i * 4); } sx.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(small, 0, 0, 512, 512); if (upto < 128) { ctx.fillStyle = '#E4312B'; ctx.fillRect(0, upto * 4, 512, 3); } }
const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
async function read(m, note) {
  const me = ++busy; title.textContent = note || 'Measuring.'; line.textContent = '';
  if (calm.matches) rows(m, 128); else await new Promise(done => { const t0 = performance.now(); (function go(t) { if (me !== busy) return done(); const k = Math.min(128, Math.floor((t - t0) / 1100 * 128)); rows(m, Math.max(0, k)); k < 128 ? requestAnimationFrame(go) : done(); })(t0); });
  if (me !== busy) return; if (!csm) { title.textContent = 'One moment.'; line.textContent = 'The network is about a megabyte.'; csm = await net; if (me !== busy) return; }
  const q = await csm.screen(m); if (me !== busy) return;
  if (q.clean < .5) { title.textContent = 'The network won’t count this one.'; line.textContent = q.unstable > q.unclear ? 'It thinks something jumped partway through.' : 'Too murky to tell.'; return; }
  const r = await csm.count(m); if (me !== busy) return; ctx.lineWidth = 3; ctx.strokeStyle = '#E4312B'; ctx.lineCap = 'round'; for (const l of r.lines) { ctx.beginPath(); ctx.moveTo(l.xs * 4, l.ys * 4); ctx.lineTo(l.xe * 4, l.ye * 4); ctx.stroke(); }
  title.textContent = r.n === 1 ? 'One stripe, so one electron.' : `${words[r.n] || r.n} stripes, so ${(words[r.n] || String(r.n)).toLowerCase()} electrons.`; line.textContent = r.classical === r.n ? 'The old-fashioned counter agrees.' : `The old-fashioned counter says ${r.classical}.`;
}
/* A map needs only the little generator, so it can be measured at once; the reading waits for the network. */
let G = null, rng = null, net = null;
const failed = e => { console.warn(e); busy++; title.textContent = 'The network didn’t load.'; line.textContent = 'It’s about a megabyte. Reloading the page usually gets it.'; box.querySelector('.buttons').hidden = true; };
const measure = kind => { map = csm ? csm.newMap(kind) : G.generate(rng, kind || 'clean'); read(map).catch(failed); };
fresh.addEventListener('click', () => G && measure(Math.random() < .8 ? 'clean' : undefined));
bump.addEventListener('click', () => { if (!map) return; const row = 28 + Math.floor(Math.random() * 70), dx = (Math.random() < .5 ? -1 : 1) * Math.round(9 + Math.random() * 8); map = { img: G.injectJump(map.img, row, dx), label: { ...map.label, unstable: true } }; read(map, 'Bumped.').catch(failed); });
new IntersectionObserver(async (l, me) => {
  if (!l.some(x => x.isIntersecting)) return; me.disconnect();
  try {
    await script('csm/csm-gen.js'); G = window.CSMGen; rng = G.makeRng((Date.now() & 0xffffff) ^ 0x5eed);
    net = (async () => { for (const f of ['csm-decode', 'csm-client']) await script(`csm/${f}.js`); return window.CSM.create('csm/'); })(); net.catch(() => {}); measure('clean');
  } catch (e) { failed(e); }
}, { rootMargin: '70% 0px' }).observe(box);

/* ---------- the chart: move over it to read a value ---------- */
const chart = $('#chart'), svg = $('svg', chart), readout = $('.read', chart), probe = $('.probe', chart), XS = [48, 106, 164, 222, 280, 338], CU = ['0.006', '0.288', '0.703', '0.775', '0.794', '0.790'], IN = ['0.003', '0.222', '0.549', '0.607', '0.612', null];
svg.addEventListener('pointermove', e => { const m = svg.getScreenCTM(), x = (e.clientX - m.e) / m.a; let k = 0; XS.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(XS[k] - x)) k = i; }); chart.classList.add('on'); probe.setAttribute('transform', `translate(${XS[k]} 0)`); readout.textContent = `Distance ${9 + 2 * k}: ${CU[k]} cultivated${IN[k] ? `, ${IN[k]} injected` : ''}.`; });
svg.addEventListener('pointerleave', () => { chart.classList.remove('on'); readout.textContent = ''; });
