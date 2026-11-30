"use client";

import { useEffect } from "react";
import { ContributionGrid } from "@/components/ContributionGrid";
import { ExportModal } from "@/components/ExportModal";
import { PaywallModal } from "@/components/PaywallModal";
import { SquareToolbar } from "@/components/SquareToolbar";
import { useCanvasStore } from "@/store/useCanvasStore";

export default function HomePage() {
  const { isPro, proEmail, hydrateLicense, openPaywall, setExportOpen, clearLicense } =
    useCanvasStore();

  useEffect(() => {
    hydrateLicense();
  }, [hydrateLicense]);

  return (
    <div className="min-h-screen">
      {/* Navigation Bar */}
      <header className="mx-auto max-w-6xl px-4 pt-4">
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
            <a href="#studio" className="square-btn-secondary">
              Studio
            </a>
            <a href="#cli" className="square-btn-secondary">
              CLI
            </a>
            <a href="#pricing" className="square-btn-secondary">
              Pricing
            </a>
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

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {/* Hero + Studio Workspace */}
        <section id="studio" className="space-y-4">
          <div className="square-card p-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#e6edf3] sm:text-3xl">
              Paint Your Legacy (Retroactively)
            </h1>
            <p className="mt-1 text-xs text-[#8b949e]">
              Local-first GitHub contribution studio. Draw pixel art, generate deterministic seeds,
              and apply real backdated commits via CLI.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
            <ContributionGrid />
            <SquareToolbar />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="square-btn-primary"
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
        </section>

        {/* Features */}
        <section id="cli" className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="square-card p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#0d1117] text-sm text-[#f85149]">
              ◆
            </div>
            <h3 className="text-sm font-bold text-[#e6edf3]">Zero Backend</h3>
            <p className="mt-1 text-xs text-[#8b949e]">
              Local Git execution with GIT_AUTHOR_DATE and GIT_COMMITTER_DATE. Your repo never
              leaves your machine.
            </p>
          </div>

          <div className="square-card p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#0d1117] text-sm text-[#39d353]">
              ■
            </div>
            <h3 className="text-sm font-bold text-[#e6edf3]">Stripe Pro Unlock</h3>
            <p className="mt-1 text-xs text-[#8b949e]">
              Cryptographically signed CCPRO lifetime license keys validated offline and via API.
            </p>
          </div>

          <div className="square-card p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#0d1117] text-sm text-[#e6edf3]">
              &gt;_
            </div>
            <h3 className="text-sm font-bold text-[#e6edf3]">CLI & Python Export</h3>
            <p className="mt-1 text-xs text-[#8b949e]">
              Run <code className="text-[#39d353]">npx commit-canvas apply</code> with TrueColor
              terminal preview or download a standalone .py script.
            </p>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="square-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#e6edf3]">Free Explorer</h3>
              <span className="rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2 py-0.5 text-xs text-[#8b949e]">
                $0
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-[#8b949e]">
              <li>■ Current year calendar</li>
              <li>■ Intensity levels 0..2</li>
              <li>■ Up to 90 active days per export</li>
            </ul>
          </div>

          <div className="square-card border-[#39d353] p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#e6edf3]">Pro Lifetime</h3>
              <span className="rounded-[2px] border border-[#39d353] bg-[#0e4429] px-2 py-0.5 text-xs font-bold text-[#39d353]">
                R$ 29 / $9
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs text-[#8b949e]">
              <li>■ Full palette 0..4 (#39d353 peak)</li>
              <li>■ Historical years (2008–present)</li>
              <li>■ 5×7 Pixel Text Stamp & Python export</li>
            </ul>
            <button
              type="button"
              onClick={() => openPaywall()}
              className="square-btn-primary mt-4 w-full text-center"
            >
              {isPro ? "Pro Unlocked ✓" : "Buy Now"}
            </button>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-6">
        <div className="square-card flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-[#8b949e]">
          <span>Commit Canvas · Square-First Local-First Studio</span>
          <span>MIT License</span>
        </div>
      </footer>

      <ExportModal />
      <PaywallModal />
    </div>
  );
}
