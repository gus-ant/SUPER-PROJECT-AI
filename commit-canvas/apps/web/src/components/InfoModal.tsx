"use client";

import { useCanvasStore } from "@/store/useCanvasStore";

export function InfoModal() {
  const { infoOpen, setInfoOpen, isPro, openPaywall } = useCanvasStore();

  if (!infoOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="square-card w-full max-w-3xl p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#30363d] pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-[2px] border border-[#39d353] bg-[#0e4429] text-xs font-bold text-[#39d353]">
              ?
            </span>
            <h2 className="text-base font-bold text-[#e6edf3]">How Commit Canvas Works</h2>
          </div>
          <button
            type="button"
            onClick={() => setInfoOpen(false)}
            className="square-btn-secondary"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[2px] border border-[#30363d] bg-[#0d1117] p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#161b22] text-sm text-[#f85149]">
              ◆
            </div>
            <h3 className="text-sm font-bold text-[#e6edf3]">Zero Backend</h3>
            <p className="mt-1 text-xs text-[#8b949e]">
              Local Git execution with GIT_AUTHOR_DATE and GIT_COMMITTER_DATE. Your repo never
              leaves your machine.
            </p>
          </div>

          <div className="rounded-[2px] border border-[#30363d] bg-[#0d1117] p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#161b22] text-sm text-[#39d353]">
              ■
            </div>
            <h3 className="text-sm font-bold text-[#e6edf3]">Stripe Pro Unlock</h3>
            <p className="mt-1 text-xs text-[#8b949e]">
              Cryptographically signed CCPRO lifetime license keys validated offline and via API.
            </p>
          </div>

          <div className="rounded-[2px] border border-[#30363d] bg-[#0d1117] p-4">
            <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#161b22] text-sm text-[#e6edf3]">
              &gt;_
            </div>
            <h3 className="text-sm font-bold text-[#e6edf3]">CLI &amp; Python Export</h3>
            <p className="mt-1 text-xs text-[#8b949e]">
              Run <code className="text-[#39d353]">npx commit-canvas apply</code> with TrueColor
              terminal preview or download a standalone .py script.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#30363d] pt-4 md:grid-cols-2">
          <div className="rounded-[2px] border border-[#30363d] bg-[#0d1117] p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#e6edf3]">Free Explorer</h4>
              <span className="text-xs text-[#8b949e]">$0</span>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-[#8b949e]">
              <li>■ Current year calendar · Levels 0..2 · Up to 90 active days</li>
            </ul>
          </div>

          <div className="rounded-[2px] border border-[#39d353] bg-[#0d1117] p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#e6edf3]">Pro Lifetime</h4>
              <span className="text-xs font-bold text-[#39d353]">R$ 29 / $9</span>
            </div>
            <p className="mt-1 text-xs text-[#8b949e]">
              Levels 0..4 (#39d353), years 2008+, 5×7 Pixel Text Stamp &amp; .py export.
            </p>
            {!isPro ? (
              <button
                type="button"
                onClick={() => {
                  setInfoOpen(false);
                  openPaywall();
                }}
                className="square-btn-primary mt-3 text-xs"
              >
                Unlock Pro
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
