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

/**
 * Lower control levers located in the lower foundry levels.
 * Rising water submerges them every 10 seconds, locking them until drained.
 * - kind: "slag_gate" toggles target molten stream(s) on/off
 * - kind: "drain" pumps the quench water down by one surge level
 */
export class ControlLever {
  constructor({
    id,
    x,
    y,
    kind = "slag_gate",
    label = "GATE LEVER",
    targetStreams = [],
    initialOn = false,
  }) {
    this.id = id;
    this.x = x;
    this.y = y; // Bottom base sits on platform surface
    this.kind = kind;
    this.label = label;
    this.targetStreams = targetStreams;
    this.isOn = initialOn;

    this.isSubmerged = false;
    this.isPlayerNear = false;
    this.cooldown = 0;
  }

  canInteract(player) {
    if (this.isSubmerged || this.cooldown > 0) return false;
    return dist(player.centerX, player.centerY, this.x, this.y - 18) <= 78;
  }

  interact(waterSystem) {
    if (this.isSubmerged || this.cooldown > 0) return null;

    if (this.kind === "slag_gate") {
      this.isOn = !this.isOn;
      for (const stream of this.targetStreams) {
        stream.active = this.isOn;
      }
      this.cooldown = 0.25;
      return this.isOn ? "gate_opened" : "gate_closed";
    }

    if (this.kind === "drain") {
      this.isOn = !this.isOn;
      this.cooldown = 1.6;
      waterSystem.drainOneLevel();
      return "drained";
    }

    return null;
  }

  update(dt, player, waterSystem) {
    if (this.cooldown > 0) {
      this.cooldown = Math.max(0, this.cooldown - dt);
    }

    // Submerged once water rises over the lever handle
    this.isSubmerged = waterSystem.isPointSubmerged(this.y - 18);
    this.isPlayerNear =
      !this.isSubmerged &&
      dist(player.centerX, player.centerY, this.x, this.y - 18) <= 78;
  }

  render(ctx) {
    ctx.save();

    // Pedestal base
    ctx.fillStyle = this.isSubmerged ? "#2c3d4d" : "#4e433c";
    ctx.fillRect(this.x - 16, this.y - 10, 32, 10);

    // Lever shaft angle
    const angle = this.isOn ? 0.55 : -0.55;
    const handleX = this.x + Math.sin(angle) * 28;
    const handleY = this.y - 10 - Math.cos(angle) * 28;

    ctx.strokeStyle = this.isSubmerged ? "#6888a6" : "#b8c2cc";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y - 8);
    ctx.lineTo(handleX, handleY);
    ctx.stroke();

    // Handle grip color by kind & state
    let gripColor = "#ff9c42";
    if (this.isSubmerged) {
      gripColor = "#4e7699";
    } else if (this.kind === "drain") {
      gripColor = this.cooldown > 0 ? "#4c7a99" : "#42d4ff";
    } else {
      gripColor = this.isOn ? "#57f287" : "#ff8c3a";
    }

    ctx.beginPath();
    ctx.arc(handleX, handleY, 7, 0, Math.PI * 2);
    ctx.fillStyle = gripColor;
    ctx.fill();
    ctx.strokeStyle = "#1d1815";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Label & status
    ctx.textAlign = "center";
    ctx.font = "bold 10px monospace";
    if (this.isSubmerged) {
      ctx.fillStyle = "#88d0ff";
      ctx.fillText(`${this.label} (SUBMERGED)`, this.x, this.y - 44);
    } else {
      ctx.fillStyle = this.kind === "drain" ? "#7be3ff" : this.isOn ? "#7bf7a4" : "#ffd28a";
      const stateTag =
        this.kind === "drain"
          ? this.cooldown > 0
            ? "PUMPING..."
            : "DRAIN PUMP"
          : this.isOn
          ? "FLOW ON"
          : "FLOW OFF";
      ctx.fillText(`${this.label}: ${stateTag}`, this.x, this.y - 44);
    }

    if (this.isPlayerNear && this.cooldown <= 0) {
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.fillStyle = "#ffe08a";
      ctx.fillText("[E / Click] Pull Lever", this.x, this.y - 58);
    }

    ctx.restore();
  }
}

/**
 * Cooling slag crusts that form on catwalks or cycle between molten warning and hardened sharp crust.
 * Touching an active hardened crust damages player suit integrity and knocks them back.
 */
export class SlagCrust {
  constructor({
    x,
    y, // y of platform top surface
    w = 56,
    h = 14,
    mode = "static", // "static" (always crust) or "cycling" (warms up -> hardens -> crumbles)
    cycleDuration = 7.0,
    phaseOffset = 0,
  }) {
    this.x = x;
    this.y = y - h;
    this.w = w;
    this.h = h;
    this.mode = mode;
    this.cycleDuration = cycleDuration;
    this.timer = phaseOffset;
    this.state = mode === "static" ? "crust" : "dormant"; // "dormant" | "warning" | "crust"
  }

  get isHazardous() {
    return this.state === "crust";
  }

  getHitbox() {
    return { x: this.x + 4, y: this.y + 2, w: this.w - 8, h: this.h - 2 };
  }

  update(dt) {
    if (this.mode === "static") {
      this.state = "crust";
      return;
    }

    this.timer = (this.timer + dt) % this.cycleDuration;
    const ratio = this.timer / this.cycleDuration;

    if (ratio < 0.35) {
      this.state = "dormant";
    } else if (ratio < 0.55) {
      this.state = "warning";
    } else {
      this.state = "crust";
    }
  }

  checkCollision(player) {
    if (!this.isHazardous) return false;
    return rectsOverlap(player, this.getHitbox());
  }

  render(ctx) {
    ctx.save();

    if (this.state === "dormant") {
      // Faint scorch mark on catwalk
      ctx.fillStyle = "rgba(80, 40, 20, 0.35)";
      ctx.fillRect(this.x, this.y + this.h - 3, this.w, 3);
      ctx.restore();
      return;
    }

    if (this.state === "warning") {
      // Glowing molten puddle cooling into crust (safe for a moment, visual telegraph)
      const pulse = 0.5 + 0.5 * Math.sin(this.timer * 18);
      ctx.fillStyle = `rgba(255, 120, 30, ${0.45 + pulse * 0.4})`;
      ctx.fillRect(this.x, this.y + this.h - 6, this.w, 6);

      ctx.font = "bold 9px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffb86c";
      ctx.fillText("COOLING...", this.x + this.w * 0.5, this.y - 2);
      ctx.restore();
      return;
    }

    // Active hardened jagged slag crust!
    ctx.fillStyle = "#2b211e";
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + this.h);
    const spikes = Math.max(4, Math.floor(this.w / 11));
    const step = this.w / spikes;
    for (let i = 0; i <= spikes; i++) {
      const px = this.x + i * step;
      const py = i % 2 === 0 ? this.y + 4 : this.y - 2;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(this.x + this.w, this.y + this.h);
    ctx.closePath();
    ctx.fill();

    // Glowing cooling ember cracks inside the crust
    ctx.strokeStyle = "#ff5b2e";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();
  }
}
