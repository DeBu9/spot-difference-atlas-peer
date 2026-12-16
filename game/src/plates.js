// The four atlas plates. Each painter draws one 552x560 picture object by
// object; `changed` is the set of difference ids active on the right-hand
// printing (empty for the left), so a difference is literally a different
// instruction to the same painter: a recolour, a missing boat, a new flag.
// Pools are larger than the number asked for, and the seed chooses which
// quiet changes this printing carries (see rng.pickDifferences).
import {
  PANEL_W, PANEL_H, skyGrad, circle, ellipse, poly, roundRect, line,
  cloud, bird, palm, pine, waveMarks, sparkle, compass,
} from './paint.js';

/* ------------------------------------------------------------------ */
/* Plate I — Coral Atoll                                               */
/* ------------------------------------------------------------------ */

export function paintAtoll(ctx, changed) {
  const has = (id) => changed.has(id);
  skyGrad(ctx, [[0, '#7ec8e3'], [0.42, '#bfe9f2'], [0.55, '#fdf3d8']]);

  // Sun with a ray ring (difference: sun-disc).
  const sunX = 84; const sunY = 78;
  ctx.strokeStyle = has('sun-disc') ? '#f2789f' : '#f6b73c';
  ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4 + 0.2;
    line(ctx, sunX + Math.cos(a) * 40, sunY + Math.sin(a) * 40,
      sunX + Math.cos(a) * 54, sunY + Math.sin(a) * 54, ctx.strokeStyle, 5);
  }
  circle(ctx, sunX, sunY, 34, has('sun-disc') ? '#f9a8c0' : '#ffd166');
  circle(ctx, sunX - 10, sunY - 10, 12, 'rgba(255,255,255,0.45)');

  cloud(ctx, 250, 64, 0.85);
  if (!has('cloud-gone')) cloud(ctx, 448, 86, 1.0); // difference: cloud-gone
  cloud(ctx, 150, 138, 0.6, 'rgba(255,255,255,0.9)');
  bird(ctx, 330, 128, 1.1, '#33566e');
  bird(ctx, 372, 104, 0.85, '#33566e');
  if (has('extra-gull')) bird(ctx, 292, 168, 1.25, '#24455c'); // difference: extra-gull

  // Distant islets on the horizon.
  ellipse(ctx, 60, 268, 78, 17, '#5aa88f');
  ellipse(ctx, 500, 262, 66, 14, '#4b9a82');
  palm(ctx, 44, 262, 0.42, 1, 2);
  palm(ctx, 512, 258, 0.36, -1, 2);

  // Sea and lagoon.
  const sea = ctx.createLinearGradient(0, 258, 0, PANEL_H);
  sea.addColorStop(0, '#2a9d8f'); sea.addColorStop(0.5, '#1d7f8c'); sea.addColorStop(1, '#14586e');
  ctx.fillStyle = sea; ctx.fillRect(0, 258, PANEL_W, PANEL_H - 258);
  ellipse(ctx, 276, 392, 228, 104, '#57c4ad');
  ellipse(ctx, 276, 392, 190, 82, '#7fd8c0');
  waveMarks(ctx, 292, 530, 'rgba(255,255,255,0.35)', 6);

  // The island: sand crescent, grass cap, path.
  ellipse(ctx, 276, 378, 196, 76, '#f4e2b8');
  ellipse(ctx, 276, 366, 168, 62, '#f9edcb');
  ellipse(ctx, 276, 348, 132, 46, '#69b96f');
  ellipse(ctx, 240, 338, 84, 32, '#7cc47f');
  poly(ctx, [[262, 402], [292, 402], [284, 352], [270, 352]], '#e8d29a');

  // Flowering bushes and grass tufts on the green.
  for (const [fx, fy] of [[210, 372], [248, 356], [356, 366], [300, 384], [180, 352], [392, 386]]) {
    ellipse(ctx, fx, fy, 20, 11, '#4f9e57');
    circle(ctx, fx - 8, fy - 4, 3.4, '#f2789f');
    circle(ctx, fx + 3, fy - 7, 3.4, '#ffd166');
    circle(ctx, fx + 11, fy - 2, 3.4, '#ffffff');
  }
  palm(ctx, 168, 356, 0.95, 1, has('coconuts') ? 0 : 3); // difference: coconuts
  palm(ctx, 386, 362, 0.8, -1, 3);
  palm(ctx, 214, 338, 0.62, -1, 2);

  // Beach hut with a striped roof (difference: hut-roof).
  roundRect(ctx, 296, 318, 62, 44, 4, '#c98d54');
  roundRect(ctx, 318, 334, 18, 28, 3, '#6b4423');
  circle(ctx, 332, 349, 2.6, '#ffd166');
  roundRect(ctx, 302, 326, 12, 12, 2, '#bfe9f2');
  poly(ctx, [[288, 322], [366, 322], [344, 292], [310, 292]], has('hut-roof') ? '#7b5ea7' : '#d95d39');
  line(ctx, 306, 306, 350, 306, 'rgba(255,255,255,0.5)', 4);

  // Signal tower on the east point (difference: tower-flag).
  const tx = 452;
  poly(ctx, [[tx - 16, 392], [tx + 16, 392], [tx + 9, 300], [tx - 9, 300]], '#e9e2d0');
  poly(ctx, [[tx - 13, 356], [tx + 13, 356], [tx + 11, 332], [tx - 11, 332]], '#d95d39');
  roundRect(ctx, tx - 15, 282, 30, 20, 3, '#33566e');
  roundRect(ctx, tx - 9, 287, 18, 10, 2, '#ffd166');
  line(ctx, tx, 282, tx, 248, '#33566e', 4);
  if (!has('tower-flag')) poly(ctx, [[tx, 248], [tx + 30, 256], [tx, 265]], '#e63946');
  else poly(ctx, [[tx, 248], [tx + 30, 256], [tx, 265]], '#2a9d8f');

  // Fishing boat, west (difference: sail-colour).
  const bx = 104; const by = 418;
  ellipse(ctx, bx, by + 26, 52, 8, 'rgba(10,60,80,0.35)');
  poly(ctx, [[bx - 46, by], [bx + 46, by], [bx + 30, by + 24], [bx - 30, by + 24]], '#8a5a33');
  roundRect(ctx, bx - 46, by - 6, 92, 9, 4, '#a9713f');
  line(ctx, bx, by - 4, bx, by - 88, '#6b4423', 5);
  poly(ctx, [[bx + 5, by - 86], [bx + 5, by - 10], [bx + 44, by - 10]],
    has('sail-colour') ? '#2a9d8f' : '#e63946');
  poly(ctx, [[bx - 5, by - 78], [bx - 5, by - 10], [bx - 36, by - 10]], '#fdf6e3');
  circle(ctx, bx + 18, by - 38, 8, 'rgba(255,255,255,0.75)');

  // Small rowboat, east (difference: rowboat-gone).
  if (!has('rowboat-gone')) {
    const rx = 404; const ry = 472;
    ellipse(ctx, rx, ry + 16, 40, 6, 'rgba(10,60,80,0.35)');
    poly(ctx, [[rx - 36, ry], [rx + 36, ry], [rx + 24, ry + 17], [rx - 24, ry + 17]], '#33566e');
    roundRect(ctx, rx - 36, ry - 5, 72, 8, 4, '#e9e2d0');
    line(ctx, rx - 8, ry - 4, rx - 34, ry - 26, '#8a5a33', 4);
    line(ctx, rx + 10, ry - 4, rx + 36, ry - 24, '#8a5a33', 4);
  }

  // Buoy (difference: buoy-stripes).
  const ux = 196; const uy = 486;
  ellipse(ctx, ux, uy + 20, 30, 6, 'rgba(10,60,80,0.35)');
  poly(ctx, [[ux - 16, uy + 18], [ux + 16, uy + 18], [ux + 9, uy - 16], [ux - 9, uy - 16]],
    has('buoy-stripes') ? '#f6b73c' : '#e63946');
  roundRect(ctx, ux - 13, uy - 2, 26, 9, 3, '#fdf6e3');
  circle(ctx, ux, uy - 24, 7, '#ffd166');

  // Reef coral and fish along the bottom.
  for (const [cx, cy, s, col] of [[70, 516, 1, '#f2789f'], [128, 532, 0.8, '#ff9e6e'],
    [452, 524, 0.9, '#f2789f'], [508, 506, 0.7, '#c77dbb'], [318, 536, 0.75, '#ff9e6e']]) {
    ctx.strokeStyle = col; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * s, cy + 16 * s);
      ctx.quadraticCurveTo(cx + dx * 1.4 * s, cy - 8 * s, cx + dx * 1.9 * s, cy - 22 * s);
      ctx.stroke();
      circle(ctx, cx + dx * 1.9 * s, cy - 24 * s, 4.5 * s, col);
    }
  }
  const fish = (x, y, s, col, flip = 1) => {
    ellipse(ctx, x, y, 17 * s, 8 * s, col);
    poly(ctx, [[x - 15 * s * flip, y], [x - 28 * s * flip, y - 9 * s], [x - 28 * s * flip, y + 9 * s]], col);
    circle(ctx, x + 9 * s * flip, y - 2 * s, 2.4 * s, '#12303f');
  };
  fish(150, 452, 1, has('fish-colour') ? '#7b5ea7' : '#ffb703'); // difference: fish-colour
  fish(478, 438, 0.85, '#ff8fa3', -1);
  fish(258, 514, 0.8, '#8ecae6');

  // Starfish on the sand (difference: starfish).
  if (has('starfish')) {
    const sx = 196; const sy = 408;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(0.4);
    for (let i = 0; i < 5; i += 1) {
      ctx.save(); ctx.rotate((i * Math.PI * 2) / 5);
      ellipse(ctx, 0, -13, 6, 14, '#f4843c');
      ctx.restore();
    }
    circle(ctx, 0, 0, 7, '#f4843c');
    circle(ctx, 0, 0, 3, '#ffd166');
    ctx.restore();
  }

  compass(ctx, 508, 150, 21);
}

/* ------------------------------------------------------------------ */
/* Plate II — Ember Volcano                                            */
/* ------------------------------------------------------------------ */

export function paintVolcano(ctx, changed) {
  const has = (id) => changed.has(id);
  skyGrad(ctx, [[0, '#3b2d5c'], [0.45, '#8e4a6b'], [0.68, '#e88ca0'], [0.8, '#f7c59f']]);

  // Crescent moon (difference: moon-phase).
  circle(ctx, 74, 76, 27, '#f7ead1');
  circle(ctx, 74 + (has('moon-phase') ? 20 : 11), 68, 23, '#4a3566');
  sparkle(ctx, 150, 60, 0.9); sparkle(ctx, 470, 52, 0.8); sparkle(ctx, 410, 118, 0.65);
  if (!has('smoke-puff')) cloud(ctx, 150, 150, 0.7, 'rgba(247,234,209,0.85)'); // difference: smoke-puff (a stray cloud)
  cloud(ctx, 452, 168, 0.75, 'rgba(247,234,209,0.8)');

  bird(ctx, 128, 212, 1.0, '#2c2138');
  bird(ctx, 168, 192, 0.8, '#2c2138');
  if (has('extra-bird')) bird(ctx, 428, 224, 1.15, '#2c2138'); // difference: extra-bird

  // Far ridge and the volcano cone.
  poly(ctx, [[0, 356], [110, 286], [210, 340], [330, 282], [450, 338], [552, 300], [552, 560], [0, 560]], '#5c4468');
  const vx = 276;
  poly(ctx, [[vx - 196, 452], [vx - 58, 196], [vx + 58, 196], [vx + 196, 452]], '#6e4a52');
  poly(ctx, [[vx - 196, 452], [vx - 58, 196], [vx - 6, 196], [vx - 60, 452]], '#7d5760');
  // Contour hatching on the cone.
  ctx.strokeStyle = 'rgba(40,22,34,0.35)'; ctx.lineWidth = 3;
  for (const [w, y] of [[86, 262], [118, 322], [150, 384]]) {
    ctx.beginPath(); ctx.moveTo(vx - w, y); ctx.quadraticCurveTo(vx, y + 22, vx + w, y); ctx.stroke();
  }
  // Crater glow (difference: crater-glow).
  ellipse(ctx, vx, 198, 60, 16, '#4a2c38');
  ellipse(ctx, vx, 196, 46, 11, has('crater-glow') ? '#ffd166' : '#f4843c');
  ellipse(ctx, vx, 195, 26, 6, '#ffe8a3');
  // Lava streams; one extra branch in the changed printing.
  const lava = (pts, w) => {
    ctx.strokeStyle = '#f4843c'; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = w * 0.45;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  };
  lava([[vx - 18, 206], [vx - 40, 268], [vx - 30, 336], [vx - 58, 420]], 13);
  lava([[vx + 30, 208], [vx + 58, 282], [vx + 48, 360]], 10);
  if (has('lava-branch')) lava([[vx + 6, 210], [vx - 6, 292], [vx + 14, 392], [vx + 4, 448]], 11); // difference
  // Smoke plume.
  for (const [px, py, pr] of [[vx + 6, 168, 26], [vx + 34, 138, 32], [vx + 74, 112, 38], [vx + 122, 94, 42]]) {
    circle(ctx, px, py, pr, 'rgba(90,74,104,0.75)');
    circle(ctx, px - pr * 0.3, py - pr * 0.3, pr * 0.55, 'rgba(140,120,160,0.6)');
  }
  circle(ctx, vx - 30, 150, 5, '#ffb703'); circle(ctx, vx + 44, 176, 4, '#ffb703');
  circle(ctx, vx + 2, 128, 4, '#f4843c');

  // Foreground meadow and river.
  poly(ctx, [[0, 440], [150, 420], [330, 438], [552, 424], [552, 560], [0, 560]], '#3f6b4f');
  poly(ctx, [[0, 486], [200, 468], [420, 482], [552, 472], [552, 560], [0, 560]], '#35604a');
  ctx.strokeStyle = '#7fd8c0'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(392, 452);
  ctx.quadraticCurveTo(360, 500, 404, 560); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(392, 458);
  ctx.quadraticCurveTo(366, 502, 402, 552); ctx.stroke();
  // Stepping stones (difference: river-stone).
  ellipse(ctx, 384, 492, 15, 7, '#9a8f7d');
  if (!has('river-stone')) ellipse(ctx, 398, 522, 16, 7, '#a89c88');
  ellipse(ctx, 386, 544, 13, 6, '#9a8f7d');

  // Village huts.
  const hut = (x, y, s, roof, lit) => {
    roundRect(ctx, x - 34 * s, y - 40 * s, 68 * s, 42 * s, 4 * s, '#e8d9b8');
    roundRect(ctx, x - 9 * s, y - 30 * s, 18 * s, 32 * s, 3 * s, '#6b4423');
    roundRect(ctx, x + 14 * s, y - 32 * s, 13 * s, 13 * s, 2 * s, lit ? '#ffd166' : '#4a5a6e');
    roundRect(ctx, x - 28 * s, y - 32 * s, 13 * s, 13 * s, 2 * s, lit ? '#ffd166' : '#4a5a6e');
    poly(ctx, [[x - 44 * s, y - 38 * s], [x + 44 * s, y - 38 * s], [x, y - 76 * s]], roof);
  };
  hut(96, 512, 1.0, has('hut-roof-ember') ? '#2a9d8f' : '#b84a39', true); // difference: hut-roof-ember
  hut(216, 530, 0.85, '#8e4a6b', !has('window-dark')); // difference: window-dark
  hut(486, 516, 0.92, '#b84a39', true);
  // Hut flag (difference: hut-flag).
  line(ctx, 486, 446, 486, 420, '#e8d9b8', 3.5);
  poly(ctx, [[486, 420], [512, 427], [486, 435]], has('hut-flag') ? '#ffd166' : '#e63946');

  // Pines and a lone tree (difference: pine-gone).
  pine(ctx, 36, 470, 0.9, '#1d4630');
  if (!has('pine-gone')) pine(ctx, 308, 508, 1.0, '#1d4630');
  pine(ctx, 540, 478, 0.85, '#1d4630');
  pine(ctx, 160, 462, 0.65, '#26573c');

  // Signpost with a painted letter (difference: sign-letter).
  line(ctx, 330, 548, 330, 496, '#6b4423', 6);
  roundRect(ctx, 302, 484, 58, 26, 4, '#c98d54');
  ctx.fillStyle = '#3b2d1c';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(has('sign-letter') ? 'W' : 'E', 331, 504);

  compass(ctx, 506, 84, 20);
}
