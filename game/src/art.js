// art.js — small canvas painting primitives shared by every Twinlight scene.
// All scenes are drawn procedurally: layered gradients, silhouettes and glow,
// no image assets and no network. Coordinates live in a 600x640 scene space.

export const SCENE_W = 600;
export const SCENE_H = 640;

// Deterministic pseudo-random generator so the two twins match exactly.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Vertical gradient fill over a rectangle.
export function skyGradient(ctx, stops, x = 0, y = 0, w = SCENE_W, h = SCENE_H) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  return g;
}

// Soft radial glow centred on a point (lanterns, sun, neon).
export function glow(ctx, x, y, radius, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Filled circle, optionally squashed into an ellipse.
export function disc(ctx, x, y, r, color, squash = 1) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * squash, 0, 0, Math.PI * 2);
  ctx.fill();
}

// Ring stroke.
export function ring(ctx, x, y, r, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

// Rounded rectangle path (caller fills or strokes).
export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function fillRoundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
}

// Straight thick line with round caps.
export function strokeLine(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Closed polygon from a flat [x, y, x, y, ...] list.
export function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

// A sagging string between two points (festoon lights, bunting, wires).
export function catenaryPoint(x1, y1, x2, y2, sag, t) {
  const x = x1 + (x2 - x1) * t;
  const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
  return [x, y];
}

export function strokeCatenary(ctx, x1, y1, x2, y2, sag, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const [x, y] = catenaryPoint(x1, y1, x2, y2, sag, i / 24);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

// Scatter of tiny stars / dust / snow specks in a band.
export function speckleField(ctx, rand, count, yTop, yBottom, color, maxR = 1.8) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rand() * SCENE_W;
    const y = yTop + rand() * (yBottom - yTop);
    const r = 0.6 + rand() * maxR;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Four-point sparkle star.
export function sparkle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

// Simple bird: two arcs meeting at the body.
export function drawBird(ctx, x, y, size, color, flap = 0) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, size * 0.14);
  ctx.lineCap = "round";
  const lift = flap * size * 0.35;
  ctx.beginPath();
  ctx.moveTo(x - size, y + lift);
  ctx.quadraticCurveTo(x - size * 0.45, y - size * 0.55, x, y);
  ctx.quadraticCurveTo(x + size * 0.45, y - size * 0.55, x + size, y + lift);
  ctx.stroke();
}

// Pine tree silhouette with layered boughs and a trunk.
export function drawPine(ctx, x, baseY, height, color, snowColor = null) {
  const w = height * 0.42;
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(x - height * 0.035, baseY - height * 0.16, height * 0.07, height * 0.16);
  for (let tier = 0; tier < 4; tier++) {
    const ty = baseY - height * (0.1 + tier * 0.21);
    const tw = w * (1 - tier * 0.2);
    polygon(ctx, [x - tw / 2, ty, x + tw / 2, ty, x, ty - height * 0.34], color);
    if (snowColor) {
      polygon(ctx, [x - tw * 0.3, ty - height * 0.13, x + tw * 0.3, ty - height * 0.13, x, ty - height * 0.34], snowColor);
    }
  }
}

// Round paper lantern with ribs, caps and a tassel.
export function drawLantern(ctx, x, y, r, bodyColor, ribColor, lit = true) {
  if (lit) glow(ctx, x, y, r * 2.6, bodyColor, 0.4);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r * 1.15);
  g.addColorStop(0, "#fff3d6");
  g.addColorStop(0.35, bodyColor);
  g.addColorStop(1, ribColor);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.88, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ribColor;
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.55;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(r * k) + 0.1, r * 0.88, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  fillRoundRect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, r * 0.2, 3, "#7a4a1e");
  fillRoundRect(ctx, x - r * 0.34, y + r * 0.8, r * 0.68, r * 0.2, 3, "#7a4a1e");
  strokeLine(ctx, x, y + r, x, y + r * 1.45, "#d9a441", 2.4);
  disc(ctx, x, y + r * 1.52, r * 0.13, "#e4572e");
}

// Small sitting cat silhouette (tail curled round).
export function drawCat(ctx, x, y, s, color, eyeColor = "#ffd166") {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.62, s * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, x, y - s * 0.62, s * 0.42, color);
  polygon(ctx, [x - s * 0.4, y - s * 0.88, x - s * 0.34, y - s * 1.28, x - s * 0.05, y - s * 0.98], color);
  polygon(ctx, [x + s * 0.4, y - s * 0.88, x + s * 0.34, y - s * 1.28, x + s * 0.05, y - s * 0.98], color);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.22;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x + s * 0.55, y + s * 0.28, s * 0.5, Math.PI * 0.15, Math.PI * 1.05);
  ctx.stroke();
  disc(ctx, x - s * 0.16, y - s * 0.66, s * 0.07, eyeColor);
  disc(ctx, x + s * 0.16, y - s * 0.66, s * 0.07, eyeColor);
}

// Flower: five petals around a centre.
export function drawFlower(ctx, x, y, r, petalColor, centreColor = "#ffd166") {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    disc(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.58, petalColor);
  }
  disc(ctx, x, y, r * 0.45, centreColor);
}

// Leaf: a pointed ellipse rotated by angle.
export function drawLeaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 3, 0);
  ctx.stroke();
  ctx.restore();
}

// Triangular bunting flag hanging from a point.
export function drawFlag(ctx, x, y, w, h, color) {
  polygon(ctx, [x - w / 2, y, x + w / 2, y, x, y + h], color);
}

// Soft vignette to finish a scene.
export function vignette(ctx, strength = 0.32) {
  const g = ctx.createRadialGradient(
    SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.42,
    SCENE_W / 2, SCENE_H / 2, SCENE_H * 0.86,
  );
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(5,4,18,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}
