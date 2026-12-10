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
