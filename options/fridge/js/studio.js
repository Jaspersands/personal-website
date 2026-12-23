/* studio.js: the photographer's studio the machine hangs in, written as a shader.
   No environment map: every reflection is worked out from soft boxes, a paper backdrop and black flags that
   sit at real positions around the camera, and the six plates are traced so gold reflects gold. */
import { PLATES } from './fridge.js';

const f = x => { const s = String(+x.toFixed(4)); return /[.e]/.test(s) ? s : s + '.'; };

/* Colour of each material (linear light), roughness, and whether it is metal. Order matches mesh.js. */
const MATERIALS = [
  [1.00, .700, .285, .13, 1], // gold, polished
  [1.00, .700, .285, .30, 1], // gold, satin
  [.640, .635, .640, .17, 1], // stainless steel
  [.955, .560, .395, .20, 1], // copper
  [.860, .850, .830, .16, 1], // silver-plated coax
  [.840, .850, .860, .32, 0], // white insulation
  [.740, .030, .026, .26, 0], // the red one
  [.012, .010, .014, .60, 0], // engraving fill, holes
  [.560, .565, .575, .30, 1], // aluminium
  [.900, .720, .380, .24, 1], // brass
  [.930, .500, .320, .40, 1], // copper braid
  [1.00, .700, .285, .19, 1], // gold plate face, turned on a lathe
  [.560, .565, .575, .26, 1], // aluminium plate face, turned
  [.460, .455, .470, .22, 1], // niobium-titanium coax
  [.880, .860, .800, .45, 0], // ceramic carrier under the chip
  [1.00, .700, .285, .07, 1], // gold over milled copper: flat, with cutter marks
];

export const STUDIO = `
uniform vec3 uAir;       // backdrop colour, linear
uniform vec3 uCam;       // camera position
uniform float uExpo, uTint;
const vec3 PLATE[6] = vec3[6](${PLATES.map(p => `vec3(${f(p.y)}, ${f(p.y - p.t)}, ${f(p.r)})`).join(', ')});
const vec3 GOLD0 = vec3(1., .70, .285);

float rect(vec2 q, vec2 c, vec2 h, float w) { q -= c; vec2 a = smoothstep(-h - w, -h + w, q) - smoothstep(h - w, h + w, q); return a.x * a.y; }

/* What a ray leaving the machine sees, plates ignored. p is relative to the camera height, so the lights ride down with you. */
vec3 room(vec3 p, vec3 r, float k) {
  vec3 L = vec3(.030, .028, .030); vec3 q; float t;
  float side = r.x < 0. ? -1. : 1.;
  t = (side * 9. - p.x) / (abs(r.x) < 1e-4 ? side * 1e-4 : r.x); q = p + r * t;
  if (side < 0.) L += vec3(2.75, 2.66, 2.50) * rect(q.zy, vec2(3.4, 2.), vec2(3.4, 9.), .35 + k * t) * (.55 + .45 * smoothstep(-6., 5., q.y));   // big soft box, left
  else { L += vec3(3.30, 3.30, 3.30) * rect(q.zy, vec2(-3.2, 1.), vec2(1.1, 11.), .16 + k * t);                  // strip behind, right
         L += vec3(1.05, 1.03, 1.) * rect(q.zy, vec2(4.6, 0.), vec2(.8, 9.), .2 + k * t); }                       // thin strip in front, right
  if (r.y > 0.) { t = (8.5 - p.y) / max(r.y, 1e-4); q = p + r * t; L += vec3(1.75, 1.72, 1.64) * rect(q.xz, vec2(-1., 0.), vec2(5.5, 5.), .6 + k * t); }  // overhead
  else { t = (-9. - p.y) / min(r.y, -1e-4); q = p + r * t; L += uAir * .14 * rect(q.xz, vec2(0.), vec2(12., 14.), 2. + k * t); }                        // floor
  vec3 paper = mix(max(dot(uAir, vec3(.3, .5, .2)), .34) * vec3(1.06, 1., .90), uAir, uTint);
  if (r.z < 0.) { t = (-13. - p.z) / min(r.z, -1e-4); q = p + r * t; float w = 1.4 + k * t;                                                              // paper backdrop, brighter above the horizon
    L += paper * rect(q.xy, vec2(0., 2.), vec2(7., 12.), w) * mix(.10, 1.05, smoothstep(-3.2 - w * .3, 3.6 + w * .3, q.y)); }
  else { t = (12. - p.z) / max(r.z, 1e-4); q = p + r * t; L += vec3(.36, .34, .32) * rect(q.xy, vec2(-3., 1.), vec2(4.2, 9.), 3.4 + k * t);               // dim card by the camera
    L += vec3(.62, .60, .56) * smoothstep(1.2 + k * t * .5, -1.6 - k * t * .5, q.x * .9 - q.y * .55 + 1.1) * smoothstep(-7., -2.5, q.x); }   // and a window-like sheen across flat fronts
  return L;
}
/* The same with the six plates in the way. A plate hit by the ray answers with the room it sees in turn, tinted gold. */
vec3 world(vec3 P, vec3 r, float rough) {
  vec3 L = vec3(0.); float T = 1., k = rough * .9; vec3 e = vec3(0., mix(uCam.y, P.y, .6), 0.);
  for (int j = 0; j < 6; j++) {
    int i = r.y > 0. ? 5 - j : j; vec3 pl = PLATE[i]; float h = r.y > 0. ? pl.y - P.y : pl.x - P.y;
    if (h * r.y <= 1e-5 || abs(h) < 1e-3) continue;
    float t = h / r.y; vec3 q = P + r * t; float d = length(q.xz), w = .015 + k * t, a = 1. - smoothstep(pl.z - w, pl.z + w, d); a *= T;
    if (a < .004) continue;
    vec3 m = vec3(r.x, -r.y, r.z); float rim = smoothstep(.35, 1.05, d / pl.z);
    vec3 tint = i == 0 ? vec3(.62, .62, .64) : GOLD0;
    L += a * tint * room(q - e, m, k + .10) * mix(.30, .92, rim); T -= a;
    if (T < .01) break;
  }
  return L + T * room(P - e, r, k);
}
/* Film-like curve, then sRGB. Bright gold rolls off toward white the way it does in a photograph. */
vec3 develop(vec3 c) { c = max(c * uExpo, 0.); c = (c * (2.51 * c + .06)) / (c * (2.43 * c + .62) + .13); c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
/* A tall window beside the camera. Only the flat, polished things at the very bottom are smooth enough to show it. */
float pane(vec3 P, vec3 r, float k) { if (r.z < .05) return 0.; float t = (12. - P.z) / r.z, w = .05 + k * t; vec2 q = P.xy + r.xy * t - vec2(0., uCam.y); float d = q.x * .88 - q.y * .47; return (1. - smoothstep(-w, w, d - .12)) * smoothstep(-4.2, -.5, d); }
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5; }
`;

export const VERT = `precision highp float;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
in vec3 position; in vec3 normal; in vec2 uv; in float kind; in float ao;
out vec3 vP; out vec3 vN; out vec2 vT; out float vA; flat out int vM;
#ifdef MIRROR
uniform vec4 uPlane;     // height of the mirror, which side is reflected, fade
uniform vec4 uBox;       // the part of the screen this mirror covers
#endif
void main() {
  vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = mat3(modelMatrix) * normal; vT = uv; vA = ao; vM = int(kind + .5);
#ifdef MIRROR
  w.y = 2. * uPlane.x - w.y; gl_Position = projectionMatrix * viewMatrix * w;
  gl_Position.xy = (gl_Position.xy - .5 * (uBox.xy + uBox.zw) * gl_Position.w) * 2. / (uBox.zw - uBox.xy);
#else
  gl_Position = projectionMatrix * viewMatrix * w;
#endif
}`;

export const FRAG = `precision highp float; precision highp int;
${STUDIO}
uniform vec3 uBack;      // backdrop colour as it appears on screen (sRGB)
uniform float uDist, uHaze, uRaw, uEdge;
#ifdef MIRROR
uniform vec4 uPlane;
#else
uniform sampler2D uMirror; uniform vec4 uFace[3], uFaceBox[3]; uniform mat4 uVP;
/* Look up what this bit of plate reflects. P may be nudged along the turning marks to smear it. */
vec4 mirror(int i, vec3 P) { vec4 c = uVP * vec4(P, 1.); vec2 q = (c.xy / c.w - uFaceBox[i].xy) / (uFaceBox[i].zw - uFaceBox[i].xy); q = clamp(q, .002, .998); return texture(uMirror, vec2(q.x, (q.y + float(i)) / 3.)); }
#endif
const vec4 MAT[${MATERIALS.length}] = vec4[${MATERIALS.length}](${MATERIALS.map(m => `vec4(${m.slice(0, 4).map(f).join(', ')})`).join(', ')});
in vec3 vP; in vec3 vN; in vec2 vT; in float vA; flat in int vM;
out vec4 color;
void main() {
#ifdef MIRROR
  float away = (vP.y - uPlane.x) * uPlane.y; if (away < .004) discard;
#endif
  vec3 N = normalize(vN), V = normalize(uCam - vP); vec4 m = MAT[vM]; float rough = m.a, ao = vA; vec3 base = m.rgb;
  bool metal = !(vM == 5 || vM == 6 || vM == 7 || vM == 14);
  if (vM == 10) {                                            // braid: two sets of strands crossing over and under
    vec2 u = vec2(vT.x * 9., vT.y * 10.); vec2 g = vec2(u.x + u.y, u.x - u.y); vec2 c = fract(g) - .5; float over = step(.5, fract(floor(g.x) * .5 + floor(g.y) * .5));
    float s = over > .5 ? c.x : c.y; float hgt = 1. - 4. * s * s; vec2 fw = fwidth(g); float fade = 1. - smoothstep(.35, .9, max(fw.x, fw.y));
    base *= mix(.72, mix(.22, 1.05, smoothstep(0., .7, hgt)), fade); N = normalize(N + fade * s * .9 * normalize(cross(N, vec3(0., 1., .3)) * (over > .5 ? 1. : -1.) + vec3(0., 1., 0.)));
  }
  float nv = clamp(dot(N, V), 0., 1.);
  vec3 dn = fwidth(N); rough = min(1., sqrt(rough * rough + min(.16, dot(dn, dn) * .35)));   // tiny curved things get blurrier, not sparkly
  vec3 L, c;
  if (metal) {
    if (vM == 11 || vM == 12) {                              // turned face: the finish is thousands of circles, so reflections smear outward
      vec2 e = normalize(vP.xz + 1e-5); float rr = length(vP.xz), g = sin(rr * 210.) * .5 + sin(rr * 133.7) * .5; g *= 1. - smoothstep(.2, 1.2, fwidth(rr) * 210.);
      vec3 E = vec3(e.x, 0., e.y); L = vec3(0.);
      const float tilt[5] = float[5](-.30, -.11, 0., .11, .30), part[5] = float[5](.10, .22, .36, .22, .10);
      for (int i = 0; i < 5; i++) { vec3 n = normalize(N + E * (tilt[i] + g * .012)); L += part[i] * world(vP, reflect(-V, n), rough); }
#ifndef MIRROR
      for (int i = 0; i < 3; i++) if (uFace[i].z > 0. && abs(vP.y - uFace[i].x) < .01 && N.y * uFace[i].y > 0.) {
        vec4 r = vec4(0.); for (int j = 0; j < 5; j++) r += part[j] * mirror(i, vP + E * (tilt[j] * .55 + g * .01)); r *= uFace[i].z; L = L * (1. - r.a) + r.rgb;
      }
#endif
    } else if (vM == 15) {                                   // the cutter leaves fine arcs that each catch the window at a slightly different angle
      float rr = length(vP.xy - vec2(-1.9, -15.6)), fw = fwidth(rr), g = sin(rr * 330.) * (1. - smoothstep(.3, 1.6, fw * 330.)) * .55 + sin(rr * 187. + 2.) * (1. - smoothstep(.3, 1.6, fw * 187.)) * .4 + sin(rr * 61.) * .12 + sin(rr * 23.7 + 1.) * .1; vec2 e = normalize(vP.xy - vec2(-1.9, -15.6)); N = normalize(N + vec3(e, 0.) * g * .011 * step(.8, N.z));
      vec3 r = reflect(-V, N); L = world(vP, r, .16) * .85 + vec3(.84, .80, .72) * pane(vP, r, .012);
    } else L = world(vP, reflect(-V, N), rough);
    ao = .12 + .88 * ao; float occ = clamp(pow(nv + ao, exp2(-14. * rough - 1.)) - 1. + ao, 0., 1.);
    float lum = dot(L, vec3(.3, .55, .15)) * occ;
    vec3 F = pow(base, vec3(1. + .95 * exp(-2.2 * lum)));     // light that bounces between gold surfaces gets redder before it gets darker
    F += (1. - F) * pow(1. - nv, 5.) * uEdge;
    c = L * F * occ;
  } else {
    vec3 up = mix(uAir, vec3(dot(uAir, vec3(.33))), .6) * (.34 + .16 * N.y) + vec3(.9) * max(0., dot(N, normalize(vec3(-.72, .38, .58)))) + vec3(.35) * max(0., dot(N, normalize(vec3(.9, .1, -.4)))) + .10;
    float fr = .04 + .96 * pow(1. - nv, 5.); if (vM == 7) fr *= .25;
    c = base * up * ao + fr * world(vP, reflect(-V, N), rough) * ao;
  }
  float z = (length(uCam - vP) - uDist) / 3.4, haze = uHaze * smoothstep(-.75, 1.35, z);
#ifdef MIRROR
  float show = exp(-away * uPlane.z); color = vec4(min(c, 6.) * show, show); return;
#endif
  if (uRaw > .5) { color = vec4(min(c, 12.), 1.); return; }
  c = mix(develop(c), uBack, haze) + grain(gl_FragCoord.xy) / 255.;
  color = vec4(c, 1.);
}`;
