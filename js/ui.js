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
