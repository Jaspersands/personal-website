/* chirp.js: what a pulse tube sounds like. A valve lets helium in and out a bit more than once a second,
   and the whole room goes chirp-chew, chirp-chew, over the hum of the compressor. All of it is made here from filtered noise. */
const BEAT = .714;
export class Chirp {
  constructor(ctx) {
    const c = this.c = ctx || new (window.AudioContext || window.webkitAudioContext)(), n = c.sampleRate * 2, b = this.hiss = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(c.destination);
    const hum = c.createGain(); hum.gain.value = .05; hum.connect(this.out); [[60, 1], [120, .55], [180, .22], [240, .1]].forEach(([f, g]) => { const o = c.createOscillator(), a = c.createGain(); o.frequency.value = f; a.gain.value = g; o.connect(a).connect(hum); o.start(); });
  }
  /* one breath of gas: noise through a narrow band that slides from one pitch to another */
  puff(t, from, to, long, loud, q) {
    const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.hiss; s.loop = true; f.type = f2.type = 'bandpass'; f.Q.value = q; f2.Q.value = q; const top = c.createGain(); top.gain.value = .35;
    for (const [x, k] of [[f, 1], [f2, 2.02]]) { x.frequency.setValueAtTime(from * k, t); x.frequency.exponentialRampToValueAtTime(to * k, t + long); }
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + .018); g.gain.exponentialRampToValueAtTime(loud * .5, t + long * .5); g.gain.exponentialRampToValueAtTime(.0001, t + long);
    s.connect(f).connect(g); s.connect(f2).connect(top).connect(g); g.connect(this.out); s.start(t, Math.random()); s.stop(t + long + .05);
  }
  beat(t) { this.puff(t, 1150, 2500, .15, 2.6, 20); this.puff(t + .02, 420, 560, .2, .9, 5); this.puff(t + BEAT * .47, 1650, 760, .24, 1.7, 14); }
  start() {
    const c = this.c; c.resume(); this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setTargetAtTime(.5, c.currentTime, .12); clearInterval(this.timer); let next = c.currentTime + .12;
    const fill = () => { while (next < c.currentTime + 1.2) { this.beat(next); next += BEAT; } }; fill(); this.timer = setInterval(fill, 400);
  }
  stop() { clearInterval(this.timer); const c = this.c; this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setTargetAtTime(0, c.currentTime, .06); setTimeout(() => { if (this.out.gain.value < .01) c.suspend(); }, 700); }
}
