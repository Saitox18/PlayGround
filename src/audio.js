// ASHLINE — sonido procedural con WebAudio (sin archivos externos)
export class Sfx {
  constructor() { this.ctx = null; this.master = null; this.noiseBuf = null; this.muted = false; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = 0.33; this.master.connect(this.ctx.destination);
      const len = Math.floor(this.ctx.sampleRate * 1.0); this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ctx = null; }
  }
  get ok() { return !!(this.ctx && this.master && !this.muted); }
  noise(dur, vol, type = 'lowpass', freq = 1200, q = 0.8, delay = 0, freqEnd = null) {
    if (!this.ok) return; const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t); src.stop(t + dur + 0.03);
  }
  tone(type, f0, f1, dur, vol, delay = 0) {
    if (!this.ok) return; const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.03);
  }
  click() { this.tone('square', 520, 360, 0.05, 0.08); }
  shot(id) {
    if (id === 'shotgun') { this.noise(0.34, 0.75, 'lowpass', 1600, 0.7, 0, 180); this.tone('sawtooth', 120, 38, 0.24, 0.42); this.tone('square', 90, 42, 0.2, 0.2); }
    else if (id === 'pistol') { this.noise(0.2, 0.55, 'bandpass', 950, 0.8, 0, 300); this.tone('sawtooth', 210, 62, 0.16, 0.32); }
    else { this.noise(0.15, 0.45, 'bandpass', 1300, 0.7, 0, 420); this.tone('triangle', 170, 64, 0.12, 0.25); }
  }
  enemyShot(dist = 10) { const v = Math.max(0.05, 0.32 - dist * 0.01); this.noise(0.14, v, 'lowpass', 780, 0.8, 0, 180); this.tone('sawtooth', 110, 50, 0.12, v * 0.5); }
  empty() { this.tone('square', 280, 190, 0.05, 0.08); }
  reload() { this.noise(0.05, 0.3, 'highpass', 2200, 1); this.tone('square', 320, 220, 0.05, 0.08, 0.02); this.noise(0.06, 0.32, 'highpass', 1800, 1, 0.5); this.tone('square', 420, 300, 0.05, 0.1, 0.52); }
  hit(crit = false) { this.tone('triangle', crit ? 980 : 660, crit ? 720 : 500, 0.09, crit ? 0.24 : 0.16); if (crit) this.tone('square', 1320, 980, 0.08, 0.08, 0.03); }
  kill() { this.tone('triangle', 300, 520, 0.12, 0.2); this.tone('triangle', 520, 760, 0.14, 0.18, 0.09); this.noise(0.2, 0.2, 'lowpass', 600, 0.6, 0, 150); }
  hurt() { this.noise(0.16, 0.34, 'lowpass', 480, 0.8, 0, 120); this.tone('sawtooth', 160, 80, 0.15, 0.18); }
  pickup() { this.tone('sine', 620, 880, 0.09, 0.18); this.tone('sine', 880, 1180, 0.12, 0.15, 0.07); }
  build() { this.noise(0.09, 0.35, 'lowpass', 520, 0.8, 0, 140); this.tone('triangle', 150, 72, 0.15, 0.3); this.tone('square', 260, 190, 0.06, 0.08, 0.06); }
  talk() { this.tone('triangle', 400 + Math.random() * 60, 520 + Math.random() * 60, 0.06, 0.1); }
  blip() { this.tone('square', 700, 700, 0.035, 0.05); this.tone('square', 900, 900, 0.035, 0.05, 0.06); }
  quest() { this.tone('triangle', 330, 330, 0.16, 0.15); this.tone('triangle', 440, 440, 0.16, 0.15, 0.14); this.tone('triangle', 660, 660, 0.32, 0.18, 0.28); }
  step(sprint = false) { this.noise(0.055, sprint ? 0.1 : 0.07, 'lowpass', 420 + Math.random() * 160, 0.7, 0, 150); }
}
