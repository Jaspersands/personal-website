/* scale.js: the thermometer. u is a position on a logarithmic scale: 0 at 300 K, 1 at 10 mK, and a little
   run-out below that, because a log scale never reaches zero. */
export const LEVELS = [
  { id: 'hello', K: 300, label: '300 K', u: 0, air: [249, 196, 155] },
  { id: 'jobs', K: 50, label: '50 K', air: [251, 227, 160] },
  { id: 'columbia', K: 4, label: '4 K', air: [196, 233, 214] },
  { id: 'thesis', K: 1, label: '1 K', air: [180, 221, 243] },
  { id: 'algorithms', K: .1, label: '100 mK', air: [166, 177, 238] },
  { id: 'qubits', K: .01, label: '10 mK', air: [37, 48, 174] },
  { id: 'paper', K: 0, label: '0 K', u: 1.15, air: [24, 30, 134] },
];
const SPAN = Math.log(300 / .01);
for (const l of LEVELS) if (l.u === undefined) l.u = Math.log(300 / l.K) / SPAN;

export const kelvin = u => u <= 1 ? 300 * Math.exp(-Math.max(0, u) * SPAN) : u > 1.146 ? 0 : .01 * Math.pow(10, -9 * (u - 1) / .15);
const NB = '\u00a0';
/* 187 K, 43.2 K, 3.21 K, 553 mK, 43.2 mK, then micro-, nano- and picokelvin, then nothing. */
export function say(K) {
  if (K <= 0) return '0' + NB + 'K';
  let v = K, unit = 'K';
  if (K < .99995) { v = K * 1e3; unit = 'mK'; } if (K < .99995e-3) { v = K * 1e6; unit = 'µK'; } if (K < .99995e-6) { v = K * 1e9; unit = 'nK'; } if (K < .99995e-9) { v = K * 1e12; unit = 'pK'; }
  return v.toFixed(v >= 99.95 ? 0 : v >= 9.995 ? 1 : 2) + NB + unit;
}

/* Air colour at any u, mixed in OKLab so the in-between colours stay clean. */
const toLin = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, toByte = c => 255 * (c <= .0031308 ? c * 12.92 : 1.055 * Math.max(c, 0) ** (1 / 2.4) - .055);
function lab(rgb) {
  const [r, g, b] = rgb.map(toLin), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s];
}
function rgb([L, a, b]) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s].map(c => Math.min(255, Math.max(0, toByte(c))));
}
const LABS = LEVELS.map(l => lab(l.air));
export function air(u) {
  if (u <= 0) return LEVELS[0].air; let i = 0; while (i < LEVELS.length - 2 && u > LEVELS[i + 1].u) i++;
  const t = Math.min(1, (u - LEVELS[i].u) / (LEVELS[i + 1].u - LEVELS[i].u)); if (t >= 1) return LEVELS[i + 1].air;
  return rgb(LABS[i].map((c, k) => c + (LABS[i + 1][k] - c) * t));
}
export const deep = u => u > .885;                  // past here the air is dark enough to need pale ink
