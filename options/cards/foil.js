/* foil.js: holographic foil for the card in your hand.

   Real foil is a mirror covered in tiny parallel grooves. It is plain metal until the groove angle, the
   tilt and a light line up, and then you get one narrow band of colour. So every foil here is a "groove
   map" (which way the grooves run, how tightly, and how each fleck leans) plus one shader that does the
   optics. Only one card is ever live. The rest show stills made with this same code.

     const f = Foil.create();           // null if there is no WebGL
     f.show('gold', slotElement);       // moves the canvas into that card and draws it
     f.draw(tx, ty);                    // tilt, about -1..1 each way                                        */
(function () {
  'use strict';
  const W = 700, H = 980;               // groove maps are drawn at twice the 350 x 490 card
  const TAU = Math.PI * 2;

  /* ---- groove maps -------------------------------------------------------------------------------
     red   = groove angle, 0..180 degrees
     green = groove density (0 means plain metal, no colour)
     blue  = which way this fleck leans (a random id the shader turns into a lean)                    */
  const code = (angle, density, id) => {
    let a = angle / Math.PI; a -= Math.floor(a);
    return `rgb(${Math.min(255, Math.round(a * 256))},${Math.round(density * 255)},${Math.round(id * 255)})`;
  };
  const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* rings of grooves around a point, like a CD: each wedge gets its own groove angle */
  function turned(g, cx, cy, r0, r1, density, id, steps = 180) {
    for (let i = 0; i < steps; i++) {
      const a = i / steps * TAU, b = (i + 1.35) / steps * TAU;
      g.fillStyle = code(a + Math.PI / steps + Math.PI / 2, density, id);
      g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.arc(cx, cy, r1, a, b); g.arc(cx, cy, r0, b, a, true); g.fill();
    }
  }

  const maps = {
    /* The one-of-one: turned on a lathe. The star itself is worked out in the shader. */
    gold(g) { turned(g, W / 2, 424, 0, 900, .12, .5, 240); },
    /* Surface code, lined up with the tiles drawn on card 4. The two kinds of check have grooves at right angles. */
    lattice(g) {
      const s = 80, x0 = -50, y0 = -40;
      for (let j = 0; j < 13; j++) for (let i = 0; i < 10; i++) {
        const x = x0 + i * s, y = y0 + j * s, a = (i + j) % 2 ? 0 : Math.PI / 2;
        for (let k = 0; k < 4; k++) { const m = k * 10; g.fillStyle = code(a + (k % 2 ? .10 : -.10), .55 + .09 * k, .5); g.fillRect(x + m, y + m, s - 2 * m, s - 2 * m); }
      }
    },
    /* 143 little records, 11 across and 13 down. */
    dots(g) {
      g.fillStyle = code(.4, 0, .5); g.fillRect(0, 0, W, H);
      const D = window.FoilDots || { x: 58, y: 64, dx: 58.4, dy: 52, r: 23 };
      for (let j = 0; j < 13; j++) for (let i = 0; i < 11; i++) turned(g, D.x + i * D.dx, D.y + j * D.dy, 0, D.r, .62, .5, 40);
    },
    /* Slanted streaks, the cheap and cheerful one. */
    streaks(g) {
      const r = seeded(7); g.fillStyle = code(1.2, .5, .5); g.fillRect(0, 0, W, H);
      g.save(); g.translate(W / 2, H / 2); g.rotate(-.42);
      for (let x = -760; x < 760;) { const w = 3 + r() * r() * 34; g.fillStyle = code(1.15 + (r() - .5) * .34, .42 + r() * .3, r()); g.fillRect(x, -800, w + 1, 1600); x += w; }
      g.restore();
    },
    /* Crushed ice, or in this case sour sugar. */
    ice(g) { shards(g, 26, 3, .42, .92); }
  };

  /* broken glass: every pixel takes the colour of its nearest seed. Flat arrays and no Math.hypot, so a phone does not notice. */
  function shards(g, size, seed, d0, d1) {
    const r = seeded(seed), nx = Math.ceil(W / size) + 2, ny = Math.ceil(H / size) + 2, n = nx * ny, X = new Float64Array(n), Y = new Float64Array(n), C = new Uint32Array(n);
    const byte = v => Math.min(255, Math.max(0, Math.round(v)));
    for (let j = 0, p = 0; j < ny; j++) for (let i = 0; i < nx; i++, p++) { X[p] = (i - 1 + .08 + .84 * r()) * size; Y[p] = (j - 1 + .08 + .84 * r()) * size; C[p] = (byte(r() * 256) | byte((d0 + (d1 - d0) * r()) * 255) << 8 | byte(r() * 255) << 16 | 255 << 24) >>> 0; }
    const im = g.createImageData(W, H), d = new Uint32Array(im.data.buffer);
    for (let y = 0, k = 0; y < H; y++) { const row = Math.floor(y / size) * nx; for (let x = 0; x < W; x++, k++) {
      let b = 1e9, q = 0; const c0 = row + Math.floor(x / size);
      for (let j = 0; j < 3; j++) for (let i = 0, p = c0 + j * nx; i < 3; i++, p++) { if (p >= n) break; const u = X[p] > x ? X[p] - x : x - X[p]; if (u >= b) continue; const v = Y[p] - y, e = u * .35 + Math.sqrt(u * u + v * v); if (e < b) { b = e; q = p; } }
      d[k] = C[q];
    } }
    g.putImageData(im, 0, 0);
  }

  /* what each foil is made of: metal colour, how much it leans fleck to fleck, how strong the colour is */
  const stock = {
    gold:    { metal: [1.00, .77, .30], lean: .00, colour: 1.05, rough: .15, tint: .62 },
    lattice: { metal: [.96, .97, 1.0], lean: .05, colour: 1.1, rough: .26, tint: .0 },
    dots:    { metal: [.93, .95, .98], lean: .00, colour: 1.1, rough: .30, tint: .0 },
    streaks: { metal: [.90, .94, .99], lean: -.15, colour: 1.12, rough: .24, tint: .0 },
    ice:     { metal: [.72, 1.0, .46], lean: .50, colour: .95, rough: .20, tint: .0 }
  };

  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
  varying vec2 v; uniform sampler2D map, black; uniform vec2 tilt, px; uniform vec3 metal; uniform vec4 k; // lean, colour, rough, tint
  float hash(float n){return fract(sin(n*127.1)*43758.5453);}
  /* one wavelength (0 = violet, 1 = deep red) to colour */
  vec3 rainbow(float w){ if(w<0.||w>1.)return vec3(0.);
    vec3 c=vec3(3.54,2.93,2.42),x=vec3(.69,.49,.24),y=vec3(.017,.18,.145); vec3 d=c*(w-x); vec3 r=max(vec3(0.),1.-d*d-y);
    vec3 c2=vec3(3.90,3.21,3.96),x2=vec3(.11,.86,.17),y2=vec3(.84,.88,.73); vec3 d2=c2*(w-x2); return r+max(vec3(0.),1.-d2*d2-y2); }
  /* the shop: a window up on the left, two strip lights, a pink counter below */
  float room(vec2 r){
    float w=smoothstep(-1.2,-.35,-r.x)*smoothstep(-1.1,-.2,r.y); float g=.34+.30*r.y-.12*r.x;
    float s1=exp(-pow((r.y-.34-.25*r.x)/.13,2.)), s2=exp(-pow((r.y+.30-.25*r.x)/.16,2.));
    return g+.42*w*.8+.62*s1+.34*s2; }
  /* light bouncing off grooves that run at angle ang: three lamps, first three orders of each */
  vec3 grooves(float ang,float tight,vec2 n,vec2 p,float rough,vec3 lamps){
    vec2 along=vec2(cos(ang),-sin(ang)), across=vec2(-along.y,along.x); vec3 sum=vec3(0.);
    for(int i=0;i<3;i++){
      vec2 L= i==0?vec2(-.75,.95): i==1?vec2(.55,.62):vec2(.15,-.85); float I= i==0?lamps.x: i==1?lamps.y:lamps.z;
      vec2 h=.5*(L-1.1*p)-n*1.55;                                     // half-way vector in the plane of the card
      float w=dot(h,along), path=abs(dot(h,across))*(1.35+1.9*tight);
      sum+=I*exp(-w*w/(rough*rough))*(rainbow((path-.38)/.36)+.62*rainbow((path*.5-.38)/.36)+.34*rainbow((path*.3333-.38)/.36));
    }
    return sum;
  }
  void main(){
    vec3 m=texture2D(map,v).rgb+texture2D(black,v).rgb; vec2 p=(v-.5)*vec2(1.,1.4);
    float gold=step(.1,k.w), ang=m.r*3.14159265*256./255.;
    float id=floor(m.b*255.+.5); vec2 lean=k.x<0.?vec2(m.b-.5,.5*sin(m.b*11.))*-k.x:(vec2(hash(id+1.),hash(id+77.))-.5)*k.x; // below zero: leans that blend, so long edges stay smooth
    vec2 n=tilt*vec2(.58,.52)+lean;                                   // which way this fleck faces
    float base=clamp(room(2.*n-p*.62),.12,1.5);                       // the room, mirrored in it
    vec3 c=metal*mix(vec3(1.),metal,k.w*.8)*mix(.50+.50*base,.30+.60*base,gold);
    for(int i=0;i<3;i++){ vec2 L= i==0?vec2(-.75,.95): i==1?vec2(.55,.62):vec2(.15,-.85); vec2 h=.5*(L-1.1*p)-n*1.55; c+=mix(metal,vec3(1.),.35)*(i==0?1.:i==1?.8:.6)*.42*exp(-dot(h,h)/.022); }
    vec3 holo=grooves(ang,m.g,n,p,k.z,vec3(1.,.8,.6))*step(.02,m.g)*k.y; holo=mix(holo,holo*metal*1.25,k.w);
    float e=clamp(max(holo.r,max(holo.g,holo.b)),0.,1.);
    c=c*mix(1.,mix(.80,.40,e),step(.35,m.g))+holo*.80;                // grooves are darker than bare metal until they catch a light
    /* The paper: thirteen dots on a circle, joined by counting in steps of 1, 2, 3, 4, 5 or 6. Same dots, different
       order. Each order has its grooves at its own angle, so tilting the card swaps one star for another. */
    vec2 d=p-vec2(0.,.0943); float r=length(d);
    if(gold>.5&&r<.366){
      float th=atan(d.x,d.y), q=.4833219, any=0., best=0.; vec3 lit=vec3(0.); vec2 tn=tilt*vec2(.58,.52)*1.55;
      vec2 h1=.5*(vec2(-.75,.95)-.2*p)-tn, h2=.5*(vec2(.55,.62)-.2*p)-tn;
      for(int i=1;i<7;i++){ float s=float(i), D=.3571*cos(3.14159265*s/13.), b=acos(clamp(D/max(r,.0001),-1.,1.)), t0=mod(s,2.)*.5*q;
        float x1=mod(th-t0-b+.5*q,q)-.5*q, x2=mod(th-t0+b+.5*q,q)-.5*q, e=min(abs(r*cos(b+x1)-D),abs(r*cos(x2-b)-D));
        float w=(5.6-.45*s)/700., ln=1.-smoothstep(w-px.x*.7,w+px.x*.7,e); any=max(any,ln);
        float a=s*.5235988-.145; vec2 al=vec2(cos(a),-sin(a)); float w1=dot(h1,al), w2=dot(h2,al), g1=exp(-w1*w1/.0115), g2=.7*exp(-w2*w2/.0115), on=ln*max(g1,g2);
        if(on>best){ best=on; lit=vec3(1.,.96,.78)*.66+.62*rainbow(fract(length(g1>g2?h1:h2)*1.9+.35)); } }
      c=mix(c*(1.-.10*any),lit,best); }
    c=c/(1.+.30*max(c-.75,0.));
    gl_FragColor=vec4(clamp(c,0.,1.),1.);
  }`;

  function create(px = 2) {
    const cv = document.createElement('canvas'); cv.className = 'foil-live'; cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    let pr; try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; } catch (e) { console.warn('foil:', e.message); return null; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), uT = U('tilt'), uP = U('px'), uM = U('metal'), uK = U('k'), uMap = U('map'), uBlack = U('black'), tex = {}; let kind = null, lost = false, unit = 0;
    const black = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, black); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    /* The map and a black dot trade places before every frame. The dot adds nothing. It makes WebKit look up both textures afresh:
       its Linux build now and then puts its own last frame where the map should be, and leaves it there. */
    const put = (u, uniform, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(uniform, u); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; cv.remove(); });
    function texture(name) {
      if (tex[name]) return tex[name];
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); maps[name](g);
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, stock[name].lean < 0 ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, stock[name].lean < 0 ? gl.LINEAR : gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      return tex[name] = t;
    }
    return {
      canvas: cv,
      get ok() { return !lost; },
      show(name, slot) {
        if (lost || !maps[name]) return false; kind = name;
        const w = Math.round(Math.min(W, Math.max(200, slot.clientWidth * Math.min(px, window.devicePixelRatio || 1) || W))); cv.width = w; cv.height = Math.round(w * 1.4);
        gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uP, 1 / cv.width, 1 / cv.height); texture(name);
        const s = stock[name]; gl.uniform3fv(uM, s.metal); gl.uniform4f(uK, s.lean, s.colour, s.rough, s.tint);
        this.draw(0, 0); if (cv.parentNode !== slot) slot.appendChild(cv); return true;
      },
      warm(name) { if (!lost && maps[name]) texture(name); },   // work a map out ahead of time
      hide() { kind = null; cv.remove(); },
      draw(x, y) { if (!kind || lost) return; unit ^= 1; put(unit, uMap, tex[kind]); put(1 - unit, uBlack, black); gl.uniform2f(uT, x, y); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    };
  }
  window.Foil = { create, maps, stock };
})();
