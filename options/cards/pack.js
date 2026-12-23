/* pack.js: the foil pack you tear open.

   img/pack-print.webp is the printed wrapper, already pulled over a crumpled sheet that was worked out once
   with a cloth simulation. img/pack-relief.webp is which way every bit of that sheet faces (left half: left
   and right, right half: up and down). This file lights it like metal in a corner shop, tears the top off
   along a ragged line, and curls the strip away behind your finger.

     Pack.create(canvas, box)  ->  promise of { size, frame, on... }                                          */
(function () {
  'use strict';
  const TALL = 1.56;                    // the pack is 1 wide and this tall
  const LINE = .176;                    // where it tears, measured down from the top

  const VS = `
  attribute vec2 a;                     // u 0..1 across, v 0..1.56 down
  uniform vec4 view;                    // pack centre x, y and width, in clip units; w = height / width of a unit
  uniform vec3 turn, fly;               // rotation about x, y, z; then where the piece has flown to
  uniform vec4 tear;                    // how far across, curl radius, lift angle, 1 = this is the strip
  varying vec2 uv; varying vec3 T, N, B, P;
  mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0., 0.,c,s, 0.,-s,c);}
  mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s, 0.,1.,0., s,0.,c);}
  mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0., -s,c,0., 0.,0.,1.);}
  void main(){
    uv=a; float u=a.x, v=a.y;
    float across=1.-pow(abs(2.*u-1.),3.), down=smoothstep(.02,.30,v)*smoothstep(1.54,1.26,v);
    vec3 p=vec3(u-.5,.78-v,.055*across*down);
    vec3 t=vec3(1.,0.,0.), b=vec3(0.,1.,0.);
    if(tear.w>.5){
      float s=max(0.,tear.x-u), r=tear.y*(1.-.32*min(s,1.)), th=min(s/r,4.1), rest=s-th*r;
      float back=r*sin(th)+rest*cos(th), up=r*(1.-cos(th))+rest*sin(th);
      float lift=tear.z*smoothstep(0.,.30,s);
      vec2 q=vec2(-back+max(0.,u-tear.x), .78-v-(.78-${LINE}));                         // measured from the point where it is tearing
      float c=cos(-lift), k=sin(-lift); q=vec2(c*q.x-k*q.y, k*q.x+c*q.y);
      p=vec3(min(tear.x,1.)-.5+q.x, .78-${LINE}+q.y, p.z+up);
      t=vec3(cos(th),0.,-sin(th)); t=vec3(c*t.x,k*t.x,t.z); b=vec3(-k,c,0.);
    }
    mat3 R=rz(turn.z)*rx(turn.x)*ry(turn.y);
    p=R*p+vec3(fly.xy,0.); T=R*t; B=R*b; N=cross(T,B); P=p;
    float cam=3.4, w=cam/(cam-p.z-fly.z);
    gl_Position=vec4(view.x+p.x*w*view.z, view.y+p.y*w*view.z*view.w, -p.z*.1, 1.);
  }`;

  const FS = `
  precision highp float;
  uniform sampler2D print, relief; uniform vec4 tear; uniform vec2 light; uniform float torn;
  varying vec2 uv; varying vec3 T, N, B, P;
  float h1(float n){return fract(sin(n*91.7)*4375.85);}
  float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
  float rag(float u){return ${LINE}+.012*(n1(u*9.)-.5)+.007*(n1(u*41.+7.)-.5)+.004*(n1(u*130.+3.)-.5);}
  /* What the foil can see. b = how blurred. Strip lights on the ceiling, a window on the left, pale blue table below. */
  vec3 shop(vec3 r,float b){
    float y=r.y/(.35+abs(r.z)), x=r.x/(.35+abs(r.z));
    vec3 c=mix(vec3(.17,.15,.22),vec3(.42,.40,.46),smoothstep(-.2-b,.9+b,y));
    c=mix(c,vec3(.66,.76,.81)*.72,smoothstep(.0+b,-.75-b,y));
    float t1=smoothstep(.115+b,.05,abs(y-.62-.16*x)), t2=smoothstep(.085+b,.035,abs(y-1.16-.16*x));
    c+=vec3(1.,1.,.97)*(t1*1.35+t2*.95)*smoothstep(1.7,1.2,abs(x-.1))/(1.+b*2.6);
    float w=smoothstep(-1.62-b,-1.5,x)*smoothstep(-.62+b,-.72,x)*smoothstep(-.42-b,-.32,y)*smoothstep(.44+b,.34,y);
    w*=1.-.8*smoothstep(.055,.03,abs(x+1.08))*(1.-min(1.,b*3.));
    c+=vec3(.92,.97,1.)*w*1.25/(1.+b*1.6);
    c+=vec3(1.,.96,.9)*.42*smoothstep(.9+b,1.5,x)*smoothstep(-.6,.2,y);
    return c;
  }
  void main(){
    float strip=tear.w, e=rag(uv.x), gone=max(torn,step(uv.x,tear.x));
    if(strip>.5){ if(uv.x>tear.x+.012||uv.y>e) discard; }
    else if(gone>.5&&uv.y<e) discard;
    vec2 q=vec2(uv.x,1.-uv.y/${TALL});
    vec4 ink=texture2D(print,q); if(ink.a<.5) discard;
    float half_=clamp(uv.x*.5,.001,.4985);
    vec2 s=tan((vec2(texture2D(relief,vec2(half_,q.y)).r,texture2D(relief,vec2(half_+.5,q.y)).r)*2.-1.)*1.25);
    bool inside=!gl_FrontFacing;
    vec3 n=normalize(T*s.x*.9-B*s.y*.9+N); if(inside) n=-n;
    vec3 V=normalize(vec3(0.,0.,3.4)-P), r=reflect(-V,n); r.xy+=light;
    vec3 soft=shop(r,.55), sharp=shop(r,.05);
    vec3 base=inside?vec3(.80,.82,.86):ink.rgb;
    float day=clamp(dot(n,normalize(vec3(-.5,.62,.62))),0.,1.);
    float edge=pow(1.-clamp(dot(n,V),0.,1.),3.);
    vec3 c;
    if(inside) c=base*(.18+.62*soft+.55*sharp);
    else { vec3 lin=base*base;                                          // ink printed on metal: the metal shows through it
      c=lin*(.30+.42*day)+lin*soft*.92+sharp*(.09+.16*lin+.5*edge); c=sqrt(max(c,0.)); 
      c+=.42*pow(clamp(sharp-.92,0.,1.),vec3(1.3)); }
    if(gone>.5) c=mix(vec3(.93,.94,.97),c,smoothstep(.0015,.0055,abs(uv.y-e)));   // bare metal along the rip
    gl_FragColor=vec4(clamp(c,0.,1.),1.);
  }`;

  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('could not load ' + src)); i.src = src; });

  async function create(cv, prefix = 'img/pack-') {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: !!window.PACK_KEEP });
    if (!gl) return null;
    const [print, relief] = await Promise.all([load(prefix + 'print.webp'), load(prefix + 'relief.webp')]);
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    const tex = (unit, img) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); };
    tex(0, print); tex(1, relief);
    /* one grid for both pieces; the top rows belong to the strip */
    const NX = 72, rows = [0, .03, .06, .09, .12, .15, LINE + .014, .24, .32, .42, .55, .7, .85, 1, 1.15, 1.28, 1.38, 1.46, TALL], pts = [], idx = [];
    rows.forEach(v => { for (let i = 0; i <= NX; i++) pts.push(i / NX, v); });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const n of ['view', 'turn', 'fly', 'tear', 'print', 'relief', 'light', 'torn']) U[n] = gl.getUniformLocation(pr, n);
    gl.uniform1i(U.print, 0); gl.uniform1i(U.relief, 1); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST);
    const stripCount = 6 * NX * 6; let lost = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    return {
      TALL, LINE, get ok() { return !lost; },
      /* box: where the flat pack sits inside the canvas, in css pixels */
      size(w, h, box, dpr) { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } gl.viewport(0, 0, W, H); this.view = [(box.x + box.w / 2) / w * 2 - 1, 1 - (box.y + box.w * TALL / 2) / h * 2, box.w / w * 2, w / h]; },
      /* s: { rx, ry, rz, lx, ly, f, torn, body:[x,y,rz], strip:[x,y,rz,z] or null } */
      frame(s) {
        if (lost) return; gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const f = s.f || 0; gl.uniform4fv(U.view, this.view); gl.uniform2f(U.light, s.lx || 0, s.ly || 0); gl.uniform1f(U.torn, s.torn ? 1 : 0);
        if (s.body) { gl.uniform3f(U.turn, s.rx, s.ry, s.rz + s.body[2]); gl.uniform3f(U.fly, s.body[0], s.body[1], 0); gl.uniform4f(U.tear, f, 1, 0, 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }
        if (s.strip && f > .002) { gl.uniform3f(U.turn, s.rx, s.ry, s.rz + s.strip[2]); gl.uniform3f(U.fly, s.strip[0], s.strip[1], s.strip[3] || 0); gl.uniform4f(U.tear, f, .17 + .05 * f, .20 + .38 * Math.min(1, f), 1); gl.drawElements(gl.TRIANGLES, stripCount, gl.UNSIGNED_SHORT, 0); }
      }
    };
  }
  window.Pack = { create, TALL, LINE };
})();
