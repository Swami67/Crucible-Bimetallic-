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

}
