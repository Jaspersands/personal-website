p = '/home/user/personal-website/options/cards/foil.js'; s = open(p).read()
i = s.index("  function shards(g, size, seed, d0, d1) {"); j = s.index("  /* what each foil is made of")
s = s[:i] + """  /* broken glass: every pixel takes the colour of its nearest seed. Flat arrays and no Math.hypot, so a phone does not notice. */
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

""" + s[j:]
open(p, 'w').write(s); print('ok')
