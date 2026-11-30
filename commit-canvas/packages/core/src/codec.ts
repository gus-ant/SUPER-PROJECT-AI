import lzString from "lz-string";
import { GRID_COLS, GRID_ROWS, type ContributionLevel } from "./calendar.js";

export interface CanvasPayload {
  version: 1;
  year: number;
  peakCommits: number;
  grid: ContributionLevel[][];
}

export function encodePayload(payload: CanvasPayload): string {
  const json = JSON.stringify(payload);
  return lzString.compressToEncodedURIComponent(json);
}

export function decodePayload(encoded: string): CanvasPayload {
  const raw = lzString.decompressFromEncodedURIComponent(encoded.trim());
  if (!raw) {
    throw new Error("Invalid or corrupted payload string.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Payload JSON is malformed.");
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Payload must be an object.");
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.version !== 1) {
    throw new Error(`Unsupported payload version: ${String(obj.version)}`);
  }
  if (typeof obj.year !== "number" || !Number.isInteger(obj.year) || obj.year < 2008 || obj.year > 2100) {
    throw new Error("Payload year is invalid.");
  }
  if (typeof obj.peakCommits !== "number" || obj.peakCommits < 1 || obj.peakCommits > 100) {
    throw new Error("Payload peakCommits is invalid.");
  }
  if (!Array.isArray(obj.grid) || obj.grid.length !== GRID_COLS) {
    throw new Error(`Payload grid must have ${GRID_COLS} columns.`);
  }

  const grid: ContributionLevel[][] = obj.grid.map((col) => {
    if (!Array.isArray(col) || col.length !== GRID_ROWS) {
      throw new Error(`Each grid column must have ${GRID_ROWS} rows.`);
    }
    return col.map((cell) => {
      if (typeof cell !== "number" || cell < 0 || cell > 4 || !Number.isInteger(cell)) {
        throw new Error("Grid cell levels must be integers between 0 and 4.");
      }
      return cell as ContributionLevel;
    });
  });

  return {
    version: 1,
    year: obj.year,
    peakCommits: obj.peakCommits,
    grid,
  };
}
