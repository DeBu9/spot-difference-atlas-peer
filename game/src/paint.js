// Shared flat-illustration painting helpers for the atlas plates.
// Every plate is drawn object by object on a 552x560 panel; helpers here keep
// the four scenes visually cohesive (same clouds, palms, pines, birds...).

export const PANEL_W = 552;
export const PANEL_H = 560;

/** Vertical linear gradient filling the whole panel. */
export function skyGrad(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 3, cap = 'round') {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/** A soft three-lobed cloud with a shaded underside. */
export function cloud(ctx, x, y, s, color = '#ffffff', shade = 'rgba(120,150,190,0.35)') {
  ellipse(ctx, x, y + 8 * s, 44 * s, 15 * s, shade);
  ellipse(ctx, x - 30 * s, y + 4 * s, 28 * s, 16 * s, color);
  ellipse(ctx, x + 4 * s, y - 8 * s, 34 * s, 22 * s, color);
  ellipse(ctx, x + 36 * s, y + 4 * s, 26 * s, 15 * s, color);
  roundRect(ctx, x - 52 * s, y, 104 * s, 16 * s, 8 * s, color);
}

/** Two-arc gull/bird silhouette. */
export function bird(ctx, x, y, s, color = '#2c3e50') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

/** Curved palm: segmented trunk, drooping fronds, optional coconuts. */
export function palm(ctx, x, y, s, lean = 1, coconuts = 3) {
  const topX = x + 26 * s * lean;
  const topY = y - 104 * s;
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 11 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 6 * s * lean, y - 58 * s, topX, topY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,55,25,0.55)';
  ctx.lineWidth = 2.4 * s;
  for (let i = 1; i <= 4; i += 1) {
    const t = i / 5;
    const px = x + (topX - x) * t * t + 4 * s * lean * t;
    const py = y + (topY - y) * t;
    line(ctx, px - 5 * s, py, px + 5 * s, py - 3 * s, 'rgba(90,55,25,0.55)', 2.4 * s);
  }
  for (let i = 0; i < 7; i += 1) {
    const ang = Math.PI * (0.08 + i * 0.14) + (lean < 0 ? 0.25 : -0.1);
    const len = (58 + (i % 3) * 10) * s;
    const ex = topX + Math.cos(ang) * len * (i < 3.5 ? 1 : -1) * (i === 3 ? 0.25 : 1);
    const ey = topY - Math.sin(ang) * len * 0.55 + 26 * s;
    ctx.strokeStyle = i % 2 ? '#1e8a5a' : '#27ae6e';
    ctx.lineWidth = 6.5 * s;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + (ex - topX) * 0.55, topY - 30 * s, ex, ey);
    ctx.stroke();
  }
  for (let i = 0; i < coconuts; i += 1) {
    circle(ctx, topX + (i - (coconuts - 1) / 2) * 13 * s, topY + 9 * s, 7 * s, '#6b4423');
  }
}

/** Layered pine with snow-dusted tiers when `snow` is set. */
export function pine(ctx, x, y, s, color = '#14532d', snow = false) {
  roundRect(ctx, x - 4 * s, y - 26 * s, 8 * s, 26 * s, 3 * s, '#5b3a1e');
  const tiers = [[46, 0], [36, 34], [25, 64]];
  for (const [half, lift] of tiers) {
    poly(ctx, [[x - half * s, y - 18 * s - lift * s], [x + half * s, y - 18 * s - lift * s], [x, y - 66 * s - lift * s]], color);
    if (snow) {
      poly(ctx, [[x - half * 0.55 * s, y - 40 * s - lift * s], [x + half * 0.55 * s, y - 40 * s - lift * s], [x, y - 66 * s - lift * s]], 'rgba(240,248,255,0.85)');
    }
  }
}

/** Small wave scallops scattered deterministically (no rng: plates must match). */
export function waveMarks(ctx, y0, y1, color, rows = 5) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let r = 0; r < rows; r += 1) {
    const y = y0 + ((y1 - y0) * r) / Math.max(1, rows - 1);
    for (let i = 0; i < 7; i += 1) {
      const x = 34 + i * 76 + ((r * 37) % 41);
      ctx.beginPath();
      ctx.arc(x, y, 13, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }
}

/** Four-point sparkle star. */
export function sparkle(ctx, x, y, s, color = '#fff7cc') {
  poly(ctx, [[x, y - 10 * s], [x + 2.6 * s, y - 2.6 * s], [x + 10 * s, y], [x + 2.6 * s, y + 2.6 * s],
    [x, y + 10 * s], [x - 2.6 * s, y + 2.6 * s], [x - 10 * s, y], [x - 2.6 * s, y - 2.6 * s]], color);
}

/** Compass rose, the atlas maker's mark, drawn in a plate corner. */
export function compass(ctx, x, y, r, color = 'rgba(255,250,230,0.9)') {
  ctx.save();
  ctx.translate(x, y);
  circle(ctx, 0, 0, r, 'rgba(20,30,50,0.28)');
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(0, 0, r - 2, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    poly(ctx, [[0, -r + 4], [4.5, 0], [0, 7], [-4.5, 0]], i === 0 ? '#e8b64c' : color);
    ctx.restore();
  }
  circle(ctx, 0, 0, 3, '#e8b64c');
  ctx.fillStyle = color;
  ctx.font = `bold ${Math.round(r * 0.52)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -r - 4);
  ctx.restore();
}
