/* Off until somebody turns it on in the route map. Freewheel clicks, a bell, a bite. All made here, no files. */
'use strict';
(function (R) {
  let ac = null, out = null, on = false, last = 0;
  function start() { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); }
  function tone(f, t0, len, vol, type = 'sine') { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(0, t0); a.gain.linearRampToValueAtTime(vol, t0 + 0.004); a.gain.exponentialRampToValueAtTime(0.0004, t0 + len); o.connect(a); a.connect(out); o.start(t0); o.stop(t0 + len + 0.02); }
  let hiss = null;
  function puff(t0, len, vol, freq, q) {
    if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; a.gain.setValueAtTime(vol, t0); a.gain.exponentialRampToValueAtTime(0.0004, t0 + len); s.connect(f); f.connect(a); a.connect(out); s.start(t0, Math.random() * 0.2, len + 0.02);
  }
  R.sound = {
    get on() { return on; },
    toggle() { try { if (!ac) start(); on = !on; if (on) { ac.resume(); R.sound.bell(); } else ac.suspend(); } catch (e) { on = false; } return on; },
    bell() { if (!on) return; const t = ac.currentTime; for (const k of [0, 0.13]) { tone(2350, t + k, 0.9, 0.16); tone(3920, t + k, 0.5, 0.07); tone(6240, t + k, 0.25, 0.03); } },
    bite() { if (!on) return; const t = ac.currentTime; puff(t, 0.05, 0.5, 1500, 0.8); puff(t + 0.09, 0.05, 0.35, 1100, 0.8); puff(t + 0.2, 0.04, 0.22, 1300, 0.8); },
    /* n clicks happened since the last frame */
    ticks(n) { if (!on || !n) return; const t = ac.currentTime; for (let i = 0; i < Math.min(n, 4); i++) { const at = Math.max(t, last + 0.011); puff(at, 0.012, 0.16, 5200, 3); last = at; } },
  };
})(window.R);
