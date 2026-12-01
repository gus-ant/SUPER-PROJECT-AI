"use client";

import { useState } from "react";
import type { ContributionLevel } from "@commit-canvas/core";
import { MESSAGES } from "@/lib/i18n";
import { useCanvasStore } from "@/store/useCanvasStore";
import { useLocaleStore } from "@/store/useLocaleStore";

const BRUSH_COLORS: Record<ContributionLevel, string> = {
  0: "#161b22",
  1: "#0e4429",
  2: "#006d32",
  3: "#26a641",
  4: "#39d353",
};

export function SquareToolbar() {
  const locale = useLocaleStore((s) => s.locale);
  const t = MESSAGES[locale].toolbar;

  const {
    brushLevel,
    seed,
    peakCommits,
    isPro,
    history,
    future,
    setBrushLevel,
    setPeakCommits,
    generateFromSeed,
    stampText,
    undo,
    redo,
    clearGrid,
    openPaywall,
  } = useCanvasStore();

  const [seedInput, setSeedInput] = useState(String(seed));
  const [textInput, setTextInput] = useState("PIXEL");
  const [copiedSeed, setCopiedSeed] = useState(false);

  const handleGenerateSeed = () => {
    const newSeed = Math.floor(Date.now() / 1000);
    setSeedInput(String(newSeed));
    generateFromSeed(newSeed);
  };

  const handleApplySeedInput = () => {
    const parsed = Number(seedInput);
    if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
      generateFromSeed(Math.floor(parsed));
    }
  };

  const handleCopySeed = async () => {
    await navigator.clipboard.writeText(String(seed));
    setCopiedSeed(true);
    setTimeout(() => setCopiedSeed(false), 1500);
  };

  return (
    <div className="square-card flex flex-col gap-4 p-4">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
            {t.brushTitle}
          </span>
          {!isPro ? (
            <span className="rounded-[2px] border border-[#30363d] bg-[#0d1117] px-1.5 py-0.5 text-[10px] text-[#8b949e]">
              {t.proTag}
            </span>
          ) : null}
        </div>
        <div className="grid grid-cols-5 gap-2">
          {([0, 1, 2, 3, 4] as ContributionLevel[]).map((lvl) => {
            const locked = !isPro && lvl > 2;
            const selected = brushLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setBrushLevel(lvl)}
                className={`flex flex-col items-center justify-center gap-1 rounded-[2px] border p-2 text-xs transition-all ${
                  selected
                    ? "border-[#39d353] bg-[#0d1117]"
                    : "border-[#30363d] bg-[#0d1117]/60 hover:border-[#8b949e]"
                }`}
              >
                <span
                  className="h-5 w-5 rounded-[2px] border border-[#30363d]"
                  style={{ backgroundColor: BRUSH_COLORS[lvl] }}
                />
                <span className="text-[10px] text-[#8b949e]">
                  {lvl}
                  {locked ? "🔒" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#30363d] pt-3">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
          {t.seedTitle}
        </span>
        <div className="flex gap-2">
          <input
            type="text"
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value)}
            className="w-full rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 text-xs text-[#e6edf3] focus:border-[#39d353] focus:outline-none"
            placeholder={t.seedPlaceholder}
          />
          <button type="button" onClick={handleApplySeedInput} className="square-btn-secondary">
            {t.apply}
          </button>
          <button type="button" onClick={handleCopySeed} className="square-btn-secondary">
            {copiedSeed ? t.copied : t.copy}
          </button>
        </div>
        <button
          type="button"
          onClick={handleGenerateSeed}
          className="square-btn-secondary mt-2 w-full text-center"
        >
          {t.generateSeed}
        </button>
      </div>

      <div className="border-t border-[#30363d] pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
            {t.stampTitle}
          </span>
          {!isPro ? (
            <button
              type="button"
              onClick={() => openPaywall(t.paywallStamp)}
              className="rounded-[2px] border border-[#39d353] bg-[#0e4429] px-1.5 py-0.5 text-[10px] font-semibold text-[#39d353]"
            >
              PRO
            </button>
          ) : null}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={textInput}
            maxLength={9}
            onChange={(e) => setTextInput(e.target.value.toUpperCase())}
            className="w-full rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 text-xs uppercase tracking-widest text-[#e6edf3] focus:border-[#39d353] focus:outline-none"
            placeholder="PIXEL"
          />
          <button
            type="button"
            onClick={() => stampText(textInput)}
            className="square-btn-secondary"
          >
            {t.stampBtn}
          </button>
        </div>
      </div>

      <div className="border-t border-[#30363d] pt-3">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-[#8b949e]">{t.peakLabel}</span>
          <span className="font-semibold text-[#39d353]">{peakCommits}</span>
        </div>
        <input
          type="range"
          min={4}
          max={30}
          value={peakCommits}
          onChange={(e) => setPeakCommits(Number(e.target.value))}
          className="w-full accent-[#39d353]"
        />
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-[#30363d] pt-3">
        <button
          type="button"
          onClick={undo}
          disabled={history.length === 0}
          className="square-btn-secondary disabled:opacity-40"
        >
          {t.undo}
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={future.length === 0}
          className="square-btn-secondary disabled:opacity-40"
        >
          {t.redo}
        </button>
        <button type="button" onClick={clearGrid} className="square-btn-secondary text-[#f85149]">
          {t.clear}
        </button>
      </div>
    </div>
  );
}
