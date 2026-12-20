const STORAGE_KEY = "jamphy_sfx_enabled";
const EVENT_NAME = "jamphy-sfx-change";

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function isSoundEnabled() {
  if (typeof window === "undefined") return true;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === null ? true : val === "true";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { enabled } }));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function subscribeSoundPreference(callback) {
  if (typeof window === "undefined") return () => {};
  const onCustom = (e) => callback(Boolean(e?.detail?.enabled));
  const onStorage = (e) => {
    if (e.key === STORAGE_KEY) callback(e.newValue !== "false");
  };
  window.addEventListener(EVENT_NAME, onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT_NAME, onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

/**
 * Subtle, warm rising two-note harmonic chime for a correct answer.
 */
export function playCorrectSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [
      { freq: 587.33, start: 0, dur: 0.16, gain: 0.12 },     // D5
      { freq: 880.0, start: 0.085, dur: 0.24, gain: 0.14 },  // A5
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      g.gain.setValueAtTime(0.0001, now + n.start);
      g.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }
  } catch {
    // Never block UI if audio fails
  }
}

/**
 * Soft, understated descending muted tone for an incorrect answer.
 */
export function playWrongSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [
      { freq: 246.94, start: 0, dur: 0.13, gain: 0.11 },     // B3
      { freq: 196.0, start: 0.09, dur: 0.22, gain: 0.12 },   // G3
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(650, now + n.start);

      g.gain.setValueAtTime(0.0001, now + n.start);
      g.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }
  } catch {
    // Never block UI if audio fails
  }
}

/**
 * Soft single tick when unmuting so the user gets immediate confirmation.
 */
export function playToggleTick() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.07, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    // Ignore
  }
}

export function playAnswerSound(isCorrect) {
  if (!isSoundEnabled()) return;
  if (isCorrect) playCorrectSound();
  else playWrongSound();
}
