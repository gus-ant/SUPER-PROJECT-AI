"use client";

import { useMemo, useState } from "react";
import {
  buildCalendarMatrix,
  encodePayload,
  levelToCommitCount,
  validatePayloadEntitlement,
  type ContributionLevel,
} from "@commit-canvas/core";
import { MESSAGES } from "@/lib/i18n";
import { useCanvasStore } from "@/store/useCanvasStore";
import { useLocaleStore } from "@/store/useLocaleStore";

export function ExportModal() {
  const locale = useLocaleStore((s) => s.locale);
  const t = MESSAGES[locale].exportModal;

  const {
    exportOpen,
    setExportOpen,
    year,
    peakCommits,
    grid,
    isPro,
    licenseKey,
    openPaywall,
  } = useCanvasStore();

  const [copiedCmd, setCopiedCmd] = useState(false);

  const payloadObj = useMemo(
    () => ({
      version: 1 as const,
      year,
      peakCommits,
      grid,
    }),
    [year, peakCommits, grid]
  );

  const encoded = useMemo(() => encodePayload(payloadObj), [payloadObj]);
  const entitlement = useMemo(
    () => validatePayloadEntitlement(payloadObj, isPro),
    [payloadObj, isPro]
  );

  if (!exportOpen) return null;

  const licenseArg = isPro && licenseKey ? ` --license "${licenseKey}"` : "";
  const cliCommand = `npx commit-canvas apply --payload "${encoded}"${licenseArg}`;

  const handleCopyCommand = async () => {
    await navigator.clipboard.writeText(cliCommand);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 1800);
  };

  const handleDownloadPython = () => {
    if (!isPro) {
      openPaywall(t.paywallPy);
      return;
    }

    const calendar = buildCalendarMatrix(year);
    const entries: Array<[string, number]> = [];
    for (let col = 0; col < calendar.length; col++) {
      for (let row = 0; row < calendar[col].length; row++) {
        const cell = calendar[col][row];
        if (cell.disabled) continue;
        const lvl = (grid[col]?.[row] ?? 0) as ContributionLevel;
        const count = levelToCommitCount(lvl, peakCommits);
        if (count > 0) entries.push([cell.date, count]);
      }
    }

    const script = `import os
import subprocess

LOG_FILE = "data/activity.log"
ENTRIES = ${JSON.stringify(entries, null, 2)}

os.makedirs("data", exist_ok=True)
if not os.path.exists(".git"):
    subprocess.run(["git", "init", "-b", "main"], check=True)

for date_str, count in ENTRIES:
    for i in range(count):
        dt_str = f"{date_str}T12:{i:02d}:00Z"
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(f"{dt_str} - commit {i + 1}\\n")
        env = os.environ.copy()
        env["GIT_AUTHOR_DATE"] = dt_str
        env["GIT_COMMITTER_DATE"] = dt_str
        subprocess.run(["git", "add", LOG_FILE], check=True, env=env)
        subprocess.run(["git", "-c", "gc.auto=0", "commit", "-m", f"chore: canvas {dt_str}"], check=True, env=env)

print("Done! Push with: git push -u origin main")
`;

    const blob = new Blob([script], { type: "text/x-python" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `commit-canvas-${year}.py`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="square-card w-full max-w-2xl p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#30363d] pb-3">
          <h2 className="text-base font-bold text-[#e6edf3]">{t.title}</h2>
          <button
            type="button"
            onClick={() => setExportOpen(false)}
            className="square-btn-secondary"
          >
            {t.close}
          </button>
        </div>

        {!entitlement.allowed ? (
          <div className="mb-4 rounded-[2px] border border-[#f85149] bg-[#0d1117] p-3 text-xs text-[#f85149]">
            <p className="font-semibold">{t.freeExceeded}</p>
            <ul className="mt-1 list-disc pl-4">
              {entitlement.violations.map((v, i) => (
                <li key={i}>{v}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setExportOpen(false);
                openPaywall(entitlement.violations[0]);
              }}
              className="square-btn-primary mt-3"
            >
              {t.unlockPro}
            </button>
          </div>
        ) : null}

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#8b949e]">
              {t.step1Label}
            </label>
            <div className="max-h-36 overflow-y-auto break-all rounded-[2px] border border-[#30363d] bg-[#0d1117] p-3 text-xs text-[#39d353]">
              {cliCommand}
            </div>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={handleCopyCommand} className="square-btn-primary">
                {copiedCmd ? t.copied : t.copyCmd}
              </button>
              <button type="button" onClick={handleDownloadPython} className="square-btn-secondary">
                {t.downloadPy} {!isPro ? "(PRO)" : ""}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
