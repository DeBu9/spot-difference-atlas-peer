// All drawing for the atlas frame around the plates: parchment background,
// header cartouche, the twin panels with their centre spine (big remaining
// counter + pips), HUD footer, and the title / intro / clear / ledger
// screens. Logical size is 1280x800; main.js scales it to the window.
import { PANEL_W, PANEL_H, circle, ellipse, poly, roundRect, line } from './paint.js';
import { SCENES } from './scenes.js';

export const W = 1280;
export const H = 800;
export const PANEL_Y = 118;
export const LEFT_X = 36;
export const RIGHT_X = 692;
export const SPINE_X = 596;
export const SPINE_W = 88;

const INK = '#2e2418';
const PARCH = '#f3e9d2';
const GOLD = '#b8862e';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, -apple-system, sans-serif';

function text(ctx, str, x, y, font, color = INK, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Parchment page with a double-ruled border and corner flourishes. */
function page(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 900);
  g.addColorStop(0, '#f8f0da');
  g.addColorStop(1, '#e9d9b4');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Faint contour rings, like a map under the page.
  ctx.strokeStyle = 'rgba(150,115,60,0.13)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.ellipse(180, 720, 90 + i * 46, 46 + i * 24, -0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(1130, 90, 80 + i * 42, 42 + i * 22, 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.lineWidth = 1;
  ctx.strokeRect(22, 22, W - 44, H - 44);
  for (const [x, y] of [[14, 14], [W - 14, 14], [14, H - 14], [W - 14, H - 14]]) {
    circle(ctx, x, y, 7, GOLD);
    circle(ctx, x, y, 3, PARCH);
  }
}

function header(ctx, state) {
  const scene = SCENES[state.sceneIdx];
  text(ctx, 'ALMOST ATLAS', W / 2, 46, `bold 40px ${SERIF}`, INK);
  text(ctx, '· TWIN PLATES ·', W / 2, 78, `600 15px ${SANS}`, GOLD);
  // Plate caption, left; score cartouche, right.
  text(ctx, `PLATE ${scene.numeral} — ${scene.name.toUpperCase()}`, 44, 46, `bold 21px ${SERIF}`, INK, 'left');
  text(ctx, scene.place, 44, 74, `italic 16px ${SERIF}`, '#7a6238', 'left');
  text(ctx, `SCORE ${state.score}`, W - 44, 46, `bold 24px ${SERIF}`, INK, 'right');
  const streakTxt = state.streak > 1 ? `streak ×${state.streak}` : 'no streak yet';
  text(ctx, streakTxt, W - 44, 74, `600 15px ${SANS}`, state.streak > 1 ? '#c0392b' : '#7a6238', 'right');
  line(ctx, 44, 96, W - 44, 96, 'rgba(150,115,60,0.55)', 1.6);
}

/** One framed plate with found rings, wrong mark, hint pulse and reticle. */
function panel(ctx, state, side, now, shakeX) {
  const x = (side === 0 ? LEFT_X : RIGHT_X) + shakeX;
  const y = PANEL_Y;
  // Drop shadow + gilt frame.
  roundRect(ctx, x + 6, y + 8, PANEL_W, PANEL_H, 10, 'rgba(80,55,20,0.35)');
  roundRect(ctx, x - 5, y - 5, PANEL_W + 10, PANEL_H + 10, 12, '#8a6420');
  roundRect(ctx, x - 2, y - 2, PANEL_W + 4, PANEL_H + 4, 10, '#d9b45c');
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, PANEL_W, PANEL_H, 8);
  ctx.clip();
  ctx.drawImage(side === 0 ? state.plateLeft : state.plateRight, x, y, PANEL_W, PANEL_H);

  // Hint pulse: a dashed ring breathing around an unfound difference.
  if (state.hint && now - state.hint.at < 2600) {
    const t = (now - state.hint.at) / 2600;
    const r = state.hint.diff.r + 14 + Math.sin(t * Math.PI * 6) * 6;
    ctx.strokeStyle = `rgba(255,209,102,${0.95 - t * 0.5})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(x + state.hint.diff.x, y + state.hint.diff.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Found markers on BOTH printings: gold ring, white halo, green tick, pop.
  for (const diff of state.diffs) {
    if (!diff.found) continue;
    const age = Math.min(1, (now - diff.foundAt) / 320);
    const pop = 1 + Math.sin(age * Math.PI) * 0.35;
    const r = Math.max(26, diff.r * 0.82) * pop;
    const cx = x + diff.x;
    const cy = y + diff.y;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1e9e5a';
    ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1e9e5a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.42, cy + r * 0.02);
    ctx.lineTo(cx - r * 0.12, cy + r * 0.34);
    ctx.lineTo(cx + r * 0.48, cy - r * 0.36);
    ctx.stroke();
    // Sparkle burst just after the find.
    if (age < 1) {
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + 0.4;
        const dist = r + 8 + age * 26;
        circle(ctx, cx + Math.cos(a) * dist, cy + Math.sin(a) * dist,
          4 * (1 - age) + 1, 'rgba(255,209,102,0.95)');
      }
    }
  }

  // Wrong mark: a red X that fades.
  if (state.wrongMark && state.wrongMark.panel === side && now - state.wrongMark.at < 650) {
    const t = (now - state.wrongMark.at) / 650;
    const cx = x + state.wrongMark.x;
    const cy = y + state.wrongMark.y;
    ctx.strokeStyle = `rgba(214,40,57,${1 - t * 0.7})`;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const s = 17;
    line(ctx, cx - s, cy - s, cx + s, cy + s, ctx.strokeStyle, 6);
    line(ctx, cx + s, cy - s, cx - s, cy + s, ctx.strokeStyle, 6);
  }

  // Keyboard reticle.
  if (state.reticle.visible && state.reticle.panel === side && state.screen === 'play') {
    const cx = x + state.reticle.x;
    const cy = y + state.reticle.y;
    ctx.strokeStyle = 'rgba(20,30,50,0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    line(ctx, cx - 34, cy, cx - 14, cy, '#ffd166', 3);
    line(ctx, cx + 14, cy, cx + 34, cy, '#ffd166', 3);
    line(ctx, cx, cy - 34, cx, cy - 14, '#ffd166', 3);
    line(ctx, cx, cy + 14, cx, cy + 34, '#ffd166', 3);
    circle(ctx, cx, cy, 3.5, '#ffd166');
  }
  ctx.restore();

  // Printing label under the frame's top edge.
  const label = side === 0 ? 'FIRST PRINTING' : 'SECOND PRINTING';
  roundRect(ctx, x + PANEL_W / 2 - 86, y + 10, 172, 26, 13, 'rgba(46,36,24,0.72)');
  text(ctx, label, x + PANEL_W / 2, y + 24, `700 13px ${SANS}`, '#f8f0da');
}

/** Centre spine: the big remaining counter and one pip per difference. */
function spine(ctx, state) {
  const x = SPINE_X;
  const remaining = state.diffs.filter((d) => !d.found).length;
  roundRect(ctx, x, PANEL_Y, SPINE_W, PANEL_H, 12, '#3a2c18');
  roundRect(ctx, x + 5, PANEL_Y + 5, SPINE_W - 10, PANEL_H - 10, 9, '#4a3a20');
  ctx.strokeStyle = 'rgba(217,180,92,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x + 10, PANEL_Y + 10, SPINE_W - 20, PANEL_H - 20, 7);
  ctx.stroke();

  text(ctx, 'STILL', x + SPINE_W / 2, PANEL_Y + 52, `700 15px ${SANS}`, '#d9b45c');
  text(ctx, 'HIDDEN', x + SPINE_W / 2, PANEL_Y + 74, `700 15px ${SANS}`, '#d9b45c');
  text(ctx, String(remaining), x + SPINE_W / 2, PANEL_Y + 142, `bold 84px ${SERIF}`, '#ffd166');
  text(ctx, remaining === 1 ? 'difference' : 'differences', x + SPINE_W / 2, PANEL_Y + 196,
    `italic 15px ${SERIF}`, '#e9d9b4');
  text(ctx, 'to find', x + SPINE_W / 2, PANEL_Y + 218, `italic 15px ${SERIF}`, '#e9d9b4');

  // Pips: filled gold = found, hollow = still hidden.
  const total = state.diffs.length;
  const pipGap = Math.min(34, 196 / Math.max(1, total - 1 || 1));
  const pipR = Math.min(10, pipGap * 0.38);
  const pipY0 = PANEL_Y + 258;
  state.diffs.forEach((diff, i) => {
    const cy = pipY0 + i * pipGap;
    if (diff.found) {
      circle(ctx, x + SPINE_W / 2, cy, pipR, '#1e9e5a');
      ctx.strokeStyle = '#f8f0da';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + SPINE_W / 2 - 4.5, cy);
      ctx.lineTo(x + SPINE_W / 2 - 1, cy + 3.6);
      ctx.lineTo(x + SPINE_W / 2 + 5, cy - 3.6);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#d9b45c';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x + SPINE_W / 2, cy, pipR * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      circle(ctx, x + SPINE_W / 2, cy, 2.4, '#d9b45c');
    }
  });

  // Mini compass at the foot of the spine.
  const cx = x + SPINE_W / 2;
  const cy = PANEL_Y + PANEL_H - 52;
  ctx.strokeStyle = '#d9b45c';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((i * Math.PI) / 2);
    poly(ctx, [[0, -21], [4, 0], [0, 6], [-4, 0]], i === 0 ? '#ffd166' : '#d9b45c');
    ctx.restore();
  }
  circle(ctx, cx, cy, 3, '#ffd166');
}

function footer(ctx, state) {
  const y = PANEL_Y + PANEL_H + 44;
  const scene = SCENES[state.sceneIdx];
  const frac = Math.max(0, state.timeLeft / scene.seconds);
  // Timer bar.
  text(ctx, 'TIME', 44, y - 18, `700 13px ${SANS}`, '#7a6238', 'left');
  roundRect(ctx, 44, y - 6, 420, 16, 8, 'rgba(120,90,40,0.3)');
  const barColor = frac < 0.18 ? '#d62839' : frac < 0.4 ? '#f4843c' : '#2a9d8f';
  if (frac > 0) roundRect(ctx, 44, y - 6, Math.max(16, 420 * frac), 16, 8, barColor);
  const mm = Math.floor(state.timeLeft / 60);
  const ss = String(Math.floor(state.timeLeft % 60)).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, 478, y + 3, `bold 22px ${SERIF}`, frac < 0.18 ? '#d62839' : INK, 'left');

  // Hints and wrong marks.
  text(ctx, `HINTS  ${'✦'.repeat(state.hintsLeft)}${'·'.repeat(Math.max(0, 3 - state.hintsLeft))}`,
    620, y + 3, `700 17px ${SANS}`, GOLD, 'left');
  text(ctx, `wrong marks ${state.wrongs}`, 786, y + 3, `600 16px ${SANS}`, '#7a6238', 'left');

  const keys = state.muted
    ? 'H hint · P pause · M unmute · arrows+Space'
    : 'H hint · P pause · M mute · arrows+Space';
  text(ctx, keys, W - 44, y + 3, `600 15px ${SANS}`, '#7a6238', 'right');

  if (state.message) {
    text(ctx, state.message, W / 2, y + 38, `italic 18px ${SERIF}`, '#5c4a26');
  }
}

function overlayCard(ctx, w, h, dim = 0.45) {
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  ctx.fillStyle = `rgba(38,28,14,${dim})`;
  ctx.fillRect(0, 0, W, H);
  roundRect(ctx, x + 8, y + 10, w, h, 16, 'rgba(60,40,10,0.4)');
  roundRect(ctx, x, y, w, h, 16, '#f8f0da');
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 12); ctx.stroke();
  return { x, y };
}

function drawTitle(ctx, state, now) {
  page(ctx);
  // Twin preview plates, slightly fanned, behind the title block.
  const pw = 430;
  const ph = (pw * PANEL_H) / PANEL_W;
  for (const [img, cx, rot] of [[state.plateLeft, 330, -0.035], [state.plateRight, 950, 0.035]]) {
    ctx.save();
    ctx.translate(cx, 452);
    ctx.rotate(rot);
    roundRect(ctx, -pw / 2 + 6, -ph / 2 + 8, pw, ph, 10, 'rgba(80,55,20,0.35)');
    roundRect(ctx, -pw / 2 - 5, -ph / 2 - 5, pw + 10, ph + 10, 12, '#8a6420');
    ctx.save();
    ctx.beginPath(); ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 8); ctx.clip();
    ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
    ctx.restore();
    ctx.restore();
  }
  // Centre cartouche.
  const { x, y } = overlayCard(ctx, 560, 470, 0.14);
  text(ctx, 'ALMOST ATLAS', W / 2, y + 74, `bold 58px ${SERIF}`, INK);
  text(ctx, '· TWIN PLATES ·', W / 2, y + 118, `700 18px ${SANS}`, GOLD);
  line(ctx, x + 90, y + 146, x + 470, y + 146, 'rgba(150,115,60,0.6)', 1.6);
  text(ctx, 'Every plate in this atlas was printed twice —', W / 2, y + 178, `italic 19px ${SERIF}`, '#5c4a26');
  text(ctx, 'and the second printing quietly changed.', W / 2, y + 204, `italic 19px ${SERIF}`, '#5c4a26');
  const rows = [
    'Click either picture where they differ.',
    'Wrong marks cost 5 seconds. Hints cost points.',
    'Four plates: 5 · 7 · 9 · 11 hidden changes.',
  ];
  rows.forEach((row, i) => text(ctx, row, W / 2, y + 248 + i * 30, `600 17px ${SANS}`, INK));
  const pulse = 0.75 + Math.sin(now / 420) * 0.25;
  roundRect(ctx, W / 2 - 170, y + 352, 340, 54, 27, `rgba(42,122,90,${pulse})`);
  text(ctx, 'OPEN THE ATLAS  ⏎', W / 2, y + 380, `bold 21px ${SANS}`, '#f8f0da');
  text(ctx, 'mouse or arrows + Space · H hint · P pause · M mute', W / 2, y + 436,
    `600 14px ${SANS}`, '#7a6238');
}

function drawIntro(ctx, state) {
  drawPlay(ctx, state, performance.now());
  const scene = SCENES[state.sceneIdx];
  const { y } = overlayCard(ctx, 620, 330);
  text(ctx, `PLATE ${scene.numeral}`, W / 2, y + 64, `700 17px ${SANS}`, GOLD);
  text(ctx, scene.name, W / 2, y + 112, `bold 46px ${SERIF}`, INK);
  text(ctx, scene.place, W / 2, y + 150, `italic 19px ${SERIF}`, '#7a6238');
  text(ctx, `${scene.count} quiet changes · ${Math.floor(scene.seconds / 60)}:${String(scene.seconds % 60).padStart(2, '0')} on the clock`,
    W / 2, y + 198, `600 18px ${SANS}`, INK);
  roundRect(ctx, W / 2 - 150, y + 232, 300, 50, 25, '#2a7a5a');
  text(ctx, state.sceneIdx === 0 ? 'BEGIN  ⏎' : 'NEXT PLATE  ⏎', W / 2, y + 258, `bold 20px ${SANS}`, '#f8f0da');
}

function drawClear(ctx, state) {
  drawPlay(ctx, state, performance.now());
  const scene = SCENES[state.sceneIdx];
  const last = state.sceneIdx === SCENES.length - 1;
  const { y } = overlayCard(ctx, 620, 350);
  text(ctx, state.lastClearComplete ? 'PLATE COMPLETE' : 'TIME RAN OUT', W / 2, y + 62,
    `700 17px ${SANS}`, GOLD);
  text(ctx, scene.name, W / 2, y + 108, `bold 42px ${SERIF}`, INK);
  const found = state.diffs.filter((d) => d.found).length;
  text(ctx, `found ${found} of ${state.diffs.length} changes`, W / 2, y + 152, `600 19px ${SANS}`, INK);
  if (state.lastTimeBonus > 0) {
    text(ctx, `time bonus +${state.lastTimeBonus}`, W / 2, y + 186, `600 18px ${SANS}`, '#2a7a5a');
  }
  text(ctx, `score ${state.score}`, W / 2, y + 222, `bold 24px ${SERIF}`, INK);
  roundRect(ctx, W / 2 - 160, y + 256, 320, 50, 25, '#2a7a5a');
  text(ctx, last ? 'SEE THE LEDGER  ⏎' : 'NEXT PLATE  ⏎', W / 2, y + 282, `bold 20px ${SANS}`, '#f8f0da');
}

function drawEnd(ctx, state) {
  page(ctx);
  const { x, y } = overlayCard(ctx, 700, 560, 0.16);
  text(ctx, 'THE CARTOGRAPHER’S LEDGER', W / 2, y + 66, `bold 36px ${SERIF}`, INK);
  text(ctx, 'every quiet change, accounted for', W / 2, y + 104, `italic 18px ${SERIF}`, '#7a6238');
  line(ctx, x + 80, y + 132, x + 620, y + 132, 'rgba(150,115,60,0.6)', 1.6);
  const total = SCENES.reduce((n, s) => n + s.count, 0);
  const mm = Math.floor(state.elapsed / 60);
  const ss = String(Math.floor(state.elapsed % 60)).padStart(2, '0');
  const rows = [
    ['Changes found', `${state.totalFound} of ${total}`],
    ['Time among the plates', `${mm}:${ss}`],
    ['Wrong marks', String(state.wrongs)],
    ['Hints taken', String(state.hintsUsed)],
    ['Best streak', `×${state.bestStreak}`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 176 + i * 46;
    text(ctx, label, x + 110, ry, `600 20px ${SANS}`, '#5c4a26', 'left');
    // Dotted leader, ledger style.
    ctx.fillStyle = 'rgba(150,115,60,0.55)';
    for (let dx = x + 380; dx < x + 520; dx += 14) circle(ctx, dx, ry + 6, 1.8, 'rgba(150,115,60,0.55)');
    text(ctx, value, x + 590, ry, `bold 22px ${SERIF}`, INK, 'right');
  });
  line(ctx, x + 80, y + 176 + rows.length * 46 - 14, x + 620, y + 176 + rows.length * 46 - 14,
    'rgba(150,115,60,0.6)', 1.6);
  text(ctx, `FINAL SCORE  ${state.score}`, W / 2, y + 176 + rows.length * 46 + 26,
    `bold 34px ${SERIF}`, '#2a7a5a');
  const verdict = state.totalFound === total
    ? 'A flawless survey. The atlas is yours.'
    : state.totalFound >= total - 4
      ? 'Sharp eyes — only a whisper escaped you.'
      : 'The plates keep a few of their secrets.';
  text(ctx, verdict, W / 2, y + 176 + rows.length * 46 + 66, `italic 18px ${SERIF}`, '#5c4a26');
  roundRect(ctx, W / 2 - 170, y + 176 + rows.length * 46 + 92, 340, 50, 25, '#2a7a5a');
  text(ctx, 'PRINT A NEW ATLAS  ⏎', W / 2, y + 176 + rows.length * 46 + 118, `bold 19px ${SANS}`, '#f8f0da');
}

function drawPlay(ctx, state, now) {
  page(ctx);
  header(ctx, state);
  const shaking = now < state.shakeUntil;
  const shakeX = shaking ? Math.sin(now / 18) * 5 : 0;
  panel(ctx, state, 0, now, shakeX);
  panel(ctx, state, 1, now, shakeX);
  spine(ctx, state);
  footer(ctx, state);
  if (state.paused) {
    const { y } = overlayCard(ctx, 460, 240);
    text(ctx, 'PAUSED', W / 2, y + 84, `bold 42px ${SERIF}`, INK);
    text(ctx, 'the plates wait, patiently', W / 2, y + 128, `italic 18px ${SERIF}`, '#7a6238');
    text(ctx, 'press P to continue', W / 2, y + 176, `600 17px ${SANS}`, INK);
  }
}

/** Draw the whole frame for the current screen. */
export function draw(ctx, state, now) {
  if (state.screen === 'title') drawTitle(ctx, state, now);
  else if (state.screen === 'intro') drawIntro(ctx, state);
  else if (state.screen === 'clear') drawClear(ctx, state);
  else if (state.screen === 'end') drawEnd(ctx, state);
  else drawPlay(ctx, state, now);
}
