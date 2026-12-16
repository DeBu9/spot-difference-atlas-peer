// Plates III and IV of the atlas (see plates.js for plates I-II and the
// shared idea: `changed` holds the difference ids active on the right print).
import {
  PANEL_W, PANEL_H, skyGrad, circle, ellipse, poly, roundRect, line,
  cloud, bird, palm, pine, sparkle, compass,
} from './paint.js';

/* ------------------------------------------------------------------ */
/* Plate III — Aurora Observatory                                      */
/* ------------------------------------------------------------------ */

export function paintAurora(ctx, changed) {
  const has = (id) => changed.has(id);
  skyGrad(ctx, [[0, '#0b1633'], [0.5, '#16264d'], [0.78, '#274067'], [1, '#3a5a7d']]);

  // Stars (difference: extra-star adds a bright one in the east).
  const stars = [[40, 60], [96, 130], [150, 44], [210, 96], [268, 52], [330, 128], [392, 66],
    [452, 140], [512, 44], [70, 200], [486, 206], [300, 168], [180, 176], [420, 196]];
  for (const [sx, sy] of stars) circle(ctx, sx, sy, 2.2, 'rgba(255,250,220,0.9)');
  sparkle(ctx, 120, 92, 0.8); sparkle(ctx, 356, 92, 0.7);
  if (has('extra-star')) sparkle(ctx, 462, 96, 1.5, '#ffe8a3'); // difference: extra-star

  // Aurora ribbons (difference: aurora-band recolours the lower ribbon).
  const ribbon = (yBase, amp, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-10, yBase);
    for (let x = -10; x <= PANEL_W + 10; x += 28) {
      ctx.lineTo(x, yBase + Math.sin(x / 92) * amp);
    }
    for (let x = PANEL_W + 10; x >= -10; x -= 28) {
      ctx.lineTo(x, yBase + 58 + Math.sin(x / 92 + 0.7) * amp);
    }
    ctx.closePath();
    ctx.fill();
  };
  ribbon(58, 26, 'rgba(64,224,170,0.34)');
  ribbon(104, 22, has('aurora-band') ? 'rgba(240,140,200,0.36)' : 'rgba(96,190,240,0.30)');
  ribbon(150, 18, 'rgba(150,120,240,0.20)');

  // Moon (difference: moon-crater).
  circle(ctx, 486, 72, 30, '#f4ecd8');
  circle(ctx, 474, 62, 6, 'rgba(190,180,150,0.7)');
  circle(ctx, 496, 84, 4.5, 'rgba(190,180,150,0.7)');
  if (has('moon-crater')) circle(ctx, 492, 58, 8, 'rgba(170,158,128,0.85)');
  circle(ctx, 486, 72, 42, 'rgba(244,236,216,0.10)');

  // Distant peaks under the aurora.
  poly(ctx, [[0, 372], [90, 272], [168, 348], [258, 258], [348, 344], [440, 276], [552, 360], [552, 420], [0, 420]], '#22355c');
  poly(ctx, [[90, 272], [112, 302], [90, 314], [68, 300]], '#dfeaf8');
  poly(ctx, [[258, 258], [282, 292], [258, 304], [234, 290]], '#dfeaf8');
  poly(ctx, [[440, 276], [462, 306], [440, 318], [418, 304]], '#dfeaf8');
  for (const [sx, sy] of [[56, 252], [150, 226], [330, 238], [508, 262], [238, 206], [430, 222]]) {
    circle(ctx, sx, sy, 2, 'rgba(255,250,220,0.8)');
  }

  // Snow hills.
  poly(ctx, [[0, 368], [120, 316], [250, 352], [390, 310], [552, 356], [552, 560], [0, 560]], '#cfe0f2');
  poly(ctx, [[0, 436], [170, 402], [360, 428], [552, 408], [552, 560], [0, 560]], '#eef5fc');
  ctx.strokeStyle = 'rgba(140,170,210,0.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x, y, w] of [[70, 478, 60], [240, 512, 76], [420, 486, 64], [150, 536, 52]]) {
    ctx.beginPath(); ctx.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.55); ctx.stroke();
  }

  // Observatory: stone drum, dome, telescope (differences: dome-window,
  // telescope-colour).
  const ox = 368; const oy = 430;
  ellipse(ctx, ox, oy + 8, 104, 16, 'rgba(120,150,190,0.35)');
  roundRect(ctx, ox - 74, oy - 92, 148, 96, 8, '#8d99ae');
  roundRect(ctx, ox - 74, oy - 92, 148, 16, 8, '#77839a');
  for (let i = 0; i < 4; i += 1) line(ctx, ox - 66 + i * 38, oy - 70, ox - 66 + i * 38, oy - 8, 'rgba(70,84,108,0.5)', 3);
  roundRect(ctx, ox - 15, oy - 52, 30, 56, 5, '#4a3a28');
  circle(ctx, ox + 8, oy - 26, 3.4, '#ffd166');
  roundRect(ctx, ox - 58, oy - 66, 22, 22, 4, has('dome-window') ? '#33415e' : '#ffd166'); // difference
  roundRect(ctx, ox + 38, oy - 66, 22, 22, 4, '#ffd166');
  // Dome with an open slit.
  ctx.fillStyle = '#5a6b8c';
  ctx.beginPath(); ctx.arc(ox, oy - 92, 80, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d80a4';
  ctx.beginPath(); ctx.arc(ox - 14, oy - 96, 62, Math.PI * 1.05, Math.PI * 1.62); ctx.closePath(); ctx.fill();
  poly(ctx, [[ox + 16, oy - 170], [ox + 46, oy - 170], [ox + 52, oy - 92], [ox + 22, oy - 92]], '#22304d');
  // Telescope poking through the slit.
  ctx.save();
  ctx.translate(ox + 34, oy - 128);
  ctx.rotate(-0.62);
  roundRect(ctx, -12, -58, 24, 74, 7, has('telescope-colour') ? '#c0392b' : '#d9a441'); // difference
  roundRect(ctx, -15, -66, 30, 14, 5, '#33415e');
  circle(ctx, 0, -59, 7, '#bfe9f2');
  ctx.restore();

  // Cabin with chimney smoke (differences: cabin-smoke, cabin-roof).
  const cx = 118; const cy = 452;
  ellipse(ctx, cx, cy + 6, 86, 13, 'rgba(120,150,190,0.35)');
  roundRect(ctx, cx - 58, cy - 62, 116, 66, 5, '#7a5230');
  for (let i = 0; i < 3; i += 1) line(ctx, cx - 58, cy - 44 + i * 18, cx + 58, cy - 44 + i * 18, 'rgba(70,44,22,0.55)', 3);
  poly(ctx, [[cx - 70, cy - 58], [cx + 70, cy - 58], [cx + 40, cy - 100], [cx - 40, cy - 100]],
    has('cabin-roof') ? '#7b5ea7' : '#5a3a22'); // difference: cabin-roof
  poly(ctx, [[cx - 70, cy - 58], [cx + 70, cy - 58], [cx + 58, cy - 72], [cx - 58, cy - 72]], '#f4f9ff');
  roundRect(ctx, cx + 30, cy - 116, 18, 34, 3, '#8d99ae');
  if (!has('cabin-smoke')) { // difference: cabin-smoke
    circle(ctx, cx + 42, cy - 130, 11, 'rgba(230,238,248,0.85)');
    circle(ctx, cx + 56, cy - 148, 15, 'rgba(230,238,248,0.7)');
    circle(ctx, cx + 76, cy - 162, 19, 'rgba(230,238,248,0.5)');
  }
  roundRect(ctx, cx - 13, cy - 44, 26, 48, 4, '#4a3a28');
  roundRect(ctx, cx - 46, cy - 46, 20, 20, 3, '#ffd166');
  roundRect(ctx, cx + 28, cy - 46, 20, 20, 3, '#ffd166');
  line(ctx, cx - 36, cy - 46, cx - 36, cy - 26, '#7a5230', 3);

  // Pines (difference: pine-gone-snow).
  pine(ctx, 34, 420, 1.05, '#173d2a', true);
  if (!has('pine-gone-snow')) pine(ctx, 216, 446, 0.9, '#173d2a', true);
  pine(ctx, 510, 438, 1.0, '#173d2a', true);
  pine(ctx, 262, 410, 0.62, '#1e4d36', true);

  // Snowman (difference: snowman-scarf).
  const sx = 196; const sy = 516;
  ellipse(ctx, sx, sy + 26, 34, 8, 'rgba(120,150,190,0.4)');
  circle(ctx, sx, sy + 8, 24, '#ffffff');
  circle(ctx, sx, sy - 26, 16, '#ffffff');
  circle(ctx, sx - 5, sy - 30, 2.4, '#22304d');
  circle(ctx, sx + 5, sy - 30, 2.4, '#22304d');
  poly(ctx, [[sx, sy - 26], [sx + 18, sy - 22], [sx, sy - 20]], '#f4843c');
  roundRect(ctx, sx - 15, sy - 14, 30, 9, 4, has('snowman-scarf') ? '#2a9d8f' : '#e63946'); // difference
  roundRect(ctx, sx + 6, sy - 8, 9, 20, 4, has('snowman-scarf') ? '#2a9d8f' : '#e63946');
  line(ctx, sx - 20, sy - 2, sx - 40, sy - 18, '#6b4423', 4);
  line(ctx, sx + 20, sy - 2, sx + 38, sy - 20, '#6b4423', 4);

  // Sled with a gift (difference: sled-gift).
  const lx = 428; const ly = 516;
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lx - 42, ly + 18); ctx.lineTo(lx + 38, ly + 18);
  ctx.quadraticCurveTo(lx + 54, ly + 18, lx + 56, ly + 4); ctx.stroke();
  roundRect(ctx, lx - 38, ly + 2, 76, 9, 4, '#c0392b');
  line(ctx, lx - 28, ly + 11, lx - 28, ly + 18, '#8a5a33', 4);
  line(ctx, lx + 26, ly + 11, lx + 26, ly + 18, '#8a5a33', 4);
  if (!has('sled-gift')) { // difference: sled-gift
    roundRect(ctx, lx - 18, ly - 26, 34, 28, 3, '#2a9d8f');
    roundRect(ctx, lx - 4, ly - 26, 6, 28, 2, '#ffd166');
    roundRect(ctx, lx - 18, ly - 15, 34, 6, 2, '#ffd166');
  }

  // Lantern path (difference: lantern-colour).
  const lantern = (x, y, col) => {
    line(ctx, x, y, x, y - 34, '#4a3a28', 4);
    circle(ctx, x, y - 42, 15, col === '#ffd166' ? 'rgba(255,209,102,0.28)' : 'rgba(120,220,255,0.28)');
    roundRect(ctx, x - 7, y - 52, 14, 19, 3, col);
    poly(ctx, [[x - 10, y - 52], [x + 10, y - 52], [x, y - 62]], '#33415e');
  };
  lantern(272, 522, has('lantern-colour') ? '#7fd8ff' : '#ffd166'); // difference
  lantern(322, 496, '#ffd166');

  // Signpost number (difference: sign-number).
  line(ctx, 70, 548, 70, 500, '#6b4423', 6);
  roundRect(ctx, 40, 488, 62, 27, 4, '#e8d9b8');
  ctx.fillStyle = '#33415e';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(has('sign-number') ? 'No. 8' : 'No. 3', 71, 508);

  compass(ctx, 52, 92, 20);
}

/* ------------------------------------------------------------------ */
/* Plate IV — Oasis Caravan                                            */
/* ------------------------------------------------------------------ */

function camel(ctx, x, y, s, blanket, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * flip, s);
  ellipse(ctx, 0, 52, 62, 9, 'rgba(150,100,40,0.35)');
  // Legs.
  ctx.strokeStyle = '#b07a3f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [lx, bend] of [[-38, -6], [-24, 4], [30, -4], [44, 6]]) {
    ctx.beginPath(); ctx.moveTo(lx, 8); ctx.quadraticCurveTo(lx + bend, 30, lx + bend * 0.4, 50); ctx.stroke();
  }
  // Body, hump, neck, head.
  ellipse(ctx, 0, -6, 56, 27, '#c98d54');
  ellipse(ctx, -4, -30, 30, 19, '#d29a5f');
  ctx.strokeStyle = '#c98d54'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(44, -14); ctx.quadraticCurveTo(66, -38, 68, -62); ctx.stroke();
  ellipse(ctx, 76, -66, 17, 10, '#d29a5f', -0.25);
  circle(ctx, 70, -70, 3, '#3b2d1c');
  poly(ctx, [[60, -78], [66, -90], [70, -76]], '#b07a3f');
  // Tail.
  ctx.strokeStyle = '#a9713f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-54, -14); ctx.quadraticCurveTo(-66, 8, -62, 28); ctx.stroke();
  circle(ctx, -62, 32, 6, '#6b4423');
  // Saddle blanket.
  roundRect(ctx, -30, -46, 52, 34, 6, blanket);
  roundRect(ctx, -30, -24, 52, 7, 3, 'rgba(255,255,255,0.55)');
  poly(ctx, [[-30, -12], [-18, -12], [-24, -2]], blanket);
  poly(ctx, [[10, -12], [22, -12], [16, -2]], blanket);
  ctx.restore();
}

export function paintOasis(ctx, changed) {
  const has = (id) => changed.has(id);
  skyGrad(ctx, [[0, '#f7b267'], [0.4, '#fbd9a0'], [0.62, '#fdeecb']]);

  // Sun (difference: oasis-sun — a ring appears around it).
  circle(ctx, 470, 82, 46, 'rgba(244,132,60,0.25)');
  circle(ctx, 470, 82, 34, '#f4843c');
  circle(ctx, 458, 70, 11, 'rgba(255,255,255,0.4)');
  if (has('oasis-sun')) {
    ctx.strokeStyle = '#d95d39'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(470, 82, 52, 0, Math.PI * 2); ctx.stroke();
  }
  cloud(ctx, 130, 74, 0.8, 'rgba(255,248,230,0.92)', 'rgba(220,160,100,0.3)');
  if (!has('oasis-cloud')) cloud(ctx, 320, 110, 0.62, 'rgba(255,248,230,0.9)', 'rgba(220,160,100,0.3)'); // difference
  bird(ctx, 216, 150, 1.0, '#7a4a2b');
  if (has('oasis-bird')) bird(ctx, 262, 124, 1.2, '#7a4a2b'); // difference

  // Dunes with ridge lines.
  poly(ctx, [[0, 330], [150, 262], [320, 322], [460, 272], [552, 318], [552, 560], [0, 560]], '#eec27f');
  poly(ctx, [[0, 404], [180, 344], [380, 398], [552, 360], [552, 560], [0, 560]], '#f4d492');
  poly(ctx, [[0, 486], [220, 440], [430, 478], [552, 452], [552, 560], [0, 560]], '#f9e2ae');
  ctx.strokeStyle = 'rgba(190,130,60,0.55)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const [x, y, w] of [[90, 386, 130], [330, 352, 110], [150, 470, 150], [420, 436, 120], [70, 528, 110]]) {
    ctx.beginPath(); ctx.arc(x, y, w / 2, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  }

  // Oasis pool (difference: pool-lily adds a flower).
  ellipse(ctx, 150, 452, 118, 42, '#3aa6a0');
  ellipse(ctx, 150, 448, 100, 34, '#57c4c0');
  ellipse(ctx, 116, 440, 42, 12, 'rgba(255,255,255,0.4)');
  ellipse(ctx, 196, 462, 20, 8, '#2e8a5a');
  ellipse(ctx, 96, 466, 16, 7, '#2e8a5a');
  if (has('pool-lily')) { // difference
    for (let i = 0; i < 5; i += 1) {
      const a = (i * Math.PI * 2) / 5;
      ellipse(ctx, 150 + Math.cos(a) * 9, 452 + Math.sin(a) * 6, 8, 5, '#f2789f', a);
    }
    circle(ctx, 150, 452, 5, '#ffd166');
  }
  // Reeds.
  ctx.strokeStyle = '#2e8a5a'; ctx.lineWidth = 4;
  for (const rx of [44, 58, 248, 262]) {
    ctx.beginPath(); ctx.moveTo(rx, 452); ctx.quadraticCurveTo(rx + 4, 420, rx + 10, 402); ctx.stroke();
    ellipse(ctx, rx + 11, 398, 4, 10, '#8a5a33');
  }

  palm(ctx, 66, 438, 1.0, 1, has('oasis-coconuts') ? 5 : 2); // difference: oasis-coconuts
  palm(ctx, 252, 430, 0.85, -1, 3);
  palm(ctx, 500, 442, 0.7, -1, 2);

  // Tents (differences: tent-stripe, tent-flag).
  const tent = (x, y, s, body, stripe) => {
    ellipse(ctx, x, y + 6, 76 * s, 10 * s, 'rgba(150,100,40,0.35)');
    poly(ctx, [[x - 72 * s, y], [x + 72 * s, y], [x, y - 92 * s]], body);
    poly(ctx, [[x - 72 * s, y], [x, y - 92 * s], [x, y]], 'rgba(120,70,30,0.16)');
    poly(ctx, [[x - 40 * s, y - 40 * s], [x + 40 * s, y - 40 * s], [x, y - 92 * s]], stripe);
    poly(ctx, [[x - 20 * s, y], [x + 20 * s, y], [x, y - 52 * s]], '#5a3a22');
    line(ctx, x, y - 92 * s, x, y - 116 * s, '#6b4423', 4 * s);
  };
  tent(368, 452, 1.0, '#f2e3c6', has('tent-stripe') ? '#2a9d8f' : '#c0392b'); // difference
  poly(ctx, [[368, 336], [398, 344], [368, 353]], has('tent-flag') ? '#ffd166' : '#7b5ea7'); // difference
  tent(492, 508, 0.72, '#ecd9b4', has('small-tent-stripe') ? '#2a7f8c' : '#d95d39'); // difference

  // Camels (differences: camel-blanket, small-camel-gone).
  camel(ctx, 150, 506, 0.92, has('camel-blanket') ? '#2a9d8f' : '#c0392b'); // difference
  if (!has('small-camel-gone')) camel(ctx, 330, 534, 0.58, '#7b5ea7', -1); // difference

  // Jars and crates (difference: jar-colour).
  const jar = (x, y, s, col) => {
    ellipse(ctx, x, y - 16 * s, 15 * s, 19 * s, col);
    roundRect(ctx, x - 7 * s, y - 42 * s, 14 * s, 12 * s, 3 * s, col);
    roundRect(ctx, x - 15 * s, y - 24 * s, 30 * s, 6 * s, 3 * s, 'rgba(255,255,255,0.5)');
  };
  jar(292, 478, 1.0, has('jar-colour') ? '#2a7f8c' : '#b84a39'); // difference
  jar(322, 484, 0.75, '#d95d39');
  roundRect(ctx, 428, 486, 40, 34, 4, '#c98d54');
  line(ctx, 428, 503, 468, 503, 'rgba(90,55,25,0.6)', 3);
  line(ctx, 448, 486, 448, 520, 'rgba(90,55,25,0.6)', 3);
  if (has('crate-mark')) sparkle(ctx, 448, 503, 1.1, '#f2e3c6'); // difference: crate-mark
  // A lone desert bloom on the west dune (difference: dune-bloom).
  if (has('dune-bloom')) {
    line(ctx, 96, 372, 96, 344, '#2e8a5a', 4);
    for (let i = 0; i < 5; i += 1) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ellipse(ctx, 96 + Math.cos(a) * 10, 336 + Math.sin(a) * 10, 8, 5, '#e63946', a);
    }
    circle(ctx, 96, 336, 5, '#ffd166');
  }

  // Bunting between two poles (difference: bunting-gone).
  if (!has('bunting-gone')) {
    line(ctx, 40, 356, 40, 300, '#6b4423', 5);
    line(ctx, 196, 348, 196, 296, '#6b4423', 5);
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(40, 302); ctx.quadraticCurveTo(118, 336, 196, 298); ctx.stroke();
    const cols = ['#e63946', '#ffd166', '#2a9d8f', '#7b5ea7', '#f4843c', '#2a7f8c'];
    for (let i = 0; i < 6; i += 1) {
      const t = (i + 0.5) / 6;
      const x = 40 + (196 - 40) * t;
      const y = 302 + (298 - 302) * t + Math.sin(t * Math.PI) * 17;
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], cols[i]);
    }
  }

  // Rug on the sand (difference: rug-pattern).
  poly(ctx, [[356, 540], [452, 540], [438, 512], [370, 512]], '#8e3a5c');
  poly(ctx, [[368, 534], [440, 534], [432, 518], [376, 518]], '#c95d7d');
  if (has('rug-pattern')) { // difference
    poly(ctx, [[404, 518], [420, 527], [404, 536], [388, 527]], '#ffd166');
  }

  // Dry grass tufts and scattered stones.
  ctx.strokeStyle = '#c49a4a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [gx, gy] of [[286, 402], [452, 392], [70, 508], [262, 500], [516, 470]]) {
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + dx, gy - 12, gx + dx * 1.6, gy - 20); ctx.stroke();
    }
  }
  ellipse(ctx, 240, 420, 13, 6, '#d9b878');
  ellipse(ctx, 470, 348, 16, 7, '#d9b878');

  compass(ctx, 52, 196, 20, 'rgba(90,55,25,0.9)');
}
