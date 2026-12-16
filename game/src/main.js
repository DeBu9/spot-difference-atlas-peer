// Almost Atlas — Twin Plates: game flow, input and the render loop.
// The atlas holds four plates; each is printed twice with a seeded handful
// of quiet changes. Click (or steer the reticle with arrows + Space) where
// the printings differ before the clock runs out.
import { PANEL_W, PANEL_H } from './paint.js';
import { SCENES } from './scenes.js';
import { pickDifferences } from './rng.js';
import { draw, W, H, LEFT_X, RIGHT_X, PANEL_Y } from './render.js';
import { wakeAudio, setMuted, isMuted, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);

const state = {
  screen: 'title',
  sceneIdx: 0,
  seed: Number.isFinite(seedParam) ? seedParam : Math.floor(Math.random() * 1e9),
  diffs: [],
  plateLeft: null,
  plateRight: null,
  score: 0,
  streak: 0,
  bestStreak: 0,
  wrongs: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  totalFound: 0,
  timeLeft: SCENES[0].seconds,
  elapsed: 0,
  paused: false,
  muted: false,
  message: '',
  hint: null,
  wrongMark: null,
  shakeUntil: 0,
  reticle: { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lastClearComplete: false,
  lastTimeBonus: 0,
};

function announce(msg) {
  state.message = msg;
  statusEl.textContent = msg;
}

/** Render one printing of a plate to an offscreen canvas at 2x for crispness. */
function printPlate(scene, changedIds) {
  const c = document.createElement('canvas');
  c.width = PANEL_W * 2;
  c.height = PANEL_H * 2;
  const g = c.getContext('2d');
  g.scale(2, 2);
  scene.paint(g, changedIds);
  return c;
}

/** Load plate `idx`: choose this seed's changes and print both versions. */
function loadScene(idx) {
  const scene = SCENES[idx];
  state.sceneIdx = idx;
  const picked = pickDifferences(scene.pool, scene.count, state.seed * 31 + idx * 1013 + 7);
  state.diffs = picked.map((d) => ({ ...d, found: false, foundAt: 0 }));
  state.plateLeft = printPlate(scene, new Set());
  state.plateRight = printPlate(scene, new Set(picked.map((d) => d.id)));
  state.timeLeft = scene.seconds;
  state.hintsLeft = 3;
  state.hint = null;
  state.wrongMark = null;
  state.reticle = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, visible: false };
}

function remaining() {
  return state.diffs.filter((d) => !d.found).length;
}

function startRun() {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.wrongs = 0;
  state.hintsUsed = 0;
  state.totalFound = 0;
  state.elapsed = 0;
  state.paused = false;
  loadScene(0);
  state.screen = 'intro';
  announce(`Plate I, ${SCENES[0].name}. ${SCENES[0].count} differences to find.`);
}

function finishScene(complete) {
  state.lastClearComplete = complete;
  state.lastTimeBonus = complete ? Math.floor(state.timeLeft) * 2 : 0;
  state.score += state.lastTimeBonus;
  state.screen = 'clear';
  if (complete) sfx.clear(); else sfx.over();
  announce(complete
    ? `Plate complete. Time bonus ${state.lastTimeBonus}. Score ${state.score}.`
    : `Time ran out with ${remaining()} still hidden. Score ${state.score}.`);
}

function advance() {
  if (state.sceneIdx >= SCENES.length - 1) {
    state.screen = 'end';
    announce(`Atlas finished. Found ${state.totalFound} changes. Final score ${state.score}.`);
  } else {
    loadScene(state.sceneIdx + 1);
    state.screen = 'intro';
    const scene = SCENES[state.sceneIdx];
    announce(`Plate ${scene.numeral}, ${scene.name}. ${scene.count} differences to find.`);
  }
}

/** Mark a point (panel space) on either printing. */
function mark(panelIdx, x, y) {
  if (state.screen !== 'play' || state.paused) return;
  const now = performance.now();
  const hit = state.diffs.find((d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (hit) {
    hit.found = true;
    hit.foundAt = now;
    state.totalFound += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 15;
    state.score += gained;
    if (state.hint && state.hint.diff === hit) state.hint = null;
    sfx.find(state.streak);
    announce(`Found: ${hit.label}. +${gained}. ${remaining()} still hidden.`);
    if (remaining() === 0) finishScene(true);
  } else {
    state.wrongs += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMark = { panel: panelIdx, x, y, at: now };
    state.shakeUntil = now + 260;
    sfx.wrong();
    announce(`No change there. −5 seconds. ${remaining()} still hidden.`);
    if (state.timeLeft <= 0) finishScene(false);
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  if (state.hintsLeft <= 0) {
    announce('No hints left on this plate.');
    return;
  }
  const hidden = state.diffs.filter((d) => !d.found);
  if (!hidden.length) return;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  const r = state.reticle;
  hidden.sort((a, b) => Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y));
  state.hint = { diff: hidden[0], at: performance.now() };
  sfx.hint();
  announce(`Hint: look inside the dashed ring. ${state.hintsLeft} hints left.`);
}

/* ---------------- input ---------------- */

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  wakeAudio();
  const p = toLogical(event);
  if (state.screen === 'title') { sfx.click(); startRun(); state.screen = 'play'; return; }
  if (state.screen === 'intro') { sfx.click(); state.screen = 'play'; return; }
  if (state.screen === 'clear') { sfx.click(); advance(); return; }
  if (state.screen === 'end') { sfx.click(); state.seed = Math.floor(Math.random() * 1e9); startRun(); return; }
  if (state.paused) return;
  state.reticle.visible = false;
  for (const [panelIdx, px] of [[0, LEFT_X], [1, RIGHT_X]]) {
    if (p.x >= px && p.x <= px + PANEL_W && p.y >= PANEL_Y && p.y <= PANEL_Y + PANEL_H) {
      mark(panelIdx, p.x - px, p.y - PANEL_Y);
      return;
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
  wakeAudio();

  if (key === 'm' || key === 'M') {
    state.muted = !isMuted();
    setMuted(state.muted);
    announce(state.muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (state.screen === 'play') {
      state.paused = !state.paused;
      announce(state.paused ? 'Paused.' : 'Resumed.');
    }
    return;
  }
  if (key === 'h' || key === 'H') { useHint(); return; }
  if (key === 'r' || key === 'R') {
    if (state.screen === 'play' || state.screen === 'clear') {
      const foundHere = state.diffs.filter((d) => d.found).length;
      state.totalFound -= foundHere;
      state.streak = 0;
      loadScene(state.sceneIdx);
      state.screen = 'play';
      announce('Plate reprinted. Find them again.');
    }
    return;
  }

  if (key === 'Enter' || key === ' ') {
    if (state.screen === 'title') { startRun(); state.screen = 'play'; return; }
    if (state.screen === 'intro') { state.screen = 'play'; return; }
    if (state.screen === 'clear') { advance(); return; }
    if (state.screen === 'end') { state.seed = Math.floor(Math.random() * 1e9); startRun(); return; }
    if (state.screen === 'play' && state.reticle.visible) {
      mark(state.reticle.panel, state.reticle.x, state.reticle.y);
      return;
    }
    if (state.screen === 'play') { state.reticle.visible = true; return; }
  }

  if (state.screen === 'play' && key.startsWith('Arrow')) {
    const step = event.shiftKey ? 52 : 20;
    const r = state.reticle;
    r.visible = true;
    if (key === 'ArrowLeft') r.x -= step;
    if (key === 'ArrowRight') r.x += step;
    if (key === 'ArrowUp') r.y -= step;
    if (key === 'ArrowDown') r.y += step;
    if (r.x < 0 && r.panel === 1) { r.panel = 0; r.x += PANEL_W; }
    if (r.x > PANEL_W && r.panel === 0) { r.panel = 1; r.x -= PANEL_W; }
    r.x = Math.max(0, Math.min(PANEL_W, r.x));
    r.y = Math.max(0, Math.min(PANEL_H, r.y));
  }
});

/* ---------------- screenshot staging ----------------
   ?shot=start|play|play2|end&seed=1 stages a deterministic frame through
   the real rules: play shows plate I mid-hunt with three rings earned,
   play2 plate III with four, end the finished ledger. */
function stageShot(name) {
  startRun();
  if (name === 'start') {
    state.screen = 'title';
    return;
  }
  if (name.startsWith('play')) {
    const idx = { play: 0, play2: 2, play3: 1, play4: 3 }[name] ?? 0;
    loadScene(idx);
    state.screen = 'play';
    const finds = Math.min(5, 2 + idx + (idx === 2 ? 1 : 0));
    state.score = name === 'play' ? 0 : 1240;
    state.totalFound = name === 'play' ? 0 : 12;
    state.elapsed = name === 'play' ? 38 : 402;
    for (let i = 0; i < finds; i += 1) {
      const d = state.diffs[i];
      d.found = true;
      d.foundAt = performance.now() - 5000;
      state.totalFound += 1;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.score += 100 + (state.streak - 1) * 15;
    }
    state.timeLeft = SCENES[idx].seconds - (name === 'play' ? 38 : 74);
    state.hintsLeft = 2;
    state.wrongs = 1;
    announce(`${remaining()} differences still hidden on plate ${SCENES[idx].numeral}.`);
    return;
  }
  if (name === 'end') {
    state.screen = 'end';
    state.totalFound = 30;
    state.wrongs = 4;
    state.hintsUsed = 3;
    state.bestStreak = 9;
    state.elapsed = 612;
    state.score = 4215;
    announce('Atlas finished. Final score 4215.');
  }
}

/* ---------------- sizing + loop ---------------- */

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

loadScene(0);
if (shot) stageShot(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state.screen === 'play' && !state.paused && !shot) {
    state.timeLeft -= dt;
    state.elapsed += dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishScene(false);
    }
  }
  const scaleX = canvas.width / W;
  ctx.setTransform(scaleX, 0, 0, scaleX, 0, 0);
  draw(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated playthrough tests; harmless in play.
window.__atlas = {
  state,
  mark,
  hiddenCentres() {
    return state.diffs.filter((d) => !d.found)
      .map((d) => ({ id: d.id, x: LEFT_X + d.x, y: PANEL_Y + d.y }));
  },
};
