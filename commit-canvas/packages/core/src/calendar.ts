export const GRID_COLS = 53;
export const GRID_ROWS = 7;

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export const DEFAULT_LEVEL_COUNTS: Record<ContributionLevel, number> = {
  0: 0,
  1: 1,
  2: 3,
  3: 6,
  4: 10,
};

export interface CalendarCell {
  col: number;
  row: number;
  date: string; // YYYY-MM-DD
  disabled: boolean;
}

export function createEmptyGrid(): ContributionLevel[][] {
  return Array.from({ length: GRID_COLS }, () =>
    Array.from({ length: GRID_ROWS }, () => 0 as ContributionLevel)
  );
}

export function getGridStartDate(year: number): Date {
  const jan1 = new Date(Date.UTC(year, 0, 1));
  const startDay = jan1.getUTCDay(); // 0 (Sun) .. 6 (Sat)
  return new Date(Date.UTC(year, 0, 1 - startDay));
}

export function cellToDate(year: number, col: number, row: number): { date: string; disabled: boolean } {
  const gridStart = getGridStartDate(year);
  const offsetDays = col * GRID_ROWS + row;
  const d = new Date(gridStart.getTime() + offsetDays * 86_400_000);
  const date = d.toISOString().slice(0, 10);
  const disabled = d.getUTCFullYear() !== year;
  return { date, disabled };
}

export function dateToCell(dateStr: string): { year: number; col: number; row: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const target = new Date(Date.UTC(year, month, day));
  if (target.getUTCFullYear() !== year || target.getUTCMonth() !== month || target.getUTCDate() !== day) {
    return null;
  }
  const gridStart = getGridStartDate(year);
  const diffDays = Math.round((target.getTime() - gridStart.getTime()) / 86_400_000);
  const col = Math.floor(diffDays / GRID_ROWS);
  const row = diffDays % GRID_ROWS;
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return { year, col, row };
}

export function buildCalendarMatrix(year: number): CalendarCell[][] {
  const matrix: CalendarCell[][] = [];
  for (let col = 0; col < GRID_COLS; col++) {
    const column: CalendarCell[] = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      const { date, disabled } = cellToDate(year, col, row);
      column.push({ col, row, date, disabled });
    }
    matrix.push(column);
  }
  return matrix;
}

export function levelToCommitCount(level: ContributionLevel, peakCommits = 10): number {
  if (level === 0) return 0;
  const base = DEFAULT_LEVEL_COUNTS[level];
  if (peakCommits === 10) return base;
  return Math.max(1, Math.round((base / 10) * peakCommits));
}

export function countActiveDays(grid: number[][]): number {
  let count = 0;
  for (let col = 0; col < grid.length; col++) {
    for (let row = 0; row < grid[col].length; row++) {
      if (grid[col][row] > 0) count++;
    }
  }
  return count;
}

export function countTotalCommits(grid: number[][], peakCommits = 10): number {
  let total = 0;
  for (let col = 0; col < grid.length; col++) {
    for (let row = 0; row < grid[col].length; row++) {
      const lvl = Math.min(4, Math.max(0, grid[col][row])) as ContributionLevel;
      total += levelToCommitCount(lvl, peakCommits);
    }
  }
  return total;
}
