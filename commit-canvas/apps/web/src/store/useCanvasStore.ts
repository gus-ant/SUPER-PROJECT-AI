"use client";

import { create } from "zustand";
import { useLocaleStore } from "./useLocaleStore";
import {
  buildCalendarMatrix,
  createEmptyGrid,
  generateOrganicGrid,
  parseLicenseToken,
  stampTextOnGrid,
  type ContributionLevel,
} from "@commit-canvas/core";

export const LICENSE_STORAGE_KEY = "commit_canvas_license";
const MAX_HISTORY = 40;

function cloneGrid(grid: ContributionLevel[][]): ContributionLevel[][] {
  return grid.map((col) => [...col]) as ContributionLevel[][];
}

interface CanvasState {
  year: number;
  peakCommits: number;
  grid: ContributionLevel[][];
  brushLevel: ContributionLevel;
  seed: number;
  history: ContributionLevel[][][];
  future: ContributionLevel[][][];
  licenseKey: string | null;
  isPro: boolean;
  proEmail: string | null;
  paywallOpen: boolean;
  paywallReason: string | null;
  exportOpen: boolean;
  infoOpen: boolean;
  applyOpen: boolean;

  setBrushLevel: (level: ContributionLevel) => void;
  setYear: (year: number) => void;
  setPeakCommits: (peak: number) => void;
  paintCell: (col: number, row: number, levelOverride?: ContributionLevel) => void;
  pushSnapshot: () => void;
  generateFromSeed: (customSeed?: number) => void;
  stampText: (text: string) => void;
  loadPreset: (presetGrid: ContributionLevel[][]) => void;
  undo: () => void;
  redo: () => void;
  clearGrid: () => void;
  hydrateLicense: () => void;
  activateLicense: (token: string, email?: string) => void;
  clearLicense: () => void;
  openPaywall: (reason?: string) => void;
  closePaywall: () => void;
  setExportOpen: (open: boolean) => void;
  setInfoOpen: (open: boolean) => void;
  setApplyOpen: (open: boolean) => void;
}

const currentYear = new Date().getUTCFullYear();
const initialSeed = 1719936000;
const initialOrganic = generateOrganicGrid(currentYear, {
  seed: initialSeed,
  activeDays: 80,
  maxLevel: 2,
});

export const useCanvasStore = create<CanvasState>((set, get) => ({
  year: currentYear,
  peakCommits: 10,
  grid: initialOrganic.grid,
  brushLevel: 2,
  seed: initialSeed,
  history: [],
  future: [],
  licenseKey: null,
  isPro: false,
  proEmail: null,
  paywallOpen: false,
  paywallReason: null,
  exportOpen: false,
  infoOpen: false,
  applyOpen: false,

  setBrushLevel: (level) => {
    const { isPro, openPaywall } = get();
    if (!isPro && level > 2) {
      const pt = useLocaleStore.getState().locale === "pt";
      openPaywall(
        pt
          ? "Níveis de intensidade 3 e 4 (#26a641 / #39d353) exigem o Commit Canvas Pro."
          : "Intensity levels 3 and 4 (#26a641 / #39d353) require Commit Canvas Pro."
      );
      return;
    }
    set({ brushLevel: level });
  },

  setYear: (year) => {
    const { isPro, openPaywall } = get();
    const nowYear = new Date().getUTCFullYear();
    if (!isPro && year !== nowYear) {
      const pt = useLocaleStore.getState().locale === "pt";
      openPaywall(
        pt
          ? `Anos históricos (${year}) exigem o Commit Canvas Pro.`
          : `Historical years (${year}) require Commit Canvas Pro.`
      );
      return;
    }
    set((state) => ({
      year,
      history: [...state.history.slice(-MAX_HISTORY + 1), cloneGrid(state.grid)],
      future: [],
      grid: createEmptyGrid(),
    }));
  },

  setPeakCommits: (peakCommits) => {
    const { isPro, openPaywall } = get();
    if (!isPro && peakCommits !== 10) {
      const pt = useLocaleStore.getState().locale === "pt";
      openPaywall(
        pt
          ? "O ajuste customizado de peakCommits exige o Commit Canvas Pro."
          : "Custom peakCommits scaling requires Commit Canvas Pro."
      );
      return;
    }
    set({ peakCommits: Math.min(50, Math.max(4, peakCommits)) });
  },

  pushSnapshot: () => {
    set((state) => ({
      history: [...state.history.slice(-MAX_HISTORY + 1), cloneGrid(state.grid)],
      future: [],
    }));
  },

  paintCell: (col, row, levelOverride) => {
    const { grid, brushLevel, isPro, openPaywall } = get();
    const targetLevel = levelOverride ?? brushLevel;
    if (!isPro && targetLevel > 2) {
      const pt = useLocaleStore.getState().locale === "pt";
      openPaywall(
        pt
          ? "Níveis de intensidade 3 e 4 exigem o Commit Canvas Pro."
          : "Intensity levels 3 and 4 require Commit Canvas Pro."
      );
      return;
    }
    if (grid[col]?.[row] === targetLevel) return;
    const next = cloneGrid(grid);
    next[col][row] = targetLevel;
    set({ grid: next });
  },

  generateFromSeed: (customSeed) => {
    const { year, isPro, grid, history } = get();
    const seed = customSeed ?? Math.floor(Date.now() / 1000);
    const { grid: nextGrid } = generateOrganicGrid(year, {
      seed,
      activeDays: isPro ? 180 : 80,
      maxLevel: isPro ? 4 : 2,
    });
    set({
      seed,
      grid: nextGrid,
      history: [...history.slice(-MAX_HISTORY + 1), cloneGrid(grid)],
      future: [],
    });
  },

  stampText: (text) => {
    const { isPro, openPaywall, grid, year, brushLevel, history } = get();
    if (!isPro) {
      const pt = useLocaleStore.getState().locale === "pt";
      openPaywall(
        pt
          ? "Carimbo de Texto Pixel (fonte bitmap 5×7) é um recurso do Commit Canvas Pro."
          : "Pixel Text Stamp (5x7 bitmap font) is a Commit Canvas Pro feature."
      );
      return;
    }
    const calendar = buildCalendarMatrix(year);
    const level = brushLevel > 0 ? brushLevel : 4;
    const stamped = stampTextOnGrid(grid, text, { level, calendar });
    set({
      grid: stamped,
      history: [...history.slice(-MAX_HISTORY + 1), cloneGrid(grid)],
      future: [],
    });
  },

  loadPreset: (presetGrid) => {
    const { grid, history, isPro } = get();
    const clamped = presetGrid.map((col) =>
      col.map((lvl) => (!isPro && lvl > 2 ? (2 as ContributionLevel) : lvl))
    ) as ContributionLevel[][];
    set({
      grid: clamped,
      history: [...history.slice(-MAX_HISTORY + 1), cloneGrid(grid)],
      future: [],
    });
  },

  undo: () => {
    const { history, future, grid } = get();
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    set({
      grid: previous,
      history: history.slice(0, -1),
      future: [cloneGrid(grid), ...future].slice(0, MAX_HISTORY),
    });
  },

  redo: () => {
    const { history, future, grid } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      grid: next,
      history: [...history, cloneGrid(grid)].slice(-MAX_HISTORY),
      future: future.slice(1),
    });
  },

  clearGrid: () => {
    const { grid, history } = get();
    set({
      grid: createEmptyGrid(),
      history: [...history.slice(-MAX_HISTORY + 1), cloneGrid(grid)],
      future: [],
    });
  },

  hydrateLicense: () => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!stored) return;
    const parsed = parseLicenseToken(stored);
    if (parsed) {
      set({
        licenseKey: stored,
        isPro: true,
        proEmail: parsed.payload.email,
      });
    }
  },

  activateLicense: (token, email) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LICENSE_STORAGE_KEY, token);
    }
    const parsed = parseLicenseToken(token);
    set({
      licenseKey: token,
      isPro: true,
      proEmail: email ?? parsed?.payload.email ?? "pro@commitcanvas.dev",
      paywallOpen: false,
      paywallReason: null,
    });
  },

  clearLicense: () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(LICENSE_STORAGE_KEY);
    }
    set({
      licenseKey: null,
      isPro: false,
      proEmail: null,
    });
  },

  openPaywall: (reason) => set({ paywallOpen: true, paywallReason: reason ?? null }),
  closePaywall: () => set({ paywallOpen: false, paywallReason: null }),
  setExportOpen: (exportOpen) => set({ exportOpen }),
  setInfoOpen: (infoOpen) => set({ infoOpen }),
  setApplyOpen: (applyOpen) => set({ applyOpen }),
}));
