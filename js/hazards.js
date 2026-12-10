// js/hazards.js — 10-second rising water cycle, lower control levers, and cooling slag crusts

function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Controls the 10-second rising water cycle in the smelting hall.
 * Every 10 seconds, the water advances to the next surge height, submerging lower control levers.
 */
export class WaterSystem {
  constructor({
    worldWidth,
    worldHeight,
    surgeInterval = 10.0,
    waterStages = [528, 452, 376, 296, 200],
  }) {
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.surgeInterval = surgeInterval;
    this.waterStages = waterStages;

    this.surgeIndex = 0;
    this.waterY = waterStages[0];
    this.targetY = waterStages[0];
    this.countdown = surgeInterval;
    this.wavePhase = 0;
    this.justSurged = false;
  }

  get maxSurgeIndex() {
    return this.waterStages.length - 1;
  }

  drainOneLevel() {
    if (this.surgeIndex > 0) {
      this.surgeIndex -= 1;
      this.targetY = this.waterStages[this.surgeIndex];
      this.countdown = this.surgeInterval;
      return true;
    }
    // Even at base level, pulling the drain buys a fresh 10s window
    this.countdown = this.surgeInterval;
    return true;
  }

  update(dt) {
    this.justSurged = false;
    this.wavePhase += dt * 3.2;

    if (this.surgeIndex < this.maxSurgeIndex) {
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this.surgeIndex += 1;
        this.targetY = this.waterStages[this.surgeIndex];
        this.countdown = this.surgeInterval;
        this.justSurged = true;
      }
    } else {
      this.countdown = 0;
    }

    // Smoothly animate water level rising/draining toward targetY
    this.waterY += (this.targetY - this.waterY) * Math.min(1, dt * 3.5);
  }

  isPointSubmerged(y) {
    return y >= this.waterY + 4;
  }

  render(ctx) {
    ctx.save();

    // Subtle next-surge watermark line so the player can see how high the next 10s surge will reach
    if (this.surgeIndex < this.maxSurgeIndex) {
      const nextY = this.waterStages[this.surgeIndex + 1];
      ctx.strokeStyle =
        this.countdown <= 3.0
          ? "rgba(255, 110, 90, 0.55)"
          : "rgba(95, 195, 255, 0.25)";
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, nextY);
      ctx.lineTo(this.worldWidth, nextY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle =
        this.countdown <= 3.0
          ? "rgba(255, 130, 110, 0.85)"
          : "rgba(130, 210, 255, 0.6)";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "right";
      ctx.fillText(
        `NEXT SURGE (${this.countdown.toFixed(1)}s)`,
        this.worldWidth - 14,
        nextY - 5
      );
    }

    // Translucent quench-water volume with animated surface wave
    ctx.beginPath();
    ctx.moveTo(0, this.worldHeight);
    ctx.lineTo(0, this.waterY);
    for (let x = 0; x <= this.worldWidth; x += 24) {
      const wave = Math.sin(x * 0.03 + this.wavePhase) * 3.5;
      ctx.lineTo(x, this.waterY + wave);
    }
    ctx.lineTo(this.worldWidth, this.worldHeight);
    ctx.closePath();

    const waterGrad = ctx.createLinearGradient(0, this.waterY, 0, this.worldHeight);
    waterGrad.addColorStop(0, "rgba(42, 148, 210, 0.48)");
    waterGrad.addColorStop(1, "rgba(12, 48, 84, 0.78)");
    ctx.fillStyle = waterGrad;
    ctx.fill();

    // Bright surface foam crest
    ctx.strokeStyle = "rgba(155, 232, 255, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= this.worldWidth; x += 24) {
      const wave = Math.sin(x * 0.03 + this.wavePhase) * 3.5;
      if (x === 0) ctx.moveTo(x, this.waterY + wave);
      else ctx.lineTo(x, this.waterY + wave);
    }
    ctx.stroke();

    ctx.restore();
  }
}
