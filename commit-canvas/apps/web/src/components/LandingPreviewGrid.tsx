"use client";

import { useMemo } from "react";
import {
  buildCalendarMatrix,
  createEmptyGrid,
  generateOrganicGrid,
  stampTextOnGrid,
  type ContributionLevel,
} from "@commit-canvas/core";
import { MESSAGES, type Locale } from "@/lib/i18n";

const LEVEL_BG: Record<ContributionLevel, string> = {
  0: "#161b22",
  1: "#0e4429",
  2: "#006d32",
  3: "#26a641",
  4: "#39d353",
};

export function LandingPreviewGrid({ locale = "pt" }: { locale?: Locale }) {
  const t = MESSAGES[locale].landing;

  const { grid, calendar } = useMemo(() => {
    const year = 2026;
    const cal = buildCalendarMatrix(year);
    const organic = generateOrganicGrid(year, {
      seed: 1719936000,
      activeDays: 95,
      maxLevel: 2,
    });
    const base = createEmptyGrid();
    for (let c = 0; c < 53; c++) {
      for (let r = 0; r < 7; r++) {
        base[c][r] = organic.grid[c][r] > 0 ? (1 as ContributionLevel) : (0 as ContributionLevel);
      }
    }
    const stamped = stampTextOnGrid(base, "CANVAS", {
      startCol: 9,
      level: 4,
      calendar: cal,
    });
    return { grid: stamped, calendar: cal };
  }, []);

  return (
    <div className="square-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#30363d] pb-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#39d353]" />
          <span className="text-xs font-semibold text-[#e6edf3]">{t.previewTitle}</span>
        </div>
        <span className="rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2 py-0.5 text-[10px] text-[#39d353]">
          seed=1719936000
        </span>
      </div>

      <div className="overflow-x-auto py-1">
        <div className="inline-flex gap-[3px]">
          {calendar.map((column, colIdx) => (
            <div key={colIdx} className="flex flex-col gap-[3px]">
              {column.map((cell, rowIdx) => {
                const lvl = (grid[colIdx]?.[rowIdx] ?? 0) as ContributionLevel;
                if (cell.disabled) {
                  return (
                    <span
                      key={cell.date}
                      className="h-[11px] w-[11px] rounded-[2px] opacity-15"
                      style={{ backgroundColor: "#161b22" }}
                    />
                  );
                }
                return (
                  <span
                    key={cell.date}
                    className="h-[11px] w-[11px] rounded-[2px] border border-[#30363d]/50"
                    style={{ backgroundColor: LEVEL_BG[lvl] }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between border-t border-[#30363d] pt-2 text-[11px] text-[#8b949e]">
        <span>{t.previewFooter}</span>
        <div className="flex items-center gap-1">
          <span>{t.less}</span>
          {([0, 1, 2, 3, 4] as ContributionLevel[]).map((l) => (
            <span
              key={l}
              className="h-[10px] w-[10px] rounded-[2px] border border-[#30363d]"
              style={{ backgroundColor: LEVEL_BG[l] }}
            />
          ))}
          <span>{t.more}</span>
        </div>
      </div>
    </div>
  );
}
