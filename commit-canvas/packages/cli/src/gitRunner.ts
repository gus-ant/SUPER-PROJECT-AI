import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  buildCalendarMatrix,
  levelToCommitCount,
  type ContributionLevel,
} from "@commit-canvas/core";

export interface ApplyGridOptions {
  targetDir: string;
  year: number;
  grid: ContributionLevel[][];
  peakCommits: number;
  dryRun?: boolean;
}

export interface ApplyGridResult {
  commitsCreated: number;
  activeDays: number;
  targetDir: string;
}

export function applyGridToRepo(options: ApplyGridOptions): ApplyGridResult {
  const absDir = path.resolve(options.targetDir);
  const calendar = buildCalendarMatrix(options.year);

  let commitsCreated = 0;
  let activeDays = 0;

  if (!options.dryRun) {
    fs.mkdirSync(absDir, { recursive: true });
    if (!fs.existsSync(path.join(absDir, ".git"))) {
      execFileSync("git", ["init", "-b", "main"], { cwd: absDir, stdio: "ignore" });
    }
    const dataDir = path.join(absDir, "data");
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const logFile = path.join(absDir, "data", "activity.log");

  for (let col = 0; col < calendar.length; col++) {
    for (let row = 0; row < calendar[col].length; row++) {
      const cell = calendar[col][row];
      if (cell.disabled) continue;

      const level = Math.min(4, Math.max(0, options.grid[col]?.[row] ?? 0)) as ContributionLevel;
      const count = levelToCommitCount(level, options.peakCommits);
      if (count <= 0) continue;

      activeDays++;
      for (let i = 0; i < count; i++) {
        const hh = 12 + Math.floor(i / 60);
        const mm = i % 60;
        const dtStr = `${cell.date}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00Z`;

        if (!options.dryRun) {
          fs.appendFileSync(logFile, `${dtStr} - commit ${i + 1}\n`, "utf-8");
          const env = {
            ...process.env,
            GIT_AUTHOR_DATE: dtStr,
            GIT_COMMITTER_DATE: dtStr,
          };
          execFileSync("git", ["add", "data/activity.log"], { cwd: absDir, env, stdio: "ignore" });
          execFileSync(
            "git",
            ["-c", "gc.auto=0", "commit", "-m", `chore: canvas ${dtStr}`],
            { cwd: absDir, env, stdio: "ignore" }
          );
        }

        commitsCreated++;
      }
    }
  }

  return {
    commitsCreated,
    activeDays,
    targetDir: absDir,
  };
}

export function createRemoteAndPush(
  targetDir: string,
  repoName: string,
  visibility: "public" | "private"
): void {
  const absDir = path.resolve(targetDir);
  const visFlag = visibility === "private" ? "--private" : "--public";
  execFileSync(
    "gh",
    ["repo", "create", repoName, visFlag, "--source", ".", "--remote", "origin", "--push"],
    { cwd: absDir, stdio: "inherit" }
  );
}
