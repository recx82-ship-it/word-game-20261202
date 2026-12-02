// Small synthesised sounds (WebAudio, no audio files): a chime for a forge,
// a low buzz for a miss, a click for a tile. Silent until the player first
// interacts, since a browser will not start audio before a gesture.

let context = null;
let muted = false;

function ensureContext() {
  if (context === null) {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

function tone(frequency, startAt, length, type, volume) {
  const audio = ensureContext();
  if (audio === null || muted) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, audio.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(volume, audio.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + startAt + length);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(audio.currentTime + startAt);
  oscillator.stop(audio.currentTime + startAt + length + 0.05);
}

export const sfx = {
  unlock() {
    ensureContext();
  },
  click() {
    tone(660, 0, 0.07, 'triangle', 0.12);
  },
  forge() {
    tone(523.25, 0, 0.16, 'sine', 0.2);
    tone(659.25, 0.08, 0.16, 'sine', 0.2);
    tone(783.99, 0.16, 0.28, 'sine', 0.22);
  },
  chain() {
    tone(523.25, 0, 0.14, 'sine', 0.2);
    tone(659.25, 0.07, 0.14, 'sine', 0.2);
    tone(783.99, 0.14, 0.14, 'sine', 0.2);
    tone(1046.5, 0.21, 0.3, 'sine', 0.22);
  },
  miss() {
    tone(180, 0, 0.18, 'sawtooth', 0.08);
    tone(140, 0.1, 0.22, 'sawtooth', 0.08);
  },
  round() {
    tone(392, 0, 0.15, 'triangle', 0.18);
    tone(523.25, 0.12, 0.15, 'triangle', 0.18);
    tone(659.25, 0.24, 0.3, 'triangle', 0.2);
  },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  get muted() {
    return muted;
  },
};
