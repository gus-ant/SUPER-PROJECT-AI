"use client";

import { useMemo, useState } from "react";
import {
  buildCalendarMatrix,
  levelToCommitCount,
  type ContributionLevel,
} from "@commit-canvas/core";
import { MESSAGES } from "@/lib/i18n";
import { useCanvasStore } from "@/store/useCanvasStore";
import { useLocaleStore } from "@/store/useLocaleStore";

const LEVEL_BG: Record<ContributionLevel, string> = {
  0: "#161b22",
  1: "#0e4429",
  2: "#006d32",
  3: "#26a641",
  4: "#39d353",
};

export function ContributionGrid() {
  const locale = useLocaleStore((s) => s.locale);
  const t = MESSAGES[locale].grid;

  const { year, peakCommits, grid, paintCell, pushSnapshot } = useCanvasStore();
  const [isDrawing, setIsDrawing] = useState<ContributionLevel | null>(null);
  const [hovered, setHovered] = useState<{ date: string; commits: number } | null>(null);

  const calendar = useMemo(() => buildCalendarMatrix(year), [year]);

  const handleMouseUp = () => {
    setIsDrawing(null);
  };

  return (
    <div
      className="square-card flex h-full flex-col justify-between p-4 select-none"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
          {t.title}
        </span>
        <span className="text-[11px] text-[#8b949e]">
          {t.peak} {peakCommits}
          {t.perDay}
        </span>
      </div>

      <div className="flex flex-1 items-center overflow-x-auto py-2">
        <div className="inline-flex items-start gap-2">
          <div className="flex flex-col gap-[3px] pt-[1px] text-[10px] leading-[13px] text-[#8b949e]">
            {t.days.map((label, idx) => (
              <div key={idx} className="h-[13px] w-6 pr-1 text-right">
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
              <strong className="text-[#e6edf3]">{hovered.date}</strong> — {hovered.commits}{" "}
              {hovered.commits === 1 ? t.commitSingular : t.commitPlural} {t.rightClickHint}
            </span>
          ) : (
            <span>{t.hint}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span>{t.less}</span>
          {([0, 1, 2, 3, 4] as ContributionLevel[]).map((lvl) => (
            <span
              key={lvl}
              className="h-[11px] w-[11px] rounded-[2px] border border-[#30363d]"
              style={{ backgroundColor: LEVEL_BG[lvl] }}
            />
          ))}
          <span>{t.more}</span>
        </div>
      </div>
    </div>
  );
}
