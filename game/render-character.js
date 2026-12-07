// The people of Brinewick, drawn to read by silhouette: Wren in her yellow
// raincoat, Old Tam in his great coat and beard, and Biscuit the cat.

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundedShape(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const [px, py] = points[i - 1];
    ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
  }
  ctx.closePath();
  ctx.fill();
}

// Wren: yellow sou'wester and raincoat, red scarf, swinging arms and legs.
export function drawWren(ctx, wren, timeSeconds) {
  const swing = wren.walking ? Math.sin(wren.walkPhase) : 0;
  const bob = wren.walking ? Math.abs(Math.sin(wren.walkPhase)) * 5 : Math.sin(timeSeconds * 2) * 1.5;
  const x = wren.x;
  const feetY = wren.y;
  const topY = feetY - 168 - bob;
  ellipse(ctx, x, feetY + 8, 42, 9, "rgba(10,6,24,0.4)");
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(wren.facing, 1);
  // Legs and boots, mid-stride when walking.
  ctx.strokeStyle = "#33365e";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-6, feetY - 58 - bob); ctx.lineTo(-6 + swing * 26, feetY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, feetY - 58 - bob); ctx.lineTo(8 - swing * 26, feetY - 8); ctx.stroke();
  ellipse(ctx, -6 + swing * 28, feetY - 5, 15, 7, "#8c2f39");
  ellipse(ctx, 8 - swing * 28, feetY - 5, 15, 7, "#8c2f39");
  // Raincoat body, flared like a bell.
  roundedShape(ctx, [[-30, topY + 62], [28, topY + 62], [40, feetY - 52 - bob], [22, feetY - 40 - bob], [-26, feetY - 40 - bob], [-40, feetY - 52 - bob]], "#f2b84b");
  roundedShape(ctx, [[-30, topY + 62], [4, topY + 62], [10, feetY - 42 - bob], [-26, feetY - 40 - bob], [-40, feetY - 52 - bob]], "#e09a2b");
  // Arms swinging opposite the legs.
  ctx.strokeStyle = "#e09a2b";
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-24, topY + 74); ctx.lineTo(-34 - swing * 18, topY + 126); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, topY + 74); ctx.lineTo(34 + swing * 18, topY + 126); ctx.stroke();
  ellipse(ctx, -34 - swing * 18, topY + 130, 8, 8, "#f2c49b");
  ellipse(ctx, 34 + swing * 18, topY + 130, 8, 8, "#f2c49b");
  // Red scarf tails flying behind.
  roundedShape(ctx, [[-8, topY + 58], [-52, topY + 78 + Math.sin(timeSeconds * 5) * 5], [-46, topY + 96], [-6, topY + 78]], "#c0392b");
  // Head, hair, sou'wester hat.
  ellipse(ctx, 2, topY + 38, 24, 27, "#f2c49b");
  roundedShape(ctx, [[-22, topY + 30], [-24, topY + 62], [-10, topY + 66], [-12, topY + 34]], "#5a3421");
  ellipse(ctx, 12, topY + 38, 3.4, 4.6, "#2c1c10");
  ctx.strokeStyle = "#2c1c10"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(13, topY + 48, 7, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ellipse(ctx, 20, topY + 47, 6, 4, "rgba(232,120,90,0.55)");
  roundedShape(ctx, [[-28, topY + 24], [30, topY + 24], [38, topY + 34], [-36, topY + 34]], "#f7c948");
  roundedShape(ctx, [[-18, topY + 24], [-12, topY - 4], [16, topY - 6], [22, topY + 24]], "#f7c948");
  ctx.restore();
}

// Old Tam: tall, stooped, white beard, oilskin coat, holding his cold hands.
export function drawOldTam(ctx, x, feetY, timeSeconds, mood) {
  const sway = Math.sin(timeSeconds * 1.1) * 2;
  ellipse(ctx, x, feetY + 8, 52, 10, "rgba(10,6,24,0.42)");
  ctx.save();
  ctx.translate(x + sway, 0);
  const topY = feetY - 205;
  ctx.strokeStyle = "#2e2a3a"; ctx.lineWidth = 18; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-12, feetY - 70); ctx.lineTo(-16, feetY - 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, feetY - 70); ctx.lineTo(18, feetY - 8); ctx.stroke();
  ellipse(ctx, -16, feetY - 5, 17, 8, "#1d1a26");
  ellipse(ctx, 18, feetY - 5, 17, 8, "#1d1a26");
  roundedShape(ctx, [[-40, topY + 66], [38, topY + 66], [48, feetY - 56], [30, feetY - 44], [-34, feetY - 44], [-48, feetY - 56]], "#3f5a52");
  roundedShape(ctx, [[-40, topY + 66], [-4, topY + 66], [0, feetY - 46], [-34, feetY - 44], [-48, feetY - 56]], "#33504a");
  ctx.strokeStyle = "#33504a"; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(-34, topY + 80); ctx.lineTo(-14, topY + 140); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34, topY + 80); ctx.lineTo(14, topY + 140); ctx.stroke();
  // Hands rubbed together when cold, open when forgiving.
  const rub = mood === "forgiven" || mood === "warmed" ? 0 : Math.sin(timeSeconds * 9) * 5;
  ellipse(ctx, -8 + rub, topY + 146, 10, 9, "#e0aa7e");
  ellipse(ctx, 8 - rub, topY + 146, 10, 9, "#e0aa7e");
  // Beard like a waterfall, nose, flat cap.
  ellipse(ctx, 0, topY + 40, 25, 28, "#e8b088");
  roundedShape(ctx, [[-24, topY + 44], [24, topY + 44], [16, topY + 118], [0, topY + 132], [-16, topY + 118]], "#e9e4da");
  ellipse(ctx, 0, topY + 52, 7, 9, "#d98f5f");
  ellipse(ctx, -11, topY + 38, 3.4, 4.4, "#241a12");
  ellipse(ctx, 11, topY + 38, 3.4, 4.4, "#241a12");
  ctx.strokeStyle = "#e9e4da"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-18, topY + 28); ctx.lineTo(-5, topY + 31); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, topY + 28); ctx.lineTo(5, topY + 31); ctx.stroke();
  roundedShape(ctx, [[-30, topY + 22], [30, topY + 22], [36, topY + 12], [10, topY - 8], [-20, topY - 4], [-34, topY + 12]], "#6b4a2f");
  ctx.restore();
}

// Biscuit the cottage cat, asleep on the rug with one eye open.
export function drawBiscuitCat(ctx, x, y, timeSeconds) {
  const tail = Math.sin(timeSeconds * 2.2) * 8;
  ellipse(ctx, x, y + 34, 72, 14, "rgba(60,30,20,0.35)");
  ctx.strokeStyle = "#d97b36"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + 52, y + 22); ctx.quadraticCurveTo(x + 96, y + 6, x + 88, y - 26 + tail); ctx.stroke();
  ellipse(ctx, x, y + 14, 62, 30, "#e8913f");
  ellipse(ctx, x - 48, y - 2, 27, 24, "#e8913f");
  roundedShape(ctx, [[x - 70, y - 16], [x - 62, y - 40], [x - 46, y - 20]], "#e8913f");
  roundedShape(ctx, [[x - 42, y - 22], [x - 30, y - 42], [x - 22, y - 18]], "#e8913f");
  ctx.strokeStyle = "#b55e22"; ctx.lineWidth = 6;
  for (const offset of [-18, 4, 26]) {
    ctx.beginPath(); ctx.moveTo(x + offset, y - 12); ctx.quadraticCurveTo(x + offset + 6, y + 12, x + offset, y + 34); ctx.stroke();
  }
  ellipse(ctx, x - 56, y - 4, 3.6, 5, "#2c1c10");
  ctx.strokeStyle = "#2c1c10"; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(x - 34, y - 6); ctx.lineTo(x - 26, y - 6); ctx.stroke();
  ellipse(ctx, x - 70, y + 6, 5, 4, "#c0392b");
}
