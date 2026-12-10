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
