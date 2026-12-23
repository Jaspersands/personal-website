/* Bag 3: the surface code, distance 7. Tiles are the checks, yellow pegs are the qubits.
   The layout is the real one: data qubits on odd numbers from 1 to 13, checks on even numbers from 0 to 14. */
(function (root) {
  'use strict';
  const D = 7, N = 2 * D, { arc } = root.Parts;
  const checks = [];
  for (let y = 0; y <= N; y += 2) for (let x = 0; x <= N; x += 2) {
    const inX = x > 0 && x < N, inY = y > 0 && y < N, type = (x + y) / 2 % 2 ? 'X' : 'Z';
    if (inX && inY) checks.push({ x, y, type });
    else if (inX && !inY && type === 'Z') checks.push({ x, y, type });
    else if (inY && !inX && type === 'X') checks.push({ x, y, type });
  }
  const colour = { X: 'azure', Z: 'white' };

  /* the base, in four quarters with a scalloped rim */
  const lip = 0.42, R = 1.26, half = Math.sqrt(R * R - lip * lip), a0 = Math.asin(lip / R);
  function side(which) {                                // bumps along one side, as distances along it, in order
    return checks.filter(c => which === 't' ? c.y === 0 : which === 'b' ? c.y === N : which === 'l' ? c.x === 0 : c.x === N).map(c => which === 't' || which === 'b' ? c.x : c.y);
  }
  const bump = (cx, cz, from, to) => {                  // from and to in degrees, clockwise seen from above
    const g = root.Parts.nextGroup(), n = 16;
    return Array.from({ length: n + 1 }, (_, i) => { const t = (from + (to - from) * i / n) * Math.PI / 180; return [cx + R * Math.cos(t), cz + R * Math.sin(t), i < n ? g : 0]; });
  };
  function quarter(qx, qz) {                            // from the middle, out along z, round the corner, back along x
    const X = qx ? N - 1 : 1, Z = qz ? N - 1 : 1, sx = qx ? 1 : -1, sz = qz ? 1 : -1, k = a0 * 180 / Math.PI, p = [[7, 7, 0], [7, Z + sz * lip, 0]];
    side(qz ? 'b' : 't').filter(x => qx ? x > 7 : x < 7).sort((a, b) => sx * (a - b))
      .forEach(x => p.push(...(qz ? bump(x, Z, qx ? 180 - k : k, qx ? k : 180 - k) : bump(x, Z, qx ? 180 + k : -k, qx ? 360 - k : -180 + k))));
    p.push(...arc(X, Z, lip, ...(qx ? (qz ? [Math.PI / 2, 0] : [-Math.PI / 2, 0]) : (qz ? [Math.PI / 2, Math.PI] : [-Math.PI / 2, -Math.PI])), 6));
    side(qx ? 'r' : 'l').filter(z => qz ? z > 7 : z < 7).sort((a, b) => sz * (b - a))
      .forEach(z => p.push(...(qx ? bump(X, z, qz ? 90 - k : -90 + k, qz ? -90 + k : 90 - k) : bump(X, z, qz ? 90 + k : 270 - k, qz ? 270 - k : 90 + k))));
    p.push([X + sx * lip, 7, 0]);
    return p;
  }
  const base = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => ['outline', 'navy', 0, 0, 0, { pts: quarter(a, b), h: 2, fit: 0.3, kind: 'corner', key: ` code base ${a}${b}` }]);

  const tag = c => `check ${c.x} ${c.y}`;
  const tile = c => {
    const inside = c.x > 0 && c.x < N && c.y > 0 && c.y < N;
    if (inside) return ['check', colour[c.type], c.x - 1, 2, c.y - 1, { h: 1.4, tag: tag(c) }];
    if (c.y === N) return ['halfcheck', colour[c.type], c.x - 1, 2, N - 1, { h: 1.4, tag: tag(c) }];
    if (c.y === 0) return ['halfcheck', colour[c.type], c.x + 1, 2, 1, { h: 1.4, rot: [0, 180, 0], tag: tag(c) }];
    if (c.x === 0) return ['halfcheck', colour[c.type], 1, 2, c.y - 1, { h: 1.4, rot: [0, -90, 0], tag: tag(c) }];
    return ['halfcheck', colour[c.type], N - 1, 2, c.y + 1, { h: 1.4, rot: [0, 90, 0], tag: tag(c) }];
  };
  const lampAt = c => [c.x === 0 ? 0.52 : c.x === N ? N - 0.52 : c.x, c.y === 0 ? 0.52 : c.y === N ? N - 0.52 : c.y];
  const lamp = c => { const [x, z] = lampAt(c); return ['custom', 'lampoff', x, 3.4, z, { tag: 'lamp ' + c.x + ' ' + c.y, key: ' lamp', draw(m) { m.lathe([[0.3, 0], [0.3, 0.1], [0.24, 0.24], [0.1, 0.31], [0, 0.32]], { seg: 18, smooth: true }); } }]; };
  const peg = (c, r) => ['custom', 'yellow', 2 * c + 1, 2, 2 * r + 1, { tag: `qubit ${r * D + c}`, key: ' peg', draw(m) { m.lathe([[0, 0], [0.4, 0], [0.4, 1.0], [0, 1.0]], { seg: 22 }); m.lathe([[0.27, 1.0], [0.27, 1.2], [0, 1.2]], { seg: 18 }); } }];
  const row = r => Array.from({ length: D }, (_, c) => peg(c, r));
  const inner = c => c.x > 0 && c.x < N && c.y > 0 && c.y < N;

  const steps = [
    { say: 'The base. This is a distance-seven code, so it is seven studs by seven.', bricks: base },
    { say: 'White tiles. Each one checks the studs at its corners for one kind of mistake.', bricks: checks.filter(c => c.type === 'Z' && inner(c)).map(tile) },
    { say: 'Blue tiles check for the other kind.', bricks: checks.filter(c => c.type === 'X' && inner(c)).map(tile) },
    { say: 'Half tiles finish the edges.', bricks: checks.filter(c => !inner(c)).map(tile) },
    { say: 'A lamp on every tile. It lights when a check fails.', times: 48, bricks: checks.map(lamp) },
    { say: 'The qubits go on the corners.', bricks: [...row(0), ...row(1), ...row(2), ...row(3)] },
    { say: 'Forty-nine unreliable qubits, holding one reliable one.', bricks: [...row(4), ...row(5), ...row(6)] }
  ];
  (root.Models = root.Models || {}).code = { title: 'The surface code', view: { yaw: 24, pitch: 46 }, steps, checks, D };
})(typeof globalThis !== 'undefined' ? globalThis : this);
