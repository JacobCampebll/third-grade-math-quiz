// Quiet cues made in the browser. No audio files.
export const SOUND_PREF_KEY = "g3-sound-v1";

const NOTES = {
  tap: [{ f: 620, t: 0, d: 0.05, g: 0.03 }],
  right: [
    { f: 659, t: 0, d: 0.09, g: 0.04 },
    { f: 880, t: 0.08, d: 0.12, g: 0.035 },
  ],
  miss: [{ f: 196, t: 0, d: 0.11, g: 0.035 }],
  party: [
    { f: 523, t: 0, d: 0.11, g: 0.035 },
    { f: 659, t: 0.1, d: 0.11, g: 0.035 },
    { f: 784, t: 0.2, d: 0.13, g: 0.032 },
    { f: 1046, t: 0.32, d: 0.16, g: 0.028 },
  ],
};

let sharedCtx = null;

export function soundsEnabled(storage) {
  try {
    return storage?.getItem(SOUND_PREF_KEY) !== "off";
  } catch {
    return true;
  }
}

export function writeSoundPref(storage, on) {
  storage.setItem(SOUND_PREF_KEY, on ? "on" : "off");
}

export function playCue(kind, storage, scope = globalThis) {
  if (!soundsEnabled(storage)) return false;
  const AudioCtx = scope.AudioContext || scope.webkitAudioContext;
  if (typeof AudioCtx !== "function") return false;
  const notes = NOTES[kind] || NOTES.tap;
  try {
    if (!sharedCtx || sharedCtx.state === "closed") sharedCtx = new AudioCtx();
    const ctx = sharedCtx;
    if (ctx.state === "suspended" && typeof ctx.resume === "function") ctx.resume();
    const now = ctx.currentTime;
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.f, now + note.t);
      gain.gain.setValueAtTime(0.0001, now + note.t);
      gain.gain.exponentialRampToValueAtTime(note.g, now + note.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.t + note.d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.t);
      osc.stop(now + note.t + note.d + 0.02);
    }
    return true;
  } catch {
    return false;
  }
}
