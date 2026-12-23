/* render.js: draws bricks the way a printed booklet does. WebGL2, no libraries.
   Straight-on (orthographic) camera, three flat tones per colour, one soft shadow, an ink line on every edge
   and on the silhouette of everything round, and a hot outline round whatever was added last.
   Nothing is drawn unless something moved. */
(function (root) {
  'use strict';
  const { part, PLATE } = root.Parts, { tones, index } = root.Plastic;

  /* ---------- shaders ---------- */
  const STATE = `
  uniform highp sampler2D uState;                       // four pixels per brick: where it is right now
  uniform vec3 uShift;                                  // and where the whole set stands
  vec3 turn(vec4 q, vec3 v){ return v + 2.0*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
  void brick(uvec2 lohi, out vec4 a, out vec4 q, out vec4 c, out vec4 d){
    int id = int(lohi.x) + int(lohi.y)*256; ivec2 t = ivec2(id & 255, (id >> 8)*4);
    a = texelFetch(uState, t, 0); q = texelFetch(uState, t + ivec2(0,1), 0);
    c = texelFetch(uState, t + ivec2(0,2), 0); d = texelFetch(uState, t + ivec2(0,3), 0);
  }`;
  const VIEW = `
  uniform vec3 uR, uU, uD, uC; uniform vec4 uFit; uniform float uDeep;
  vec4 look(vec3 p){ p -= uC; return vec4(dot(p,uR)*uFit.x + uFit.z, dot(p,uU)*uFit.y + uFit.w, -dot(p,uD)*uDeep, 1.0); }`;

  const SOLID_V = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in uvec4 aMeta;
  uniform highp sampler2D uPal; uniform mat4 uSun;
  ${STATE}${VIEW}
  out vec3 vN; flat out vec3 vTop, vMid, vSide; out vec3 vS; flat out vec4 vF;
  void main(){
    vec4 a,q,c,d; brick(aMeta.zw, a,q,c,d);
    if (a.w < 0.004) { gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
    vec3 p = turn(q, (aPos - c.xyz)*a.w) + c.xyz + a.xyz + uShift;
    vN = turn(q, aNor);
    int col = int(aMeta.x); if (d.x >= 0.0 && (aMeta.y & 2u) == 0u) col = int(d.x);
    vTop = texelFetch(uPal, ivec2(col,0),0).rgb; vMid = texelFetch(uPal, ivec2(col,1),0).rgb; vSide = texelFetch(uPal, ivec2(col,2),0).rgb;
    vec4 s = uSun*vec4(p,1.0); vS = s.xyz*0.5 + 0.5;
    vF = vec4(c.w, float(aMeta.y & 1u), d.y, d.z);
    gl_Position = look(p);
  }`;
  const SHADOW_FN = `
  uniform highp sampler2DShadow uShade; uniform float uSoft, uTaps;
  float lit(vec3 s, float bias, float soft){
    if (uTaps < 0.5) return 1.0;
    float sum = 0.0; s.z -= bias;
    for (int i=0;i<16;i++){
      float r = sqrt((float(i)+0.5)/16.0)*soft, t = float(i)*2.399963;
      sum += texture(uShade, vec3(s.xy + r*vec2(cos(t),sin(t)), s.z));
    }
    return sum/16.0;
  }`;
  const SOLID_F = `#version 300 es
  precision highp float; precision highp int;
  in vec3 vN; flat in vec3 vTop, vMid, vSide; in vec3 vS; flat in vec4 vF;
  uniform vec3 uL, uD, uU; uniform vec3 uTone;
  ${SHADOW_FN}
  layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNew;
  void main(){
    vec3 n = normalize(vN); float t = dot(n, uL);
    vec3 col = t > uTone.y ? mix(vMid, vTop, clamp((t-uTone.y)/(uTone.z-uTone.y),0.0,1.0)) : mix(vSide, vMid, clamp((t-uTone.x)/(uTone.y-uTone.x),0.0,1.0));
    float l = lit(vS, 0.0022 + 0.004*(1.0-max(t,0.0)), uSoft);
    l = mix(1.0, l, smoothstep(0.0, 0.22, t));
    col = mix(col*mix(vec3(1.0), vSide/max(vMid,vec3(0.04)), 0.9)*0.97, col, l);
    if (vF.y > 0.5) { vec3 h = normalize(uL + uD); col += (1.0-col)*pow(max(dot(n,h),0.0), 42.0)*0.42*l; }
    col = mix(col, vec3(1.0), vF.z);
    oCol = vec4(col, 1.0); oNew = vec4(vF.x, 0.0, 0.0, 1.0);
  }`;

  /* ink: one quad per line segment, always the same thickness on screen */
  const LINE_V = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec3 aNa; layout(location=3) in vec3 aNb;
  layout(location=4) in uvec4 aMeta; layout(location=5) in float aWide;
  uniform highp sampler2D uPal; uniform vec2 uHalf; uniform float uInk, uPx;
  ${STATE}${VIEW}
  out vec2 vE; flat out vec2 vLong; flat out vec4 vCol; flat out float vNew;
  void main(){
    vec4 a,q,c,d; brick(aMeta.zw, a,q,c,d);
    gl_Position = vec4(2.0,2.0,2.0,1.0); vE = vec2(0.0); vLong = vec2(0.0); vCol = vec4(0.0); vNew = 0.0;
    if (a.w < 0.004) return;
    uint kind = aMeta.y;
    float fa = dot(turn(q,aNa), uD), fb = dot(turn(q,aNb), uD);
    if (kind == 1u ? fa*fb >= 0.0 : (fa <= 0.001 && fb <= 0.001 && kind != 3u)) return;
    vec3 A = turn(q,(aA-c.xyz)*a.w)+c.xyz+a.xyz+uShift, B = turn(q,(aB-c.xyz)*a.w)+c.xyz+a.xyz+uShift;
    vec4 ca = look(A), cb = look(B);
    vec2 sa = ca.xy*uHalf, sb = cb.xy*uHalf, dir = sb - sa; float l = length(dir);
    dir = l > 0.01 ? dir/l : vec2(1.0,0.0); vec2 nn = vec2(-dir.y, dir.x);
    float w = kind == 2u ? aWide*uPx*0.5 : kind == 3u ? uInk*0.42 : uInk*0.5;
    float side = float(gl_VertexID >> 1)*2.0-1.0, along = float(gl_VertexID & 1);
    vec2 s = mix(sa,sb,along) + nn*side*(w+0.8) + dir*(along*2.0-1.0)*(w+0.8);
    vE = vec2(side*(w+0.8), mix(-w-0.8, l+w+0.8, along)); vLong = vec2(l, w);        // round ends, so corners meet
    int col = int(aMeta.x); if (d.x >= 0.0 && kind != 2u) col = int(d.x);
    vCol = vec4(texelFetch(uPal, ivec2(col, kind == 2u ? 1 : 3), 0).rgb, 1.0); vNew = c.w;
    if (kind == 3u) vCol.rgb = texelFetch(uPal, ivec2(col, 1), 0).rgb;
    float z = mix(ca.z,cb.z,along) - (kind == 2u ? 0.012 : 0.022)*uDeep;
    if (kind == 2u) {                                                                     // printed lines lie flat on their surface
      vec2 off = (s - mix(sa,sb,along))/uPx; vec3 N = turn(q,aNa);
      z += (dot(N,uR)*off.x + dot(N,uU)*off.y)/max(dot(N,uD), 0.12)*uDeep;
    }
    gl_Position = vec4(s/uHalf, z, 1.0);
  }`;
  const LINE_F = `#version 300 es
  precision highp float;
  in vec2 vE; flat in vec2 vLong; flat in vec4 vCol; flat in float vNew;
  layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNew;
  void main(){ float a = clamp(vLong.y + 0.5 - length(vec2(vE.x, max(0.0, max(-vE.y, vE.y - vLong.x)))), 0.0, 1.0); if (a <= 0.0) discard; oCol = vec4(vCol.rgb, a); oNew = vec4(vNew, 0.0, 0.0, a); }`;

  const DEPTH_V = `#version 300 es
  precision highp float; precision highp int;
  layout(location=0) in vec3 aPos; layout(location=2) in uvec4 aMeta; uniform mat4 uSun;
  ${STATE}
  void main(){ vec4 a,q,c,d; brick(aMeta.zw, a,q,c,d); if (a.w < 0.004) { gl_Position = vec4(2.0,2.0,2.0,1.0); return; }
    gl_Position = uSun*vec4(turn(q,(aPos-c.xyz)*a.w)+c.xyz+a.xyz+uShift, 1.0); }`;
  const DEPTH_F = `#version 300 es
  precision highp float; void main(){}`;

  const FLOOR_V = `#version 300 es
  precision highp float; uniform float uY, uR0; uniform mat4 uSun; ${VIEW}
  out vec3 vS; out vec2 vP;
  void main(){ vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1))*2.0-1.0; vP = c; vec3 p = vec3(uC.x + c.x*uR0, uY, uC.z + c.y*uR0);
    vec4 s = uSun*vec4(p,1.0); vS = s.xyz*0.5+0.5; gl_Position = look(p); gl_Position.z += 0.02*uDeep; }`;
  const FLOOR_F = `#version 300 es
  precision highp float; in vec3 vS; in vec2 vP; uniform float uDark; ${SHADOW_FN}
  layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNew;
  void main(){ float k = 1.0 - lit(vS, 0.0, uSoft); oCol = vec4(0.05,0.04,0.08, k*uDark); oNew = vec4(0.0); }`;

  /* last pass: the page shows through, and new pieces get their outline */
  const JOIN_V = `#version 300 es
  out vec2 vT; void main(){ vec2 c = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vT = c; gl_Position = vec4(c*2.0-1.0, 0.0, 1.0); }`;
  const JOIN_F = `#version 300 es
  precision highp float; in vec2 vT; uniform sampler2D uCol, uNew; uniform vec2 uTexel; uniform float uRing, uGo; uniform vec3 uHot; out vec4 o;
  void main(){
    vec4 c = texture(uCol, vT); float me = texture(uNew, vT).r, m = 0.0;
    if (uGo > 0.0) { for (int i=0;i<20;i++){ float t = float(i)*0.3141593; vec2 d = vec2(cos(t),sin(t))*uTexel; m = max(m, max(texture(uNew, vT + d*uRing).r, texture(uNew, vT + d*uRing*0.5).r)); } }
    float k = clamp(m - me, 0.0, 1.0)*uGo;
    o = vec4(mix(c.rgb, uHot, k), max(c.a, k));
  }`;

  /* ---------- small maths ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const RAD = Math.PI / 180;
  function euler(rx, ry, rz) {                          // degrees; z first, then x, then y
    const [a, b, c] = [rx * RAD, ry * RAD, rz * RAD], cx = Math.cos(a), sx = Math.sin(a), cy = Math.cos(b), sy = Math.sin(b), cz = Math.cos(c), sz = Math.sin(c);
    return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
  }
  const apply = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  function quat(axis, deg) { const a = deg * RAD / 2, s = Math.sin(a), n = norm(axis); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(a)]; }

  /* ---------- from a list of bricks to buffers ---------- */
  /* a brick: [name, colour, x, y, z, options]. x and z count studs, y counts plates.
     options: turn (quarter turns), rot [x,y,z] in degrees, paint (second colour), at 'middle' for things placed by their centre,
     tag (so a toy can find it), from (where it flies in from), any size options of the piece itself. */
  const OWN = new Set(['turn', 'rot', 'paint', 'tag', 'from', 'lift', 'late', 'group', 'mid', 'kind']);
  function place(b) {
    const [name, colour, x, y, z] = b, o = b[5] || {}, size = {};
    let any = false; for (const k in o) if (!OWN.has(k)) { size[k] = o[k]; any = true; }
    const p = part(name, any ? size : undefined);
    const q = ((o.turn || 0) % 4 + 4) % 4, m = o.rot ? euler(...o.rot) : euler(0, q * 90, 0);
    let t = [x, y * PLATE, z];
    if (q && !o.rot && !o.mid) {                        // keep the footprint's near corner where the numbers say
      const w = Math.round(p.hi[0] * 100) / 100, d = Math.round(p.hi[2] * 100) / 100;
      t = add(t, q === 1 ? [0, 0, w] : q === 2 ? [w, 0, d] : [d, 0, 0]);
    }
    return { name, colour, p, m, t, o };
  }
  if (typeof module === 'object' && module.exports) module.exports = { place, euler, apply };

  function build(bricks) {
    let nv = 0, nl = 0; const placed = bricks.map(place);
    for (const b of placed) { nv += b.p.pos.length / 3; nl += b.p.hard.length + b.p.cond.length + b.p.wire.length + b.p.strokes.reduce((s, k) => s + k.path.length - 1, 0); }
    const V = new ArrayBuffer(nv * 20), vf = new Float32Array(V), vb = new Int8Array(V), vu = new Uint8Array(V);
    const L = new ArrayBuffer(nl * 40), lf = new Float32Array(L), lb = new Int8Array(L), lu = new Uint8Array(L);
    let v = 0, l = 0; const info = [];
    placed.forEach((b, id) => {
      const { p, m, t } = b, c0 = index[b.colour], c1 = index[b.o.paint || b.colour];
      if (c0 === undefined || c1 === undefined) throw new Error('No such colour: ' + b.colour + ' / ' + b.o.paint);
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (let i = 0; i < p.pos.length; i += 3, v++) {
        const w = add(apply(m, [p.pos[i], p.pos[i + 1], p.pos[i + 2]]), t), n = apply(m, [p.nor[i], p.nor[i + 1], p.nor[i + 2]]);
        for (let k = 0; k < 3; k++) { if (w[k] < lo[k]) lo[k] = w[k]; if (w[k] > hi[k]) hi[k] = w[k]; vf[v * 5 + k] = w[k]; vb[v * 20 + 12 + k] = Math.round(n[k] * 127); }
        const j = i / 3 * 2, two = p.col[j];
        vu[v * 20 + 16] = two ? c1 : c0; vu[v * 20 + 17] = p.col[j + 1] | (two ? 2 : 0); vu[v * 20 + 18] = id & 255; vu[v * 20 + 19] = id >> 8;
      }
      const line = (a, c, na, nb, kind, colour, wide = 0) => {
        const A = add(apply(m, a), t), B = add(apply(m, c), t), N = apply(m, na), M = apply(m, nb), o = l * 10, u = l * 40; l++;
        lf.set(A, o); lf.set(B, o + 3);
        for (let k = 0; k < 3; k++) { lb[u + 24 + k] = Math.round(N[k] * 127); lb[u + 28 + k] = Math.round(M[k] * 127); }
        lu[u + 32] = colour; lu[u + 33] = kind; lu[u + 34] = id & 255; lu[u + 35] = id >> 8; lf[o + 9] = wide;
      };
      for (const e of p.hard) line(e[0], e[1], e[2], e[3], 0, c0);
      for (const e of p.cond) line(e[0], e[1], e[2], e[3], 1, c0);
      for (const e of p.wire) line(e[0], e[1], [0, 1, 0], [0, 1, 0], 3, c0);
      for (const s of p.strokes) for (let i = 0; i < s.path.length - 1; i++) line(s.path[i], s.path[i + 1], s.normal, s.normal, 2, index[s.colour] === undefined ? c1 : index[s.colour], s.width);
      for (const s of p.strokes) for (const q of s.path) { const w = add(apply(m, q), t); for (let k = 0; k < 3; k++) { if (w[k] < lo[k]) lo[k] = w[k]; if (w[k] > hi[k]) hi[k] = w[k]; } }
      info.push({ id, lo, hi, mid: [0, 1, 2].map(k => (lo[k] + hi[k]) / 2), tag: b.o.tag, group: b.o.group, colour: c0, o: b.o, name: b.name });
    });
    return { V, L, nv: v, nl: l, info };
  }

  /* ---------- the renderer ---------- */
  class Renderer {
    constructor(canvas) {
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
      if (!gl) throw new Error('no webgl2');
      this.gl = gl; this.canvas = canvas; this.targets = {};
      this.view = { yaw: 35, pitch: 28, centre: [0, 0, 0], ppu: 20, ox: 0, oy: 0 };
      this.hot = [0.886, 0.137, 0.102]; this.glow = 1; this.shadow = 1; this.ink = 1.25; this.dark = 0.26;
      this.setup();
    }
    setup() {
      const gl = this.gl, prog = (v, f) => {
        const p = gl.createProgram();
        for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
          const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
          if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o));
          gl.attachShader(p, o);
        }
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
        const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
        for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
        return { p, u };
      };
      this.solid = prog(SOLID_V, SOLID_F); this.line = prog(LINE_V, LINE_F); this.depth = prog(DEPTH_V, DEPTH_F); this.floor = prog(FLOOR_V, FLOOR_F); this.join = prog(JOIN_V, JOIN_F);
      const px = new Uint8Array(tones.length * 16);
      tones.forEach((t, i) => ['top', 'mid', 'side', 'line'].forEach((k, r) => { for (let c = 0; c < 3; c++) px[(r * tones.length + i) * 4 + c] = Math.round(t[k][c] * 255); px[(r * tones.length + i) * 4 + 3] = 255; }));
      this.pal = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pal);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tones.length, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); this.nearest();
      const N = this.sunSize = 1536;
      this.sunTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.sunTex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, N, N);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      this.sunFbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sunFbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sunTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      this.none = gl.createVertexArray(); this.samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) || 0);
    }
    nearest() { const gl = this.gl; for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }

    /* a set of bricks ready to draw. set.state holds four RGBA floats per brick; change it, then draw again */
    load(bricks) {
      const gl = this.gl, b = build(bricks), n = b.info.length, rows = Math.max(1, Math.ceil(n / 256));
      const set = { info: b.info, n, rows, nv: b.nv, nl: b.nl, state: new Float32Array(256 * 4 * rows * 4) };
      set.put = (id, r, v) => set.state.set(v, ((id >> 8) * 4 + r) * 256 * 4 + (id & 255) * 4);
      set.at = (id, r) => ((id >> 8) * 4 + r) * 256 * 4 + (id & 255) * 4;
      b.info.forEach(i => { set.put(i.id, 0, [0, 0, 0, 1]); set.put(i.id, 1, [0, 0, 0, 1]); set.put(i.id, 2, [...i.mid, 0]); set.put(i.id, 3, [-1, 0, 0, 0]); });
      const buf = d => { const o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return o; };
      set.vao = gl.createVertexArray(); gl.bindVertexArray(set.vao); set.vb = buf(b.V);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 20, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 20, 16);
      set.lao = gl.createVertexArray(); gl.bindVertexArray(set.lao); set.lb = buf(b.L);
      const at = (i, n, off) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(i, 1); };
      at(0, 3, 0); at(1, 3, 12);
      for (const [i, off] of [[2, 24], [3, 28]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.BYTE, true, 40, off); gl.vertexAttribDivisor(i, 1); }
      gl.enableVertexAttribArray(4); gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, 40, 32); gl.vertexAttribDivisor(4, 1);
      at(5, 1, 36);
      gl.bindVertexArray(null);
      set.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, set.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 256, 4 * rows); this.nearest();
      set.lo = [0, 1, 2].map(k => Math.min(...b.info.map(i => i.lo[k]))); set.hi = [0, 1, 2].map(k => Math.max(...b.info.map(i => i.hi[k])));
      set.free = () => { gl.deleteBuffer(set.vb); gl.deleteBuffer(set.lb); gl.deleteVertexArray(set.vao); gl.deleteVertexArray(set.lao); gl.deleteTexture(set.tex); };
      return set;
    }

    target(name, w, h) {
      const gl = this.gl; let t = this.targets[name];
      if (t && t.w === w && t.h === h) return t;
      if (t) { t.rb.forEach(r => gl.deleteRenderbuffer(r)); t.tx.forEach(x => gl.deleteTexture(x)); t.fb.forEach(f => gl.deleteFramebuffer(f)); }
      const rb = [gl.RGBA8, gl.RGBA8, gl.DEPTH_COMPONENT24].map(f => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, this.samples, f, w, h); return r; });
      const ms = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb[0]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, rb[1]); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb[2]);
      const tx = [], fb = [ms];
      for (let i = 0; i < 2; i++) {
        const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); tx.push(x); fb.push(f);
      }
      return (this.targets[name] = { w, h, rb, tx, fb });
    }

    basis(v = this.view) {
      const y = v.yaw * RAD, p = v.pitch * RAD, D = [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)], R = [Math.cos(y), 0, -Math.sin(y)];
      return { D, R, U: cross(D, R) };
    }
    /* put points in a rectangle: returns centre and scale. pad in px */
    fit(boxes, rect, v = this.view, max = 1e9) {
      const { R, U } = this.basis(v); let a = 1e9, b = -1e9, c = 1e9, d = -1e9, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      for (const { lo: l, hi: h } of boxes) for (let i = 0; i < 8; i++) {
        const p = [i & 1 ? h[0] : l[0], i & 2 ? h[1] : l[1], i & 4 ? h[2] : l[2]], x = dot(p, R), y = dot(p, U);
        if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y;
        for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; }
      }
      const ppu = Math.min(max, rect.w / (b - a), rect.h / (d - c)), centre = [0, 1, 2].map(k => (lo[k] + hi[k]) / 2);
      return { centre, ppu, ox: rect.x + rect.w / 2 - ((a + b) / 2 - dot(centre, R)) * ppu, oy: rect.y + rect.h / 2 + ((c + d) / 2 - dot(centre, U)) * ppu };
    }

    /* w,h in css px; scale: device px per css px. set: one set of bricks, or several.
       cast: more sets that only throw a shadow */
    draw(set, w, h, scale, { target = 'main', out = null, floor = true, cast = [] } = {}) {
      const gl = this.gl, sets = [].concat(set), W = Math.max(2, Math.round(w * scale)), H = Math.max(2, Math.round(h * scale)), v = this.view, { D, R, U } = this.basis();
      if (gl.isContextLost()) return;
      const every = sets.concat(cast), lo = [0, 1, 2].map(k => Math.min(...every.map(s => s.lo[k] + (s.shift ? s.shift[k] : 0)))), hi = [0, 1, 2].map(k => Math.max(...every.map(s => s.hi[k] + (s.shift ? s.shift[k] : 0))));
      for (const s of every) { gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 4 * s.rows, gl.RGBA, gl.FLOAT, s.state); }
      const size = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) + 6, deep = 1 / (size * 1.6);
      // the light comes over your left shoulder, whichever way the model is turned
      const L = norm(add(add(mul(R, -0.5), mul([0, 1, 0], 1.6)), mul(norm([D[0], 0, D[2]]), 0.62)));
      const A = norm(cross([0, 1, 0], L)), B = cross(L, A), m = [0, 1, 2].map(k => (lo[k] + hi[k]) / 2), s = 1 / (size * 0.62);
      const sun = new Float32Array([A[0] * s, B[0] * s, -L[0] * deep, 0, A[1] * s, B[1] * s, -L[1] * deep, 0, A[2] * s, B[2] * s, -L[2] * deep, 0, -dot(A, m) * s, -dot(B, m) * s, dot(L, m) * deep, 1]);
      const soft = 0.24 * s * 0.5;
      const bind = (u, t, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
      const each = (list, u, vao, go) => { for (const x of list) { bind(u.uState, x.tex, 0); gl.uniform3fv(u.uShift, x.shift || [0, 0, 0]); gl.bindVertexArray(x[vao]); go(x); } };

      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND); gl.depthMask(true);
      if (this.shadow) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.sunFbo); gl.viewport(0, 0, this.sunSize, this.sunSize); gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(this.depth.p); gl.uniformMatrix4fv(this.depth.u.uSun, false, sun);
        gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); each(every, this.depth.u, 'vao', x => gl.drawArrays(gl.TRIANGLES, 0, x.nv)); gl.disable(gl.POLYGON_OFFSET_FILL);
      }
      const t = this.target(target, W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb[0]); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const fit = [2 * v.ppu / w, 2 * v.ppu / h, 2 * v.ox / w - 1, 1 - 2 * v.oy / h];
      const cam = u => { gl.uniform3fv(u.uR, R); gl.uniform3fv(u.uU, U); gl.uniform3fv(u.uD, D); gl.uniform3fv(u.uC, v.centre); gl.uniform4fv(u.uFit, fit); gl.uniform1f(u.uDeep, deep); };

      let p = this.solid; gl.useProgram(p.p); cam(p.u); gl.uniformMatrix4fv(p.u.uSun, false, sun); gl.uniform3fv(p.u.uL, L);
      gl.uniform3f(p.u.uTone, 0.0, 0.42, 0.88); gl.uniform1f(p.u.uSoft, soft); gl.uniform1f(p.u.uTaps, this.shadow);
      bind(p.u.uPal, this.pal, 1); bind(p.u.uShade, this.sunTex, 2);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.2, 1); each(sets, p.u, 'vao', x => gl.drawArrays(gl.TRIANGLES, 0, x.nv)); gl.disable(gl.POLYGON_OFFSET_FILL);

      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      if (floor && this.shadow && this.dark) {
        p = this.floor; gl.useProgram(p.p); cam(p.u); gl.uniformMatrix4fv(p.u.uSun, false, sun); gl.uniform1f(p.u.uY, sets[0].floorY === undefined ? lo[1] : sets[0].floorY); gl.uniform1f(p.u.uR0, size);
        gl.uniform1f(p.u.uSoft, soft * 2.6); gl.uniform1f(p.u.uTaps, 1); gl.uniform1f(p.u.uDark, this.dark); bind(p.u.uShade, this.sunTex, 2);
        gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      p = this.line; gl.useProgram(p.p); cam(p.u); gl.uniform2f(p.u.uHalf, W / 2, H / 2); gl.uniform1f(p.u.uInk, this.ink * scale); gl.uniform1f(p.u.uPx, v.ppu * scale);
      bind(p.u.uPal, this.pal, 1); each(sets, p.u, 'lao', x => gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, x.nl));
      gl.depthMask(true); gl.disable(gl.BLEND);

      for (let i = 0; i < 2; i++) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, t.fb[0]); gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, t.fb[i + 1]); gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
        gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, out); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST);
      if (!out) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      p = this.join; gl.useProgram(p.p); bind(p.u.uCol, t.tx[0], 0); bind(p.u.uNew, t.tx[1], 1); gl.uniform2f(p.u.uTexel, 1 / W, 1 / H);
      gl.uniform1f(p.u.uRing, Math.max(1.5, this.ring || this.ink * 2) * scale); gl.uniform1f(p.u.uGo, this.glow); gl.uniform3fv(p.u.uHot, this.hot);
      gl.bindVertexArray(this.none); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    }

    /* a small picture of some bricks on its own canvas */
    picture(bricks, w, h, scale, { yaw = 35, pitch = 28, pad = 4, max = 30, ink = 1.1, floor = false, pose = null, shadow = 1 } = {}) {
      const gl = this.gl, set = this.load(bricks), keep = { view: this.view, glow: this.glow, ink: this.ink, shadow: this.shadow };
      this.view = { yaw, pitch, centre: [0, 0, 0], ppu: 1, ox: 0, oy: 0 }; Object.assign(this.view, this.fit(set.info, { x: pad, y: pad, w: w - 2 * pad, h: h - 2 * pad }, this.view, max));
      this.glow = 0; this.ink = ink; this.shadow = shadow; if (pose) pose(set);
      const W = Math.round(w * scale), H = Math.round(h * scale), tx = gl.createTexture(), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
      this.draw(set, w, h, scale, { target: 'small', out: fb, floor });
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tx); set.free(); Object.assign(this, keep);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H);
      for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
        const a = ((H - 1 - y) * W + i) * 4, b = (y * W + i) * 4, al = px[a + 3];
        if (al) { im.data[b] = Math.min(255, px[a] * 255 / al); im.data[b + 1] = Math.min(255, px[a + 1] * 255 / al); im.data[b + 2] = Math.min(255, px[a + 2] * 255 / al); im.data[b + 3] = al; }
      }
      x.putImageData(im, 0, 0); c.style.width = w + 'px'; c.style.height = h + 'px'; return c;
    }
  }

  root.Render = { Renderer, place, build, euler, apply, quat, dot, cross, norm };
})(typeof globalThis !== 'undefined' ? globalThis : this);
