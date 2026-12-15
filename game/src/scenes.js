// scenes.js — six hand-painted Twinlight scenes.
// Each painter draws the same picture twice: once plain (the original) and
// once with a set of "alt" difference ids switched on (the twin). Every
// difference is a small, fair, visible change: a colour swapped, an object
// missing or added, a pattern altered. Coordinates are in 600x640 space.

import {
  SCENE_W, SCENE_H, seededRandom, skyGradient, glow, disc, ring,
  fillRoundRect, strokeLine, polygon, catenaryPoint, strokeCatenary,
  speckleField, sparkle, drawBird, drawPine, drawLantern, drawCat,
  drawFlower, drawLeaf, drawFlag, vignette,
} from "./art.js";

/* ================= 1 · Lantern Night Market ================= */

function paintLanternMarket(ctx, alt) {
  const on = (id) => alt.has(id);
  const rand = seededRandom(1101);

  skyGradient(ctx, [[0, "#191640"], [0.45, "#2c2560"], [0.78, "#59306b"], [1, "#7a3b5e"]]);
  speckleField(ctx, rand, 130, 0, 300, "#ffeec9", 1.5);

  // Moon, top right — the twin's moon is a crescent.
  glow(ctx, 492, 90, 110, "#ffe9b0", 0.5);
  disc(ctx, 492, 90, 38, "#fdf3cf");
  disc(ctx, 478, 78, 7, "#ead9a8");
  disc(ctx, 504, 104, 5, "#ead9a8");
  if (on("moon-crescent")) disc(ctx, 516, 76, 34, "#241d52");
  sparkle(ctx, 404, 58, 9, "#fff3cf");
  sparkle(ctx, 120, 66, 7, "#ffe9b0");
  if (!on("bright-star")) sparkle(ctx, 222, 96, 11, "#fff8e0");

  // Distant rooftops.
  ctx.fillStyle = "#241c4e";
  ctx.beginPath();
  ctx.moveTo(0, 330);
  const roofs = [[0, 268], [70, 268], [96, 238], [170, 238], [196, 272], [300, 272], [330, 232],
    [420, 232], [448, 266], [540, 266], [566, 240], [600, 240], [600, 330]];
  for (const [x, y] of roofs) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  // Lit windows in the back buildings.
  for (let i = 0; i < 26; i++) {
    const x = 18 + rand() * 564;
    const y = 252 + rand() * 62;
    ctx.fillStyle = rand() > 0.35 ? "rgba(255,196,96,0.85)" : "rgba(140,150,220,0.5)";
    ctx.fillRect(x, y, 9, 12);
  }

  // Festoon strings with bunting and bulbs.
  const strings = [
    [-10, 128, 610, 104, 58],
    [-10, 196, 610, 176, 66],
  ];
  const flagColors = ["#e4572e", "#f2b138", "#2a9d8f", "#e76f9b", "#4a7fd4"];
  strings.forEach(([x1, y1, x2, y2, sag], si) => {
    strokeCatenary(ctx, x1, y1, x2, y2, sag, "rgba(10,8,30,0.8)", 2.4);
    for (let i = 1; i < 15; i++) {
      const [x, y] = catenaryPoint(x1, y1, x2, y2, sag, i / 15);
      if (si === 0) {
        let color = flagColors[i % flagColors.length];
        if (on("flag-swap") && i === 7) color = "#f3ecd9";
        drawFlag(ctx, x, y + 1, 26, 30, color);
      } else {
        glow(ctx, x, y + 12, 20, "#ffcf7a", 0.5);
        disc(ctx, x, y + 12, 5.5, "#ffe3a1");
        strokeLine(ctx, x, y, x, y + 7, "#1a1438", 2);
      }
    }
  });

  // Street.
  skyGradient(ctx, [[0, "#4a2c50"], [1, "#2a1a3e"]], 0, 470, SCENE_W, 170);
  ctx.fillStyle = "rgba(255,190,110,0.13)";
  ctx.beginPath();
  ctx.ellipse(300, 560, 270, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(300, 512 + i * 20, 120 + i * 34, 12 + i * 3, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // ---- left stall ----
  fillRoundRect(ctx, 34, 392, 196, 118, 6, "#5e3423");
  fillRoundRect(ctx, 26, 486, 212, 20, 5, "#7a4a2a");
  strokeLine(ctx, 48, 392, 48, 322, "#3c2415", 7);
  strokeLine(ctx, 216, 392, 216, 322, "#3c2415", 7);
  // Striped awning — stripes change colour in the twin.
  const stripeA = on("awning-stripes") ? "#2a6db0" : "#c93b3b";
  for (let i = 0; i < 8; i++) {
    const x = 22 + i * 28;
    polygon(ctx, [x, 330, x + 28, 330, x + 36, 366, x - 8, 366], i % 2 ? "#f3e3c2" : stripeA);
    disc(ctx, x + 14, 366, 14, i % 2 ? "#f3e3c2" : stripeA, 0.42);
  }
  // Steamers and bowls on the counter.
  for (let s = 0; s < 3; s++) {
    fillRoundRect(ctx, 58, 452 - s * 17, 62, 16, 7, s % 2 ? "#c99a5b" : "#b98548");
    ctx.strokeStyle = "rgba(90,55,20,0.6)";
    ctx.lineWidth = 1.6;
    for (let k = 1; k < 5; k++) strokeLine(ctx, 58 + k * 12, 453 - s * 17, 58 + k * 12, 467 - s * 17, "rgba(90,55,20,0.5)", 1.4);
  }
  ctx.strokeStyle = "rgba(255,240,220,0.75)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const sx of [74, 96]) {
    ctx.beginPath();
    ctx.moveTo(sx, 396);
    ctx.bezierCurveTo(sx - 8, 378, sx + 9, 368, sx, 350);
    ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    disc(ctx, 152 + i * 30, 470, 13, "#e8eef4", 0.5);
    disc(ctx, 152 + i * 30, 467, 10, ["#e4572e", "#f2b138", "#2a9d8f"][i], 0.45);
  }
  // Hero lantern over the left stall — red, or teal in the twin.
  strokeLine(ctx, 128, 330, 128, 356, "#1a1438", 2.4);
  if (on("hero-lantern")) drawLantern(ctx, 128, 386, 27, "#1fa8a0", "#0f6e6e");
  else drawLantern(ctx, 128, 386, 27, "#e0472f", "#9c2718");

  // ---- centre hanging sign: noodle bowl, or a fish in the twin ----
  strokeLine(ctx, 300, 236, 300, 262, "#1a1438", 3);
  fillRoundRect(ctx, 252, 262, 96, 74, 10, "#173a4d");
  ctx.strokeStyle = "#f2b138";
  ctx.lineWidth = 3;
  ctx.strokeRect(259, 269, 82, 60);
  if (on("sign-icon")) {
    ctx.fillStyle = "#7fd8e8";
    ctx.beginPath();
    ctx.ellipse(300, 300, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    polygon(ctx, [322, 300, 340, 288, 340, 312], "#7fd8e8");
    disc(ctx, 286, 296, 3.4, "#173a4d");
  } else {
    ctx.fillStyle = "#f3ecd9";
    ctx.beginPath();
    ctx.arc(300, 296, 24, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    strokeLine(ctx, 276, 296, 324, 296, "#e4572e", 5);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 3.4;
    for (const sx of [290, 304]) {
      ctx.beginPath();
      ctx.moveTo(sx, 288);
      ctx.bezierCurveTo(sx - 6, 278, sx + 6, 272, sx, 262 + 14);
      ctx.stroke();
    }
  }

  // ---- right stall ----
  fillRoundRect(ctx, 372, 392, 196, 118, 6, "#4d2c3a");
  fillRoundRect(ctx, 364, 486, 212, 20, 5, "#6e3f4a");
  strokeLine(ctx, 386, 392, 386, 322, "#331d28", 7);
  strokeLine(ctx, 554, 392, 554, 322, "#331d28", 7);
  for (let i = 0; i < 8; i++) {
    const x = 360 + i * 28;
    polygon(ctx, [x, 330, x + 28, 330, x + 36, 366, x - 8, 366], i % 2 ? "#f3e3c2" : "#2a7d6e");
    disc(ctx, x + 14, 366, 14, i % 2 ? "#f3e3c2" : "#2a7d6e", 0.42);
  }
  // Row of glowing jars — the twin sneaks in one extra.
  const jarColors = ["#f2b138", "#e76f9b", "#7fd8e8", "#a8e063", "#e4572e"];
  const jarCount = on("extra-jar") ? 6 : 5;
  for (let i = 0; i < jarCount; i++) {
    const x = 398 + i * 30;
    glow(ctx, x, 458, 24, jarColors[i % jarColors.length], 0.45);
    fillRoundRect(ctx, x - 11, 440, 22, 34, 8, jarColors[i % jarColors.length]);
    fillRoundRect(ctx, x - 8, 434, 16, 8, 3, "#5e3423");
    disc(ctx, x - 4, 452, 3.4, "rgba(255,255,255,0.75)");
  }
  drawLantern(ctx, 470, 388, 21, "#f2b138", "#b87a1e");
  // Small lantern on a pole at the far right — missing in the twin.
  strokeLine(ctx, 578, 470, 578, 300, "#241a30", 5);
  if (!on("pole-lantern")) {
    strokeLine(ctx, 578, 300, 548, 300, "#241a30", 4);
    drawLantern(ctx, 548, 322, 15, "#e76f9b", "#a83a63");
  }
  // Cat asleep on the right roof — gone in the twin.
  if (!on("roof-cat")) drawCat(ctx, 452, 248, 20, "#100c2c", "#ffd166");

  // Crates and a barrel in the foreground.
  fillRoundRect(ctx, 66, 532, 54, 44, 4, "#7a4a2a");
  fillRoundRect(ctx, 78, 498, 44, 38, 4, "#8f5a33");
  ctx.strokeStyle = "rgba(50,28,10,0.55)";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(66, 532, 54, 44);
  ctx.strokeRect(78, 498, 44, 38);
  for (let i = 0; i < 5; i++) disc(ctx, 86 + (i % 3) * 15, 494 - Math.floor(i / 3) * 11, 8, "#f2994a");
  fillRoundRect(ctx, 492, 524, 46, 56, 9, "#6e4525");
  strokeLine(ctx, 492, 540, 538, 540, "#3c2415", 4);
  strokeLine(ctx, 492, 564, 538, 564, "#3c2415", 4);

  // Crowd silhouettes along the bottom.
  const crowd = [
    [168, 596, 30, "#1d1740"], [228, 608, 34, "#241c4e"], [300, 600, 30, "#1a1438"],
    [368, 610, 35, "#221a48"], [428, 598, 29, "#1d1740"],
  ];
  crowd.forEach(([x, y, s, color], i) => {
    disc(ctx, x, y - s * 0.72, s * 0.34, color);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.55, s * 0.62, s * 0.78, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - s * 0.62, y + s * 0.5, s * 1.24, s);
    if (i === 1) {
      // One market-goer wears a hat — its colour changes in the twin.
      const hat = on("hat-colour") ? "#2a9d8f" : "#e4572e";
      disc(ctx, x, y - s * 0.98, s * 0.5, hat, 0.34);
      fillRoundRect(ctx, x - s * 0.3, y - s * 1.32, s * 0.6, s * 0.4, 6, hat);
    }
    if (i === 3) {
      strokeLine(ctx, x + s * 0.4, y - s * 0.2, x + s * 0.95, y - s * 0.75, color, 7);
      drawLantern(ctx, x + s * 1.05, y - s * 0.62, 13, "#ffd166", "#c98a2b");
    }
  });

  vignette(ctx, 0.3);
}

/* ================= 2 · Harbor Dawn ================= */

function drawSailboat(ctx, x, y, s, hullColor, sailColor, flagColor) {
  polygon(ctx, [x - 34 * s, y, x + 38 * s, y, x + 26 * s, y + 15 * s, x - 22 * s, y + 15 * s], hullColor);
  strokeLine(ctx, x, y, x, y - 74 * s, "#3a2a1c", 3.4 * s);
  polygon(ctx, [x + 3 * s, y - 70 * s, x + 3 * s, y - 6 * s, x + 30 * s, y - 8 * s], sailColor);
  polygon(ctx, [x - 3 * s, y - 62 * s, x - 3 * s, y - 6 * s, x - 24 * s, y - 8 * s], "#f7efdd");
  polygon(ctx, [x, y - 74 * s, x + 17 * s, y - 68 * s, x, y - 62 * s], flagColor);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.ellipse(x, y + 20 * s, 40 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintHarborDawn(ctx, alt) {
  const on = (id) => alt.has(id);
  const rand = seededRandom(2202);

  skyGradient(ctx, [[0, "#2e4a7a"], [0.34, "#7a6aa8"], [0.58, "#e88ca0"], [0.8, "#ffb877"], [1, "#ffd9a0"]], 0, 0, SCENE_W, 360);
  speckleField(ctx, rand, 40, 0, 120, "#ffffff", 1.2);

  // Sun low over the water.
  glow(ctx, 218, 330, 190, "#ffb877", 0.75);
  disc(ctx, 218, 330, 52, "#ffe3ae");
  disc(ctx, 218, 330, 42, "#fff0cd");

  // Layered dawn clouds.
  const cloud = (x, y, w, color) => {
    ctx.fillStyle = color;
    for (const [dx, dy, r] of [[0, 0, 0.32], [-0.3, 0.08, 0.24], [0.3, 0.06, 0.26], [0.08, -0.14, 0.22]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * w, y + dy * w * 0.4, r * w, r * w * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  cloud(110, 92, 190, "rgba(70,58,120,0.75)");
  cloud(420, 70, 230, "rgba(84,66,128,0.7)");
  cloud(300, 168, 260, "rgba(232,140,160,0.55)");
  cloud(96, 216, 170, "rgba(255,168,140,0.5)");
  cloud(520, 196, 180, "rgba(255,168,140,0.45)");

  // Gulls — one is missing in the twin.
  drawBird(ctx, 120, 150, 17, "#2c2c50", 0.4);
  drawBird(ctx, 176, 122, 13, "#2c2c50", -0.2);
  if (!on("missing-gull")) drawBird(ctx, 330, 104, 15, "#2c2c50", 0.3);
  drawBird(ctx, 392, 140, 11, "#3a3a66", 0);
  drawBird(ctx, 84, 196, 12, "#3a3a66", 0.2);

  // Far headland.
  polygon(ctx, [0, 352, 120, 306, 238, 338, 330, 352, 0, 366], "#4a4478");
  polygon(ctx, [600, 352, 600, 300, 520, 322, 452, 352], "#554e86");

  // Sea.
  skyGradient(ctx, [[0, "#e8977a"], [0.18, "#b06a8a"], [0.5, "#4a5a96"], [1, "#26355e"]], 0, 352, SCENE_W, 200);
  // Sun glitter path.
  for (let i = 0; i < 46; i++) {
    const y = 360 + rand() * 180;
    const spread = 14 + (y - 352) * 0.32;
    const x = 218 + (rand() - 0.5) * 2 * spread;
    const w = 8 + rand() * 26;
    ctx.fillStyle = `rgba(255,${190 + Math.floor(rand() * 50)},130,${0.35 + rand() * 0.5})`;
    fillRoundRect(ctx, x - w / 2, y, w, 3.2, 2, ctx.fillStyle);
  }
  // Wave flecks.
  ctx.strokeStyle = "rgba(220,235,255,0.4)";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 34; i++) {
    const x = rand() * SCENE_W;
    const y = 366 + rand() * 176;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 9, y - 4, x + 18, y);
    ctx.stroke();
  }

  // Boats. The big one's sail and flag change in the twin.
  drawSailboat(ctx, 150, 428, 1.05, "#7a3b2e", on("sail-colour") ? "#2a9d8f" : "#e4572e",
    on("mast-flag") ? "#f2b138" : "#e76f9b");
  drawSailboat(ctx, 330, 398, 0.62, "#2e4a6e", "#f7efdd", "#2a9d8f");
  drawSailboat(ctx, 428, 446, 0.8, "#4a3a6e", "#ffd166", "#e4572e");
  // Little rowboat with a lantern.
  polygon(ctx, [238, 492, 316, 492, 300, 508, 254, 508], "#5e3423");
  strokeLine(ctx, 300, 492, 300, 462, "#3a2a1c", 3);
  glow(ctx, 300, 456, 26, "#ffd166", 0.6);
  disc(ctx, 300, 456, 7, "#ffe3a1");

  // Buoy — only the twin has it.
  if (on("extra-buoy")) {
    polygon(ctx, [96, 512, 122, 512, 114, 486, 104, 486], "#e0472f");
    fillRoundRect(ctx, 101, 496, 16, 7, 2, "#f7efdd");
    disc(ctx, 109, 482, 5, "#ffd166");
  }

  // Lighthouse on its rock, right side.
  polygon(ctx, [452, 470, 600, 470, 600, 540, 500, 522, 462, 500], "#33305c");
  polygon(ctx, [470, 470, 530, 428, 588, 470], "#3f3b6e");
  const lhX = 528;
  for (let i = 0; i < 4; i++) {
    const y = 428 - i * 34;
    const wTop = 21 - i * 2.4;
    const wBot = 23.4 - i * 2.4;
    let color = i % 2 ? "#f3ecd9" : "#d64541";
    if (on("lighthouse-band") && i === 1) color = "#2a6db0";
    polygon(ctx, [lhX - wBot, y, lhX + wBot, y, lhX + wTop, y - 34, lhX - wTop, y - 34], color);
  }
  fillRoundRect(ctx, lhX - 17, 276, 34, 18, 3, "#2c2c50");
  if (!on("lamp-dark")) {
    glow(ctx, lhX, 285, 66, "#ffe9a8", 0.85);
    disc(ctx, lhX, 285, 10, "#fff3cf");
    ctx.fillStyle = "rgba(255,233,168,0.16)";
    polygon(ctx, [lhX - 8, 285, 300, 238, 300, 300, lhX - 8, 296], "rgba(255,233,168,0.16)");
  } else {
    disc(ctx, lhX, 285, 10, "#5a5a7a");
  }
  polygon(ctx, [lhX - 20, 276, lhX + 20, 276, lhX, 250], "#2c2c50");
  disc(ctx, lhX, 246, 4.5, "#ffd166");
  fillRoundRect(ctx, lhX - 7, 396, 14, 24, 6, "#2c2c50");
  disc(ctx, lhX, 356, 6, "#ffe3a1");

  // Foreground dock.
  skyGradient(ctx, [[0, "#6e4a2e"], [1, "#45301e"]], 0, 540, SCENE_W, 100);
  for (let i = 0; i < 9; i++) {
    strokeLine(ctx, i * 72 - 20, 640, i * 62 + 30, 540, "rgba(30,18,8,0.55)", 4);
  }
  strokeLine(ctx, 0, 542, 600, 542, "#8f6238", 5);
  for (const px of [40, 210, 380]) fillRoundRect(ctx, px, 520, 16, 66, 4, "#4a3220");
  // Crates, rope coil, barrels — one barrel vanishes in the twin.
  fillRoundRect(ctx, 64, 566, 56, 48, 4, "#8f5a33");
  ctx.strokeStyle = "rgba(50,28,10,0.6)";
  ctx.lineWidth = 2.6;
  ctx.strokeRect(64, 566, 56, 48);
  strokeLine(ctx, 64, 566, 120, 614, "rgba(50,28,10,0.45)", 2.4);
  strokeLine(ctx, 120, 566, 64, 614, "rgba(50,28,10,0.45)", 2.4);
  ring(ctx, 168, 600, 24, "#c9a86a", 6);
  ring(ctx, 168, 600, 13, "#b8945a", 5);
  const barrel = (x) => {
    fillRoundRect(ctx, x, 556, 42, 58, 10, "#7a4a2a");
    strokeLine(ctx, x, 572, x + 42, 572, "#3c2415", 4);
    strokeLine(ctx, x, 598, x + 42, 598, "#3c2415", 4);
  };
  barrel(452);
  if (!on("missing-barrel")) barrel(502);
  // Fisher silhouette with a rod.
  const fx = 262, fy = 540;
  disc(ctx, fx, fy - 52, 11, "#1d1a3a");
  disc(ctx, fx, fy - 60, 16, "#1d1a3a", 0.32);
  strokeLine(ctx, fx, fy - 42, fx - 3, fy, "#1d1a3a", 13);
  strokeLine(ctx, fx, fy - 34, fx + 26, fy - 46, "#1d1a3a", 7);
  strokeLine(ctx, fx + 24, fy - 46, fx + 96, fy - 92, "#1d1a3a", 3);
  strokeLine(ctx, fx + 96, fy - 92, fx + 96, fy - 30, "rgba(240,240,255,0.65)", 1.6);
  disc(ctx, fx + 96, fy - 28, 3.4, "#e4572e");

  vignette(ctx, 0.26);
}

/* ================= 3 · Alpine Cabin ================= */

function paintAlpineCabin(ctx, alt) {
  const on = (id) => alt.has(id);
  const rand = seededRandom(3303);

  skyGradient(ctx, [[0, "#1c2a52"], [0.5, "#3a4a7e"], [0.82, "#8a7aa8"], [1, "#d9a8a0"]], 0, 0, SCENE_W, 400);
  speckleField(ctx, rand, 110, 0, 240, "#ffffff", 1.4);
  // Moon — full, or crescent in the twin.
  glow(ctx, 96, 84, 84, "#dfe9ff", 0.55);
  disc(ctx, 96, 84, 30, "#f2f5ff");
  disc(ctx, 86, 76, 6, "#ccd6ee");
  disc(ctx, 106, 94, 4.4, "#ccd6ee");
  if (on("moon-crescent")) disc(ctx, 116, 72, 27, "#22335e");
  sparkle(ctx, 520, 70, 8, "#ffffff");
  sparkle(ctx, 330, 52, 6, "#dfe9ff");

  // Mountain ranges, far then near.
  const ridge = (base, peaks, color, snow) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, base);
    for (const [x, y] of peaks) ctx.lineTo(x, y);
    ctx.lineTo(SCENE_W, base);
    ctx.closePath();
    ctx.fill();
    if (snow) {
      for (let i = 1; i < peaks.length - 1; i += 2) {
        const [x, y] = peaks[i];
        polygon(ctx, [x - 30, y + 42, x, y, x + 30, y + 42, x + 12, y + 30, x, y + 44, x - 12, y + 30], snow);
      }
    }
  };
  ridge(380, [[0, 300], [90, 168], [168, 268], [262, 140], [348, 262], [448, 178], [528, 272], [600, 210]], "#5a6aa0", "#e8eefc");
  ridge(420, [[0, 360], [70, 252], [150, 340], [238, 238], [330, 348], [430, 262], [512, 344], [600, 286]], "#3c4a78", "#d4def4");

  // Snowfield.
  skyGradient(ctx, [[0, "#e9eef8"], [1, "#b9c6e2"]], 0, 400, SCENE_W, 240);
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.beginPath();
  ctx.ellipse(150, 470, 230, 44, 0, 0, Math.PI * 2);
  ctx.ellipse(480, 520, 240, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  speckleField(ctx, rand, 70, 420, 630, "#ffffff", 1.6);

  // Pine forest edges.
  drawPine(ctx, 36, 486, 190, "#1e3d3a", "#e9eef8");
  drawPine(ctx, 84, 500, 150, "#24504a", "#e9eef8");
  drawPine(ctx, 566, 492, 196, "#1e3d3a", "#e9eef8");
  drawPine(ctx, 520, 506, 142, "#24504a", "#e9eef8");
  drawPine(ctx, 452, 470, 108, "#2a5a52", "#e9eef8");
  drawPine(ctx, 140, 462, 96, "#2a5a52", "#e9eef8");
  // Star on the tall right pine — only in the original.
  if (!on("pine-star")) {
    glow(ctx, 566, 288, 30, "#ffd166", 0.7);
    sparkle(ctx, 566, 288, 13, "#ffd166");
  }

  // ---- cabin ----
  const cx = 196, cy = 470;
  fillRoundRect(ctx, cx, cy - 96, 208, 104, 5, "#6e4525");
  for (let i = 0; i < 5; i++) strokeLine(ctx, cx + 4, cy - 78 + i * 20, cx + 204, cy - 78 + i * 20, "rgba(40,22,8,0.5)", 3);
  // Roof with snow.
  polygon(ctx, [cx - 26, cy - 92, cx + 234, cy - 92, cx + 104, cy - 176], "#4a3220");
  polygon(ctx, [cx - 26, cy - 92, cx + 234, cy - 92, cx + 218, cy - 106, cx - 10, cy - 106], "#f2f5ff");
  polygon(ctx, [cx + 40, cy - 140, cx + 104, cy - 176, cx + 168, cy - 140, cx + 130, cy - 128, cx + 104, cy - 140, cx + 78, cy - 128], "#eef2fc");
  // Icicles — the twin loses a couple.
  const icicles = on("icicles") ? [0, 3, 5] : [0, 1, 2, 3, 4, 5];
  for (const i of icicles) {
    const x = cx + 6 + i * 38;
    polygon(ctx, [x, cy - 92, x + 9, cy - 92, x + 4.5, cy - 66 - (i % 3) * 7], "rgba(210,230,250,0.9)");
  }
  // Chimney and smoke — one puff fewer in the twin.
  fillRoundRect(ctx, cx + 150, cy - 188, 30, 56, 3, "#7a4a3a");
  fillRoundRect(ctx, cx + 146, cy - 194, 38, 10, 3, "#f2f5ff");
  const puffs = on("smoke-puff") ? 3 : 4;
  for (let i = 0; i < puffs; i++) {
    const px = cx + 168 + i * 17;
    const py = cy - 212 - i * 26;
    ctx.fillStyle = `rgba(238,242,252,${0.92 - i * 0.16})`;
    ctx.beginPath();
    ctx.arc(px, py, 13 + i * 5, 0, Math.PI * 2);
    ctx.arc(px + 12 + i * 3, py + 5, 10 + i * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door with wreath.
  fillRoundRect(ctx, cx + 84, cy - 72, 42, 80, 8, "#4a2c18");
  ring(ctx, cx + 105, cy - 48, 13, "#2a7d4a", 6);
  disc(ctx, cx + 105, cy - 61, 4, "#d64541");
  disc(ctx, cx + 94, cy - 40, 3.4, "#d64541");
  disc(ctx, cx + 116, cy - 40, 3.4, "#d64541");
  disc(ctx, cx + 118, cy - 30, 3.6, "#ffd166");
  // Windows — the left curtain changes colour in the twin.
  const windowUnit = (x, curtain) => {
    glow(ctx, x + 24, cy - 52, 52, "#ffcf7a", 0.5);
    fillRoundRect(ctx, x, cy - 76, 48, 48, 5, "#3c2415");
    fillRoundRect(ctx, x + 4, cy - 72, 40, 40, 3, "#ffcf7a");
    polygon(ctx, [x + 4, cy - 72, x + 20, cy - 72, x + 12, cy - 44, x + 4, cy - 44], curtain);
    polygon(ctx, [x + 44, cy - 72, x + 28, cy - 72, x + 36, cy - 44, x + 44, cy - 44], curtain);
    strokeLine(ctx, x + 24, cy - 72, x + 24, cy - 32, "#3c2415", 3);
    strokeLine(ctx, x + 4, cy - 52, x + 44, cy - 52, "#3c2415", 3);
    fillRoundRect(ctx, x - 3, cy - 30, 54, 7, 3, "#f2f5ff");
  };
  windowUnit(cx + 18, on("curtain-colour") ? "#2a6db0" : "#c93b3b");
  windowUnit(cx + 142, "#c93b3b");
  // Festoon lights under the eaves.
  strokeCatenary(ctx, cx - 14, cy - 88, cx + 222, cy - 88, 20, "rgba(20,14,8,0.7)", 2);
  const bulbColors = ["#e4572e", "#ffd166", "#2a9d8f", "#e76f9b", "#7fd8e8"];
  for (let i = 1; i < 12; i++) {
    const [x, y] = catenaryPoint(cx - 14, cy - 88, cx + 222, cy - 88, 20, i / 12);
    glow(ctx, x, y + 8, 15, bulbColors[i % 5], 0.55);
    disc(ctx, x, y + 8, 4.2, bulbColors[i % 5]);
  }
  // Firewood stack.
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 4 - (r === 2 ? 1 : 0); i++) {
      const x = cx + 216 + i * 17 + r * 8;
      const y = cy - 6 - r * 15;
      disc(ctx, x, y, 8, "#a9743f");
      ring(ctx, x, y, 4.6, "#7a4a2a", 1.8);
    }
  }

  // Path of footprints to the door.
  ctx.fillStyle = "rgba(140,160,200,0.55)";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(300 + (i % 2 ? 13 : -13), 492 + i * 24, 8, 12, (i % 2 ? 0.3 : -0.3), 0, Math.PI * 2);
    ctx.fill();
  }

  // Snowman — scarf colour changes in the twin.
  const sx = 112, sy = 566;
  disc(ctx, sx, sy, 34, "#f7faff");
  disc(ctx, sx, sy - 46, 24, "#f7faff");
  disc(ctx, sx, sy - 82, 17, "#f7faff");
  disc(ctx, sx - 6, sy - 86, 2.6, "#22223a");
  disc(ctx, sx + 6, sy - 86, 2.6, "#22223a");
  polygon(ctx, [sx, sy - 80, sx + 22, sy - 76, sx, sy - 73], "#f2994a");
  disc(ctx, sx, sy - 52, 3, "#22223a");
  disc(ctx, sx, sy - 40, 3, "#22223a");
  const scarf = on("scarf-colour") ? "#2a9d8f" : "#d64541";
  ctx.strokeStyle = scarf;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(sx, sy - 68, 15, 0.15 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  fillRoundRect(ctx, sx + 8, sy - 66, 11, 30, 4, scarf);
  strokeLine(ctx, sx - 22, sy - 52, sx - 52, sy - 78, "#5e4020", 4.4);
  strokeLine(ctx, sx + 22, sy - 52, sx + 50, sy - 84, "#5e4020", 4.4);

  // Deer — the twin's deer lost an antler.
  const dx = 470, dy = 556;
  ctx.fillStyle = "#8a5a3a";
  ctx.beginPath();
  ctx.ellipse(dx, dy, 42, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(dx + 38, dy - 26, 13, 22, -0.5, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, dx + 52, dy - 46, 13, "#96633e");
  disc(ctx, dx + 63, dy - 42, 5, "#5e3a22");
  disc(ctx, dx + 50, dy - 50, 2.8, "#1c1410");
  polygon(ctx, [dx + 40, dy - 56, dx + 30, dy - 70, dx + 46, dy - 62], "#8a5a3a");
  const antler = (x, flip) => {
    ctx.strokeStyle = "#6e4a2a";
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, dy - 56);
    ctx.quadraticCurveTo(x + 4 * flip, dy - 78, x + 14 * flip, dy - 88);
    ctx.moveTo(x + 6 * flip, dy - 72);
    ctx.lineTo(x + 16 * flip, dy - 76);
    ctx.moveTo(x + 10 * flip, dy - 82);
    ctx.lineTo(x + 20 * flip, dy - 84);
    ctx.stroke();
  };
  antler(dx + 46, 1);
  if (!on("deer-antler")) antler(dx + 56, 1);
  for (const [lx, ly] of [[-30, 34], [-16, 38], [24, 38], [36, 32]]) {
    strokeLine(ctx, dx + lx, dy + 16, dx + lx + (lx > 0 ? 3 : -3), dy + 16 + ly, "#7a4e30", 6.4);
  }
  disc(ctx, dx - 42, dy - 8, 8, "#f2e8dc");
  for (let i = 0; i < 6; i++) disc(ctx, dx - 24 + rand() * 48, dy - 12 + rand() * 20, 3.2, "rgba(242,232,220,0.8)");

  // Sled leaning by the fence — its colour changes in the twin.
  const sledColor = on("sled-colour") ? "#2a6db0" : "#c93b3b";
  for (let i = 0; i < 4; i++) {
    strokeLine(ctx, 196 + i * 3, 600 - i * 9, 262 + i * 3, 592 - i * 9, sledColor, 5);
  }
  ctx.strokeStyle = "#5e4020";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(196, 612);
  ctx.lineTo(268, 604);
  ctx.quadraticCurveTo(286, 602, 284, 588);
  ctx.stroke();
  // Fence posts.
  for (const fx of [316, 362, 408]) {
    fillRoundRect(ctx, fx, 560, 9, 44, 3, "#6e4a2a");
    fillRoundRect(ctx, fx - 2, 556, 13, 8, 3, "#f2f5ff");
  }
  strokeLine(ctx, 312, 576, 420, 570, "#7a5636", 5);
  strokeLine(ctx, 312, 594, 420, 588, "#7a5636", 5);

  vignette(ctx, 0.24);
}

/* ================= 4 · Botanical Greenhouse ================= */

function drawPottedPlant(ctx, x, y, s, potColor, leafColor, flowerColor = null) {
  // y is the base of the pot.
  polygon(ctx, [x - 17 * s, y - 26 * s, x + 17 * s, y - 26 * s, x + 12 * s, y, x - 12 * s, y], potColor);
  fillRoundRect(ctx, x - 19 * s, y - 32 * s, 38 * s, 9 * s, 3 * s, potColor);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    drawLeaf(ctx, x, y - 30 * s, (34 + (i % 3) * 9) * s, a, leafColor);
  }
  if (flowerColor) {
    drawFlower(ctx, x - 12 * s, y - 58 * s, 8 * s, flowerColor);
    drawFlower(ctx, x + 13 * s, y - 66 * s, 7 * s, flowerColor);
    drawFlower(ctx, x + 1 * s, y - 76 * s, 8.5 * s, flowerColor);
  }
}

function paintGreenhouse(ctx, alt) {
  const on = (id) => alt.has(id);
  const rand = seededRandom(4404);

  skyGradient(ctx, [[0, "#bfe6d8"], [0.55, "#e6f2d8"], [1, "#f7ecc8"]]);
  // Sun disc behind the glass.
  glow(ctx, 470, 104, 150, "#ffe9a8", 0.8);
  disc(ctx, 470, 104, 44, "#fff3cf");
  // Distant garden blobs outside the glass.
  for (let i = 0; i < 16; i++) {
    disc(ctx, rand() * SCENE_W, 210 + rand() * 190, 30 + rand() * 52,
      `rgba(${90 + Math.floor(rand() * 50)},${160 + Math.floor(rand() * 40)},110,0.35)`);
  }
  // Sun rays.
  polygon(ctx, [430, 60, 512, 60, 330, 640, 150, 640], "rgba(255,240,190,0.16)");
  polygon(ctx, [540, 90, 590, 110, 520, 640, 420, 640], "rgba(255,240,190,0.13)");

  // Glasshouse frame: arched ribs and panes.
  ctx.strokeStyle = "rgba(46,90,80,0.85)";
  ctx.lineWidth = 5;
  for (const rx of [70, 190, 300, 410, 530]) {
    ctx.beginPath();
    ctx.moveTo(rx, 640);
    ctx.quadraticCurveTo(rx + (300 - rx) * 0.24, 210, 300 + (rx - 300) * 0.52, 66);
    ctx.stroke();
  }
  for (const [ry, sag] of [[150, 26], [252, 16], [366, 8]]) {
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(6, ry + 60);
    ctx.quadraticCurveTo(300, ry - sag, 594, ry + 60);
    ctx.stroke();
  }
  strokeLine(ctx, 300, 40, 300, 86, "rgba(46,90,80,0.9)", 5);
  disc(ctx, 300, 36, 9, "#2e5a50");
  // Hanging planters from the ribs.
  const hanging = [[128, 196], [300, 150], [468, 200]];
  hanging.forEach(([x, y], i) => {
    strokeLine(ctx, x, y - 74, x, y - 14, "rgba(46,90,80,0.8)", 2.4);
    ctx.fillStyle = "#b85c38";
    ctx.beginPath();
    ctx.arc(x, y - 14, 24, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    const leafColor = (on("hanging-plant") && i === 1) ? "#c9557a" : "#2f8f5b";
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * (0.08 + k * 0.105);
      const len = 30 + (k % 3) * 13;
      drawLeaf(ctx, x + Math.cos(a) * 16, y - 16 + Math.sin(a) * 6, len, a + 0.5, leafColor);
    }
    for (let k = 0; k < 5; k++) {
      const vx = x - 20 + k * 10;
      strokeLine(ctx, vx, y + 2, vx + (k - 2) * 3, y + 34 + (k % 2) * 16, leafColor, 2.6);
      drawLeaf(ctx, vx + (k - 2) * 3, y + 36 + (k % 2) * 16, 13, 1.1, leafColor);
    }
  });

  // Floor tiles.
  skyGradient(ctx, [[0, "#d9c49a"], [1, "#b39468"]], 0, 520, SCENE_W, 120);
  for (let i = 0; i < 8; i++) strokeLine(ctx, i * 84 - 30, 640, i * 70 + 16, 520, "rgba(110,84,48,0.5)", 2.4);
  strokeLine(ctx, 0, 556, 600, 556, "rgba(110,84,48,0.45)", 2.4);
  strokeLine(ctx, 0, 596, 600, 596, "rgba(110,84,48,0.45)", 2.4);

  // Back shelf with small pots.
  fillRoundRect(ctx, 44, 404, 512, 12, 4, "#7a5636");
  strokeLine(ctx, 70, 416, 70, 470, "#5e4020", 7);
  strokeLine(ctx, 530, 416, 530, 470, "#5e4020", 7);
  drawPottedPlant(ctx, 96, 404, 0.82, "#b85c38", "#2f8f5b", "#e76f9b");
  drawPottedPlant(ctx, 196, 404, 0.95, "#2a7d8f", "#3aa655");
  drawPottedPlant(ctx, 300, 404, 0.8, "#c98a2b", "#2f8f5b", "#f2b138");
  drawPottedPlant(ctx, 404, 404, 0.95, "#8a5aa8", "#3aa655");
  drawPottedPlant(ctx, 500, 404, 0.82, "#b85c38", "#2f8f5b", "#7fd8e8");

  // Big monstera, left foreground — a leaf goes missing in the twin.
  const mx = 104, my = 612;
  polygon(ctx, [mx - 42, my - 64, mx + 42, my - 64, mx + 32, my, mx - 32, my], "#a84e30");
  fillRoundRect(ctx, mx - 46, my - 78, 92, 18, 6, "#bc5c38");
  const monsteraLeaf = (x, y, len, angle) => {
    drawLeaf(ctx, x, y, len, angle, "#1f7a4a");
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    for (const t of [0.3, 0.52, 0.74]) {
      strokeLine(ctx, len * t, -len * 0.2, len * t + 6, -2, "rgba(230,245,220,0.75)", 3);
      strokeLine(ctx, len * t, len * 0.2, len * t + 6, 2, "rgba(230,245,220,0.75)", 3);
    }
    ctx.restore();
  };
  strokeLine(ctx, mx, my - 70, mx - 40, my - 150, "#1f7a4a", 6);
  strokeLine(ctx, mx, my - 70, mx + 6, my - 178, "#1f7a4a", 6);
  strokeLine(ctx, mx, my - 70, mx + 52, my - 138, "#1f7a4a", 6);
  monsteraLeaf(mx - 40, my - 150, 96, -2.5);
  monsteraLeaf(mx + 6, my - 178, 108, -1.65);
  if (!on("monstera-leaf")) monsteraLeaf(mx + 52, my - 138, 88, -0.55);

  // Hero flower bush, centre — blooms change colour in the twin.
  const bx = 300, by = 616;
  polygon(ctx, [bx - 52, by - 56, bx + 52, by - 56, bx + 40, by, bx - 40, by], "#2e6e5e");
  fillRoundRect(ctx, bx - 56, by - 70, 112, 18, 6, "#35806c");
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i - 5.5) * 0.3;
    drawLeaf(ctx, bx, by - 62, 74 + (i % 3) * 16, a, i % 2 ? "#2f8f5b" : "#3aa655");
  }
  const bloom = on("bloom-colour") ? "#4a7fd4" : "#e0477a";
  const blooms = [[-46, -128, 17], [0, -152, 20], [48, -124, 16], [-22, -104, 14], [26, -100, 14]];
  for (const [ox, oy, r] of blooms) drawFlower(ctx, bx + ox, by + oy, r, bloom);

  // Right foreground: striped pot with flowers.
  const px = 486, py = 614;
  polygon(ctx, [px - 40, py - 60, px + 40, py - 60, px + 30, py, px - 30, py], "#e8e0cc");
  // The pot's stripe changes colour in the twin.
  ctx.fillStyle = on("pot-stripe") ? "#2a9d8f" : "#e4572e";
  ctx.beginPath();
  ctx.moveTo(px - 37, py - 44);
  ctx.lineTo(px + 37, py - 44);
  ctx.lineTo(px + 34, py - 26);
  ctx.lineTo(px - 34, py - 26);
  ctx.closePath();
  ctx.fill();
  fillRoundRect(ctx, px - 44, py - 74, 88, 17, 6, "#d9cdb2");
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.36;
    drawLeaf(ctx, px, py - 68, 66 + (i % 3) * 14, a, "#2f8f5b");
  }
  drawFlower(ctx, px - 30, py - 128, 13, "#f2b138");
  drawFlower(ctx, px + 28, py - 140, 12, "#f2b138");

  // Watering can — recoloured in the twin.
  const canColor = on("watering-can") ? "#e76f9b" : "#3a86b8";
  const wx = 398, wy = 606;
  fillRoundRect(ctx, wx - 26, wy - 40, 52, 42, 9, canColor);
  polygon(ctx, [wx - 24, wy - 34, wx - 58, wy - 52, wx - 52, wy - 38, wx - 24, wy - 18], canColor);
  disc(ctx, wx - 58, wy - 48, 9, canColor, 0.7);
  ctx.strokeStyle = canColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(wx + 30, wy - 24, 17, -1.2, 1.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(wx, wy - 40, 20, Math.PI, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 6; i++) disc(ctx, wx - 66 - rand() * 16, wy - 34 + rand() * 30, 2.6, "rgba(90,170,230,0.85)");

  // Butterfly — gone in the twin; a bee appears instead elsewhere.
  if (!on("butterfly")) {
    const fx2 = 212, fy2 = 268;
    ctx.fillStyle = "#8a5aa8";
    ctx.beginPath();
    ctx.ellipse(fx2 - 15, fy2 - 8, 16, 10, -0.6, 0, Math.PI * 2);
    ctx.ellipse(fx2 + 15, fy2 - 8, 16, 10, 0.6, 0, Math.PI * 2);
    ctx.ellipse(fx2 - 12, fy2 + 8, 12, 8, 0.5, 0, Math.PI * 2);
    ctx.ellipse(fx2 + 12, fy2 + 8, 12, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, fx2 - 17, fy2 - 10, 4, "#ffd166");
    disc(ctx, fx2 + 17, fy2 - 10, 4, "#ffd166");
    fillRoundRect(ctx, fx2 - 3, fy2 - 14, 6, 30, 3, "#33305c");
    strokeLine(ctx, fx2, fy2 - 14, fx2 - 9, fy2 - 26, "#33305c", 2);
    strokeLine(ctx, fx2, fy2 - 14, fx2 + 9, fy2 - 26, "#33305c", 2);
  }
  if (on("extra-bee")) {
    const ex = 392, ey = 300;
    ctx.fillStyle = "rgba(240,248,255,0.85)";
    ctx.beginPath();
    ctx.ellipse(ex - 6, ey - 13, 12, 6, -0.5, 0, Math.PI * 2);
    ctx.ellipse(ex + 8, ey - 13, 12, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();
    disc(ctx, ex, ey, 13, "#f2b138", 0.82);
    ctx.fillStyle = "#33305c";
    ctx.fillRect(ex - 8, ey - 10, 6, 20);
    ctx.fillRect(ex + 3, ey - 10, 6, 20);
  }

  // Little chalk sign among the pots.
  strokeLine(ctx, 196, 612, 196, 556, "#5e4020", 5);
  fillRoundRect(ctx, 162, 520, 68, 40, 6, "#2e4a42");
  ctx.strokeStyle = "#f3ecd9";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(196, 548);
  ctx.quadraticCurveTo(196, 534, 188, 530);
  ctx.moveTo(196, 548);
  ctx.quadraticCurveTo(196, 534, 205, 529);
  ctx.stroke();
  drawFlower(ctx, 196, 532, 6, "#ffd166");

  vignette(ctx, 0.18);
}

/* ================= 5 · Retro Arcade ================= */

function drawCabinet(ctx, x, y, w, h, body, screen, icon) {
  // y is the floor line; the cabinet stands w wide, h tall.
  fillRoundRect(ctx, x, y - h, w, h, 10, body);
  fillRoundRect(ctx, x + 6, y - h + 8, w - 12, 30, 6, "rgba(10,8,30,0.55)");
  ctx.fillStyle = "#ffe9b0";
  ctx.font = `800 ${Math.round(w * 0.17)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(icon.label, x + w / 2, y - h + 31);
  // Screen with a glowing game icon.
  fillRoundRect(ctx, x + 10, y - h + 48, w - 20, h * 0.34, 8, "#0d1230");
  const sx = x + w / 2, sy = y - h + 48 + h * 0.17;
  glow(ctx, sx, sy, w * 0.42, screen, 0.65);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 5; i++) {
    strokeLine(ctx, x + 12, y - h + 48 + i * h * 0.068, x + w - 12, y - h + 48 + i * h * 0.068, "rgba(255,255,255,0.13)", 1.4);
  }
  icon.draw(ctx, sx, sy, w * 0.2, screen);
  // Control deck: joystick and buttons.
  polygon(ctx, [x + 6, y - h * 0.34, x + w - 6, y - h * 0.34, x + w + 4, y - h * 0.24, x - 4, y - h * 0.24], "rgba(10,8,30,0.45)");
  strokeLine(ctx, x + w * 0.3, y - h * 0.28, x + w * 0.3, y - h * 0.36, "#d9d9e8", 3.4);
  disc(ctx, x + w * 0.3, y - h * 0.38, w * 0.075, icon.ball);
  const btnColors = ["#e4572e", "#ffd166", "#2a9d8f"];
  btnColors.forEach((c, i) => disc(ctx, x + w * (0.55 + i * 0.16), y - h * 0.285, w * 0.055, c, 0.72));
  // Coin door and side stripe.
  fillRoundRect(ctx, x + w * 0.32, y - h * 0.18, w * 0.36, h * 0.13, 5, "rgba(10,8,30,0.5)");
  disc(ctx, x + w * 0.44, y - h * 0.115, 3.6, "#ffd166");
  disc(ctx, x + w * 0.56, y - h * 0.115, 3.6, "#ffd166");
  ctx.fillStyle = icon.stripe;
  ctx.fillRect(x + 5, y - h + 44, 5, h - 52);
  ctx.fillRect(x + w - 10, y - h + 44, 5, h - 52);
}

const heartIcon = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.95);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.7, y - r * 1.25, x, y - r * 0.45);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.25, x + r * 1.5, y - r * 0.1, x, y + r * 0.95);
  ctx.fill();
};
const starIcon = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rr = i % 2 ? r * 0.48 : r * 1.1;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
};
const rocketIcon = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.15, r * 0.52, r * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();
  polygon(ctx, [x - r * 0.5, y + r * 0.4, x - r * 1.05, y + r * 1.05, x - r * 0.2, y + r * 0.85], color);
  polygon(ctx, [x + r * 0.5, y + r * 0.4, x + r * 1.05, y + r * 1.05, x + r * 0.2, y + r * 0.85], color);
  disc(ctx, x, y - r * 0.4, r * 0.26, "#0d1230");
  polygon(ctx, [x - r * 0.28, y + r * 0.95, x + r * 0.28, y + r * 0.95, x, y + r * 1.5], "#ffb877");
};
const ghostIcon = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y - r * 0.15, r * 0.95, Math.PI, 0);
  ctx.lineTo(x + r * 0.95, y + r * 0.95);
  for (let i = 0; i < 4; i++) {
    ctx.lineTo(x + r * (0.95 - (i + 0.5) * 0.475), y + r * 0.62);
    ctx.lineTo(x + r * (0.95 - (i + 1) * 0.475), y + r * 0.95);
  }
  ctx.closePath();
  ctx.fill();
  disc(ctx, x - r * 0.36, y - r * 0.3, r * 0.2, "#ffffff");
  disc(ctx, x + r * 0.36, y - r * 0.3, r * 0.2, "#ffffff");
  disc(ctx, x - r * 0.3, y - r * 0.24, r * 0.1, "#1c2a6e");
  disc(ctx, x + r * 0.42, y - r * 0.24, r * 0.1, "#1c2a6e");
};

function paintArcade(ctx, alt) {
  const on = (id) => alt.has(id);
  const rand = seededRandom(5505);

  skyGradient(ctx, [[0, "#171233"], [0.6, "#221848"], [1, "#2c1c52"]], 0, 0, SCENE_W, 470);
  // Wall panel stripes.
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.12)";
    ctx.fillRect(i * 60, 0, 60, 470);
  }

  // Neon sign — one letter changes colour in the twin.
  glow(ctx, 300, 84, 210, "#e76f9b", 0.4);
  fillRoundRect(ctx, 148, 38, 304, 92, 18, "rgba(12,8,36,0.88)");
  ctx.strokeStyle = "#7fd8e8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(156, 46, 288, 76, 14);
  ctx.stroke();
  ctx.font = "800 58px sans-serif";
  ctx.textAlign = "center";
  const letters = [["P", "#ff5c8a"], ["L", "#ffd166"], ["A", "#5ce8c8"], ["Y", "#7fa8ff"], ["!", "#ff5c8a"]];
  letters.forEach(([ch, color], i) => {
    const c = (on("neon-letter") && ch === "A") ? "#ff8a3c" : color;
    ctx.fillStyle = c;
    ctx.shadowColor = c;
    ctx.shadowBlur = 18;
    ctx.fillText(ch, 212 + i * 46, 104);
  });
  ctx.shadowBlur = 0;

  // Disco ball with sparkles — one sparkle vanishes in the twin.
  strokeLine(ctx, 84, 0, 84, 52, "rgba(220,220,240,0.6)", 2.4);
  disc(ctx, 84, 84, 33, "#9aa8d8");
  ctx.strokeStyle = "rgba(40,40,90,0.55)";
  ctx.lineWidth = 1.8;
  for (const k of [-0.6, -0.25, 0.1, 0.45, 0.75]) {
    ctx.beginPath();
    ctx.ellipse(84, 84, 33, Math.abs(33 * k) + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(84, 84, Math.abs(33 * k) + 2, 33, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  disc(ctx, 72, 70, 8, "rgba(255,255,255,0.85)");
  sparkle(ctx, 122, 56, 9, "#ffffff");
  sparkle(ctx, 48, 122, 7, "#cfe8ff");
  if (!on("disco-sparkle")) sparkle(ctx, 126, 112, 11, "#ffe9b0");

  // Posters — the right poster's motif changes in the twin.
  const poster = (x, y, bg, drawMotif) => {
    fillRoundRect(ctx, x, y, 74, 98, 5, bg);
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x + 6, y + 6, 62, 86);
    drawMotif(x + 37, y + 44);
    fillRoundRect(ctx, x + 14, y + 78, 46, 6, 3, "rgba(255,255,255,0.65)");
  };
  poster(26, 176, "#2a4a8f", (x, y) => rocketIcon(ctx, x, y, 20, "#ffd166"));
  poster(500, 176, "#6e2a5e", (x, y) => {
    if (on("poster-motif")) ghostIcon(ctx, x, y, 21, "#7fd8e8");
    else starIcon(ctx, x, y, 23, "#ffd166");
  });

  // High-score board — the top score changes in the twin.
  fillRoundRect(ctx, 238, 148, 124, 76, 9, "rgba(10,10,34,0.9)");
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(244, 154, 112, 64);
  ctx.font = "800 13px sans-serif";
  ctx.fillStyle = "#ffd166";
  ctx.fillText("HI-SCORE", 300, 172);
  ctx.font = "700 15px monospace";
  ctx.fillStyle = "#5ce8c8";
  ctx.fillText(on("hi-score") ? "1ST  98150" : "1ST  98750", 300, 194);
  ctx.fillStyle = "#a9aede";
  ctx.fillText("2ND  84200", 300, 212);

  // Carpet with confetti geometry.
  skyGradient(ctx, [[0, "#241448"], [1, "#150c30"]], 0, 470, SCENE_W, 170);
  const confetti = ["#e4572e", "#ffd166", "#2a9d8f", "#e76f9b", "#4a7fd4"];
  for (let i = 0; i < 90; i++) {
    const x = rand() * SCENE_W;
    const y = 482 + rand() * 150;
    const c = confetti[Math.floor(rand() * confetti.length)];
    ctx.globalAlpha = 0.5 + rand() * 0.5;
    if (rand() > 0.55) {
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 12, y - 5);
      ctx.lineTo(x + 22, y + 3);
      ctx.stroke();
    } else {
      disc(ctx, x, y, 3 + rand() * 3.4, c);
    }
  }
  ctx.globalAlpha = 1;
  // Floor glow reflections.
  ctx.fillStyle = "rgba(127,216,232,0.1)";
  ctx.beginPath();
  ctx.ellipse(300, 560, 280, 46, 0, 0, Math.PI * 2);
  ctx.fill();

  // Four cabinets. The second one's screen icon and the third one's
  // joystick ball and stripe change in the twin.
  drawCabinet(ctx, 34, 560, 118, 300, "#8f2a4a", "#ff8fb0",
    { label: "MOON", draw: ghostIcon, ball: "#ffd166", stripe: "#ffd166" });
  drawCabinet(ctx, 166, 576, 126, 322, "#2a4a8f", "#7fd8e8",
    { label: "LOVE", draw: on("screen-icon") ? starIcon : heartIcon, ball: "#e4572e", stripe: "#7fd8e8" });
  drawCabinet(ctx, 306, 576, 126, 322, "#2a7d5e", "#a8e063",
    { label: "ORBIT", draw: rocketIcon, ball: on("joystick-ball") ? "#4a7fd4" : "#e0472f",
      stripe: on("cabinet-stripe") ? "#e76f9b" : "#ffd166" });
  drawCabinet(ctx, 446, 560, 118, 300, "#6e3a9e", "#d8a8ff",
    { label: "STAR", draw: starIcon, ball: "#5ce8c8", stripe: "#d8a8ff" });

  // Stools — one is missing in the twin.
  const stool = (x, y, color) => {
    disc(ctx, x, y, 24, color, 0.42);
    disc(ctx, x, y - 5, 24, color, 0.42);
    strokeLine(ctx, x, y + 4, x, y + 30, "#8a8aa8", 6);
    disc(ctx, x, y + 32, 17, "#5a5a7a", 0.4);
  };
  stool(228, 600, "#c93b3b");
  if (!on("missing-stool")) stool(372, 600, "#2a6db0");

  // Token cup on the floor.
  polygon(ctx, [500, 588, 534, 588, 528, 622, 506, 622], "#e8e0cc");
  fillRoundRect(ctx, 498, 580, 38, 10, 4, "#c93b3b");
  disc(ctx, 508, 578, 7, "#ffd166");
  disc(ctx, 524, 576, 7, "#ffd166");
  disc(ctx, 552, 618, 8, "#ffd166");
  ctx.fillStyle = "#b87a1e";
  ctx.font = "800 10px sans-serif";
  ctx.fillText("25", 552, 622);

  vignette(ctx, 0.34);
}

/* ================= 6 · Desert Oasis ================= */

function drawPalm(ctx, x, baseY, height, lean, frondColor, skipFrond = -1) {
  const topX = x + lean;
  const topY = baseY - height;
  ctx.strokeStyle = "#8a6238";
  ctx.lineWidth = height * 0.055;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.3, baseY - height * 0.6, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = "rgba(90,58,28,0.55)";
  ctx.lineWidth = 2.2;
  for (let i = 1; i < 7; i++) {
    const t = i / 7;
    const px = x + lean * t * t * 0.9;
    const py = baseY - height * t;
    strokeLine(ctx, px - 7, py, px + 7, py - 4, "rgba(90,58,28,0.5)", 2.2);
  }
  for (let i = 0; i < 8; i++) {
    if (i === skipFrond) continue;
    const a = Math.PI * (0.02 + i * 0.135);
    const len = height * 0.52;
    const ex = topX + Math.cos(a) * len;
    const ey = topY - Math.sin(a) * len * 0.52 + len * 0.34;
    ctx.strokeStyle = frondColor;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * len * 0.6, topY - Math.sin(a) * len * 0.62, ex, ey);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    for (let k = 1; k < 6; k++) {
      const t = k / 6;
      const fx = topX + (ex - topX) * t;
      const fy = topY + (ey - topY) * t - Math.sin(t * Math.PI) * len * 0.16;
      strokeLine(ctx, fx, fy, fx + 7, fy + 13, frondColor, 2);
      strokeLine(ctx, fx, fy, fx - 7, fy + 13, frondColor, 2);
    }
  }
  return [topX, topY];
}

function paintOasis(ctx, alt) {
  const on = (id) => alt.has(id);
  const rand = seededRandom(6606);

  skyGradient(ctx, [[0, "#7a4a8f"], [0.42, "#d96a7a"], [0.72, "#f2996a"], [1, "#ffd9a0"]], 0, 0, SCENE_W, 380);
  // Sun disc with banded sunset stripes.
  glow(ctx, 300, 318, 230, "#ffb877", 0.8);
  disc(ctx, 300, 318, 84, "#ffe3ae");
  ctx.fillStyle = "rgba(217,106,122,0.55)";
  ctx.fillRect(212, 336, 176, 7);
  ctx.fillRect(220, 354, 160, 9);
  ctx.fillRect(234, 374, 132, 11);
  // Birds — one missing in the twin.
  drawBird(ctx, 120, 110, 15, "#3a2440", 0.3);
  drawBird(ctx, 176, 84, 11, "#3a2440", -0.1);
  if (!on("missing-bird")) drawBird(ctx, 452, 96, 14, "#3a2440", 0.25);
  drawBird(ctx, 506, 132, 10, "#4a2c50", 0);

  // Dune layers.
  const dune = (y, amp, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(150, y - amp, 260, y + amp * 0.7, 400, y - amp * 0.4);
    ctx.bezierCurveTo(500, y - amp * 0.9, 560, y + amp * 0.3, 600, y - amp * 0.2);
    ctx.lineTo(600, 640);
    ctx.lineTo(0, 640);
    ctx.closePath();
    ctx.fill();
  };
  dune(392, 44, "#d98a5e");
  dune(442, 52, "#c4744a");
  // Wind ripples on the sand.
  ctx.strokeStyle = "rgba(120,64,32,0.35)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 22; i++) {
    const x = rand() * 560;
    const y = 420 + rand() * 130;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 22, y - 6, x + 44, y);
    ctx.stroke();
  }

  // Pool with reflections.
  ctx.fillStyle = "#2a7d8f";
  ctx.beginPath();
  ctx.ellipse(300, 556, 238, 66, 0, 0, Math.PI * 2);
  ctx.fill();
  const poolGrad = ctx.createRadialGradient(300, 536, 30, 300, 556, 240);
  poolGrad.addColorStop(0, "rgba(255,205,150,0.85)");
  poolGrad.addColorStop(0.4, "rgba(90,180,190,0.75)");
  poolGrad.addColorStop(1, "rgba(30,100,130,0.9)");
  ctx.fillStyle = poolGrad;
  ctx.beginPath();
  ctx.ellipse(300, 556, 232, 61, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 30; i++) {
    const y = 512 + rand() * 84;
    const spread = 200 * Math.sqrt(Math.max(0, 1 - ((y - 556) / 62) ** 2));
    const x = 300 + (rand() - 0.5) * 2 * spread * 0.9;
    const w = 12 + rand() * 34;
    ctx.fillStyle = `rgba(255,230,190,${0.25 + rand() * 0.45})`;
    fillRoundRect(ctx, x - w / 2, y, w, 3, 2, ctx.fillStyle);
  }
  // Lily pads and a lotus.
  const pad = (x, y, r) => {
    ctx.fillStyle = "#2f8f5b";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.4, Math.PI * 2 - 0.4);
    ctx.closePath();
    ctx.fill();
  };
  pad(170, 548, 20);
  pad(428, 566, 24);
  pad(366, 532, 15);
  drawFlower(ctx, 428, 556, 11, "#e76f9b");
  // Reeds at the pool edge.
  for (const rx of [84, 104, 496, 518]) {
    for (let i = 0; i < 4; i++) {
      const lean = (i - 1.5) * 7;
      strokeLine(ctx, rx + i * 6, 560, rx + i * 6 + lean, 492 - (i % 2) * 18, "#2f7a4a", 3.6);
      disc(ctx, rx + i * 6 + lean, 490 - (i % 2) * 18, 4.4, "#7a4a2a", 1.7);
    }
  }

  // Palms. The left palm drops a frond and gains a coconut in the twin.
  const [ltx, lty] = drawPalm(ctx, 118, 540, 252, 56, "#2f7a4a", on("palm-frond") ? 2 : -1);
  const coconuts = on("extra-coconut") ? 4 : 3;
  for (let i = 0; i < coconuts; i++) {
    disc(ctx, ltx - 13 + i * 10, lty + 12 + (i % 2) * 7, 8, "#6e4a2a");
  }
  const [rtx, rty] = drawPalm(ctx, 500, 548, 218, -48, "#35855a");
  for (let i = 0; i < 3; i++) disc(ctx, rtx - 11 + i * 11, rty + 12 + (i % 2) * 6, 7.4, "#6e4a2a");
  drawPalm(ctx, 560, 520, 150, -30, "#2f7a4a");

  // Tent with a flag — flag colour changes in the twin.
  const tx = 196, ty = 470;
  polygon(ctx, [tx - 78, ty, tx + 78, ty, tx, ty - 84], "#e8dcc2");
  polygon(ctx, [tx - 78, ty, tx, ty - 84, tx, ty], "#d9c8a4");
  polygon(ctx, [tx - 24, ty, tx + 24, ty, tx, ty - 56], "#5e4028");
  ctx.strokeStyle = "#b85c38";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(tx - 56, ty - 24);
  ctx.lineTo(tx + 56, ty - 24);
  ctx.stroke();
  strokeLine(ctx, tx, ty - 84, tx, ty - 118, "#5e4028", 3.4);
  polygon(ctx, [tx, ty - 118, tx + 34, ty - 108, tx, ty - 98], on("tent-flag") ? "#2a9d8f" : "#d64541");
  // Rug and cushions before the tent.
  polygon(ctx, [tx - 62, ty + 34, tx + 62, ty + 34, tx + 44, ty + 6, tx - 44, ty + 6], "#a83a4a");
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(tx - 50, ty + 28);
  ctx.lineTo(tx + 50, ty + 28);
  ctx.stroke();
  fillRoundRect(ctx, tx - 52, ty - 2, 30, 18, 7, "#2a7d8f");
  fillRoundRect(ctx, tx + 24, ty - 2, 30, 18, 7, "#f2b138");

  // Camel resting by the pool — blanket pattern changes in the twin.
  const cx = 420, cy = 478;
  ctx.fillStyle = "#c98d54";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 56, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx - 8, cy - 30, 26, 20, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // Saddle blanket.
  const blanket = on("camel-blanket") ? "#2a7d8f" : "#c93b5e";
  fillRoundRect(ctx, cx - 34, cy - 40, 52, 46, 8, blanket);
  ctx.fillStyle = "#ffd166";
  for (let i = 0; i < 3; i++) {
    const gx = cx - 22 + i * 16;
    polygon(ctx, [gx, cy - 30, gx + 7, cy - 19, gx, cy - 8, gx - 7, cy - 19], "#ffd166");
  }
  // Neck and head.
  ctx.strokeStyle = "#c98d54";
  ctx.lineWidth = 19;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx + 44, cy - 12);
  ctx.quadraticCurveTo(cx + 72, cy - 44, cx + 70, cy - 78);
  ctx.stroke();
  ctx.fillStyle = "#d49a5e";
  ctx.beginPath();
  ctx.ellipse(cx + 80, cy - 84, 17, 11, 0.35, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, cx + 74, cy - 90, 3, "#2a1a10");
  polygon(ctx, [cx + 62, cy - 92, cx + 56, cy - 106, cx + 70, cy - 98], "#c98d54");
  // Folded legs and tail.
  strokeLine(ctx, cx - 40, cy + 24, cx - 8, cy + 30, "#b87f48", 11);
  strokeLine(ctx, cx + 18, cy + 26, cx + 50, cy + 30, "#b87f48", 11);
  ctx.strokeStyle = "#b87f48";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 54, cy - 6);
  ctx.quadraticCurveTo(cx - 70, cy + 16, cx - 64, cy + 34);
  ctx.stroke();
  disc(ctx, cx - 64, cy + 38, 6, "#7a4a2a");

  // Cacti — the tall one's flower is missing in the twin.
  const cactus = (x, y, s, flower) => {
    ctx.strokeStyle = "#2f7a4a";
    ctx.lineCap = "round";
    ctx.lineWidth = 17 * s;
    strokeLine(ctx, x, y, x, y - 74 * s, "#2f7a4a", 17 * s);
    ctx.lineWidth = 12 * s;
    ctx.beginPath();
    ctx.moveTo(x - 4 * s, y - 40 * s);
    ctx.quadraticCurveTo(x - 30 * s, y - 40 * s, x - 30 * s, y - 64 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 4 * s, y - 52 * s);
    ctx.quadraticCurveTo(x + 28 * s, y - 52 * s, x + 28 * s, y - 78 * s);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) strokeLine(ctx, x - 5 * s, y - 14 * s - i * 16 * s, x - 5 * s, y - 8 * s - i * 16 * s, "rgba(255,255,255,0.4)", 2);
    if (flower) drawFlower(ctx, x, y - 82 * s, 10 * s, "#e76f9b");
  };
  cactus(66, 470, 1, !on("cactus-flower"));
  cactus(548, 452, 0.72, true);

  // Clay jars by the tent — one changes colour in the twin.
  const jar = (x, y, s, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y - 16 * s, 15 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    fillRoundRect(ctx, x - 8 * s, y - 40 * s, 16 * s, 10 * s, 3 * s, color);
    ctx.strokeStyle = "rgba(255,240,210,0.7)";
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.ellipse(x, y - 18 * s, 13 * s, 5 * s, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  };
  jar(300, 500, 1, on("jar-colour") ? "#2a7d8f" : "#b85c38");
  jar(336, 504, 0.78, "#c4744a");
  jar(272, 506, 0.66, "#a84e30");

  vignette(ctx, 0.26);
}

/* ================= scene registry ================= */

// Difference hotspots: centre + generous click radius, in scene space.
export const SCENES = [
  {
    id: "lantern-market",
    name: "Lantern Night Market",
    tagline: "Steam, lanterns and one dishonest twin",
    par: 150,
    paint: paintLanternMarket,
    diffs: [
      { id: "moon-crescent", x: 492, y: 90, r: 52, label: "The moon turned into a crescent" },
      { id: "bright-star", x: 222, y: 96, r: 34, label: "A bright star went out" },
      { id: "flag-swap", x: 300, y: 172, r: 40, label: "One bunting flag changed colour" },
      { id: "roof-cat", x: 452, y: 240, r: 42, label: "The roof cat slipped away" },
      { id: "sign-icon", x: 300, y: 299, r: 52, label: "The sign serves fish now" },
      { id: "hero-lantern", x: 128, y: 392, r: 48, label: "The big lantern changed colour" },
      { id: "awning-stripes", x: 122, y: 348, r: 56, label: "The awning stripes changed colour" },
      { id: "pole-lantern", x: 548, y: 326, r: 42, label: "A pink lantern is missing" },
      { id: "extra-jar", x: 548, y: 456, r: 44, label: "An extra glowing jar appeared" },
      { id: "hat-colour", x: 228, y: 540, r: 46, label: "Someone's hat changed colour" },
    ],
  },
  {
    id: "harbor-dawn",
    name: "Harbor Dawn",
    tagline: "First light, last gull, one extra buoy",
    par: 140,
    paint: paintHarborDawn,
    diffs: [
      { id: "missing-gull", x: 330, y: 104, r: 40, label: "A gull flew off" },
      { id: "lamp-dark", x: 528, y: 285, r: 52, label: "The lighthouse lamp went dark" },
      { id: "lighthouse-band", x: 528, y: 378, r: 44, label: "A lighthouse band changed colour" },
      { id: "sail-colour", x: 166, y: 392, r: 54, label: "The big sail changed colour" },
      { id: "mast-flag", x: 158, y: 356, r: 40, label: "The mast flag changed colour" },
      { id: "extra-buoy", x: 109, y: 498, r: 42, label: "A buoy appeared in the water" },
      { id: "missing-barrel", x: 523, y: 585, r: 46, label: "A barrel rolled away" },
    ],
  },
  {
    id: "alpine-cabin",
    name: "Alpine Cabin",
    tagline: "Woodsmoke, snowlight and a one-antlered deer",
    par: 150,
    paint: paintAlpineCabin,
    diffs: [
      { id: "moon-crescent", x: 96, y: 84, r: 48, label: "The moon turned into a crescent" },
      { id: "pine-star", x: 566, y: 288, r: 42, label: "The pine-top star went out" },
      { id: "smoke-puff", x: 430, y: 196, r: 52, label: "A puff of chimney smoke is missing" },
      { id: "icicles", x: 252, y: 386, r: 48, label: "Some icicles melted away" },
      { id: "curtain-colour", x: 238, y: 418, r: 46, label: "The curtains changed colour" },
      { id: "scarf-colour", x: 112, y: 502, r: 46, label: "The snowman's scarf changed colour" },
      { id: "deer-antler", x: 532, y: 478, r: 48, label: "The deer lost an antler" },
      { id: "sled-colour", x: 232, y: 590, r: 50, label: "The sled changed colour" },
    ],
  },
  {
    id: "greenhouse",
    name: "Botanical Greenhouse",
    tagline: "Glass, leaves and a wandering bee",
    par: 145,
    paint: paintGreenhouse,
    diffs: [
      { id: "hanging-plant", x: 300, y: 150, r: 56, label: "The hanging plant turned pink" },
      { id: "butterfly", x: 212, y: 268, r: 46, label: "The butterfly fluttered off" },
      { id: "extra-bee", x: 392, y: 300, r: 44, label: "A bee moved in" },
      { id: "monstera-leaf", x: 188, y: 452, r: 58, label: "The monstera lost a leaf" },
      { id: "bloom-colour", x: 300, y: 478, r: 62, label: "The big blooms changed colour" },
      { id: "pot-stripe", x: 486, y: 580, r: 48, label: "The pot's stripe changed colour" },
      { id: "watering-can", x: 398, y: 580, r: 50, label: "The watering can changed colour" },
    ],
  },
  {
    id: "retro-arcade",
    name: "Retro Arcade",
    tagline: "Neon, high scores and a missing stool",
    par: 135,
    paint: paintArcade,
    diffs: [
      { id: "neon-letter", x: 304, y: 84, r: 50, label: "One neon letter changed colour" },
      { id: "disco-sparkle", x: 126, y: 112, r: 42, label: "A disco sparkle vanished" },
      { id: "poster-motif", x: 537, y: 220, r: 52, label: "The poster changed its picture" },
      { id: "hi-score", x: 300, y: 186, r: 56, label: "The high score changed" },
      { id: "screen-icon", x: 229, y: 357, r: 56, label: "The screen shows a different game" },
      { id: "joystick-ball", x: 344, y: 454, r: 44, label: "A joystick ball changed colour" },
      { id: "cabinet-stripe", x: 424, y: 400, r: 48, label: "A cabinet stripe changed colour" },
      { id: "missing-stool", x: 372, y: 596, r: 48, label: "A stool went missing" },
    ],
  },
  {
    id: "desert-oasis",
    name: "Desert Oasis",
    tagline: "Palms, still water and a camel in new colours",
    par: 145,
    paint: paintOasis,
    diffs: [
      { id: "missing-bird", x: 452, y: 96, r: 40, label: "A bird flew off" },
      { id: "palm-frond", x: 196, y: 272, r: 62, label: "The palm lost a frond" },
      { id: "extra-coconut", x: 174, y: 306, r: 44, label: "An extra coconut appeared" },
      { id: "tent-flag", x: 214, y: 362, r: 44, label: "The tent flag changed colour" },
      { id: "cactus-flower", x: 66, y: 388, r: 44, label: "The cactus lost its flower" },
      { id: "camel-blanket", x: 412, y: 454, r: 54, label: "The camel's blanket changed colour" },
      { id: "jar-colour", x: 300, y: 478, r: 46, label: "A clay jar changed colour" },
    ],
  },
];
