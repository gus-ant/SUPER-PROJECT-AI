import {
  GRID_COLS,
  GRID_ROWS,
  createEmptyGrid,
  stampTextOnGrid,
  type ContributionLevel,
} from "@commit-canvas/core";

export interface CanvasPreset {
  id: string;
  name: string;
  description: string;
  grid: ContributionLevel[][];
}

function buildSnakePreset(): ContributionLevel[][] {
  const grid = createEmptyGrid();
  // Snake body winding across the 53x7 grid
  const path: Array<[number, number, ContributionLevel]> = [];
  for (let col = 4; col <= 18; col++) path.push([col, 5, 2]);
  for (let row = 5; row >= 2; row--) path.push([18, row, 2]);
  for (let col = 18; col <= 30; col++) path.push([col, 2, 3]);
  for (let row = 2; row <= 4; row++) path.push([30, row, 3]);
  for (let col = 30; col <= 41; col++) path.push([col, 4, 4]);
  // Head
  path.push([42, 4, 4]);
  // Food / apple
  path.push([47, 4, 4]);
  path.push([47, 3, 1]);
  path.push([47, 5, 1]);
  path.push([46, 4, 1]);
  path.push([48, 4, 1]);

  for (const [c, r, lvl] of path) {
    if (c >= 0 && c < GRID_COLS && r >= 0 && r < GRID_ROWS) {
      grid[c][r] = lvl;
    }
  }
  return grid;
}

function buildHelloWorldPreset(): ContributionLevel[][] {
  const base = createEmptyGrid();
  return stampTextOnGrid(base, "HELLO!", { startCol: 9, level: 4 });
}

function buildGitHubOctoPreset(): ContributionLevel[][] {
  const grid = createEmptyGrid();
  const pattern = [
    "0011000001100",
    "0111111111110",
    "0111111111110",
    "1110011100111",
    "1111111111111",
    "0111111111110",
    "0011011101100",
  ];
  const startCol = Math.floor((GRID_COLS - pattern[0].length) / 2);
  for (let r = 0; r < pattern.length; r++) {
    for (let c = 0; c < pattern[r].length; c++) {
      if (pattern[r][c] === "1") {
        grid[startCol + c][r] = r === 3 && (c === 3 || c === 4 || c === 8 || c === 9) ? 0 : 4;
      }
    }
  }
  // Subtle frame accent
  grid[startCol - 3][3] = 2;
  grid[startCol + pattern[0].length + 2][3] = 2;
  return grid;
}

export const INSPIRATION_PRESETS: CanvasPreset[] = [
  {
    id: "snake-game",
    name: "Snake Game",
    description: "Classic snake trail chasing a level-4 target square",
    grid: buildSnakePreset(),
  },
  {
    id: "hello-world",
    name: "Hello World",
    description: "5×7 pixel typography stamped across the calendar",
    grid: buildHelloWorldPreset(),
  },
  {
    id: "github-logo",
    name: "GitHub Logo",
    description: "Pixel-art mascot silhouette centered on the grid",
    grid: buildGitHubOctoPreset(),
  },
];
