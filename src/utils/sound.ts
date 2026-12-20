// Lightweight Web Audio API sound effects (no autoplay, no external audio files).
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export type SoundType =
  | 'tap'
  | 'jump'
  | 'coin'
  | 'match'
  | 'hit'
  | 'win'
  | 'lose'
  | 'switch'
  | 'unlock';

function playTone(
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors silently.
  }
}

export function playSfx(kind: SoundType, enabled: boolean): void {
  if (!enabled) return;
  switch (kind) {
    case 'tap':
      playTone(520, 620, 0.07, 'triangle', 0.08);
      break;
    case 'jump':
      playTone(260, 560, 0.14, 'sine', 0.1);
      break;
    case 'coin':
      playTone(660, 990, 0.12, 'triangle', 0.09);
      break;
    case 'match':
      playTone(523, 784, 0.12, 'sine', 0.09);
      playTone(784, 1046, 0.14, 'triangle', 0.08, 0.06);
      break;
    case 'hit':
      playTone(190, 75, 0.22, 'sawtooth', 0.09);
      break;
    case 'switch':
      playTone(380, 680, 0.1, 'square', 0.05);
      break;
    case 'unlock':
      playTone(440, 660, 0.12, 'triangle', 0.09);
      playTone(660, 880, 0.16, 'triangle', 0.09, 0.09);
      break;
    case 'win':
      playTone(523, 523, 0.12, 'triangle', 0.1, 0);
      playTone(659, 659, 0.12, 'triangle', 0.1, 0.1);
      playTone(784, 784, 0.12, 'triangle', 0.1, 0.2);
      playTone(1046, 1046, 0.28, 'triangle', 0.11, 0.3);
      break;
    case 'lose':
      playTone(350, 280, 0.16, 'sawtooth', 0.07, 0);
      playTone(260, 150, 0.28, 'sawtooth', 0.07, 0.14);
      break;
  }
}
