/**
 * Procedural WebAudio synthesizer for Misteri Surat Terakhir.
 * Produces offline UI clicks, footsteps, lock rattles, sliding wood, chimes, and paper rustles.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
  }

  /** Lazily initializes and resumes the AudioContext after a user gesture. */
  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
      this.noiseBuffer = this.buildNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Pre-computes a 1-second white noise buffer for mechanical and paper effects. */
  buildNoiseBuffer(ctx) {
    const length = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) {
      this.ensureContext();
      this.playClick();
    }
    return this.muted;
  }

  playTone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  playFilteredNoise(filterFreq, q, duration, gainPeak = 0.12, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.Q.setValueAtTime(q, t0);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 220, 0.065, 'triangle', 0.1);
  }

  playStep() {
    this.playTone(125, 62, 0.08, 'sine', 0.075);
    this.playFilteredNoise(280, 1.4, 0.045, 0.04);
  }

  playLockedDrawer() {
    this.playTone(230, 145, 0.07, 'square', 0.07, 0);
    this.playTone(205, 130, 0.08, 'square', 0.06, 0.09);
    this.playFilteredNoise(950, 3.0, 0.06, 0.05, 0.02);
  }

  playPaintingSlide() {
    this.playFilteredNoise(320, 1.8, 0.36, 0.14, 0);
    this.playTone(145, 92, 0.34, 'sawtooth', 0.045, 0.02);
  }

  playKeyFound() {
    this.playTone(784, 792, 0.22, 'sine', 0.11, 0.02);
    this.playTone(1046, 1054, 0.26, 'sine', 0.1, 0.11);
    this.playTone(1318, 1326, 0.34, 'triangle', 0.1, 0.2);
  }

  playDrawerOpen() {
    this.playTone(390, 260, 0.07, 'triangle', 0.1, 0);
    this.playFilteredNoise(420, 2.2, 0.28, 0.13, 0.05);
    this.playTone(180, 135, 0.22, 'sine', 0.07, 0.06);
  }

  playPaperRustle() {
    this.playFilteredNoise(2200, 1.2, 0.16, 0.12, 0);
    this.playFilteredNoise(2700, 1.5, 0.2, 0.1, 0.11);
  }

  playClockChime() {
    this.playTone(440, 436, 0.78, 'sine', 0.13, 0);
    this.playTone(659.25, 655, 0.62, 'sine', 0.06, 0.04);
    this.playTone(880, 875, 0.5, 'sine', 0.05, 0.01);
    this.playFilteredNoise(1800, 1.3, 0.14, 0.07, 0.24);
  }

  playHintPing() {
    this.playTone(660, 880, 0.14, 'sine', 0.07, 0);
  }

  playVictory() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq * 1.004, 0.75, 'triangle', 0.1, idx * 0.11);
    });
  }
}
