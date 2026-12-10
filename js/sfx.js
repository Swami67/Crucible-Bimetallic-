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
  leverPull() {
    playTone({ freq: 140, endFreq: 95, duration: 0.14, type: "square", gain: 0.09 });
  },
  drain() {
    playTone({ freq: 340, endFreq: 120, duration: 0.35, type: "sine", gain: 0.12 });
  },
  waterSurge() {
    playTone({ freq: 150, endFreq: 280, duration: 0.25, type: "sawtooth", gain: 0.09 });
  },
  damage() {
    playTone({ freq: 160, endFreq: 55, duration: 0.22, type: "sawtooth", gain: 0.15 });
  },
  stageClear() {
    playTone({ freq: 440, duration: 0.12, type: "triangle", gain: 0.12 });
    setTimeout(() => playTone({ freq: 554, duration: 0.12, type: "triangle", gain: 0.12 }), 110);
    setTimeout(() => playTone({ freq: 659, duration: 0.28, type: "triangle", gain: 0.14 }), 220);
  },
  gameOver() {
    playTone({ freq: 260, endFreq: 110, duration: 0.4, type: "sawtooth", gain: 0.13 });
  },
};
