// audio.js — tiny WebAudio sound effects, synthesised live.
// No audio files: every blip is an oscillator with a soft envelope.

let context = null;
let enabled = true;

function ensureContext() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    context = new AC();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
}

export function isSoundEnabled() {
  return enabled;
}

// One enveloped tone; type "sine" | "triangle" | "square".
function tone(freq, startIn, duration, type = "sine", volume = 0.16, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx || !enabled) return;
  const t0 = ctx.currentTime + startIn;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// Bright two-note chime; pitch climbs with the combo streak.
export function playFound(combo = 1) {
  const step = Math.min(combo - 1, 7);
  const base = 659.25 * Math.pow(2, step / 12);
  tone(base, 0, 0.22, "sine", 0.18);
  tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
  tone(base * 2, 0.14, 0.34, "triangle", 0.1);
}

// Low buzz for a wrong tap.
export function playWrong() {
  tone(196, 0, 0.24, "square", 0.07, 147);
  tone(98, 0, 0.24, "triangle", 0.12, 73.5);
}

// Soft tick for UI buttons and the magnifier toggle.
export function playClick() {
  tone(880, 0, 0.07, "triangle", 0.08);
}

// Rising arpeggio when a hint is spent.
export function playHint() {
  tone(523.25, 0, 0.16, "sine", 0.12);
  tone(783.99, 0.09, 0.2, "sine", 0.12);
  tone(1046.5, 0.18, 0.26, "sine", 0.1);
}

// Little fanfare for finishing a scene.
export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((f, i) => tone(f, i * 0.13, 0.34, "triangle", 0.16));
  tone(1318.5, 0.82, 0.6, "sine", 0.14);
  tone(261.63, 0, 0.9, "sine", 0.07);
}
