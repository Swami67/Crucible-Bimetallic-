// js/player.js — Foundry worker character, physics, oxygen, and suit integrity

import {
  input,
  isMovingLeft,
  isMovingRight,
  isJumpPressed,
  isInteractPressed,
} from "./input.js";
import { sfx } from "./sfx.js";

const GRAVITY = 1450; // pixels per second^2
const MOVE_SPEED = 275; // pixels per second
const JUMP_SPEED = -595; // upward negative Y velocity (~122px max jump height)

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 28;
    this.h = 42;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 = right, -1 = left
    this.onGround = false;
    this.interactPulse = 0;

    // Suit integrity & underwater oxygen
    this.maxHp = 3;
    this.hp = 3;
    this.invulnTimer = 0;
    this.knockbackVx = 0;

    this.maxOxygen = 2.6;
    this.oxygen = this.maxOxygen;
    this.isSubmerged = false;
  }

  get centerX() {
    return this.x + this.w * 0.5;
  }

  get centerY() {
    return this.y + this.h * 0.5;
  }

  takeDamage(sourceCenterX) {
    if (this.invulnTimer > 0 || this.hp <= 0) return false;
    this.hp -= 1;
    this.invulnTimer = 1.1;
    const pushDir = this.centerX < sourceCenterX ? -1 : 1;
    this.knockbackVx = pushDir * 240;
    this.vy = -290;
    this.onGround = false;
    sfx.damage();
    return true;
  }

  update(dt, platforms, worldWidth, worldHeight, waterSystem) {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    // Water checks
    const feetInWater = waterSystem
      ? waterSystem.isPointSubmerged(this.y + this.h - 6)
      : false;
    this.isSubmerged = waterSystem
      ? waterSystem.isPointSubmerged(this.y + 14)
      : false;

    if (this.isSubmerged) {
      this.oxygen = Math.max(0, this.oxygen - dt);
    } else {
      this.oxygen = Math.min(this.maxOxygen, this.oxygen + dt * 2.2);
    }

    // 1. Horizontal input + decay knockback
    let moveDir = 0;
    if (isMovingLeft()) moveDir -= 1;
    if (isMovingRight()) moveDir += 1;

    const speedFactor = feetInWater ? 0.72 : 1.0;
    this.vx = moveDir * MOVE_SPEED * speedFactor + this.knockbackVx;
    this.knockbackVx *= Math.pow(0.01, dt);
    if (Math.abs(this.knockbackVx) < 4) this.knockbackVx = 0;

    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    // 2. Jump
    if (isJumpPressed() && this.onGround) {
      this.vy = feetInWater ? JUMP_SPEED * 0.88 : JUMP_SPEED;
      this.onGround = false;
      sfx.jump();
    }

    // 3. Apply gravity (slightly buoyant in deep water)
    const gravScale = feetInWater ? 0.75 : 1.0;
    this.vy = Math.min(this.vy + GRAVITY * gravScale * dt, 900);

    // 4. Separate-axis AABB collision resolution
    this.x += this.vx * dt;
    this.x = Math.max(0, Math.min(worldWidth - this.w, this.x));

    for (const p of platforms) {
      if (rectsOverlap(this, p)) {
        if (this.vx > 0) {
          this.x = p.x - this.w;
        } else if (this.vx < 0) {
          this.x = p.x + p.w;
        }
      }
    }

    this.y += this.vy * dt;
    this.onGround = false;

    for (const p of platforms) {
      if (rectsOverlap(this, p)) {
        if (this.vy > 0) {
          this.y = p.y - this.h;
          this.vy = 0;
          this.onGround = true;
        } else if (this.vy < 0) {
          this.y = p.y + p.h;
          this.vy = 0;
        }
      }
    }

    if (this.y + this.h > worldHeight) {
      this.y = worldHeight - this.h;
      this.vy = 0;
      this.onGround = true;
    }

    // 5. Interaction pulse
    if (isInteractPressed()) {
      this.interactPulse = 0.22;
    } else if (this.interactPulse > 0) {
      this.interactPulse = Math.max(0, this.interactPulse - dt);
    }
  }

  render(ctx) {
    // Blink during post-hit invulnerability
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0) {
      return;
    }

    // Visual interaction pulse ring
    if (this.interactPulse > 0) {
      const progress = 1 - this.interactPulse / 0.22;
      const radius = 26 + progress * 34;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 190, 90, ${1 - progress})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.centerX, this.centerY, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();

    // Heat-resistant foundry suit body
    ctx.fillStyle = "#d97b29";
    ctx.fillRect(this.x + 3, this.y + 14, this.w - 6, this.h - 20);

    // Boots
    ctx.fillStyle = "#2b2523";
    ctx.fillRect(this.x + 4, this.y + this.h - 8, 8, 8);
    ctx.fillRect(this.x + this.w - 12, this.y + this.h - 8, 8, 8);

    // Helmet
    ctx.fillStyle = "#f0b949";
    ctx.fillRect(this.x + 2, this.y, this.w - 4, 15);

    // Reflective visor
    ctx.fillStyle = "#6de2ff";
    const visorX = this.facing === 1 ? this.x + 12 : this.x + 4;
    ctx.fillRect(visorX, this.y + 5, 12, 6);

    // Insulated tongs aimed toward mouse cursor
    const angle = Math.atan2(input.mouse.y - this.centerY, input.mouse.x - this.centerX);
    ctx.translate(this.centerX, this.centerY + 2);
    ctx.rotate(angle);
    ctx.fillStyle = "#8a99a8";
    ctx.fillRect(8, -2, 16, 4);
    ctx.fillStyle = "#ff9c42";
    ctx.fillRect(22, -4, 4, 8);

    ctx.restore();

    // Underwater oxygen gauge above player when submerged or recovering
    if (this.oxygen < this.maxOxygen) {
      ctx.save();
      const bw = 36;
      const bh = 6;
      const bx = this.centerX - bw * 0.5;
      const by = this.y - 14;
      ctx.fillStyle = "rgba(10, 20, 32, 0.85)";
      ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      const ratio = this.oxygen / this.maxOxygen;
      ctx.fillStyle = ratio < 0.35 ? "#ff5c5c" : "#55d8ff";
      ctx.fillRect(bx, by, bw * ratio, bh);
      ctx.restore();
    }
  }
}
