"use client";

import { useEffect } from "react";
import { ActionToolbar } from "@/components/ActionToolbar";
import { ApplyGitHubModal } from "@/components/ApplyGitHubModal";
import { ContributionGrid } from "@/components/ContributionGrid";
import { ExportModal } from "@/components/ExportModal";
import { InfoModal } from "@/components/InfoModal";
import { PaywallModal } from "@/components/PaywallModal";
import { SquareToolbar } from "@/components/SquareToolbar";
import { useCanvasStore } from "@/store/useCanvasStore";

export default function HomePage() {
  const {
    isPro,
    proEmail,
    hydrateLicense,
    openPaywall,
    setExportOpen,
    setInfoOpen,
    setApplyOpen,
    clearLicense,
  } = useCanvasStore();

  useEffect(() => {
    hydrateLicense();
  }, [hydrateLicense]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation Bar */}
      <header className="mx-auto w-full max-w-6xl px-4 pt-4">
        <nav className="square-card flex flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="grid grid-cols-3 gap-[2px]" aria-hidden="true">
              <span className="h-2 w-2 rounded-[2px] bg-[#0e4429]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#26a641]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#39d353]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#161b22]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#006d32]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#26a641]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#0e4429]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#39d353]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#006d32]" />
            </div>
            <span className="text-sm font-bold tracking-tight text-[#e6edf3]">Commit Canvas</span>
            {isPro ? (
              <span className="rounded-[2px] border border-[#39d353] bg-[#0e4429] px-1.5 py-0.5 text-[10px] font-bold text-[#39d353]">
                PRO
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label="How Commit Canvas works"
              title="How it works & Pricing"
              className="square-btn-secondary inline-flex h-8 w-8 items-center justify-center px-0 font-bold text-[#e6edf3] hover:border-[#39d353] hover:text-[#39d353]"
            >
              ?
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="square-btn-secondary"
            >
              CLI Export
            </button>
            {isPro ? (
              <button
                type="button"
                onClick={clearLicense}
                title={`Active: ${proEmail ?? "Pro"}`}
                className="square-btn-secondary text-[#39d353]"
              >
                Pro Active
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openPaywall()}
                className="square-btn-primary text-xs"
              >
                Unlock Pro
              </button>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4">
        {/* Hero */}
        <div className="square-card px-6 py-4">
          <h1 className="text-xl font-bold tracking-tight text-[#e6edf3] sm:text-2xl">
            Paint Your Legacy (Retroactively)
          </h1>
          <p className="mt-1 text-xs text-[#8b949e]">
            Local-first GitHub contribution studio. Draw pixel art, generate deterministic seeds,
            and apply real backdated commits via CLI.
          </p>
        </div>

        {/* Action Toolbar above the 53x7 grid */}
        <ActionToolbar />

        {/* Studio Workspace filling available height */}
        <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
          <ContributionGrid />
          <SquareToolbar />
        </div>

        {/* Primary CTA Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setApplyOpen(true)}
              className="square-btn-primary"
            >
              Apply to GitHub
            </button>
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="square-btn-secondary"
            >
              Export CLI / Python
            </button>
            <button
              type="button"
              onClick={() => openPaywall()}
              className="square-btn-secondary"
            >
              {isPro ? "Manage Pro License" : "Activate License Key"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="text-xs text-[#8b949e] underline-offset-4 hover:text-[#39d353] hover:underline"
          >
            Docs &amp; Pricing (?)
          </button>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-4">
        <div className="square-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-[#8b949e]">
          <span>Commit Canvas · Square-First Local-First Studio</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/gus-ant"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#39d353]"
            >
              GitHub (@gus-ant)
            </a>
            <a
              href="mailto:gus.ant.rod.10@gmail.com"
              className="transition-colors hover:text-[#39d353]"
            >
              gus.ant.rod.10@gmail.com
            </a>
            <span>MIT License</span>
          </div>
        </div>
      </footer>

      <ExportModal />
      <PaywallModal />
      <InfoModal />
      <ApplyGitHubModal />
    </div>
  );
}
