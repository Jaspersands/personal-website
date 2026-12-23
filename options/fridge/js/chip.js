/* chip.js: the face of the chip, drawn in the same studio light as everything else.
   A 15 x 15 texture holds the state of the surface code: checks sit at even positions, data qubits at odd ones. */
import * as THREE from 'three';
import { STUDIO } from './studio.js';
import { CHIP } from './fridge.js';

const VERT = `precision highp float; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec3 position; in vec2 uv; out vec3 vP; out vec3 vN; out vec2 vT;
void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * vec3(0., 0., 1.); vT = uv; gl_Position = projectionMatrix * viewMatrix * w; }`;

const FRAG = `precision highp float; precision highp int;
${STUDIO}
uniform vec3 uBack; uniform float uRaw, uDist, uHaze, uLost; uniform sampler2D uState;
in vec3 vP; in vec3 vN; in vec2 vT; out vec4 color;
vec4 at(ivec2 c) { return c.x < 0 || c.y < 0 || c.x > 14 || c.y > 14 ? vec4(0.) : texelFetch(uState, c, 0); }
void main() {
  vec2 p = vT; vec2 fw = fwidth(p); float px = max(fw.x, fw.y);                       // p runs 0..14 across the code, y downward
  ivec2 c; float d; vec2 g = vec2(0.);                                                 // which check are we on, how far inside its edge, which way the edge faces
  if (p.x > 1. && p.x < 13. && p.y > 1. && p.y < 13.) { vec2 i = floor((p - 1.) / 2.), q = p - (2. * i + 2.); c = ivec2(2. * i + 2.); d = 1. - max(abs(q.x), abs(q.y)); g = abs(q.x) > abs(q.y) ? vec2(sign(q.x), 0.) : vec2(0., sign(q.y)); }
  else { bool top = p.y <= 1. || p.y >= 13.; vec2 m = clamp(2. * floor(p / 2. + .5), 2., 12.); vec2 o = top ? vec2(m.x, p.y <= 1. ? 1. : 13.) : vec2(p.x <= 1. ? 1. : 13., m.y); c = ivec2(top ? vec2(m.x, p.y <= 1. ? 0. : 14.) : vec2(p.x <= 1. ? 0. : 14., m.y)); vec2 q = p - o; float r = length(q); d = 1. - r; g = q / max(r, 1e-3); vec2 flat_ = top ? vec2(0., abs(q.y)) : vec2(abs(q.x), 0.); d = min(d, max(flat_.x, flat_.y)); }
  vec4 s = at(c); float tile = s.b * smoothstep(.035, .035 + px * 1.4, d);
  vec3 sil = vec3(.010, .012, .050), A = vec3(.045, .075, .50), B = vec3(.235, .300, .820), hot = vec3(3., .50, .045);
  vec3 body = mix(sil, mix(A, B, s.r), tile); float lit = s.g * tile; body = mix(body, hot * (1. - .25 * smoothstep(.0, 1., 1. - d)), lit);
  float bevel = tile * (1. - smoothstep(.05, .15, d)) * (1. - lit);
  vec3 N = normalize(vN + vec3(g.x, -g.y, 0.) * bevel * .55 + vec3(s.r > .5 ? .035 : -.03, s.r > .5 ? .02 : -.015, 0.) * tile);
  // the decoder's answer: a line from check to check through every qubit it flips back
  vec2 n = clamp(2. * floor(p / 2.) + 1., 1., 13.), q = p - n; vec4 u = at(ivec2(n)); float r = length(q), chain = 9., strength = 0.;
  for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { ivec2 m = ivec2(n) + 2 * ivec2(i, j); vec4 v = at(m); if (v.g < .01) continue; vec2 w = p - vec2(m), dir = v.b > .75 ? vec2(.7071, -.7071) : vec2(.7071); chain = min(chain, length(w - dir * clamp(dot(w, dir), -1.4142, 1.4142))); strength = max(strength, v.g); }
  float wide = mix(.105, .20, uLost); body = mix(body, sil, uLost * strength * smoothstep(wide + .10 + px, wide + .10 - px, chain)); body = mix(body, mix(vec3(1.25, 1.2, 1.05), vec3(.80, .030, .022), uLost), strength * smoothstep(wide + px, wide - px, chain));   // white for a repair, red for the crack
  // data qubits: small silver pads, big red ones when flipped
  float R = mix(.24, .50, u.r), pad = smoothstep(R + px, R - px, r), ring = pad * smoothstep(R * .52 - px, R * .52 + px, r);
  vec3 rest = vec3(.66, .70, .82), bad = vec3(.80, .030, .022); body = mix(body, sil, smoothstep(R + .10 + px, R + .10 - px, r) * (1. - uLost * u.g));
  body = mix(body, mix(mix(sil, rest, ring), mix(vec3(1.), bad, smoothstep(.13 - px, .13 + px, r)), smoothstep(.0, .35, u.r)), pad);
  pad = max(pad, uLost * strength * smoothstep(wide + .10 + px, wide + .10 - px, chain));       // no reflections on the crack: it has to read at a glance
  vec3 V = normalize(uCam - vP); float nv = max(0., dot(N, V)); vec3 L = world(vP, reflect(-V, N), .10);
  float w = pane(vP, reflect(-V, N), .004);                                              // glassy: the window shows on every tile, each one tilted a hair differently
  vec3 col = body * (.94 + .10 * N.x) * (1. + .22 * w * tile) + L * mix(vec3(.045, .05, .07), vec3(.34, .36, .42), bevel) * (1. - .6 * lit) * (1. - pad * .5) + vec3(.045, .055, .10) * w * (1. - .7 * lit) * (1. - pad);
  if (uRaw > .5) { color = vec4(min(col, 12.), 1.); return; }
  color = vec4(develop(col) + grain(gl_FragCoord.xy) / 255., 1.);
}`;

export class ChipFace {
  constructor(stage) {
    this.data = new Uint8Array(15 * 15 * 4); this.tex = new THREE.DataTexture(this.data, 15, 15, THREE.RGBAFormat); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true;
    const h = CHIP.size / 2, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-h, CHIP.y - h, CHIP.z + .0006, h, CHIP.y - h, CHIP.z + .0006, h, CHIP.y + h, CHIP.z + .0006, -h, CHIP.y + h, CHIP.z + .0006], 3));
    const e = ChipFace.MARGIN; g.setAttribute('uv', new THREE.Float32BufferAttribute([-e, 14 + e, 14 + e, 14 + e, 14 + e, -e, -e, -e], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.mesh = new THREE.Mesh(g, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...stage.u, uState: { value: this.tex }, uLost: { value: 0 } } }));
    this.mesh.frustumCulled = false; stage.machine.add(this.mesh);
  }
  update() { this.tex.needsUpdate = true; }
  set lost(v) { this.mesh.material.uniforms.uLost.value = v; }
}
ChipFace.MARGIN = .75;
