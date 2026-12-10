// js/mechanisms.js — Molten-slag heat streams, bimetallic strips, and circuit latches

const AMBIENT_TEMP = 80; // °C when away from molten slag
const MAX_TEMP = 650;    // °C upper clamp

function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

/**
 * A vertical molten-slag stream that heats any bimetallic strip bent across it.
 * In Step 4, control levers will be able to open/close slag gates to toggle `active`.
 */
export class MoltenStream {
  constructor({ id, x, y, w = 24, h = 150, heatRate = 135, active = true }) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.heatRate = heatRate;
    this.active = active;
    this.flowPhase = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.flowPhase += dt * 6;
  }

}
