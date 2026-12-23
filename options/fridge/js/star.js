/* star.js: p dots on a circle, joined by counting in steps. Same dots, different order. Drawn once, in gold wire, then still. */
import * as THREE from 'three';
import { Mesh, GOLD, SATIN } from './mesh.js';

const P = 11, R = 2.4, Y = -24, TILT = .035, CUTS = 40, SIDES = 7;
const spot = i => { const a = i / P * Math.PI * 2; return [Math.sin(a) * R, Math.cos(a) * R]; };

export class Star {
  constructor(stage) {
    this.stage = stage; this.group = new THREE.Group(); this.group.position.y = Y; this.group.visible = false; stage.machine.add(this.group);
    const beads = new Mesh(); for (let i = 0; i < P; i++) { const [x, y] = spot(i); beads.at(x, y, 0, 0, m => { const ring = [], n = 14; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI; ring.push([Math.sin(a) * .058, -Math.cos(a) * .058]); } m.lathe(ring, GOLD, 22, 180); }); }
    this.group.add(new THREE.Mesh(this.geometry(beads), stage.metal)); this.wire = new THREE.Mesh(new THREE.BufferGeometry(), stage.metal); this.group.add(this.wire);
    this.stepSize = 4; this.progress = 0; this.string(4);
  }
  geometry(m) {
    const g = new THREE.BufferGeometry(), N = new Int8Array(m.n * 4); for (let i = 0; i < m.n; i++) for (let k = 0; k < 3; k++) N[4 * i + k] = m.N[3 * i + k] * 127;
    g.setAttribute('position', new THREE.Float32BufferAttribute(m.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(m.T, 2)); g.setAttribute('kind', new THREE.BufferAttribute(new Uint8Array(m.M), 1)); g.setAttribute('ao', new THREE.BufferAttribute(new Uint8Array(m.n).fill(235), 1, true)); g.setIndex(m.I); return g;
  }
  /* Each length of wire leans a little, front to back, so where two cross one passes in front, as wound wire does. */
  string(step) {
    const m = new Mesh(), r = .017; for (let k = 0; k < P; k++) {
      const [ax, ay] = spot(k * step % P), [bx, by] = spot((k + 1) * step % P), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, base = m.n;
      for (let i = 0; i <= CUTS; i++) { const t = i / CUTS; for (let j = 0; j < SIDES; j++) { const a = j / SIDES * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); m.v(ax + dx * t + nx * c * r, ay + dy * t + ny * c * r, TILT * (1 - 2 * t) + q * r, nx * c, ny * c, q, SATIN); } }
      for (let i = 0; i < CUTS; i++) for (let j = 0; j < SIDES; j++) { const a = base + i * SIDES + j, b = base + i * SIDES + (j + 1) % SIDES; m.quad(a, a + SIDES, b + SIDES, b); }
    }
    this.wire.geometry.dispose(); this.wire.geometry = this.geometry(m); this.total = m.I.length; this.reveal();
  }
  reveal() { const per = SIDES * 6; this.wire.geometry.setDrawRange(0, Math.floor(this.progress * this.total / per) * per); }
  /* Called every frame. Returns true while the wire is still being drawn. */
  step(dt, near, still) {
    if (near < .6 && this.progress && near < .02) { this.progress = 0; this.reveal(); return false; }
    if (near < .6) return false;
    if (this.undo) { this.progress = Math.max(0, this.progress - dt / (still ? .001 : .7)); if (this.progress <= 0) { this.undo = false; this.string(this.stepSize); } this.reveal(); return true; }
    if (this.progress >= 1) return false; this.progress = Math.min(1, this.progress + dt / (still ? .001 : 5.5)); this.reveal(); return true;
  }
  next() { this.stepSize = this.stepSize % 5 + 1; this.undo = true; }
}
