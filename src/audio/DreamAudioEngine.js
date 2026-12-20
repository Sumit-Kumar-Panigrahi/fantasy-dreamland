import { checkMediaAvailable } from '../utils/mediaAvailability';

/**
 * DreamAudioEngine — Procedural Web Audio API soundscape + optional local ambient track +
 * Birthday Melody player. Starts strictly muted until explicit user interaction and cleans up
 * timers/oscillators cleanly to prevent duplicate playback or background leaks.
 */
class DreamAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.windGain = null;
    this.waterGain = null;
    this.htmlAudio = null;
    this.isMuted = true;
    this.initialized = false;
    this.padTimer = null;
    this.melodyTimers = [];
    this.melodyNodes = [];
    this.isMelodyPlaying = false;
    this.visibilityBound = false;
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
  }

  _onVisibilityChange() {
    if (!this.ctx) return;
    if (document.hidden) {
      this.ctx.suspend().catch(() => {});
      if (this.htmlAudio && !this.htmlAudio.paused) this.htmlAudio.pause();
    } else if (!this.isMuted) {
      this.ctx.resume().catch(() => {});
      if (this.htmlAudio) this.htmlAudio.play().catch(() => {});
    }
  }

  init(ambientSrc) {
    if (typeof window === 'undefined') return;

    if (!this.initialized) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);

      this._buildAmbientPad();
      this._buildNatureLayers();
      this.initialized = true;

      if (!this.visibilityBound) {
        document.addEventListener('visibilitychange', this._onVisibilityChange);
        this.visibilityBound = true;
      }
    }

    // Optional local ambient track: only attach Audio element if media actually exists
    if (ambientSrc && !this.htmlAudio) {
      checkMediaAvailable(ambientSrc, 'audio/').then((available) => {
        if (!available || !this.initialized || this.htmlAudio) return;
        try {
          const audio = new Audio(ambientSrc);
          audio.loop = true;
          audio.volume = 0.35;
          audio.addEventListener('error', () => {
            this.htmlAudio = null;
          });
          this.htmlAudio = audio;
          if (!this.isMuted && !document.hidden) {
            audio.play().catch(() => {});
          }
        } catch {
          this.htmlAudio = null;
        }
      });
    }
  }

  _buildAmbientPad() {
    if (!this.ctx || !this.masterGain) return;
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.16;
    this.ambientGain.connect(this.masterGain);

    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ];
    let chordIdx = 0;

    const playChord = () => {
      if (!this.ctx || this.isMuted || this.ctx.state !== 'running' || document.hidden) return;
      if (this.htmlAudio && !this.htmlAudio.paused && this.htmlAudio.readyState >= 2) return;

      const now = this.ctx.currentTime;
      const notes = chords[chordIdx % chords.length];
      chordIdx += 1;

      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const env = this.ctx.createGain();

        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(950, now);

        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.045, now + 1.8);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 6.4);

        osc.connect(filter);
        filter.connect(env);
        env.connect(this.ambientGain);

        osc.start(now);
        osc.stop(now + 6.6);
      });
    };

    this.padTimer = setInterval(playChord, 5200);
  }

  _buildNatureLayers() {
    if (!this.ctx || !this.masterGain) return;
    const length = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2) * 0.14;
    }

    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = buffer;
    windSrc.loop = true;
    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 340;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.05;
    windSrc.connect(windFilter);
    windFilter.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    windSrc.start();

    const waterSrc = this.ctx.createBufferSource();
    waterSrc.buffer = buffer;
    waterSrc.loop = true;
    const waterFilter = this.ctx.createBiquadFilter();
    waterFilter.type = 'bandpass';
    waterFilter.frequency.value = 780;
    waterFilter.Q.value = 0.9;
    this.waterGain = this.ctx.createGain();
    this.waterGain.gain.value = 0.015;
    waterSrc.connect(waterFilter);
    waterFilter.connect(this.waterGain);
    this.waterGain.connect(this.masterGain);
    waterSrc.start();
  }

  async setMuted(muted, ambientSrc) {
    this.init(ambientSrc);
    this.isMuted = muted;
    if (muted) {
      this.stopBirthdayMelody();
    }

    if (!this.ctx || !this.masterGain) return;
    if (!muted && this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.85, now + 0.45);

    if (this.htmlAudio) {
      if (muted) {
        this.htmlAudio.pause();
      } else {
        this.htmlAudio.play().catch(() => {});
      }
    }
  }

  updateEnvironmentMix(progress) {
    if (!Number.isFinite(progress)) return;
    if (!this.ctx || !this.waterGain || !this.windGain || this.isMuted) return;
    const now = this.ctx.currentTime;
    const nearWater =
      (progress > 0.13 && progress < 0.35) || (progress > 0.37 && progress < 0.56) ? 0.055 : 0.012;
    const windLevel = progress > 0.34 && progress < 0.63 ? 0.08 : 0.038;

    this.waterGain.gain.setTargetAtTime(nearWater, now, 0.6);
    this.windGain.gain.setTargetAtTime(windLevel, now, 0.6);
  }

  _playChime(freqs, duration = 1.6, baseGain = 0.06, stagger = 0.09) {
    if (!this.ctx || !this.masterGain || this.isMuted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    freqs.forEach((f, idx) => {
      const start = now + idx * stagger;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(baseGain, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  }

  stopBirthdayMelody() {
    this.melodyTimers.forEach(clearTimeout);
    this.melodyTimers = [];
    this.melodyNodes.forEach(({ osc, gain }) => {
      try {
        gain.gain.cancelScheduledValues(0);
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    this.melodyNodes = [];
    this.isMelodyPlaying = false;
  }

  /**
   * Plays the warm music-box Happy Birthday melody via Web Audio API.
   * Requires explicit user click, unmutes cleanly when triggered manually,
   * and prevents overlapping/duplicate playback via stopBirthdayMelody().
   */
  async playBirthdayMelody({ onLineChange, onComplete, ambientSrc } = {}) {
    this.stopBirthdayMelody();
    await this.setMuted(false, ambientSrc);
    if (!this.ctx || !this.masterGain) return;

    this.isMelodyPlaying = true;
    const phrases = [
      {
        lineIdx: 0,
        notes: [
          [392.0, 0.34],
          [392.0, 0.34],
          [440.0, 0.62],
          [392.0, 0.62],
          [523.25, 0.62],
          [493.88, 1.05],
        ],
      },
      {
        lineIdx: 1,
        notes: [
          [392.0, 0.34],
          [392.0, 0.34],
          [440.0, 0.62],
          [392.0, 0.62],
          [587.33, 0.62],
          [523.25, 1.05],
        ],
      },
      {
        lineIdx: 2,
        notes: [
          [392.0, 0.34],
          [392.0, 0.34],
          [783.99, 0.62],
          [659.25, 0.62],
          [523.25, 0.62],
          [493.88, 0.62],
          [440.0, 1.1],
        ],
      },
      {
        lineIdx: 3,
        notes: [
          [698.46, 0.34],
          [698.46, 0.34],
          [659.25, 0.62],
          [523.25, 0.62],
          [587.33, 0.62],
          [523.25, 1.2],
        ],
      },
    ];

    const startBase = this.ctx.currentTime + 0.08;
    let offset = 0;

    phrases.forEach((phrase) => {
      const phraseStartMs = offset * 1000;
      this.melodyTimers.push(
        setTimeout(() => {
          onLineChange?.(phrase.lineIdx);
        }, phraseStartMs)
      );

      phrase.notes.forEach(([freq, dur]) => {
        const t = startBase + offset;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const overGain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        overtone.type = 'triangle';
        overtone.frequency.setValueAtTime(freq * 2, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.11, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.92);

        overGain.gain.setValueAtTime(0.0001, t);
        overGain.gain.linearRampToValueAtTime(0.025, t + 0.02);
        overGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.7);

        osc.connect(gain);
        overtone.connect(overGain);
        gain.connect(this.masterGain);
        overGain.connect(this.masterGain);

        osc.start(t);
        overtone.start(t);
        osc.stop(t + dur + 0.04);
        overtone.stop(t + dur + 0.04);

        this.melodyNodes.push({ osc, gain }, { osc: overtone, gain: overGain });
        offset += dur;
      });
      offset += 0.14;
    });

    this.melodyTimers.push(
      setTimeout(() => {
        this.isMelodyPlaying = false;
        this.melodyNodes = [];
        onComplete?.();
      }, offset * 1000 + 80)
    );
  }

  playPortalOpen() {
    this._playChime([392.0, 493.88, 587.33, 783.99, 987.77], 2.4, 0.075, 0.1);
  }

  playBlessingChime() {
    this._playChime([523.25, 659.25, 783.99], 2.2, 0.045, 0.16);
  }

  playBirthdayCelebration() {
    this._playChime([523.25, 659.25, 783.99, 1046.5, 1318.5], 1.9, 0.07, 0.075);
  }

  playLetterOpen() {
    this._playChime([440.0, 554.37, 659.25, 880.0], 1.6, 0.05, 0.11);
  }

  playFireworkPop() {
    if (!this.ctx || !this.masterGain || this.isMuted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.18);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.22);

    this._playChime([880 + Math.random() * 440, 1174 + Math.random() * 320], 0.9, 0.028, 0.04);
  }

  dispose() {
    this.stopBirthdayMelody();
    if (this.padTimer) clearInterval(this.padTimer);
    if (this.visibilityBound && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this._onVisibilityChange);
      this.visibilityBound = false;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.initialized = false;
  }
}

export const dreamAudio = new DreamAudioEngine();
