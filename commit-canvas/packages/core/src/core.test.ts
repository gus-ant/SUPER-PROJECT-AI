import { describe, expect, it } from "vitest";
import {
  buildCalendarMatrix,
  cellToDate,
  createEmptyGrid,
  dateToCell,
  decodePayload,
  encodePayload,
  generateOrganicGrid,
  levelToCommitCount,
  mulberry32,
  parseLicenseToken,
  signLicense,
  stampTextOnGrid,
  validatePayloadEntitlement,
  verifyLicense,
} from "./index.js";

describe("@commit-canvas/core", () => {
  it("generates deterministic PRNG and organic grids for a given seed", () => {
    const rng1 = mulberry32(1719936000);
    const rng2 = mulberry32(1719936000);
    expect(rng1()).toBe(rng2());
    expect(rng1()).toBe(rng2());

    const first = generateOrganicGrid(2026, { seed: 1719936000, activeDays: 120, maxLevel: 4 });
    const second = generateOrganicGrid(2026, { seed: 1719936000, activeDays: 120, maxLevel: 4 });
    expect(first.seed).toBe(1719936000);
    expect(first.grid).toEqual(second.grid);
  });

  it("maps calendar coordinates (year, col, row) <-> ISO-8601 dates accurately", () => {
    const matrix = buildCalendarMatrix(2026);
    expect(matrix).toHaveLength(53);
    expect(matrix[0]).toHaveLength(7);

    // 2026-01-01 is Thursday (row 4 in col 0)
    const jan1 = cellToDate(2026, 0, 4);
    expect(jan1).toEqual({ date: "2026-01-01", disabled: false });
    expect(dateToCell("2026-01-01")).toEqual({ year: 2026, col: 0, row: 4 });

    // Before Jan 1 in col 0 should be disabled
    expect(cellToDate(2026, 0, 0).disabled).toBe(true);

    expect(levelToCommitCount(0)).toBe(0);
    expect(levelToCommitCount(4)).toBe(10);
    expect(levelToCommitCount(4, 20)).toBe(20);
  });

  it("stamps 5x7 bitmap text onto the grid", () => {
    const empty = createEmptyGrid();
    const stamped = stampTextOnGrid(empty, "HI", { startCol: 2, level: 4 });
    // 'H' has pixels on at col 2, row 0 and col 6, row 0
    expect(stamped[2][0]).toBe(4);
    expect(stamped[6][0]).toBe(4);
    expect(stamped[3][0]).toBe(0);
    // 'H' middle bar at row 3
    expect(stamped[3][3]).toBe(4);
  });

  it("encodes and decodes payload losslessly", () => {
    const { grid } = generateOrganicGrid(2026, { seed: 42, activeDays: 50, maxLevel: 3 });
    const encoded = encodePayload({
      version: 1,
      year: 2026,
      peakCommits: 12,
      grid,
    });
    const decoded = decodePayload(encoded);
    expect(decoded.year).toBe(2026);
    expect(decoded.peakCommits).toBe(12);
    expect(decoded.grid).toEqual(grid);
  });

  it("signs, verifies, and enforces Free vs Pro license entitlements", async () => {
    const secret = "0123456789abcdef0123456789abcdef";
    const token = await signLicense(
      {
        email: "dev@example.com",
        plan: "pro_lifetime",
        issuedAt: "2026-11-30T12:00:00Z",
        sessionId: "cs_test_123",
      },
      secret
    );

    expect(token.startsWith("CCPRO.")).toBe(true);
    const parsed = parseLicenseToken(token);
    expect(parsed?.payload.email).toBe("dev@example.com");

    const validResult = await verifyLicense(token, secret);
    expect(validResult.valid).toBe(true);
    expect(validResult.payload?.sessionId).toBe("cs_test_123");

    const invalidResult = await verifyLicense(token, "wrong-secret-0000000000000000");
    expect(invalidResult.valid).toBe(false);

    const { grid } = generateOrganicGrid(2025, { seed: 99, activeDays: 100, maxLevel: 4 });
    const payload = { version: 1 as const, year: 2025, peakCommits: 10, grid };

    const freeCheck = validatePayloadEntitlement(payload, false, 2026);
    expect(freeCheck.allowed).toBe(false);
    expect(freeCheck.violations.length).toBeGreaterThanOrEqual(2);

    const proCheck = validatePayloadEntitlement(payload, true, 2026);
    expect(proCheck.allowed).toBe(true);
    expect(proCheck.violations).toHaveLength(0);
  });
});
