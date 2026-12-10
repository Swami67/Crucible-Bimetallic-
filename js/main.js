// js/main.js — Full game state machine, level runner, and 60 FPS loop

import { initInput, input, isInteractPressed, clearFrameInputs } from "./input.js";
import { STAGE_DEFS, createStageInstance } from "./levels.js";
import { renderHUD, renderOverlay } from "./ui.js";
import { sfx } from "./sfx.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const restartBtn = document.getElementById("restartBtn");

export const GAME_WIDTH = canvas.width;
export const GAME_HEIGHT = canvas.height;

const gameState = {
  mode: "title", // "title" | "playing" | "stage_clear" | "win" | "lose"
  stageIndex: 0,
  stage: null,
  stageTime: 0,
  totalTime: 0,
  elapsedTime: 0,
  emberPulse: 0,
  bannerText: "",
  loseReason: "",
};

let lastTimestamp = 0;
const particles = [];

function spawnParticles(x, y, color, count = 14, speed = 130) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const mag = speed * (0.4 + Math.random() * 0.7);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * mag,
      vy: Math.sin(angle) * mag - 35,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      color,
      size: 2 + Math.random() * 2.5,
    });
  }
}

initInput(canvas);

function loadStage(index) {
  gameState.stageIndex = index;
  gameState.stage = createStageInstance(index, GAME_WIDTH, GAME_HEIGHT);
  gameState.stageTime = 0;
  gameState.loseReason = "";
  gameState.bannerText = gameState.stage.def.hint;
}

function restartCurrentOrFull() {
  if (gameState.mode === "win") {
    gameState.totalTime = 0;
    particles.length = 0;
  loadStage(0);
  } else {
    loadStage(gameState.stageIndex);
  }
  gameState.mode = "playing";
}

restartBtn.addEventListener("click", () => {
  restartCurrentOrFull();
  canvas.focus?.();
});

// Initialize Stage 1 in the background behind the Title overlay
loadStage(0);

function handleInteraction() {
  const { player, mechanisms, levers, water } = gameState.stage;
  const refX = input.mouse.justClicked ? input.mouse.x : player.centerX;
  const refY = input.mouse.justClicked ? input.mouse.y : player.centerY;

  const candidates = [];

  for (const mech of mechanisms) {
    if (mech.canInteract(player, input.mouse)) {
      candidates.push({
        kind: "mech",
        item: mech,
        d: Math.hypot(mech.anchorX - refX, mech.anchorY - refY),
      });
    }
  }

  for (const lever of levers) {
    if (lever.canInteract(player)) {
      candidates.push({
        kind: "lever",
        item: lever,
        d: Math.hypot(lever.x - refX, lever.y - 18 - refY),
      });
    }
  }

  if (candidates.length === 0) return;

  candidates.sort((a, b) => a.d - b.d);
  const chosen = candidates[0];

  if (chosen.kind === "mech") {
    const mech = chosen.item;
    const res = mech.interact();
    if (res === "tripped") {
      gameState.bannerText = `${mech.label} TRIPPED at ${Math.round(mech.temp)}°C!`;
      sfx.latchTripped();
      spawnParticles(mech.anchorX + mech.side * 55, mech.anchorY - 36, '#57f287', 18, 160);
    } else if (res === "bent") {
      gameState.bannerText = `${mech.label} bent across molten slag — watch heat threshold!`;
      sfx.bend();
    } else if (res === "retracted") {
      gameState.bannerText = `${mech.label} pulled out to cool down.`;
      sfx.bend();
    }
  } else {
    const lever = chosen.item;
    const res = lever.interact(water);
    if (res === "gate_opened") {
      gameState.bannerText = `${lever.label} OPENED — molten slag flowing!`;
      sfx.leverPull();
    } else if (res === "gate_closed") {
      gameState.bannerText = `${lever.label} CLOSED — slag flow stopped.`;
      sfx.leverPull();
    } else if (res === "drained") {
      gameState.bannerText = "DRAIN VALVE PULLED — quench water pumped down!";
      sfx.drain();
      spawnParticles(lever.x, lever.y - 20, '#55d8ff', 16, 140);
    }
  }
}

function update(dt) {
  gameState.elapsedTime += dt;
  gameState.emberPulse = (Math.sin(gameState.elapsedTime * 3) + 1) * 0.5;

  // Instant restart key works anytime outside title screen
  if (input.justPressed.has("KeyR") && gameState.mode !== "title") {
    restartCurrentOrFull();
    clearFrameInputs();
    return;
  }

  // Handle menu / transition screens
  if (gameState.mode === "title") {
    if (
      input.justPressed.has("Space") ||
      input.justPressed.has("Enter") ||
      input.mouse.justClicked
    ) {
      gameState.totalTime = 0;
      loadStage(0);
      gameState.mode = "playing";
    }
    clearFrameInputs();
    return;
  }

  if (gameState.mode === "stage_clear") {
    if (
      input.justPressed.has("Space") ||
      input.justPressed.has("Enter") ||
      input.mouse.justClicked
    ) {
      loadStage(1);
      gameState.mode = "playing";
    }
    clearFrameInputs();
    return;
  }

  if (gameState.mode === "win") {
    if (
      input.justPressed.has("Space") ||
      input.justPressed.has("Enter") ||
      input.mouse.justClicked
    ) {
      gameState.totalTime = 0;
      loadStage(0);
      gameState.mode = "playing";
    }
    clearFrameInputs();
    return;
  }

  if (gameState.mode === "lose") {
    if (input.mouse.justClicked || input.justPressed.has("Space") || input.justPressed.has("Enter")) {
      loadStage(gameState.stageIndex);
      gameState.mode = "playing";
    }
    clearFrameInputs();
    return;
  }

  // Active gameplay update
  const { platforms, player, streams, mechanisms, levers, crusts, water } = gameState.stage;
  gameState.stageTime += dt;
  gameState.totalTime += dt;

  water.update(dt);
  if (water.justSurged) {
    gameState.bannerText = `WATER SURGE ${water.surgeIndex}/${water.maxSurgeIndex}! Lower levers submerging!`;
    sfx.waterSurge();
  }

  player.update(dt, platforms, GAME_WIDTH, GAME_HEIGHT, water);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (const stream of streams) {
    stream.update(dt);
  }
  for (const mech of mechanisms) {
    mech.update(dt, player);
  }
  for (const lever of levers) {
    lever.update(dt, player, water);
  }
  for (const crust of crusts) {
    crust.update(dt);
    if (crust.checkCollision(player)) {
      const hit = player.takeDamage(crust.x + crust.w * 0.5);
      if (hit) {
        gameState.bannerText = "OUCH! Avoid hardened cooling slag crusts!";
      }
    }
  }

  if (isInteractPressed()) {
    handleInteraction();
  }

  // Check Lose Conditions
  if (player.hp <= 0) {
    gameState.mode = "lose";
    gameState.loseReason = "Thermal suit ruptured on hardened cooling slag crusts!";
    sfx.gameOver();
  } else if (player.oxygen <= 0) {
    gameState.mode = "lose";
    gameState.loseReason = "Drowned in rising quench water!";
    sfx.gameOver();
  } else if (mechanisms.every((m) => m.tripped)) {
    // Check Stage Clear / Win Condition
    sfx.stageClear();
    if (gameState.stageIndex + 1 < STAGE_DEFS.length) {
      gameState.mode = "stage_clear";
    } else {
      gameState.mode = "win";
    }
  }

  clearFrameInputs();
}

function drawPlatforms(ctx, platforms) {
  for (const p of platforms) {
    ctx.fillStyle = "#3a312c";
    ctx.fillRect(p.x, p.y, p.w, p.h);

    ctx.fillStyle = "#6c5a4f";
    ctx.fillRect(p.x, p.y, p.w, 4);

    ctx.fillStyle = "#221b18";
    for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 32) {
      ctx.fillRect(rx, p.y + 8, 4, 4);
    }
  }
}

function render(ctx) {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // 1. Foundry background
  const bg = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  bg.addColorStop(0, "#181312");
  bg.addColorStop(0.7, "#241914");
  bg.addColorStop(1, "#381c10");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // 2. Background girder grid
  ctx.strokeStyle = "rgba(255, 160, 90, 0.06)";
  ctx.lineWidth = 1;
  for (let x = 0; x < GAME_WIDTH; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < GAME_HEIGHT; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }

  // 3. Molten ambient glow
  const glowAlpha = 0.25 + gameState.emberPulse * 0.2;
  const moltenGlow = ctx.createLinearGradient(0, GAME_HEIGHT - 120, 0, GAME_HEIGHT);
  moltenGlow.addColorStop(0, "rgba(255, 90, 20, 0)");
  moltenGlow.addColorStop(1, `rgba(255, 100, 25, ${glowAlpha})`);
  ctx.fillStyle = moltenGlow;
  ctx.fillRect(0, GAME_HEIGHT - 120, GAME_WIDTH, 120);

  // 3b. Optional Stage 2 split-lane foundry signage
  if (gameState.stage.laneLabels && gameState.stage.laneLabels.length > 0) {
    ctx.save();
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255, 175, 105, 0.36)";
    for (const lane of gameState.stage.laneLabels) {
      ctx.fillText(lane.text, lane.x, lane.y);
    }
    ctx.restore();
  }

  // 4. World Entities
  const { platforms, player, streams, mechanisms, levers, crusts, water } = gameState.stage;

  for (const stream of streams) {
    stream.render(ctx);
  }

  drawPlatforms(ctx, platforms);

  for (const crust of crusts) {
    crust.render(ctx);
  }
  for (const lever of levers) {
    lever.render(ctx);
  }
  for (const mech of mechanisms) {
    mech.render(ctx);
  }

  player.render(ctx);

  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    ctx.restore();
  }

  // Translucent rising water renders over submerged entities
  water.render(ctx);

  // 5. Mouse aim reticle
  ctx.save();
  ctx.strokeStyle = "rgba(255, 180, 100, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(input.mouse.x, input.mouse.y, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 6. Top HUD
  renderHUD(ctx, {
    width: GAME_WIDTH,
    stage: gameState.stage,
    water,
    player,
    stageTime: gameState.stageTime,
    bannerText: gameState.bannerText,
  });

  // 7. Title / Stage Clear / Win / Lose Overlays
  if (gameState.mode !== "playing") {
    renderOverlay(ctx, {
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      mode: gameState.mode,
      stageDef: gameState.stage.def,
      loseReason: gameState.loseReason,
      totalTime: gameState.totalTime,
    });
  }
}

function gameLoop(timestamp) {
  if (lastTimestamp === 0) {
    lastTimestamp = timestamp;
  }

  const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
  lastTimestamp = timestamp;

  update(dt);
  render(ctx);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
