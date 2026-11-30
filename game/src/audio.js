// Emberfall — audio.js
// Every sound is synthesised live with WebAudio. No audio files, no network.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  // Created lazily on the first user gesture so browsers allow audio.
  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.22;
    return this.muted;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, when = 0, lowpass = 1200) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  // A caught ember: a bright pluck that climbs in pitch with the combo.
  catch(combo) {
    const step = Math.min(combo, 12);
    const base = 520 * Math.pow(1.059463, step);
    this.tone(base, 0.12, 'sine', 0.5);
    this.tone(base * 1.5, 0.1, 'triangle', 0.25, 0.02);
  }

  // A golden ember: a quick three-note sparkle.
  golden() {
    this.tone(880, 0.1, 'sine', 0.45);
    this.tone(1174, 0.1, 'sine', 0.45, 0.06);
    this.tone(1568, 0.18, 'sine', 0.5, 0.12);
  }

  // A void shard hit: a dull thud plus grit.
  shard() {
    this.tone(140, 0.28, 'sawtooth', 0.5, 0, 55);
    this.noise(0.18, 0.35, 0, 700);
  }

  // An ember that hit the ground and went out.
  miss() {
    this.tone(320, 0.35, 'sine', 0.3, 0, 130);
  }

  // A new wave: a rising chime.
  wave() {
    this.tone(523, 0.14, 'triangle', 0.4);
    this.tone(659, 0.14, 'triangle', 0.4, 0.09);
    this.tone(784, 0.24, 'triangle', 0.45, 0.18);
  }

  // A power-up collected: a shimmering arpeggio.
  power() {
    this.tone(660, 0.09, 'sine', 0.4);
    this.tone(990, 0.09, 'sine', 0.4, 0.05);
    this.tone(1320, 0.16, 'sine', 0.4, 0.1);
  }

  // The keeper's shield breaking.
  shieldBreak() {
    this.noise(0.22, 0.4, 0, 2400);
    this.tone(980, 0.16, 'square', 0.2, 0, 420);
  }

  // Game over: a slow descending dirge.
  gameOver() {
    this.tone(392, 0.4, 'triangle', 0.4);
    this.tone(311, 0.4, 'triangle', 0.4, 0.32);
    this.tone(233, 0.7, 'triangle', 0.45, 0.64);
  }

  // Title screen blip when the game starts.
  start() {
    this.tone(440, 0.1, 'triangle', 0.4);
    this.tone(660, 0.16, 'triangle', 0.4, 0.08);
  }
}
