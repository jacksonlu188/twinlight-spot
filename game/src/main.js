// main.js — Twinlight game flow: scenes, marking, scoring, HUD and input.
// The two pictures are painted once per scene into offscreen canvases;
// every frame composites the painting with markers, pulses and the lens.

import { SCENE_W, SCENE_H } from "./art.js";
import { SCENES } from "./scenes.js";
import {
  setSoundEnabled, isSoundEnabled,
  playFound, playWrong, playClick, playHint, playWin,
} from "./audio.js";

const $ = (id) => document.getElementById(id);
const els = {
  stage: $("stage"),
  panels: [$("panel-left"), $("panel-right")],
  canvases: [$("canvas-left"), $("canvas-right")],
  counterBig: $("counter-big"),
  counterSmall: $("counter-small"),
  ringArc: $("ring-arc"),
  ringNum: $("ring-num"),
  time: $("stat-time"),
  par: $("stat-par"),
  score: $("stat-score"),
  combo: $("stat-combo"),
  comboBox: $("stat-combo-box"),
  sceneName: $("scene-name"),
  toast: $("toast"),
  hintBtn: $("btn-hint"),
  hintPip: $("hint-pip"),
  zoomBtn: $("btn-zoom"),
  pauseBtn: $("btn-pause"),
  restartBtn: $("btn-restart"),
  levelsBtn: $("btn-levels"),
  soundBtn: $("btn-sound"),
  overlayLevels: $("overlay-levels"),
  overlayWin: $("overlay-win"),
  overlayPause: $("overlay-pause"),
  levelGrid: $("level-grid"),
};

const RENDER_SCALE = 2; // paint at twice scene resolution for crisp lines
const WRONG_PENALTY_SECONDS = 5;
const HINTS_PER_SCENE = 3;

const state = {
  mode: "levels", // levels | playing | paused | won
  sceneIndex: 0,
  found: new Set(),
  foundAt: new Map(), // diff id -> timestamp, for the marker pop
  mistakes: 0,
  hintsLeft: HINTS_PER_SCENE,
  hintsUsed: 0,
  score: 0,
  combo: 1,
  bestCombo: 1,
  startedAt: 0,
  pausedTotal: 0,
  pauseBegan: 0,
  penaltySeconds: 0,
  frozenSeconds: null, // screenshot modes pin the clock
  hintPulse: null, // {diff, until}
  wrongMarks: [], // {panel, x, y, at}
  particles: [], // {panel, x, y, vx, vy, at, color}
  pointer: [null, null], // scene-space mouse position per panel
  crosshair: { panel: 0, x: SCENE_W / 2, y: SCENE_H / 2, visible: false },
  magnifier: false,
  toastUntil: 0,
};

const bases = [document.createElement("canvas"), document.createElement("canvas")];
for (const base of bases) {
  base.width = SCENE_W * RENDER_SCALE;
  base.height = SCENE_H * RENDER_SCALE;
}

function currentScene() {
  return SCENES[state.sceneIndex];
}

function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function elapsedSeconds(now = performance.now()) {
  if (state.frozenSeconds !== null) return state.frozenSeconds;
  if (!state.startedAt) return 0;
  const paused = state.pausedTotal + (state.mode === "paused" ? now - state.pauseBegan : 0);
  return (now - state.startedAt - paused) / 1000 + state.penaltySeconds;
}

/* ---------------- painting the twins ---------------- */

function paintBases() {
  const scene = currentScene();
  const allIds = new Set(scene.diffs.map((d) => d.id));
  const variants = [new Set(), allIds]; // original, then the twin
  bases.forEach((base, i) => {
    const ctx = base.getContext("2d");
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    ctx.clearRect(0, 0, SCENE_W, SCENE_H);
    scene.paint(ctx, variants[i]);
  });
}

/* ---------------- layout ---------------- */

function fitPanels() {
  const stageRect = els.stage.getBoundingClientRect();
  const tagHeight = 26;
  const divider = 64;
  const maxH = stageRect.height - tagHeight;
  const maxW = (stageRect.width - divider) / 2;
  let w = Math.min(maxW, maxH * (SCENE_W / SCENE_H));
  let h = w * (SCENE_H / SCENE_W);
  if (h > maxH) {
    h = maxH;
    w = h * (SCENE_W / SCENE_H);
  }
  els.canvases.forEach((canvas) => {
    canvas.style.width = `${Math.floor(w)}px`;
    canvas.style.height = `${Math.floor(h)}px`;
    canvas.width = Math.floor(w) * RENDER_SCALE;
    canvas.height = Math.floor(h) * RENDER_SCALE;
  });
}

/* ---------------- HUD ---------------- */

function showToast(message, holdMs = 2600) {
  els.toast.textContent = message;
  els.toast.style.opacity = "1";
  state.toastUntil = performance.now() + holdMs;
}

function refreshHud() {
  const scene = currentScene();
  const total = scene.diffs.length;
  const found = state.found.size;
  const remaining = total - found;
  els.counterBig.innerHTML = `<em>${found} of ${total}</em> found`;
  els.counterSmall.textContent = remaining === 0
    ? "every difference found"
    : `${remaining} still hiding`;
  els.ringNum.textContent = String(remaining);
  const circumference = 103.7;
  els.ringArc.style.strokeDashoffset = String(circumference * (1 - found / total));
  els.par.textContent = formatTime(scene.par);
  els.score.textContent = String(state.score);
  els.combo.textContent = `×${state.combo}`;
  els.comboBox.classList.toggle("hot", state.combo >= 3);
  els.sceneName.innerHTML =
    `${scene.name} <span>· scene ${state.sceneIndex + 1} of ${SCENES.length}</span>`;
  els.hintPip.textContent = state.hintsLeft > 0 ? `${state.hintsLeft} left` : "none left";
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.mode !== "playing";
  els.zoomBtn.setAttribute("aria-pressed", String(state.magnifier));
  els.soundBtn.setAttribute("aria-pressed", String(isSoundEnabled()));
}

/* ---------------- best scores ---------------- */

function loadBest(sceneId) {
  try {
    const raw = localStorage.getItem(`twinlight-best-${sceneId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveBest(sceneId, record) {
  try {
    localStorage.setItem(`twinlight-best-${sceneId}`, JSON.stringify(record));
  } catch {
    // Private mode: bests simply do not persist.
  }
}

/* ---------------- level select ---------------- */

function paintThumbnail(canvas, scene) {
  const off = document.createElement("canvas");
  off.width = SCENE_W;
  off.height = SCENE_H;
  scene.paint(off.getContext("2d"), new Set());
  canvas.width = 640;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  // Cover-crop the portrait painting into the wide card.
  ctx.drawImage(off, 0, 96, SCENE_W, 300, 0, 0, 640, 320);
}

function buildLevelGrid(presetBests = null) {
  els.levelGrid.innerHTML = "";
  SCENES.forEach((scene, i) => {
    const best = presetBests ? presetBests[i] : loadBest(scene.id);
    const button = document.createElement("button");
    button.className = "level";
    const thumb = document.createElement("canvas");
    paintThumbnail(thumb, scene);
    const meta = document.createElement("div");
    meta.className = "meta";
    const stars = best ? best.stars : 0;
    const starHtml = [1, 2, 3]
      .map((n) => (n <= stars ? "★" : '<span class="off">★</span>'))
      .join("");
    meta.innerHTML =
      `<div class="top"><span class="no">Scene ${i + 1}</span>` +
      `<span class="stars">${starHtml}</span></div>` +
      `<div class="nm">${scene.name}</div>` +
      `<div class="best">${scene.diffs.length} differences · par ${formatTime(scene.par)}` +
      `${best ? ` · best ${best.score}` : ""}</div>`;
    button.append(thumb, meta);
    button.addEventListener("click", () => {
      playClick();
      startScene(i);
    });
    els.levelGrid.append(button);
  });
}

function openLevels(presetBests = null) {
  state.mode = "levels";
  buildLevelGrid(presetBests);
  els.overlayLevels.classList.add("open");
  els.overlayWin.classList.remove("open");
  els.overlayPause.classList.remove("open");
  refreshHud();
}

/* ---------------- scene flow ---------------- */

function startScene(index) {
  state.sceneIndex = index;
  state.found = new Set();
  state.foundAt = new Map();
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_SCENE;
  state.hintsUsed = 0;
  state.score = 0;
  state.combo = 1;
  state.bestCombo = 1;
  state.penaltySeconds = 0;
  state.pausedTotal = 0;
  state.frozenSeconds = null;
  state.hintPulse = null;
  state.wrongMarks = [];
  state.particles = [];
  state.startedAt = performance.now();
  state.mode = "playing";
  paintBases();
  els.overlayLevels.classList.remove("open");
  els.overlayWin.classList.remove("open");
  els.overlayPause.classList.remove("open");
  showToast(`Find ${currentScene().diffs.length} differences — click either picture.`);
  refreshHud();
}

function pauseGame() {
  if (state.mode !== "playing") return;
  state.mode = "paused";
  state.pauseBegan = performance.now();
  els.overlayPause.classList.add("open");
  refreshHud();
}

function resumeGame() {
  if (state.mode !== "paused") return;
  state.pausedTotal += performance.now() - state.pauseBegan;
  state.mode = "playing";
  els.overlayPause.classList.remove("open");
  refreshHud();
}

function finishScene() {
  state.mode = "won";
  const scene = currentScene();
  const seconds = elapsedSeconds();
  const timeBonus = Math.max(0, Math.round((scene.par - seconds) * 5));
  state.score += timeBonus;
  let stars = 3;
  if (state.mistakes >= 3) stars -= 1;
  if (state.hintsUsed >= 2 || seconds > scene.par * 1.4) stars -= 1;
  stars = Math.max(1, stars);
  const grade = stars === 3 && seconds <= scene.par && state.mistakes === 0
    ? "S"
    : stars === 3 ? "A" : stars === 2 ? "B" : "C";
  const previous = loadBest(scene.id);
  const isBest = !previous || state.score > previous.score;
  if (isBest) saveBest(scene.id, { score: state.score, stars, time: Math.round(seconds) });
  playWin();
  burstConfetti();
  refreshHud();
  window.setTimeout(() => {
    $("win-kicker").textContent = `${scene.name} complete${isBest ? " · new best" : ""}`;
    $("win-grade").textContent = grade;
    $("win-stars").innerHTML = [1, 2, 3]
      .map((n) => (n <= stars ? "★" : '<span class="off">★</span>'))
      .join("");
    $("win-line").textContent =
      `All ${scene.diffs.length} differences found` +
      (timeBonus > 0 ? `, with a ${timeBonus}-point speed bonus.` : ".") +
      (state.bestCombo >= 3 ? ` Best streak ×${state.bestCombo}.` : "");
    $("win-time").textContent = formatTime(seconds);
    $("win-score").textContent = String(state.score);
    $("win-mistakes").textContent = String(state.mistakes);
    $("win-best").textContent = String(Math.max(state.score, previous ? previous.score : 0));
    $("btn-win-next").textContent =
      state.sceneIndex + 1 < SCENES.length ? "Next scene →" : "Back to scenes →";
    els.overlayWin.classList.add("open");
  }, 950);
}

/* ---------------- marking ---------------- */

function burstParticles(panel, x, y) {
  const colors = ["#ffd166", "#ff9d5c", "#5ce8c8", "#e76f9b", "#fff3cf"];
  for (let i = 0; i < 22; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 130;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      at: performance.now(),
      color: colors[i % colors.length],
      r: 2.4 + Math.random() * 3.2,
    });
  }
}

function burstConfetti() {
  for (const panel of [0, 1]) {
    for (let i = 0; i < 5; i++) {
      burstParticles(panel, 80 + Math.random() * (SCENE_W - 160), 120 + Math.random() * 260);
    }
  }
}

function markAt(panel, x, y) {
  if (state.mode !== "playing") return;
  const scene = currentScene();
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of scene.diffs) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r && dist < nearestDist) {
      nearest = diff;
      nearestDist = dist;
    }
  }
  if (nearest && state.found.has(nearest.id)) {
    showToast("Already found that one — keep looking.");
    return;
  }
  if (nearest) {
    state.found.add(nearest.id);
    state.foundAt.set(nearest.id, performance.now());
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    playFound(state.combo);
    burstParticles(0, nearest.x, nearest.y);
    burstParticles(1, nearest.x, nearest.y);
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo - 1);
    const remaining = scene.diffs.length - state.found.size;
    showToast(
      remaining > 0
        ? `${nearest.label} · +${gained} · ${remaining} to go`
        : `${nearest.label} · +${gained}`,
    );
    if (state.hintPulse && state.hintPulse.diff.id === nearest.id) state.hintPulse = null;
    refreshHud();
    if (remaining === 0) finishScene();
    return;
  }
  // Wrong tap: red X, a shake, five seconds and the combo.
  state.mistakes += 1;
  state.combo = 1;
  state.penaltySeconds += WRONG_PENALTY_SECONDS;
  state.wrongMarks.push({ panel, x, y, at: performance.now() });
  els.panels[panel].classList.remove("shake");
  void els.panels[panel].offsetWidth;
  els.panels[panel].classList.add("shake");
  playWrong();
  showToast(`Not a difference — +${WRONG_PENALTY_SECONDS}s. Look again.`);
  refreshHud();
}

function useHint() {
  if (state.mode !== "playing" || state.hintsLeft <= 0) return;
  const unfound = currentScene().diffs.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintPulse = { diff, until: performance.now() + 2400 };
  playHint();
  showToast("Watch for the pulsing ring…");
  refreshHud();
}

/* ---------------- rendering ---------------- */

function drawMarker(ctx, diff, number, now) {
  const age = now - (state.foundAt.get(diff.id) || 0);
  const pop = age < 380 ? 1 + 0.55 * Math.sin((age / 380) * Math.PI) : 1;
  const r = Math.min(diff.r, 46) * 0.82 * pop;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 7;
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(diff.x, diff.y, r - 4.4, 0, Math.PI * 2);
  ctx.stroke();
  // Numbered badge at the ring's shoulder.
  const bx = diff.x + r * 0.72;
  const by = diff.y - r * 0.72;
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(bx, by, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#7a4a12";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#2a1c05";
  ctx.font = "800 13px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(number), bx, by + 0.5);
  ctx.restore();
}

function drawPanel(panel, now) {
  const canvas = els.canvases[panel];
  const ctx = canvas.getContext("2d");
  const scale = canvas.width / SCENE_W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.drawImage(bases[panel], 0, 0, SCENE_W, SCENE_H);

  const scene = currentScene();
  scene.diffs.forEach((diff, i) => {
    if (state.found.has(diff.id)) drawMarker(ctx, diff, i + 1, now);
  });

  // Hint pulse: expanding rings around one unfound difference.
  if (state.hintPulse && now < state.hintPulse.until) {
    const { diff } = state.hintPulse;
    const phase = (now % 800) / 800;
    for (const offset of [0, 0.5]) {
      const t = (phase + offset) % 1;
      ctx.strokeStyle = `rgba(92,232,200,${0.9 * (1 - t)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, 14 + t * 64, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = "#5ce8c8";
    ctx.beginPath();
    ctx.arc(diff.x, diff.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wrong-tap X marks, fading.
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 900);
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel) continue;
    const fade = 1 - (now - mark.at) / 900;
    ctx.strokeStyle = `rgba(255,84,84,${fade})`;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    const s = 15;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
  }

  // Sparkle particles.
  state.particles = state.particles.filter((p) => now - p.at < 850);
  for (const p of state.particles) {
    if (p.panel !== panel) continue;
    const t = (now - p.at) / 1000;
    const x = p.x + p.vx * t;
    const y = p.y + p.vy * t + 190 * t * t;
    ctx.globalAlpha = Math.max(0, 1 - t / 0.85);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Keyboard crosshair.
  if (state.crosshair.visible && state.crosshair.panel === panel && state.mode === "playing") {
    const { x, y } = state.crosshair;
    ctx.strokeStyle = "rgba(255,209,102,0.95)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 32, y); ctx.lineTo(x - 12, y);
    ctx.moveTo(x + 12, y); ctx.lineTo(x + 32, y);
    ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 12);
    ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 32);
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Magnifier lens following the pointer.
  const pointer = state.pointer[panel];
  if (state.magnifier && pointer && state.mode === "playing") {
    const lensR = 86;
    const zoom = 2.15;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "#10122a";
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, lensR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, lensR - 3, 0, Math.PI * 2);
    ctx.clip();
    const srcR = (lensR / zoom) * RENDER_SCALE;
    ctx.drawImage(
      bases[panel],
      pointer.x * RENDER_SCALE - srcR,
      pointer.y * RENDER_SCALE - srcR,
      srcR * 2, srcR * 2,
      pointer.x - lensR, pointer.y - lensR,
      lensR * 2, lensR * 2,
    );
    // Markers stay visible through the glass.
    ctx.translate(pointer.x, pointer.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-pointer.x, -pointer.y);
    scene.diffs.forEach((diff, i) => {
      if (state.found.has(diff.id)) drawMarker(ctx, diff, i + 1, now);
    });
    ctx.restore();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, lensR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, lensR - 5, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
    // Handle.
    ctx.strokeStyle = "#8a5a2a";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(pointer.x + lensR * 0.68, pointer.y + lensR * 0.68);
    ctx.lineTo(pointer.x + lensR * 1.12, pointer.y + lensR * 1.12);
    ctx.stroke();
  }
}

function frame(now) {
  drawPanel(0, now);
  drawPanel(1, now);
  if (state.mode === "playing" || state.mode === "won") {
    els.time.textContent = formatTime(elapsedSeconds(now));
  }
  if (state.toastUntil && now > state.toastUntil) {
    els.toast.style.opacity = "0";
    state.toastUntil = 0;
  }
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */

function eventScenePoint(panel, event) {
  const rect = els.canvases[panel].getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * SCENE_W,
    y: ((event.clientY - rect.top) / rect.height) * SCENE_H,
  };
}

els.canvases.forEach((canvas, panel) => {
  canvas.addEventListener("pointermove", (event) => {
    state.pointer[panel] = eventScenePoint(panel, event);
  });
  canvas.addEventListener("pointerleave", () => {
    state.pointer[panel] = null;
  });
  canvas.addEventListener("pointerdown", (event) => {
    const point = eventScenePoint(panel, event);
    state.crosshair = { panel, x: point.x, y: point.y, visible: false };
    markAt(panel, point.x, point.y);
  });
});

function toggleMagnifier() {
  state.magnifier = !state.magnifier;
  playClick();
  showToast(state.magnifier ? "Magnifier on — hover either picture." : "Magnifier off.");
  refreshHud();
}

els.hintBtn.addEventListener("click", useHint);
els.zoomBtn.addEventListener("click", toggleMagnifier);
els.pauseBtn.addEventListener("click", () => { playClick(); pauseGame(); });
els.restartBtn.addEventListener("click", () => { playClick(); startScene(state.sceneIndex); });
els.levelsBtn.addEventListener("click", () => { playClick(); openLevels(); });
els.soundBtn.addEventListener("click", () => {
  setSoundEnabled(!isSoundEnabled());
  if (isSoundEnabled()) playClick();
  refreshHud();
});
$("btn-resume").addEventListener("click", () => { playClick(); resumeGame(); });
$("btn-pause-levels").addEventListener("click", () => { playClick(); openLevels(); });
$("btn-win-levels").addEventListener("click", () => { playClick(); openLevels(); });
$("btn-win-replay").addEventListener("click", () => { playClick(); startScene(state.sceneIndex); });
$("btn-win-next").addEventListener("click", () => {
  playClick();
  if (state.sceneIndex + 1 < SCENES.length) startScene(state.sceneIndex + 1);
  else openLevels();
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (state.mode === "levels") return;
  if (key === "p" || key === "escape") {
    if (state.mode === "playing") pauseGame();
    else if (state.mode === "paused") resumeGame();
    return;
  }
  if (state.mode !== "playing") return;
  const step = event.shiftKey ? 3 : 15;
  const cross = state.crosshair;
  if (key.startsWith("arrow")) {
    event.preventDefault();
    cross.visible = true;
    if (key === "arrowleft") cross.x = Math.max(8, cross.x - step);
    if (key === "arrowright") cross.x = Math.min(SCENE_W - 8, cross.x + step);
    if (key === "arrowup") cross.y = Math.max(8, cross.y - step);
    if (key === "arrowdown") cross.y = Math.min(SCENE_H - 8, cross.y + step);
  } else if (key === "tab") {
    event.preventDefault();
    cross.panel = 1 - cross.panel;
    cross.visible = true;
    showToast(cross.panel === 0 ? "Aiming at the original." : "Aiming at the twin.");
  } else if (key === "enter" || key === " ") {
    event.preventDefault();
    cross.visible = true;
    markAt(cross.panel, cross.x, cross.y);
  } else if (key === "h") {
    useHint();
  } else if (key === "z") {
    toggleMagnifier();
  } else if (key === "r") {
    startScene(state.sceneIndex);
  } else if (key === "m") {
    setSoundEnabled(!isSoundEnabled());
    refreshHud();
  }
});

window.addEventListener("resize", fitPanels);

/* ---------------- screenshot staging ---------------- */

// ?shot=1..4 pins a deterministic mid-game moment for the entry screenshots:
// real play state, several differences ringed, several still hiding.
function stageShot(which) {
  const setups = {
    1: { scene: 0, foundIds: ["moon-crescent", "flag-swap", "sign-icon", "hero-lantern"],
         seconds: 47, score: 475, combo: 3, hintsLeft: 3,
         toast: "The big lantern changed colour · +150 · 6 to go" },
    2: { scene: 2, foundIds: ["moon-crescent", "curtain-colour", "scarf-colour", "deer-antler"],
         seconds: 63, score: 450, combo: 2, hintsLeft: 2,
         toast: "The deer lost an antler · +125 · 4 to go" },
    3: { scene: 4, foundIds: ["neon-letter", "hi-score", "screen-icon", "missing-stool"],
         seconds: 58, score: 500, combo: 4, hintsLeft: 3, magnifier: true,
         lens: { panel: 1, x: 362, y: 406 },
         toast: "The screen shows a different game · +175 · 4 to go" },
  };
  if (which === 4) {
    state.sceneIndex = 0;
    paintBases();
    openLevels([
      { score: 1240, stars: 3 }, { score: 980, stars: 2 }, { score: 1105, stars: 3 },
      null, { score: 870, stars: 2 }, null,
    ]);
    return;
  }
  const setup = setups[which];
  if (!setup) return;
  startScene(setup.scene);
  state.found = new Set(setup.foundIds);
  state.foundAt = new Map(setup.foundIds.map((id) => [id, performance.now() - 5000]));
  state.frozenSeconds = setup.seconds;
  state.score = setup.score;
  state.combo = setup.combo;
  state.hintsLeft = setup.hintsLeft;
  if (setup.magnifier) {
    state.magnifier = true;
    state.pointer[setup.lens.panel] = { x: setup.lens.x, y: setup.lens.y };
  }
  showToast(setup.toast, 60000);
  refreshHud();
}

/* ---------------- boot ---------------- */

fitPanels();
paintBases();
const shotParam = new URLSearchParams(location.search).get("shot");
if (shotParam) {
  stageShot(Number(shotParam));
} else {
  openLevels();
}
refreshHud();
requestAnimationFrame(frame);
