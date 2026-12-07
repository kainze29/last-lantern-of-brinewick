// Painted backgrounds for the three scenes. Every scene is drawn fresh
// each frame with gradients, layered silhouettes and drifting light, so
// the water moves, the stove breathes and the lamp beam sweeps.

import { drawWren, drawOldTam, drawBiscuitCat } from "./render-character.js";

function verticalGradient(ctx, top, bottom, y0 = 0, y1 = 720) {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  return gradient;
}

function blob(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function glow(ctx, x, y, radius, colour) {
  const gradient = ctx.createRadialGradient(x, y, 4, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, "rgba(255,200,90,0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

// Deterministic painterly speckle, the same every frame so nothing flickers.
function paintGrain(ctx, seed, count, colour, alpha) {
  ctx.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    const hx = (Math.sin((i + seed) * 91.17) * 24634.63 % 1 + 1) % 1;
    const hy = (Math.sin((i + seed) * 57.31) * 17543.21 % 1 + 1) % 1;
    ctx.globalAlpha = alpha * (0.4 + hx * 0.6);
    ctx.fillRect(hx * 1280, hy * 640, 3 + hy * 9, 2);
  }
  ctx.globalAlpha = 1;
}

function drawStarsAndMoon(ctx, timeSeconds) {
  for (let i = 0; i < 110; i++) {
    const x = (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1 * 1280;
    const y = 56 + ((Math.sin(i * 311.7) * 12543.123 % 1 + 1) % 1) * 250;
    ctx.globalAlpha = 0.3 + 0.45 * Math.abs(Math.sin(timeSeconds * 1.3 + i * 1.7));
    blob(ctx, x, y, 1.8, 1.8, "#fff3c4");
  }
  ctx.globalAlpha = 1;
  glow(ctx, 178, 128, 84, "rgba(255,240,200,0.45)");
  blob(ctx, 178, 128, 31, 31, "#f7ead0");
  blob(ctx, 166, 118, 7, 7, "#e3d3ae");
  blob(ctx, 190, 140, 5, 5, "#e3d3ae");
}

function drawLighthouseTower(ctx, state, timeSeconds) {
  // The focal point of the pier: a striped tower on the rocks, right side.
  poly(ctx, [[1052, 545], [1080, 300], [1150, 300], [1178, 545]], "#e8e0d0");
  poly(ctx, [[1066, 430], [1164, 430], [1172, 500], [1058, 500]], "#c0392b");
  poly(ctx, [[1076, 345], [1154, 345], [1158, 395], [1072, 395]], "#c0392b");
  poly(ctx, [[1072, 300], [1158, 300], [1146, 258], [1084, 258]], "#33365e");
  blob(ctx, 1115, 246, 46, 16, "#26224a");
  poly(ctx, [[1088, 246], [1115, 208], [1142, 246]], "#26224a");
  // Lamp glass: dark and sooty until Wren lights it.
  const lit = state.flags.lampLit;
  ctx.fillStyle = lit ? "#ffe9a8" : "#4a4460";
  ctx.fillRect(1096, 262, 38, 34);
  ctx.strokeStyle = "#26224a"; ctx.lineWidth = 4; ctx.strokeRect(1096, 262, 38, 34);
  if (lit) {
    glow(ctx, 1115, 279, 150, "rgba(255,220,130,0.85)");
    const sweep = Math.sin(timeSeconds * 0.7) * 0.35;
    ctx.save();
    ctx.translate(1115, 279);
    ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -760, 0);
    beam.addColorStop(0, "rgba(255,233,168,0.75)");
    beam.addColorStop(1, "rgba(255,233,168,0)");
    ctx.fillStyle = beam;
    poly(ctx, [[0, -12], [-760, -95], [-760, 95], [0, 12]], beam);
    ctx.restore();
  }
  // Door at the tower foot.
  ctx.fillStyle = "#5a3421";
  ctx.beginPath();
  ctx.moveTo(1092, 545); ctx.lineTo(1092, 468);
  ctx.quadraticCurveTo(1115, 442, 1138, 468); ctx.lineTo(1138, 545);
  ctx.closePath(); ctx.fill();
  blob(ctx, 1128, 508, 5, 5, "#ffd75e");
}

function drawPierScene(ctx, state, timeSeconds) {
  ctx.fillStyle = verticalGradient(ctx, "#2c1c52", "#8c4a6b", 0, 430);
  ctx.fillRect(0, 0, 1280, 430);
  const sunset = ctx.createRadialGradient(640, 425, 40, 640, 425, 620);
  sunset.addColorStop(0, "rgba(255,166,88,0.95)");
  sunset.addColorStop(0.45, "rgba(214,96,110,0.55)");
  sunset.addColorStop(1, "rgba(120,60,110,0)");
  ctx.fillStyle = sunset;
  ctx.fillRect(0, 0, 1280, 440);
  drawStarsAndMoon(ctx, timeSeconds);
  // Far headland and the rocks the mail boat must thread.
  poly(ctx, [[0, 430], [0, 356], [190, 322], [390, 386], [520, 430]], "#3a2a58");
  poly(ctx, [[1280, 430], [1280, 380], [1180, 398], [1120, 430]], "#3a2a58");
  for (const [x, h] of [[560, 52], [640, 78], [725, 44]]) {
    poly(ctx, [[x - 46, 448], [x, 448 - h], [x + 46, 448]], "#2c2148");
    blob(ctx, x, 450, 52, 8, "rgba(255,240,220,0.5)");
  }
  // Sea with moving light.
  ctx.fillStyle = verticalGradient(ctx, "#5a3d7d", "#241a4a", 425, 720);
  ctx.fillRect(0, 425, 1280, 295);
  for (let i = 0; i < 46; i++) {
    const y = 442 + i * 6;
    const x = (i * 173 + Math.sin(timeSeconds * 1.4 + i) * 26 + 1280) % 1280;
    ctx.globalAlpha = 0.16 + 0.2 * Math.abs(Math.sin(timeSeconds * 2 + i * 1.7));
    blob(ctx, x, y, 34 + (i % 5) * 13, 3, i % 3 ? "#ffb37a" : "#ffe9a8");
  }
  ctx.globalAlpha = 1;
  // Cottage silhouette with a warm window, centre left.
  poly(ctx, [[408, 545], [408, 372], [648, 372], [648, 545]], "#4a3060");
  poly(ctx, [[386, 380], [528, 286], [670, 380]], "#33204e");
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(438, 408, 58, 66);
  ctx.fillRect(566, 408, 46, 66);
  ctx.strokeStyle = "#33204e"; ctx.lineWidth = 5;
  ctx.strokeRect(438, 408, 58, 66); ctx.strokeRect(566, 408, 46, 66);
  ctx.beginPath(); ctx.moveTo(467, 408); ctx.lineTo(467, 474); ctx.stroke();
  glow(ctx, 467, 441, 85, "rgba(255,200,110,0.55)");
  ctx.fillStyle = "#5a3421";
  ctx.fillRect(502, 420, 54, 125);
  blob(ctx, 545, 486, 5, 5, "#ffd75e");
  if (!state.flags.cottageOpen) blob(ctx, 529, 448, 9, 11, "#cfd6e4");
  // Chimney smoke curling.
  for (let i = 0; i < 5; i++) {
    const rise = (timeSeconds * 22 + i * 34) % 150;
    ctx.globalAlpha = 0.35 * (1 - rise / 150);
    blob(ctx, 606 + Math.sin(timeSeconds + i) * 12 + rise * 0.22, 300 - rise, 13 + rise * 0.14, 10 + rise * 0.1, "#d9cfee");
  }
  ctx.globalAlpha = 1;
  drawLighthouseTower(ctx, state, timeSeconds);
  // Pier planks in the foreground.
  poly(ctx, [[0, 720], [0, 548], [1280, 528], [1280, 720]], "#5a4030");
  for (let i = 0; i < 13; i++) {
    ctx.strokeStyle = "rgba(30,18,12,0.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(i * 108, 720); ctx.lineTo(i * 96 + 60, 540); ctx.stroke();
  }
  for (const y of [578, 624, 676]) {
    ctx.strokeStyle = "rgba(255,214,160,0.16)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y - 18); ctx.stroke();
  }
  // Fish crates and the glinting brass key.
  for (const [x, y, w] of [[128, 470, 150], [150, 414, 120], [262, 482, 110]]) {
    ctx.fillStyle = "#8a5f36"; ctx.fillRect(x, y, w, 62);
    ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, 62);
    ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.lineTo(x + w, y + 20);
    ctx.moveTo(x, y + 42); ctx.lineTo(x + w, y + 42); ctx.stroke();
  }
  blob(ctx, 205, 438, 30, 12, "#b9c7d9");
  blob(ctx, 238, 446, 26, 10, "#93a9c4");
  if (!state.flags.tookKey) {
    const glint = 0.6 + 0.4 * Math.sin(timeSeconds * 5);
    glow(ctx, 258, 486, 42, `rgba(255,215,94,${0.55 * glint})`);
    ctx.strokeStyle = "#ffd75e"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(246, 480, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(254, 488); ctx.lineTo(276, 506); ctx.stroke();
  }
  // Mooring post with the gull, Tam's boat bobbing.
  ctx.fillStyle = "#4a3220"; ctx.fillRect(386, 392, 22, 150);
  blob(ctx, 397, 390, 20, 10, "#5a4030");
  const gullBob = Math.sin(timeSeconds * 2.4) * 3;
  blob(ctx, 397, 362 + gullBob, 34, 22, "#f4f1ea");
  blob(ctx, 428, 344 + gullBob, 15, 14, "#f4f1ea");
  poly(ctx, [[440, 346 + gullBob], [464, 352 + gullBob], [440, 356 + gullBob]], "#f2a03d");
  blob(ctx, 432, 341 + gullBob, 3.4, 4, "#241a12");
  poly(ctx, [[366, 356 + gullBob], [398, 344 + gullBob], [404, 368 + gullBob]], "#cfd6e4");
  const boatBob = Math.sin(timeSeconds * 1.6) * 5;
  poly(ctx, [[606, 500 + boatBob], [800, 500 + boatBob], [762, 548 + boatBob], [642, 548 + boatBob]], "#7a3b2e");
  ctx.fillStyle = "#96604a"; ctx.fillRect(612, 486 + boatBob, 182, 16);
  ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(704, 490 + boatBob); ctx.lineTo(704, 396 + boatBob); ctx.stroke();
  poly(ctx, [[704, 400 + boatBob], [704, 482 + boatBob], [768, 482 + boatBob]], "#e8dcc4");
  // Harbour lamp post, unlit and waiting.
  ctx.strokeStyle = "#26224a"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(700, 548); ctx.lineTo(700, 404); ctx.stroke();
  blob(ctx, 700, 392, 17, 21, state.flags.lampLit ? "#ffe9a8" : "#57506e");
  if (state.flags.lampLit) glow(ctx, 700, 392, 90, "rgba(255,220,130,0.8)");
  paintGrain(ctx, 4242, 260, "#ffffff", 0.05);
  drawOldTam(ctx, 902, 566, timeSeconds, state.flags.tamMood);
  drawWren(ctx, state.wren, timeSeconds);
}

function drawCottageScene(ctx, state, timeSeconds) {
  ctx.fillStyle = verticalGradient(ctx, "#6b4a3a", "#3d2a33");
  ctx.fillRect(0, 0, 1280, 720);
  // Plaster wall with timber beams.
  ctx.fillStyle = "#8a6a52"; ctx.fillRect(0, 70, 1280, 470);
  for (const x of [60, 400, 760, 1120]) { ctx.fillStyle = "#5a4030"; ctx.fillRect(x, 70, 26, 470); }
  ctx.fillStyle = "#5a4030"; ctx.fillRect(0, 70, 1280, 26);
  // Window onto the dusk rocks.
  ctx.fillStyle = verticalGradient(ctx, "#3a2a66", "#c96a7a", 120, 310);
  ctx.fillRect(528, 122, 204, 184);
  blob(ctx, 690, 168, 20, 20, "#f7ead0");
  poly(ctx, [[528, 306], [600, 238], [668, 306]], "#2c2148");
  poly(ctx, [[620, 306], [690, 252], [732, 306]], "#241a3d");
  ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 10; ctx.strokeRect(528, 122, 204, 184);
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(630, 122); ctx.lineTo(630, 306); ctx.stroke();
  ctx.fillStyle = "#a83e4f"; ctx.fillRect(512, 112, 34, 210); ctx.fillRect(714, 112, 34, 210);
  // Shelf of keeper's stores, oil can waiting.
  ctx.fillStyle = "#5a4030"; ctx.fillRect(118, 300, 330, 20);
  ctx.fillRect(118, 212, 330, 16);
  for (const [x, colour] of [[150, "#7fb5a8"], [196, "#c96a7a"], [382, "#e8bd6a"], [318, "#8fb8dd"]]) {
    ctx.fillStyle = colour; ctx.fillRect(x, 252, 38, 50);
    blob(ctx, x + 19, 252, 19, 7, colour);
  }
  for (const [x, colour] of [[160, "#d98f5f"], [214, "#7a9e7e"], [356, "#b583c9"]]) {
    ctx.fillStyle = colour; ctx.fillRect(x, 166, 34, 48);
  }
  if (!state.flags.tookOil) {
    glow(ctx, 282, 272, 58, "rgba(255,200,110,0.5)");
    poly(ctx, [[258, 252], [300, 252], [308, 302], [250, 302]], "#c8553d");
    poly(ctx, [[298, 256], [330, 228], [338, 238], [306, 272]], "#e8bd6a");
    ctx.fillStyle = "#7a4b16"; ctx.fillRect(266, 236, 28, 18);
  }
  // Dresser with the drawer that holds the lens cloth.
  ctx.fillStyle = "#6e4a2f"; ctx.fillRect(462, 392, 212, 150);
  ctx.fillStyle = "#7d5638"; ctx.fillRect(478, 408, 180, 52); ctx.fillRect(478, 472, 180, 52);
  blob(ctx, 568, 434, 8, 8, "#ffd75e"); blob(ctx, 568, 498, 8, 8, "#ffd75e");
  if (!state.flags.tookCloth) {
    ctx.fillStyle = "#7fd4c1";
    poly(ctx, [[540, 394], [588, 388], [604, 402], [586, 416], [550, 414]], "#7fd4c1");
  }
  // Picture of the lighthouse in better weather.
  ctx.fillStyle = "#f4e8d0"; ctx.fillRect(936, 128, 150, 118);
  ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 8; ctx.strokeRect(936, 128, 150, 118);
  poly(ctx, [[990, 238], [998, 162], [1022, 162], [1030, 238]], "#e8e0d0");
  poly(ctx, [[994, 196], [1026, 196], [1028, 216], [992, 216]], "#c0392b");
  blob(ctx, 1010, 152, 12, 12, "#ffd75e");
  // Iron stove with kettle, fire breathing.
  ctx.fillStyle = "#33303e"; ctx.fillRect(776, 372, 168, 168);
  blob(ctx, 860, 372, 92, 20, "#403d4e");
  ctx.fillStyle = "#26232f"; ctx.fillRect(832, 180, 52, 180);
  const fire = 0.75 + 0.25 * Math.sin(timeSeconds * 7);
  glow(ctx, 860, 462, 120 * fire, "rgba(255,140,60,0.75)");
  ctx.fillStyle = "#ff9a3d"; ctx.fillRect(818, 424, 84, 74);
  poly(ctx, [[828, 498], [852, 438 + Math.sin(timeSeconds * 9) * 8], [872, 498]], "#ffd75e");
  poly(ctx, [[856, 498], [880, 448 + Math.cos(timeSeconds * 8) * 8], [898, 498]], "#ff7a3d");
  ctx.strokeStyle = "#1d1a26"; ctx.lineWidth = 7; ctx.strokeRect(818, 424, 84, 74);
  blob(ctx, 860, 344, 36, 27, "#4a7fb5");
  poly(ctx, [[890, 336], [920, 314], [927, 325], [898, 352]], "#4a7fb5");
  ctx.strokeStyle = "#33365e"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(860, 330, 27, Math.PI, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const rise = (timeSeconds * 30 + i * 30) % 84;
    ctx.globalAlpha = 0.5 * (1 - rise / 84);
    blob(ctx, 922 + Math.sin(timeSeconds * 3 + i) * 7, 312 - rise, 8 + rise * 0.12, 7 + rise * 0.1, "#ffffff");
  }
  ctx.globalAlpha = 1;
  // Door back to the pier, rug, floorboards.
  ctx.fillStyle = "#5a3421"; ctx.fillRect(1136, 316, 96, 226);
  blob(ctx, 1152, 434, 6, 6, "#ffd75e");
  poly(ctx, [[0, 720], [0, 540], [1280, 540], [1280, 720]], "#6e4a2f");
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = "rgba(40,24,14,0.5)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(i * 118, 720); ctx.lineTo(i * 108 + 40, 540); ctx.stroke();
  }
  blob(ctx, 1064, 584, 150, 34, "#8c3b4f");
  blob(ctx, 1064, 584, 112, 24, "#a84a5f");
  paintGrain(ctx, 777, 220, "#ffe9c4", 0.05);
  drawBiscuitCat(ctx, 1064, 548, timeSeconds);
  drawWren(ctx, state.wren, timeSeconds);
}

function drawLampScene(ctx, state, timeSeconds) {
  ctx.fillStyle = verticalGradient(ctx, "#241a44", "#4a2f5e");
  ctx.fillRect(0, 0, 1280, 720);
  // Glass panes all around, dusk sea beyond.
  ctx.fillStyle = verticalGradient(ctx, "#3a2a66", "#a85a72", 90, 470);
  ctx.fillRect(40, 92, 1200, 380);
  drawStarsAndMoon(ctx, timeSeconds);
  poly(ctx, [[40, 472], [40, 402], [300, 362], [520, 430], [760, 472]], "#2c2148");
  for (let i = 0; i < 26; i++) {
    const x = (i * 211 + Math.sin(timeSeconds * 1.5 + i) * 20 + 1280) % 1280;
    ctx.globalAlpha = 0.2 + 0.25 * Math.abs(Math.sin(timeSeconds * 2 + i));
    blob(ctx, x, 430 + (i % 4) * 12, 40, 3, "#ffb37a");
  }
  ctx.globalAlpha = 1;
  // The mail boat, small and hopeful, threading the rocks.
  const boatX = state.flags.lampLit ? 330 : 250 + Math.sin(timeSeconds * 0.4) * 14;
  const boatBob = Math.sin(timeSeconds * 1.8) * 4;
  poly(ctx, [[boatX - 58, 428 + boatBob], [boatX + 62, 428 + boatBob], [boatX + 38, 452 + boatBob], [boatX - 36, 452 + boatBob]], "#26224a");
  ctx.fillStyle = "#26224a"; ctx.fillRect(boatX - 22, 398 + boatBob, 44, 30);
  blob(ctx, boatX, 392 + boatBob, 6, 6, "#ffd75e");
  glow(ctx, boatX, 392 + boatBob, 34, "rgba(255,215,94,0.8)");
  for (const x of [40, 340, 640, 940, 1232]) { ctx.fillStyle = "#26224a"; ctx.fillRect(x, 82, 16, 398); }
  ctx.fillStyle = "#26224a"; ctx.fillRect(30, 82, 1220, 18); ctx.fillRect(30, 462, 1220, 18);
  // The great lens: sooty grey, or clear and golden once wiped.
  const clean = state.flags.lensClean;
  const lit = state.flags.lampLit;
  if (lit) glow(ctx, 640, 282, 330, "rgba(255,220,130,0.9)");
  else if (clean) glow(ctx, 640, 282, 190, "rgba(255,220,150,0.4)");
  for (let ring = 5; ring >= 1; ring--) {
    const shade = lit ? ["#fff3c4", "#ffe9a8", "#ffd75e", "#f2b84b", "#e09a2b"][5 - ring]
      : clean ? ["#cfe8dd", "#a8d4c4", "#84bda9", "#679e8c", "#4f8272"][5 - ring]
      : ["#6e6880", "#5d5770", "#4c4760", "#3d3950", "#2f2c42"][5 - ring];
    blob(ctx, 640, 282, ring * 34, ring * 31, shade);
  }
  blob(ctx, 640, 282, lit ? 44 : 30, lit ? 40 : 27, lit ? "#ffffff" : clean ? "#eafff4" : "#57506e");
  ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(640, 282, 178, 162, 0, 0, Math.PI * 2); ctx.stroke();
  if (!clean) {
    for (let i = 0; i < 14; i++) {
      const angle = i * 2.4;
      blob(ctx, 640 + Math.cos(angle) * (40 + (i * 37) % 120), 282 + Math.sin(angle) * (36 + (i * 29) % 104), 16 + (i % 4) * 7, 11 + (i % 3) * 6, "rgba(24,20,36,0.55)");
    }
  }
  if (lit) {
    const sweep = Math.sin(timeSeconds * 0.7) * 0.3;
    ctx.save(); ctx.translate(640, 282); ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, -640, 0);
    beam.addColorStop(0, "rgba(255,233,168,0.8)");
    beam.addColorStop(1, "rgba(255,233,168,0)");
    poly(ctx, [[0, -26], [-640, -130], [-640, 130], [0, 26]], beam);
    ctx.restore();
  }
  // Pedestal, oil tank, crank socket.
  poly(ctx, [[576, 540], [600, 440], [680, 440], [704, 540]], "#4a3a5e");
  ctx.fillStyle = "#7a3b2e"; ctx.fillRect(214, 420, 128, 120);
  blob(ctx, 278, 420, 64, 16, "#96604a");
  ctx.fillStyle = state.flags.lampFilled ? "#ffd75e" : "#57506e";
  ctx.fillRect(262, 392, 32, 34);
  ctx.strokeStyle = "#26224a"; ctx.lineWidth = 4; ctx.strokeRect(262, 392, 32, 34);
  ctx.fillStyle = "#33303e"; ctx.fillRect(918, 430, 120, 110);
  blob(ctx, 978, 478, 34, 34, "#4a4760");
  blob(ctx, 978, 478, 15, 15, "#26224a");
  if (state.flags.crankFitted) {
    const angle = lit ? timeSeconds * 2.4 : -0.7;
    const hx = 978 + Math.cos(angle) * 62;
    const hy = 478 + Math.sin(angle) * 62;
    ctx.strokeStyle = "#cfd6e4"; ctx.lineWidth = 13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(978, 478); ctx.lineTo(hx, hy); ctx.stroke();
    blob(ctx, hx, hy, 15, 15, "#a9713a");
  }
  // Floor, trapdoor down.
  poly(ctx, [[0, 720], [0, 540], [1280, 540], [1280, 720]], "#3d2f52");
  for (let i = 0; i < 12; i++) {
    ctx.strokeStyle = "rgba(16,10,30,0.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(i * 118, 720); ctx.lineTo(i * 108 + 40, 540); ctx.stroke();
  }
  ctx.fillStyle = "#5a3421"; ctx.fillRect(1150, 356, 88, 186);
  blob(ctx, 1166, 452, 6, 6, "#ffd75e");
  paintGrain(ctx, 31337, 200, "#ffffff", 0.045);
  drawWren(ctx, state.wren, timeSeconds);
}

// A soft pulsing ring on anything usable, so hotspots read at a glance.
function drawHotspotGlints(ctx, hotspots, state, timeSeconds, hoveredId) {
  for (const spot of hotspots) {
    if (spot.visible && !spot.visible(state)) continue;
    const [x, y, w, h] = spot.rect;
    const cx = x + w / 2;
    const cy = y + 26;
    const pulse = 0.5 + 0.5 * Math.sin(timeSeconds * 3.2 + cx * 0.01);
    ctx.globalAlpha = spot.id === hoveredId ? 0.95 : 0.4 + pulse * 0.35;
    ctx.strokeStyle = "#ffe9a8";
    ctx.lineWidth = spot.id === hoveredId ? 4 : 3;
    ctx.beginPath();
    ctx.arc(cx, cy, (spot.id === hoveredId ? 17 : 12) + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    blob(ctx, cx, cy, 4.5, 4.5, "#ffd75e");
    ctx.globalAlpha = 1;
  }
}

export function renderScene(ctx, state, hotspots, hoveredId, timeSeconds) {
  if (state.scene === "pier") drawPierScene(ctx, state, timeSeconds);
  else if (state.scene === "cottage") drawCottageScene(ctx, state, timeSeconds);
  else drawLampScene(ctx, state, timeSeconds);
  drawHotspotGlints(ctx, hotspots, state, timeSeconds, hoveredId);
}
