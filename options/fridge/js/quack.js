/* quack.js: a duck, made of one buzzing reed and two moving formants. */
let ctx = null;
export function quack() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  const t = ctx.currentTime + .01, reed = ctx.createOscillator(), out = ctx.createGain();
  reed.type = 'sawtooth';
  reed.frequency.setValueAtTime(230, t);
  reed.frequency.exponentialRampToValueAtTime(330, t + .05);
  reed.frequency.exponentialRampToValueAtTime(175, t + .24);
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(.13, t + .02);
  out.gain.setValueAtTime(.13, t + .1);
  out.gain.exponentialRampToValueAtTime(.001, t + .26);
  for (const [from, to, q] of [[850, 620, 7], [1650, 1150, 9]]) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + .24);
    reed.connect(f).connect(out);
  }
  out.connect(ctx.destination);
  reed.start(t);
  reed.stop(t + .3);
}
