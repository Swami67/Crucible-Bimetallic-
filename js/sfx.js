// js/sfx.js — Lightweight Web Audio API sound effects (no external files required)

let audioCtx = null;

function getAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({ freq = 440, endFreq = null, duration = 0.12, type = "triangle", gain = 0.12 }) {
  try {
    const ctx = getAudio();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch {
    // Ignore audio errors if browser blocks autoplay
  }
}

export const sfx = {
  jump() {
    playTone({ freq: 210, endFreq: 390, duration: 0.1, type: "sine", gain: 0.08 });
  },
  bend() {
    playTone({ freq: 180, endFreq: 260, duration: 0.12, type: "sawtooth", gain: 0.06 });
  },
  latchTripped() {
    playTone({ freq: 520, endFreq: 880, duration: 0.16, type: "triangle", gain: 0.14 });
    setTimeout(() => playTone({ freq: 880, endFreq: 1180, duration: 0.18, type: "sine", gain: 0.12 }), 70);
  },
};
