import {
  GRID_COLS,
  GRID_ROWS,
  buildCalendarMatrix,
  type ContributionLevel,
} from "@commit-canvas/core";

const LEVEL_RGB: Record<ContributionLevel, [number, number, number]> = {
  0: [22, 27, 34],   // #161b22
  1: [14, 68, 41],   // #0e4429
  2: [0, 109, 50],   // #006d32
  3: [38, 166, 65],  // #26a641
  4: [57, 211, 83],  // #39d353
};

function fgRgb(r: number, g: number, b: number, text: string): string {
  return `\x1b[38;2;${r};${g};${b}m${text}\x1b[0m`;
}

export function renderSquare(level: ContributionLevel): string {
  const [r, g, b] = LEVEL_RGB[level];
  return fgRgb(r, g, b, "■");
}

export function renderGridPreview(grid: ContributionLevel[][], year: number): string {
  const calendar = buildCalendarMatrix(year);
  const dayLabels = ["Sun", "   ", "Tue", "   ", "Thu", "   ", "Sat"];
  const lines: string[] = [];

  for (let row = 0; row < GRID_ROWS; row++) {
    const cells: string[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      if (calendar[col][row].disabled) {
        cells.push(fgRgb(48, 54, 61, "·"));
      } else {
        const level = Math.min(4, Math.max(0, grid[col]?.[row] ?? 0)) as ContributionLevel;
        cells.push(renderSquare(level));
      }
    }
    lines.push(`  ${fgRgb(139, 148, 158, dayLabels[row])} ${cells.join(" ")}`);
  }

  const legend = [0, 1, 2, 3, 4].map((l) => renderSquare(l as ContributionLevel)).join(" ");
  lines.push("");
  lines.push(`      ${fgRgb(139, 148, 158, "Less")} ${legend} ${fgRgb(139, 148, 158, "More")}`);

  return lines.join("\n");
}
