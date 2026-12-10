// js/ui.js — HUD bar and Title / Stage Clear / Win / Lose overlays

export function renderHUD(ctx, { width, stage, water, player, stageTime, bannerText }) {
  ctx.save();

  // Top translucent HUD bar
  ctx.fillStyle = "rgba(12, 10, 9, 0.82)";
  ctx.fillRect(0, 0, width, 54);
  ctx.strokeStyle = "#4a3528";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(width, 54);
  ctx.stroke();

  // 1. Stage Name & Latches Counter
  const tripped = stage.mechanisms.filter((m) => m.tripped).length;
  const total = stage.mechanisms.length;

  ctx.fillStyle = "#ff9c42";
  ctx.font = "bold 14px 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`STAGE ${stage.def.number}/2: ${stage.def.name}`, 16, 22);

  ctx.fillStyle = tripped === total ? "#57f287" : "#f4e8d8";
  ctx.font = "bold 13px monospace";
  ctx.fillText(`LATCHES: ${tripped}/${total}`, 16, 42);

  // 2. Suit Integrity Pips
  ctx.fillStyle = "#cbb9a8";
  ctx.font = "bold 12px monospace";
  ctx.fillText("SUIT:", 170, 42);
  for (let i = 0; i < player.maxHp; i++) {
    ctx.fillStyle = i < player.hp ? "#ff9c42" : "#3a2d26";
    ctx.fillRect(216 + i * 22, 31, 16, 12);
    ctx.strokeStyle = "#7a5b47";
    ctx.lineWidth = 1;
    ctx.strokeRect(216 + i * 22, 31, 16, 12);
  }

  // 2b. Underwater oxygen warning indicator
  if (player.oxygen < player.maxOxygen) {
    const oxyRatio = Math.max(0, player.oxygen / player.maxOxygen);
    ctx.fillStyle = oxyRatio < 0.35 ? "#ff5c5c" : "#55d8ff";
    ctx.font = "bold 11px monospace";
    ctx.fillText(player.isSubmerged ? "O2 LOW!" : "O2:", 300, 42);
    ctx.fillStyle = "#182430";
    ctx.fillRect(348, 33, 52, 8);
    ctx.fillStyle = oxyRatio < 0.35 ? "#ff5252" : "#55d8ff";
    ctx.fillRect(348, 33, 52 * oxyRatio, 8);
  }

  // 3. 10-second Water Surge Timer Bar (right side)
  const barW = 220;
  const barH = 12;
  const barX = width - barW - 18;
  const barY = 28;

  ctx.textAlign = "right";
  if (water.surgeIndex < water.maxSurgeIndex) {
    const urgent = water.countdown <= 3.0;
    ctx.fillStyle = urgent ? "#ff6b6b" : "#7be3ff";
    ctx.font = "bold 12px monospace";
    ctx.fillText(
      `SURGE ${water.surgeIndex + 1}/${water.maxSurgeIndex} IN ${water.countdown.toFixed(1)}s`,
      width - 18,
      20
    );

    ctx.fillStyle = "#1c2733";
    ctx.fillRect(barX, barY, barW, barH);

    const ratio = Math.max(0, water.countdown / water.surgeInterval);
    ctx.fillStyle = urgent ? "#ff5252" : "#3cc4ff";
    ctx.fillRect(barX, barY, barW * ratio, barH);

    ctx.strokeStyle = "#4d7899";
    ctx.strokeRect(barX, barY, barW, barH);
  } else {
    ctx.fillStyle = "#ff5252";
    ctx.font = "bold 12px monospace";
    ctx.fillText("MAX FLOOD REACHED!", width - 18, 22);
    ctx.fillStyle = "#ff5252";
    ctx.fillRect(barX, barY, barW, barH);
  }

  // 4. Center live status / hint banner
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe0a3";
  ctx.font = "12px 'Segoe UI', sans-serif";
  ctx.fillText(bannerText, width * 0.5 + 30, 42);

  // Instant restart reminder
  ctx.fillStyle = "#8a7a6c";
  ctx.font = "11px monospace";
  ctx.fillText(`TIME: ${stageTime.toFixed(1)}s  |  [R] INSTANT RESTART`, width * 0.5 + 30, 20);

  ctx.restore();
}

export function renderOverlay(ctx, { width, height, mode, stageDef, loseReason, totalTime }) {
  ctx.save();

  // Dim backdrop
  ctx.fillStyle = "rgba(10, 8, 7, 0.78)";
  ctx.fillRect(0, 0, width, height);

  // Central panel
  const pw = 580;
  const ph = 290;
  const px = (width - pw) * 0.5;
  const py = (height - ph) * 0.5;

  ctx.fillStyle = "#1d1613";
  ctx.fillRect(px, py, pw, ph);

  let accent = "#ff9c42";
  if (mode === "win" || mode === "stage_clear") accent = "#57f287";
  if (mode === "lose") accent = "#ff5252";

  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(px, py, pw, ph);

  ctx.textAlign = "center";
  const cx = width * 0.5;

  if (mode === "title") {
    ctx.fillStyle = "#ff9c42";
    ctx.font = "bold 28px 'Segoe UI', sans-serif";
    ctx.fillText("CRUCIBLE BIMETALLIC LOGIC", cx, py + 58);

    ctx.fillStyle = "#e6d8ca";
    ctx.font = "15px 'Segoe UI', sans-serif";
    ctx.fillText("1. Pull lower SLAG GATE & DRAIN levers before 10s water surges submerge them.", cx, py + 110);
    ctx.fillText("2. Bend bimetallic strips across molten slag & snap latches inside the green heat zone.", cx, py + 140);
    ctx.fillText("3. Avoid hardened cooling slag crusts and rising quench water across 2 stages.", cx, py + 170);

    ctx.fillStyle = "#57f287";
    ctx.font = "bold 17px monospace";
    ctx.fillText("[PRESS SPACE / ENTER OR CLICK TO START]", cx, py + 236);
  } else if (mode === "stage_clear") {
    ctx.fillStyle = "#57f287";
    ctx.font = "bold 28px 'Segoe UI', sans-serif";
    ctx.fillText(`STAGE ${stageDef.number} COMPLETE!`, cx, py + 68);

    ctx.fillStyle = "#e6d8ca";
    ctx.font = "16px 'Segoe UI', sans-serif";
    ctx.fillText(`${stageDef.name} circuits stabilized.`, cx, py + 118);
    ctx.fillText("Next: Stage 2 — Smelting Hall Omega (Crucible Core)", cx, py + 152);

    ctx.fillStyle = "#ffd27d";
    ctx.font = "bold 17px monospace";
    ctx.fillText("[PRESS SPACE / ENTER OR CLICK FOR STAGE 2]", cx, py + 225);
  } else if (mode === "win") {
    ctx.fillStyle = "#57f287";
    ctx.font = "bold 30px 'Segoe UI', sans-serif";
    ctx.fillText("FOUNDRY STABILIZED — YOU WIN!", cx, py + 68);

    ctx.fillStyle = "#e6d8ca";
    ctx.font = "16px 'Segoe UI', sans-serif";
    ctx.fillText("Both smelting hall stages completed with all circuit latches tripped.", cx, py + 118);

    ctx.fillStyle = "#ffd27d";
    ctx.font = "bold 20px monospace";
    ctx.fillText(`TOTAL TIME: ${totalTime.toFixed(1)}s`, cx, py + 166);

    ctx.fillStyle = "#57f287";
    ctx.font = "bold 16px monospace";
    ctx.fillText("[PRESS R / SPACE OR CLICK TO PLAY AGAIN]", cx, py + 232);
  } else if (mode === "lose") {
    ctx.fillStyle = "#ff5252";
    ctx.font = "bold 30px 'Segoe UI', sans-serif";
    ctx.fillText("SMELTING HALL FAILURE", cx, py + 68);

    ctx.fillStyle = "#f4e8d8";
    ctx.font = "16px 'Segoe UI', sans-serif";
    ctx.fillText(loseReason || "Hazard overwhelmed your foundry suit.", cx, py + 124);

    ctx.fillStyle = "#ffd27d";
    ctx.font = "bold 17px monospace";
    ctx.fillText("[PRESS R OR CLICK FOR INSTANT RESTART]", cx, py + 216);
  }

  ctx.restore();
}
