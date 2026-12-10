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

/**
 * A bimetallic thermal strip anchored next to a molten-slag stream.
 * - Press E (or Click) near the strip to bend it across the molten slag.
 * - While bent across an active stream, its temperature rises.
 * - When temperature is inside [minTemp, maxTemp], press E (or Click) to trip the circuit latch!
 * - If it overheats above maxTemp, press E (or Click) to pull it out and cool down.
 */
export class BimetallicMechanism {
  constructor({
    id,
    anchorX,
    anchorY,
    side = 1,          // 1 = strip extends right toward slag; -1 = extends left
    length = 86,
    minTemp = 400,
    maxTemp = 475,
    coolRate = 75,
    stream = null,
    label = "LATCH",
  }) {
    this.id = id;
    this.anchorX = anchorX;
    this.anchorY = anchorY;
    this.side = side;
    this.length = length;
    this.minTemp = minTemp;
    this.maxTemp = maxTemp;
    this.coolRate = coolRate;
    this.stream = stream;
    this.label = label;

    this.temp = AMBIENT_TEMP;
    this.bentIntoSlag = false;
    this.bendProgress = 0; // 0 = retracted/cooling, 1 = bent across molten slag
    this.tripped = false;
    this.isPlayerNear = false;
    this.flashTimer = 0;
  }

  get inThreshold() {
    return this.temp >= this.minTemp && this.temp <= this.maxTemp;
  }

  get isOverheated() {
    return this.temp > this.maxTemp;
  }

  canInteract(player, mouse) {
    if (this.tripped) return false;
    const nearPlayer = dist(player.centerX, player.centerY, this.anchorX, this.anchorY) <= 85;
    if (!nearPlayer) return false;

    // If interacting by mouse click, allow if mouse is reasonably close to the rig or player
    return true;
  }

  /**
   * Called when player presses E or clicks while near this mechanism.
   * Returns a string event ("tripped", "bent", "retracted") for feedback/HUD.
   */
  interact() {
    if (this.tripped) return null;

    // If currently inside the exact heat threshold window, trip the circuit latch!
    if (this.inThreshold) {
      this.tripped = true;
      this.bentIntoSlag = false;
      this.flashTimer = 0.5;
      return "tripped";
    }

    // Otherwise toggle whether the strip is bent across the molten slag stream
    this.bentIntoSlag = !this.bentIntoSlag;
    return this.bentIntoSlag ? "bent" : "retracted";
  }

  update(dt, player) {
    this.isPlayerNear =
      !this.tripped &&
      dist(player.centerX, player.centerY, this.anchorX, this.anchorY) <= 85;

    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }

    // Smoothly animate physical strip bending
    const targetBend = this.bentIntoSlag ? 1 : 0;
    this.bendProgress += (targetBend - this.bendProgress) * Math.min(1, dt * 10);

    // Thermal simulation: heats when bent across an active molten-slag stream, otherwise cools
    if (!this.tripped) {
      const streamActive = this.stream ? this.stream.active : false;
      if (this.bentIntoSlag && streamActive && this.bendProgress > 0.65) {
        this.temp = Math.min(MAX_TEMP, this.temp + this.stream.heatRate * dt);
      } else {
        this.temp = Math.max(AMBIENT_TEMP, this.temp - this.coolRate * dt);
      }
    }
  }

  render(ctx) {
    ctx.save();

    // 1. Anchor pedestal / circuit housing
    ctx.fillStyle = "#524640";
    ctx.fillRect(this.anchorX - 12, this.anchorY - 12, 24, 24);
    ctx.strokeStyle = "#8a776b";
    ctx.lineWidth = 2;
    ctx.strokeRect(this.anchorX - 12, this.anchorY - 12, 24, 24);

    // 2. Contact pin / Circuit Latch target above the strip
    const latchX = this.anchorX + this.side * (this.length * 0.72);
    const latchY = this.anchorY - 46;

    // Latch wire & housing
    ctx.strokeStyle = this.tripped ? "#46e88c" : "#6c5d54";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(latchX, latchY - 18);
    ctx.lineTo(latchX, latchY);
    ctx.stroke();

    // Latch indicator bulb
    ctx.beginPath();
    ctx.arc(latchX, latchY, 9, 0, Math.PI * 2);
    if (this.tripped) {
      ctx.fillStyle = "#46e88c";
    } else if (this.inThreshold) {
      ctx.fillStyle = "#ffe066";
    } else if (this.isOverheated) {
      ctx.fillStyle = "#ff4d4d";
    } else {
      ctx.fillStyle = "#332a26";
    }
    ctx.fill();
    ctx.strokeStyle = "#d9c6b4";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // 3. Bimetallic curved strip:
    //    Retracted angle points slightly down/away; Bent angle extends across the slag stream.
    //    Thermal expansion adds an upward curve toward the circuit latch!
    const thermalRatio = Math.min(1, Math.max(0, (this.temp - AMBIENT_TEMP) / (this.maxTemp - AMBIENT_TEMP)));
    const tipX =
      this.anchorX +
      this.side * (24 + this.bendProgress * (this.length - 24));
    const tipY =
      this.anchorY +
      (1 - this.bendProgress) * 32 -
      thermalRatio * 34;

    const ctrlX = (this.anchorX + tipX) * 0.5;
    const ctrlY = Math.min(this.anchorY, tipY) - 10 - thermalRatio * 18;

    // Strip color shifts from cool steel -> amber -> bright gold/red as it heats
    let stripColor = "#9aa7b2";
    if (this.tripped) {
      stripColor = "#46e88c";
    } else if (this.isOverheated) {
      stripColor = "#ff453a";
    } else if (this.inThreshold) {
      stripColor = "#ffd644";
    } else if (this.temp > 200) {
      stripColor = "#ff9642";
    }

    // Outer brass/steel bimetallic double-layer look
    ctx.strokeStyle = "#4a535c";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(this.anchorX, this.anchorY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = stripColor;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(this.anchorX, this.anchorY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // 4. Temperature gauge bar with exact threshold bracket
    const barW = 92;
    const barH = 10;
    const barX = this.anchorX - barW * 0.5;
    const barY = this.anchorY - 76;

    // Bar background
    ctx.fillStyle = "rgba(15, 12, 10, 0.88)";
    ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);

    // Target threshold window highlight (green zone)
    const minRatio = this.minTemp / MAX_TEMP;
    const maxRatio = this.maxTemp / MAX_TEMP;
    ctx.fillStyle = "rgba(70, 232, 140, 0.32)";
    ctx.fillRect(
      barX + minRatio * barW,
      barY,
      (maxRatio - minRatio) * barW,
      barH
    );

    // Current temperature fill
    const fillRatio = Math.min(1, this.temp / MAX_TEMP);
    ctx.fillStyle = this.tripped
      ? "#46e88c"
      : this.inThreshold
      ? "#57f287"
      : this.isOverheated
      ? "#ff4d4d"
      : "#ff9c42";
    ctx.fillRect(barX, barY + 2, fillRatio * barW, barH - 4);

    // Threshold bracket lines
    ctx.strokeStyle = "#57f287";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(
      barX + minRatio * barW,
      barY - 1,
      (maxRatio - minRatio) * barW,
      barH + 2
    );

    // Temperature & status text
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    if (this.tripped) {
      ctx.fillStyle = "#57f287";
      ctx.fillText(`${this.label}: TRIPPED`, this.anchorX, barY - 6);
    } else if (this.inThreshold) {
      ctx.fillStyle = "#ffe066";
      ctx.fillText(`${Math.round(this.temp)}°C [LATCH NOW!]`, this.anchorX, barY - 6);
    } else if (this.isOverheated) {
      ctx.fillStyle = "#ff5e5e";
      ctx.fillText(`${Math.round(this.temp)}°C OVERHEAT!`, this.anchorX, barY - 6);
    } else {
      ctx.fillStyle = "#e6d8ca";
      ctx.fillText(
        `${Math.round(this.temp)}°C (${this.minTemp}-${this.maxTemp}°)`,
        this.anchorX,
        barY - 6
      );
    }

    // 5. Contextual prompt when player is close enough to interact
    if (this.isPlayerNear) {
      ctx.font = "bold 11px 'Segoe UI', sans-serif";
      ctx.fillStyle = this.inThreshold ? "#57f287" : "#ffd27d";
      const prompt = this.inThreshold
        ? "[E / Click] SNAP LATCH!"
        : this.bentIntoSlag
        ? "[E / Click] Pull Out to Cool"
        : "[E / Click] Bend Into Slag";
      ctx.fillText(prompt, this.anchorX, this.anchorY + 34);
    }

    ctx.restore();
  }
}
