/* stage.js: camera, renderer and the machine's meshes. */
import * as THREE from 'three';
import { PLATES, PARTS, CAN, CHIP } from './fridge.js';
import { VERT, FRAG } from './studio.js';

export { PLATES, PARTS, CAN, CHIP };
const lin = c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);

export class Stage {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace; this.renderer.autoClear = false;
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = true;
    this.camera = new THREE.PerspectiveCamera(); this.camera.matrixAutoUpdate = true;
    this.machine = new THREE.Group(); this.scene.add(this.machine);
    this.u = { uAir: { value: new THREE.Vector3(1, 1, 1) }, uBack: { value: new THREE.Vector3(1, 1, 1) }, uCam: { value: new THREE.Vector3() }, uExpo: { value: .92 }, uDist: { value: 20 }, uHaze: { value: .34 }, uRaw: { value: 0 }, uTint: { value: .35 }, uEdge: { value: .25 } };
    /* Plate reflections: up to three plate faces get a little mirror image each, stacked in one texture. */
    this.mirrors = 3; this.rt = new THREE.WebGLRenderTarget(1024, 768, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, generateMipmaps: false }); this.rt.scissorTest = true;
    const v4 = () => new THREE.Vector4(); Object.assign(this.u, { uMirror: { value: this.rt.texture }, uFace: { value: [v4(), v4(), v4()] }, uFaceBox: { value: [v4(), v4(), v4()] }, uVP: { value: new THREE.Matrix4() } });
    this.mu = { ...this.u, uCam: { value: new THREE.Vector3() }, uPlane: { value: v4() }, uBox: { value: v4() } }; delete this.mu.uMirror;
    const make = (uniforms, extra) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms, ...extra });
    this.metal = make(this.u); this.mirrorMetal = make(this.mu, { defines: { MIRROR: 1 }, side: THREE.BackSide });
    this.eu = { uEdges: { value: new THREE.Vector3() }, uBack: this.u.uBack };
    const quad = (frag, src, dst, srcA, dstA, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.eu, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: src, blendDst: dst, blendSrcAlpha: srcA, blendDstAlpha: dstA,
      vertexShader: 'in vec3 position; out float y; void main() { y = position.y * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `precision highp float; uniform vec3 uEdges; uniform vec3 uBack; in float y; out vec4 color; void main() { ${frag} }` })); m.frustumCulled = false; m.renderOrder = order; this.scene.add(m); return m; };
    this.veil = quad('color = vec4(uBack, max(smoothstep(uEdges.y - .035, uEdges.y + .02, y), 1. - smoothstep(uEdges.x + .03, uEdges.x + uEdges.z, y)));', THREE.SrcAlphaFactor, THREE.OneMinusSrcAlphaFactor, THREE.ZeroFactor, THREE.OneFactor, 8);
    this.melt = quad('color = vec4(0., 0., 0., smoothstep(uEdges.x, uEdges.x + .03, y));', THREE.ZeroFactor, THREE.SrcAlphaFactor, THREE.ZeroFactor, THREE.SrcAlphaFactor, 9);
    this.mirrorScene = new THREE.Scene(); this.mirrorMesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mirrorMetal); this.mirrorMesh.frustumCulled = false; this.mirrorScene.add(this.mirrorMesh);
  }
  async buildMachine(aoBytes) {
    const parts = await new Promise((done, fail) => {
      const here = () => import('./forge.js').then(m => done(m.forge()), fail);
      try { const w = new Worker(new URL('./forge.js', import.meta.url), { type: 'module' }); w.onmessage = e => { done(e.data); w.terminate(); }; w.onerror = e => { e.preventDefault(); w.terminate(); here(); }; w.postMessage(0); } catch { here(); }
    });
    let o = 0; this.pieces = parts.map(p => {
      const g = new THREE.BufferGeometry(), ao = aoBytes ? aoBytes.subarray(o, o + p.n) : new Uint8Array(p.n).fill(255); o += p.n;
      g.setAttribute('position', new THREE.BufferAttribute(p.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(p.normal, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(p.uv, 2));
      g.setAttribute('kind', new THREE.BufferAttribute(p.kind, 1)); g.setAttribute('ao', new THREE.BufferAttribute(ao, 1, true)); g.setIndex(new THREE.BufferAttribute(p.index, 1)); g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, this.metal); this.machine.add(mesh); return mesh;
    });
    this.shell = this.pieces[8];
  }
  size(w, h, dpr) { if (w === this.w && h === this.h && Math.abs(dpr - this.dpr) < .01) return; this.w = w; this.h = h; this.dpr = dpr; this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false); }
  /* On phones the picture ends partway down: melt it into the page at `bottom`, and keep clean air behind the header down to `top`. Fractions of the canvas, 0 for neither. */
  edge(bottom, top, soft = .16) { this.veil.visible = this.melt.visible = bottom > 0; this.eu.uEdges.value.set(1 - bottom, 1 - top, soft); }
  air(rgb) { this.u.uBack.value.set(...rgb.map(c => c / 255)); this.u.uAir.value.set(...rgb.map(c => lin(c / 255))); this.clear = new THREE.Color().setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255); this.backdrop(); }
  backdrop() { this.clearing ? this.renderer.setClearColor(0, 0) : this.renderer.setClearColor(this.clear, 1); }
  /* A view camera: it never tilts, it only shifts its lens, so upright things stay upright.
     eye: camera height. at/fx/fy: world height `at` on the machine's axis lands at screen fraction (fx, fy). scale: pixels per unit at the axis. */
  view({ yaw = 0, eye = 0, at = eye, fx = .5, fy = .5, scale = 60, dist = 20 }) {
    const c = this.camera, { w, h } = this, near = Math.max(.3, dist - 9), far = dist + 40;
    c.position.set(0, eye, dist); c.rotation.set(0, 0, 0); c.updateMatrixWorld();
    const sx = 2 * scale * dist / w, sy = 2 * scale * dist / h, cx = fx * 2 - 1, cy = 1 - fy * 2 - (at - eye) * sy / dist;
    c.projectionMatrix.set(sx, 0, -cx, 0, 0, sy, -cy, 0, 0, 0, -(far + near) / (far - near), -2 * far * near / (far - near), 0, 0, -1, 0);
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.machine.rotation.y = yaw; this.u.uCam.value.copy(c.position); this.u.uDist.value = dist;
  }
  /* Pick the plate faces that take up the most screen and draw what each one reflects. */
  reflect() {
    const eye = this.camera.position.y, dist = this.camera.position.z, P = this.camera.projectionMatrix.elements, faces = [];
    PLATES.forEach((p, k) => { for (const side of [1, -1]) {
      const y = side > 0 ? p.y : p.y - p.t, up = (eye - y) * side; if (up <= .02) continue;            // seen from the wrong side
      const box = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, x = Math.sin(a) * p.r, z = Math.cos(a) * p.r - dist, X = (P[0] * x + P[8] * z) / -z, Y = (P[5] * (y - eye) + P[9] * z) / -z; box[0] = Math.min(box[0], X); box[1] = Math.min(box[1], Y); box[2] = Math.max(box[2], X); box[3] = Math.max(box[3], Y); }
      const b = [Math.max(-1, box[0]), Math.max(-1, box[1]), Math.min(1, box[2]), Math.min(1, box[3])], area = (b[2] - b[0]) * (b[3] - b[1]); if (b[2] <= b[0] || b[3] <= b[1] || area < .01) continue;
      const piece = side > 0 ? k : k + 1; if (piece > 6) continue; faces.push({ y, side, piece, b, area });
    } });
    faces.sort((a, b) => b.area - a.area); this.u.uVP.value.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse);
    const r = this.renderer; this.mirrorMesh.rotation.y = this.machine.rotation.y;
    for (let i = 0; i < 3; i++) {
      const f = i < this.mirrors ? faces[i] : null; this.u.uFace.value[i].set(f ? f.y : 0, f ? f.side : 0, f ? .85 : 0, 0); if (!f) continue;
      this.u.uFaceBox.value[i].set(...f.b); this.mu.uPlane.value.set(f.y, f.side, 1.15, 0); this.mu.uBox.value.set(...f.b); this.mu.uCam.value.set(0, 2 * f.y - eye, dist);
      this.mirrorMesh.geometry = this.pieces[f.piece].geometry; this.rt.viewport.set(0, 256 * i, 1024, 256); this.rt.scissor.set(0, 256 * i, 1024, 256);
      r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(); r.render(this.mirrorScene, this.camera);
    }
    r.setRenderTarget(null); this.backdrop();
  }
  render() { if (this.mirrors) this.reflect(); this.renderer.clear(); this.renderer.render(this.scene, this.camera); }
}
