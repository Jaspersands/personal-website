/* flat.js: what stands in for the 3D machine while it loads, or for good if this browser has no WebGL.
   A picture of the same machine follows the same camera path, and the chip and the star are drawn by hand. */
const NS = 'http://www.w3.org/2000/svg';
const SHOT = { wide: { x: 308, y: 696, at: -7.35, scale: 84 }, tall: { x: 390, y: 170, at: 0, scale: 106 } };      // where the axis and a known height sit in each picture

export class Flat {
  constructor(box) {
    this.box = box; this.img = box.querySelector('#poster'); this.data = new Uint8Array(15 * 15 * 4);
    this.chip = document.createElement('canvas'); this.chip.width = this.chip.height = 620; this.chip.className = 'flat-chip'; this.star = document.createElementNS(NS, 'svg'); this.star.setAttribute('viewBox', '-1.1 -1.1 2.2 2.2'); this.star.setAttribute('class', 'flat-star'); box.append(this.chip, this.star); this.string(4);
  }
  get tall() { return /phone/.test(this.img.currentSrc); }
  draw(p, W, H, ch, wide) {
    const k = this.tall ? SHOT.tall : SHOT.wide, q = p.scale / k.scale, x = p.fx * W, y = p.fy * ch, off = p.at < -15 || p.scale > 260;
    this.img.style.transform = `translate(${x - k.x * q}px, ${y + (p.at - k.at) * p.scale - k.y * q}px) scale(${q})`; this.img.style.opacity = off ? 0 : 1; this.box.style.height = wide ? '' : p.edge * H + 'px'; this.box.style.setProperty('--fade', p.soft * ch + 'px');
    const c = .8 * p.scale, cy = y + (p.at + 13.5) * p.scale; this.chip.style.opacity = p.shell > .5 && p.at > -16 ? 1 : 0; this.chip.style.transform = `translate(${x - c / 2}px, ${cy - c / 2}px) scale(${c / 620})`;
    const r = 2.64 * p.scale; this.star.style.opacity = p.star > .6 ? 1 : 0; Object.assign(this.star.style, { width: 2 * r + 'px', transform: `translate(${x - r}px, ${y - r}px)` });
  }
  /* no 3D is coming: use the full-length picture everywhere */
  forever() { this.img.previousElementSibling?.remove(); this.img.src = 'photos/poster.webp'; }
  clear() { this.box.style.height = ''; }
  string(step) { const at = i => [Math.sin(i / 11 * 2 * Math.PI), -Math.cos(i / 11 * 2 * Math.PI)].map(v => v.toFixed(4)); let d = ''; for (let i = 0; i <= 11; i++) d += (i ? 'L' : 'M') + at(i * step % 11).join(' '); this.star.innerHTML = `<path d="${d}"/>` + Array.from({ length: 11 }, (_, i) => `<circle cx="${at(i)[0]}" cy="${at(i)[1]}" r=".024"/>`).join(''); }
  /* the same 15 by 15 grid of states the 3D chip reads, drawn as a plain diagram */
  update() {
    const g = this.chip.getContext('2d'), u = 620 / 15.5, D = this.data, at = (x, y) => (y * 15 + x) * 4, dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r * u, 0, 7); g.fill(); };
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1D2048'; g.fillRect(0, 0, 620, 620); g.translate(.75 * u, .75 * u);
    for (let y = 0; y < 15; y += 2) for (let x = 0; x < 15; x += 2) { const i = at(x, y); if (!D[i + 2]) continue; g.fillStyle = D[i + 1] > 90 ? '#FFC93C' : D[i] ? '#A3B1E6' : '#5366D2'; g.beginPath(); if (x > 0 && x < 14 && y > 0 && y < 14) g.rect((x - .96) * u, (y - .96) * u, 1.92 * u, 1.92 * u); else g.arc((x === 0 ? 1 : x === 14 ? 13 : x) * u, (y === 0 ? 1 : y === 14 ? 13 : y) * u, .95 * u, ...(x === 0 ? [Math.PI / 2, 4.712] : x === 14 ? [-1.571, 1.571] : y === 0 ? [Math.PI, 2 * Math.PI] : [0, Math.PI])); g.fill(); }
    g.lineCap = 'round'; g.lineWidth = (this.lost ? .4 : .2) * u; g.strokeStyle = this.lost ? '#E4312B' : '#fff'; for (let y = 1; y < 14; y += 2) for (let x = 1; x < 14; x += 2) if (D[at(x, y) + 1] > 60) { const s = D[at(x, y) + 2] > 190 ? -1 : 1; g.beginPath(); g.moveTo((x - 1) * u, (y - s) * u); g.lineTo((x + 1) * u, (y + s) * u); g.stroke(); }
    for (let y = 1; y < 14; y += 2) for (let x = 1; x < 14; x += 2) { const bad = D[at(x, y)] > 90; dot(x * u, y * u, bad ? .56 : .34, '#1D2048'); dot(x * u, y * u, bad ? .5 : .24, bad ? '#E4312B' : '#DFE5FA'); dot(x * u, y * u, bad ? .13 : .11, bad ? '#fff' : '#1D2048'); }
  }
}
