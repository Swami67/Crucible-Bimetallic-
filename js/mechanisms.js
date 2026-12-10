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

  render(ctx) {
    ctx.save();

    // Nozzle housing at top of stream
    ctx.fillStyle = "#4d3c34";
    ctx.fillRect(this.x - 6, this.y - 10, this.w + 12, 12);

    if (!this.active) {
      // Closed gate indicator
      ctx.fillStyle = "#2b2421";
      ctx.fillRect(this.x + 2, this.y - 6, this.w - 4, 6);
      ctx.fillStyle = "rgba(255, 160, 100, 0.55)";
      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText("NO FLOW", this.x + this.w * 0.5, this.y + 18);
      ctx.restore();
      return;
    }

    // Outer thermal glow
    const glow = ctx.createLinearGradient(this.x - 18, 0, this.x + this.w + 18, 0);
    glow.addColorStop(0, "rgba(255, 90, 20, 0)");
    glow.addColorStop(0.5, "rgba(255, 110, 30, 0.35)");
    glow.addColorStop(1, "rgba(255, 90, 20, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(this.x - 18, this.y, this.w + 36, this.h);

    // Core molten stream
    ctx.fillStyle = "#ff6a1a";
    ctx.fillRect(this.x, this.y, this.w, this.h);

    // Bright hot center ribbon with subtle animated ripple
    const shimmer = Math.sin(this.flowPhase) * 2;
    ctx.fillStyle = "#ffd36e";
    ctx.fillRect(this.x + 5 + shimmer * 0.4, this.y, this.w - 10, this.h);

    ctx.restore();
  }
}
