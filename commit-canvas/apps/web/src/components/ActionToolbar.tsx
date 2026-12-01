"use client";

import { useMemo, useState } from "react";
import { countActiveDays, countTotalCommits } from "@commit-canvas/core";
import { MESSAGES } from "@/lib/i18n";
import { INSPIRATION_PRESETS } from "@/lib/presets";
import { useCanvasStore } from "@/store/useCanvasStore";
import { useLocaleStore } from "@/store/useLocaleStore";

export function ActionToolbar() {
  const locale = useLocaleStore((s) => s.locale);
  const t = MESSAGES[locale].actionToolbar;

  const { year, peakCommits, grid, isPro, setYear, clearGrid, loadPreset } = useCanvasStore();
  const [galleryOpen, setGalleryOpen] = useState(false);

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

  return (
    <div className="square-card relative flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
      {/* Left: Quick Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={clearGrid}
          className="square-btn-secondary inline-flex items-center gap-1.5 text-[#e6edf3] hover:border-[#f85149] hover:text-[#f85149]"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M2.5 4.5h11M6 4.5V3h4v1.5M4.5 4.5l.5 8.5h6l.5-8.5" />
          </svg>
          <span>{t.clearCanvas}</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setGalleryOpen((prev) => !prev)}
            className={`square-btn-secondary inline-flex items-center gap-1.5 ${
              galleryOpen ? "border-[#39d353] text-[#39d353]" : ""
            }`}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M8 1.5l1.8 3.7 4.1.6-3 2.9.7 4.1L8 10.9l-3.6 1.9.7-4.1-3-2.9 4.1-.6L8 1.5z" />
            </svg>
            <span>{t.inspirationGallery}</span>
          </button>

          {galleryOpen ? (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setGalleryOpen(false)}
                aria-hidden="true"
              />
              <div className="square-card absolute left-0 top-full z-40 mt-2 w-72 p-2 shadow-[4px_4px_0px_#0d1117]">
                <div className="mb-1.5 flex items-center justify-between border-b border-[#30363d] px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8b949e]">
                  <span>{t.pixelPresets}</span>
                  <button
                    type="button"
                    onClick={() => setGalleryOpen(false)}
                    className="text-[#8b949e] hover:text-[#e6edf3]"
                  >
                    ESC
                  </button>
                </div>
                <div className="space-y-1">
                  {INSPIRATION_PRESETS.map((preset) => {
                    const localized =
                      t.presets[preset.id as keyof typeof t.presets] ?? preset;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          loadPreset(preset.grid);
                          setGalleryOpen(false);
                        }}
                        className="w-full rounded-[2px] border border-transparent bg-[#0d1117] px-2.5 py-2 text-left transition-colors hover:border-[#39d353]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#e6edf3]">
                            {localized.name}
                          </span>
                          <span className="text-[10px] text-[#39d353]">{t.load}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#8b949e]">
                          {localized.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Right: Dynamic Status + Year Selector */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2.5 py-1 text-xs text-[#e6edf3]">
          {activeDays} {t.activeDays} · {totalCommits} {t.commits}
        </span>

        {!isPro && activeDays > 90 ? (
          <span className="rounded-[2px] border border-[#f85149] bg-[#0d1117] px-2 py-1 text-[11px] text-[#f85149]">
            {t.freeLimit}
          </span>
        ) : null}

        <div className="flex items-center gap-2">
          <label htmlFor="toolbar-year-select" className="text-xs text-[#8b949e]">
            {t.year}
          </label>
          <select
            id="toolbar-year-select"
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
    </div>
  );
}
