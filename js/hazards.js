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

}
