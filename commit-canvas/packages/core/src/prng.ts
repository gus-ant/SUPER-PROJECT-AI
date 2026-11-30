import { buildCalendarMatrix, createEmptyGrid, type ContributionLevel } from "./calendar.js";

/**
 * Deterministic 32-bit PRNG (Mulberry32).
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface OrganicGridOptions {
  seed?: number;
  skipProb?: number;
  activeDays?: number;
  maxLevel?: 1 | 2 | 3 | 4;
}

export function generateOrganicGrid(
  year: number,
  options: OrganicGridOptions = {}
): { grid: ContributionLevel[][]; seed: number } {
  const seed = options.seed ?? Math.floor(Date.now() / 1000);
  const maxLevel = options.maxLevel ?? 4;
  const skipProb = options.skipProb ?? 0.25;
  const rng = mulberry32(seed);

  const calendar = buildCalendarMatrix(year);
  const grid = createEmptyGrid();

  const pickLevel = (): ContributionLevel => {
    const r = rng();
    const lvl = Math.floor(r * maxLevel) + 1;
    return Math.min(maxLevel, Math.max(1, lvl)) as ContributionLevel;
  };

  if (typeof options.activeDays === "number" && options.activeDays >= 0) {
    const candidates: Array<{ col: number; row: number; weight: number }> = [];
    for (let col = 0; col < calendar.length; col++) {
      for (let row = 0; row < calendar[col].length; row++) {
        if (!calendar[col][row].disabled) {
          const isWeekend = row === 0 || row === 6;
          candidates.push({ col, row, weight: isWeekend ? 0.6 : 1.0 });
        }
      }
    }

    // Deterministic weighted shuffle
    const scored = candidates.map((c) => ({
      ...c,
      score: Math.pow(rng(), 1 / c.weight),
    }));
    scored.sort((a, b) => b.score - a.score);

    const target = Math.min(options.activeDays, scored.length);
    for (let i = 0; i < target; i++) {
      const { col, row } = scored[i];
      grid[col][row] = pickLevel();
    }
    return { grid, seed };
  }

  for (let col = 0; col < calendar.length; col++) {
    for (let row = 0; row < calendar[col].length; row++) {
      if (calendar[col][row].disabled) continue;
      const isWeekend = row === 0 || row === 6;
      const effectiveSkip = isWeekend ? Math.min(0.95, skipProb + 0.15) : skipProb;
      if (rng() >= effectiveSkip) {
        grid[col][row] = pickLevel();
      }
    }
  }

  return { grid, seed };
}
