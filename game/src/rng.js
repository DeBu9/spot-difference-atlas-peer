// Seeded randomness: the same seed always prints the same pair of plates,
// so a shared ?seed= link replays exactly the differences a friend saw.

/** Mulberry32: a tiny, fast, well-distributed 32-bit generator. */
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic shuffle (Fisher-Yates) driven by `rng`; returns a new array. */
export function shuffled(items, rng) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Pick `count` differences from a scene's pool for this seed. Picks are kept
 * spatially spread (no two centres closer than 64px when the pool allows it)
 * so a plate never hides two changes inside one click radius.
 */
export function pickDifferences(pool, count, seed) {
  const rng = makeRng(seed);
  const order = shuffled(pool, rng);
  const picked = [];
  for (const diff of order) {
    if (picked.length >= count) break;
    if (picked.every((p) => Math.hypot(p.x - diff.x, p.y - diff.y) >= 64)) picked.push(diff);
  }
  for (const diff of order) {
    if (picked.length >= count) break;
    if (!picked.includes(diff)) picked.push(diff);
  }
  return picked;
}
