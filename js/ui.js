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

  ctx.restore();
}
