import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  buildCalendarMatrix,
  decodePayload,
  levelToCommitCount,
  validatePayloadEntitlement,
  verifyLicense,
  type ContributionLevel,
} from "@commit-canvas/core";

function tryExec(cmd: string, args: string[], cwd?: string): string | null {
  try {
    return execFileSync(cmd, args, {
      cwd,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      payload?: string;
      licenseKey?: string | null;
      repoName?: string;
      visibility?: "public" | "private";
    };

    if (!body.payload) {
      return NextResponse.json({ error: "Missing canvas payload." }, { status: 400 });
    }

    const decoded = decodePayload(body.payload);

    let isPro = false;
    if (body.licenseKey && process.env.LICENSE_SIGNING_SECRET) {
      const verified = await verifyLicense(body.licenseKey, process.env.LICENSE_SIGNING_SECRET);
      isPro = verified.valid;
    }

    const entitlement = validatePayloadEntitlement(decoded, isPro);
    if (!entitlement.allowed) {
      return NextResponse.json(
        { error: entitlement.violations.join(" ") },
        { status: 403 }
      );
    }

    const repoName = (body.repoName ?? `commit-canvas-${decoded.year}`).trim();
    if (!/^[a-zA-Z0-9._-]+$/.test(repoName)) {
      return NextResponse.json(
        { error: "Invalid repository name. Use only letters, numbers, '.', '_' or '-'." },
        { status: 400 }
      );
    }

    const visibility = body.visibility === "private" ? "private" : "public";

    const gitVersion = tryExec("git", ["--version"]);
    if (!gitVersion) {
      return NextResponse.json(
        { error: "Git is not installed on this machine. Use the CLI export instead." },
        { status: 500 }
      );
    }

    const userEmail = tryExec("git", ["config", "user.email"]);
    if (!userEmail) {
      return NextResponse.json(
        { error: "git config user.email is not set. Configure it so GitHub counts your commits." },
        { status: 400 }
      );
    }

    const ghAuth = tryExec("gh", ["auth", "status"]);
    if (ghAuth === null) {
      return NextResponse.json(
        { error: "GitHub CLI (gh) is not authenticated. Run `gh auth login` in your terminal." },
        { status: 400 }
      );
    }

    const baseDir = path.join(os.homedir(), "commit-canvas-repos");
    const targetDir = path.join(baseDir, `${repoName}-${Date.now()}`);
    fs.mkdirSync(path.join(targetDir, "data"), { recursive: true });
    execFileSync("git", ["init", "-b", "main"], { cwd: targetDir, stdio: "ignore" });

    const logFile = path.join(targetDir, "data", "activity.log");
    const calendar = buildCalendarMatrix(decoded.year);

    let commitsCreated = 0;
    let activeDays = 0;

    for (let col = 0; col < calendar.length; col++) {
      for (let row = 0; row < calendar[col].length; row++) {
        const cell = calendar[col][row];
        if (cell.disabled) continue;

        const level = Math.min(4, Math.max(0, decoded.grid[col]?.[row] ?? 0)) as ContributionLevel;
        const count = levelToCommitCount(level, decoded.peakCommits);
        if (count <= 0) continue;

        activeDays++;
        for (let i = 0; i < count; i++) {
          const hh = 12 + Math.floor(i / 60);
          const mm = i % 60;
          const dtStr = `${cell.date}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00Z`;

          fs.appendFileSync(logFile, `${dtStr} - commit ${i + 1}\n`, "utf-8");
          const env = {
            ...process.env,
            GIT_AUTHOR_DATE: dtStr,
            GIT_COMMITTER_DATE: dtStr,
          };
          execFileSync("git", ["add", "data/activity.log"], {
            cwd: targetDir,
            env,
            stdio: "ignore",
          });
          execFileSync(
            "git",
            ["-c", "gc.auto=0", "commit", "-m", `chore: canvas ${dtStr}`],
            { cwd: targetDir, env, stdio: "ignore" }
          );
          commitsCreated++;
        }
      }
    }

    if (commitsCreated === 0) {
      return NextResponse.json(
        { error: "Canvas is empty. Paint at least one square before applying." },
        { status: 400 }
      );
    }

    const visFlag = visibility === "private" ? "--private" : "--public";
    const createOut = execFileSync(
      "gh",
      ["repo", "create", repoName, visFlag, "--source", ".", "--remote", "origin", "--push"],
      { cwd: targetDir, encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }
    ).trim();

    const ghLogin = tryExec("gh", ["api", "user", "--jq", ".login"]);
    const repoUrl = ghLogin
      ? `https://github.com/${ghLogin}/${repoName}`
      : createOut || "https://github.com";

    return NextResponse.json({
      success: true,
      repoUrl,
      commitsCreated,
      activeDays,
      localPath: targetDir,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to apply painting to GitHub.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
