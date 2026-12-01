"use client";

import { useMemo, useState } from "react";
import {
  countActiveDays,
  countTotalCommits,
  encodePayload,
  validatePayloadEntitlement,
} from "@commit-canvas/core";
import { useCanvasStore } from "@/store/useCanvasStore";
import { SquareLoader } from "./SquareLoader";

export function ApplyGitHubModal() {
  const {
    applyOpen,
    setApplyOpen,
    year,
    peakCommits,
    grid,
    isPro,
    licenseKey,
    openPaywall,
  } = useCanvasStore();

  const [repoName, setRepoName] = useState(`commit-canvas-${year}`);
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    repoUrl: string;
    commitsCreated: number;
    activeDays: number;
  } | null>(null);

  const payloadObj = useMemo(
    () => ({
      version: 1 as const,
      year,
      peakCommits,
      grid,
    }),
    [year, peakCommits, grid]
  );

  const entitlement = useMemo(
    () => validatePayloadEntitlement(payloadObj, isPro),
    [payloadObj, isPro]
  );

  const activeDays = useMemo(() => countActiveDays(grid), [grid]);
  const totalCommits = useMemo(() => countTotalCommits(grid, peakCommits), [grid, peakCommits]);

  if (!applyOpen) return null;

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const encoded = encodePayload(payloadObj);
      const res = await fetch("/api/apply-github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: encoded,
          licenseKey,
          repoName: repoName.trim(),
          visibility,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        repoUrl?: string;
        commitsCreated?: number;
        activeDays?: number;
        error?: string;
      };
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? "Failed to apply painting to GitHub.");
      }
      setResult({
        repoUrl: data.repoUrl ?? "https://github.com",
        commitsCreated: data.commitsCreated ?? totalCommits,
        activeDays: data.activeDays ?? activeDays,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to apply to GitHub.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="square-card w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#30363d] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-[2px] bg-[#39d353]" />
            <h2 className="text-base font-bold text-[#e6edf3]">Apply Painting to GitHub</h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setApplyOpen(false);
              setResult(null);
              setError(null);
            }}
            className="square-btn-secondary"
          >
            Close
          </button>
        </div>

        <div className="mb-4 rounded-[2px] border border-[#30363d] bg-[#0d1117] p-3 text-xs text-[#8b949e]">
          Creates a local Git repository with{" "}
          <strong className="text-[#39d353]">{totalCommits}</strong> backdated commits across{" "}
          <strong className="text-[#e6edf3]">{activeDays}</strong> days and pushes it directly to
          your GitHub account via <code className="text-[#e6edf3]">gh</code> CLI.
        </div>

        {!entitlement.allowed ? (
          <div className="mb-4 rounded-[2px] border border-[#f85149] bg-[#0d1117] p-3 text-xs text-[#f85149]">
            <p className="font-semibold">Free plan limits exceeded:</p>
            <ul className="mt-1 list-disc pl-4">
              {entitlement.violations.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setApplyOpen(false);
                openPaywall(entitlement.violations[0]);
              }}
              className="square-btn-primary mt-3"
            >
              Unlock Pro Lifetime
            </button>
          </div>
        ) : null}

        {result ? (
          <div className="space-y-3 rounded-[2px] border border-[#39d353] bg-[#0e4429]/30 p-4 text-xs">
            <p className="font-bold text-[#39d353]">
              ■ Applied {result.commitsCreated} commits across {result.activeDays} days!
            </p>
            <p className="text-[#e6edf3]">
              Repository:{" "}
              <a
                href={result.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#39d353] underline"
              >
                {result.repoUrl}
              </a>
            </p>
            <p className="text-[11px] text-[#8b949e]">
              GitHub may take a few seconds to refresh your profile contribution graph.
            </p>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-4">
            <div>
              <label htmlFor="repo-name" className="mb-1.5 block text-xs text-[#8b949e]">
                New GitHub Repository Name
              </label>
              <input
                id="repo-name"
                type="text"
                required
                value={repoName}
                onChange={(e) => setRepoName(e.target.value)}
                placeholder="commit-canvas-2026"
                className="w-full rounded-[2px] border border-[#30363d] bg-[#0d1117] px-3 py-2 text-xs text-[#e6edf3] focus:border-[#39d353] focus:outline-none"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs text-[#8b949e]">Visibility</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setVisibility("private")}
                  className={`rounded-[2px] border px-3 py-1.5 text-xs ${
                    visibility === "private"
                      ? "border-[#39d353] bg-[#0e4429] text-[#e6edf3]"
                      : "border-[#30363d] bg-[#0d1117] text-[#8b949e]"
                  }`}
                >
                  Private (recommended)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility("public")}
                  className={`rounded-[2px] border px-3 py-1.5 text-xs ${
                    visibility === "public"
                      ? "border-[#39d353] bg-[#0e4429] text-[#e6edf3]"
                      : "border-[#30363d] bg-[#0d1117] text-[#8b949e]"
                  }`}
                >
                  Public
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !entitlement.allowed || totalCommits === 0}
              className="square-btn-primary w-full text-center disabled:opacity-50"
            >
              {loading ? "Creating commits & pushing to GitHub..." : "Apply to GitHub Now"}
            </button>
          </form>
        )}

        {loading ? (
          <div className="mt-3">
            <SquareLoader label="Generating commits and pushing to origin/main..." />
          </div>
        ) : null}

        {error ? (
          <p className="mt-3 rounded-[2px] border border-[#f85149] bg-[#0d1117] p-2.5 text-xs text-[#f85149]">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
