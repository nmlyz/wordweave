// Wordweave: tiny sounds from the Web Audio API — no audio files, so
// the game stays a handful of static files. Silent until the player
// interacts, and never required for play.
let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = 'sine', volume = 0.06) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ac.currentTime + start);
  gain.gain.linearRampToValueAtTime(volume, ac.currentTime + start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + length + 0.05);
}

/** A short rising arpeggio when a word lands. */
export function playPlace() {
  tone(523.25, 0, 0.12);
  tone(659.25, 0.06, 0.12);
  tone(783.99, 0.12, 0.18);
}

/** A low buzz when a word cannot be placed. */
export function playError() {
  tone(160, 0, 0.16, 'sawtooth', 0.04);
  tone(110, 0.08, 0.2, 'sawtooth', 0.04);
}

/** A tick in the last ten seconds. */
export function playTick() {
  tone(880, 0, 0.05, 'square', 0.025);
}

/** A little fanfare when the round ends. */
export function playEnd() {
  tone(523.25, 0, 0.15);
  tone(659.25, 0.12, 0.15);
  tone(783.99, 0.24, 0.15);
  tone(1046.5, 0.36, 0.3);
}
