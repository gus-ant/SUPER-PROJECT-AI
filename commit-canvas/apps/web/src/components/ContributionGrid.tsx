"use client";

import { useMemo, useState } from "react";
import {
  buildCalendarMatrix,
  countActiveDays,
  countTotalCommits,
  levelToCommitCount,
  type ContributionLevel,
} from "@commit-canvas/core";
import { useCanvasStore } from "@/store/useCanvasStore";

const LEVEL_BG: Record<ContributionLevel, string> = {
  0: "#161b22",
  1: "#0e4429",
  2: "#006d32",
  3: "#26a641",
  4: "#39d353",
};

const DAY_LABELS = ["Sun", "", "Tue", "", "Thu", "", "Sat"];

export function ContributionGrid() {
  const { year, peakCommits, grid, isPro, setYear, paintCell, pushSnapshot } = useCanvasStore();
  const [isDrawing, setIsDrawing] = useState<ContributionLevel | null>(null);
  const [hovered, setHovered] = useState<{ date: string; commits: number } | null>(null);

  const calendar = useMemo(() => buildCalendarMatrix(year), [year]);
  const activeDays = useMemo(() => countActiveDays(grid), [grid]);
  const totalCommits = useMemo(() => countTotalCommits(grid, peakCommits), [grid, peakCommits]);

  const currentYear = new Date().getUTCFullYear();
  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= 2008; y--) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const handleMouseUp = () => {
    setIsDrawing(null);
  };

  return (
    <div
      className="square-card p-4 select-none"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
            53 × 7 Contribution Grid
          </span>
          <span className="rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2 py-0.5 text-xs text-[#e6edf3]">
            {activeDays} active days · {totalCommits} commits
          </span>
          {!isPro && activeDays > 90 ? (
            <span className="rounded-[2px] border border-[#f85149] bg-[#0d1117] px-2 py-0.5 text-[11px] text-[#f85149]">
              Free limit: 90 days
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="year-select" className="text-xs text-[#8b949e]">
            Year:
          </label>
          <select
            id="year-select"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2 py-1 text-xs text-[#e6edf3] focus:border-[#39d353] focus:outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y} {!isPro && y !== currentYear ? "(PRO)" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex items-start gap-2">
          <div className="flex flex-col gap-[3px] pt-[1px] text-[10px] leading-[13px] text-[#8b949e]">
            {DAY_LABELS.map((label, idx) => (
              <div key={idx} className="h-[13px] w-6 text-right pr-1">
                {label}
              </div>
            ))}
          </div>

          <div className="flex gap-[3px]">
            {calendar.map((column, colIdx) => (
              <div key={colIdx} className="flex flex-col gap-[3px]">
                {column.map((cell, rowIdx) => {
                  const level = (grid[colIdx]?.[rowIdx] ?? 0) as ContributionLevel;
                  const commits = cell.disabled ? 0 : levelToCommitCount(level, peakCommits);

                  if (cell.disabled) {
                    return (
                      <div
                        key={cell.date}
                        className="h-[13px] w-[13px] rounded-[2px] border border-transparent opacity-15"
                        style={{ backgroundColor: "#161b22" }}
                      />
                    );
                  }

                  return (
                    <button
                      key={cell.date}
                      type="button"
                      aria-label={`${cell.date}: ${commits} commits`}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        pushSnapshot();
                        setIsDrawing(0);
                        paintCell(colIdx, rowIdx, 0);
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        if (e.button === 2) {
                          pushSnapshot();
                          setIsDrawing(0);
                          paintCell(colIdx, rowIdx, 0);
                        } else {
                          pushSnapshot();
                          const targetLevel = useCanvasStore.getState().brushLevel;
                          setIsDrawing(targetLevel);
                          paintCell(colIdx, rowIdx, targetLevel);
                        }
                      }}
                      onMouseEnter={() => {
                        setHovered({ date: cell.date, commits });
                        if (isDrawing !== null) {
                          paintCell(colIdx, rowIdx, isDrawing);
                        }
                      }}
                      onMouseLeave={() => setHovered(null)}
                      className="h-[13px] w-[13px] rounded-[2px] border border-[#30363d]/60 transition-transform hover:scale-110 hover:border-[#e6edf3]"
                      style={{ backgroundColor: LEVEL_BG[level] }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#30363d] pt-2 text-xs text-[#8b949e]">
        <div>
          {hovered ? (
            <span>
              <strong className="text-[#e6edf3]">{hovered.date}</strong> — {hovered.commits} commit
              {hovered.commits === 1 ? "" : "s"} (Right-click to erase)
            </span>
          ) : (
            <span>Drag to paint · Right-click to erase</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as ContributionLevel[]).map((lvl) => (
            <span
              key={lvl}
              className="h-[11px] w-[11px] rounded-[2px] border border-[#30363d]"
              style={{ backgroundColor: LEVEL_BG[lvl] }}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
