import { midiToFrequency } from './theory';

class SaxAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.35;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Plays a warm reed/saxophone tone at the sounding concert MIDI pitch.
   */
  public playSaxNote(concertMidi: number, durationSec = 0.45): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const freq = midiToFrequency(concertMidi);

    // Sawtooth + Triangle blend mimics a conical single-reed harmonic spectrum
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now); // gentle 2nd harmonic warmth

    const osc1Gain = ctx.createGain();
    const osc2Gain = ctx.createGain();
    osc1Gain.gain.value = 0.72;
    osc2Gain.gain.value = 0.16;

    // Resonant low-pass filter shapes the brass/reed formants
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 2.2;
    const cutoff = Math.min(4200, Math.max(900, freq * 4.5));
    filter.frequency.setValueAtTime(cutoff * 0.55, now);
    filter.frequency.exponentialRampToValueAtTime(cutoff, now + 0.06);
    filter.frequency.exponentialRampToValueAtTime(cutoff * 0.78, now + durationSec);

    // Subtle breath/reed envelope
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.9, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.62, now + Math.min(0.18, durationSec * 0.5));
    env.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    // Subtle vibrato after attack
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.2;
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.004, now + 0.16);
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);

    osc1.connect(osc1Gain);
    osc2.connect(osc2Gain);
    osc1Gain.connect(filter);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    lfo.start(now);

    const stopTime = now + durationSec + 0.03;
    osc1.stop(stopTime);
    osc2.stop(stopTime);
    lfo.stop(stopTime);
  }

  public playMetronomeClick(accent = false): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1200 : 880, now);
    env.gain.setValueAtTime(0.25, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }
}

export const saxAudio = new SaxAudioEngine();
