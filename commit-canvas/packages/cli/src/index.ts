import path from "node:path";
import * as p from "@clack/prompts";
import pc from "picocolors";
import {
  countActiveDays,
  countTotalCommits,
  decodePayload,
  generateOrganicGrid,
  parseLicenseToken,
  validatePayloadEntitlement,
  verifyLicense,
  type CanvasPayload,
} from "@commit-canvas/core";
import { checkGitEnvironment } from "./githubCheck.js";
import { applyGridToRepo, createRemoteAndPush } from "./gitRunner.js";
import { renderGridPreview } from "./renderer.js";

function parseArgs(argv: string[]): { command: string; flags: Record<string, string | boolean> } {
  const [command = "help", ...rest] = argv;
  const flags: Record<string, string | boolean> = {};

  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = rest[i + 1];
    if (next && !next.startsWith("--")) {
      flags[key] = next;
      i++;
    } else {
      flags[key] = true;
    }
  }

  return { command, flags };
}

async function resolveProStatus(licenseKey?: string): Promise<{ isPro: boolean; email?: string }> {
  const token = licenseKey || process.env.COMMIT_CANVAS_LICENSE;
  if (!token) return { isPro: false };

  const secret = process.env.LICENSE_SIGNING_SECRET;
  if (secret) {
    const verified = await verifyLicense(token, secret);
    if (verified.valid && verified.payload) {
      return { isPro: true, email: verified.payload.email };
    }
    return { isPro: false };
  }

  const parsed = parseLicenseToken(token);
  if (parsed) {
    return { isPro: true, email: parsed.payload.email };
  }
  return { isPro: false };
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));

  if (command === "help" || command === "--help" || command === "-h") {
    console.log(
      [
        pc.bold(pc.green("■ Commit Canvas CLI")),
        "",
        "Usage:",
        "  commit-canvas apply --payload <string> [--license <key>] [--dir ./activity-graph-lab] [--dry-run]",
        "  commit-canvas seed [--year 2026] [--active-days 180] [--seed <timestamp>] [--license <key>] [--dir ./activity-graph-lab] [--dry-run]",
        "  commit-canvas preview (--payload <string> | --seed <timestamp>) [--year 2026]",
      ].join("\n")
    );
    return;
  }

  p.intro(pc.bgBlack(pc.green(" ■ COMMIT CANVAS ")));

  const licenseFlag = typeof flags.license === "string" ? flags.license : undefined;
  const { isPro, email } = await resolveProStatus(licenseFlag);
  if (isPro) {
    p.log.success(`Pro License active (${email ?? "verified"})`);
  } else {
    p.log.info("Free mode (current year, levels 0..2, max 90 active days)");
  }

  const gitEnv = checkGitEnvironment();
  if (!gitEnv.gitInstalled) {
    p.log.error("Git is not installed or not found in PATH.");
    process.exit(1);
  }
  if (!gitEnv.userEmail) {
    p.log.warn(
      pc.yellow("git config user.email is not set! GitHub will not count commits without a verified email.")
    );
  } else {
    p.log.step(`Git identity: ${pc.cyan(gitEnv.userEmail)}`);
  }

  let payload: CanvasPayload;

  if (command === "apply" || (command === "preview" && typeof flags.payload === "string")) {
    if (typeof flags.payload !== "string") {
      p.log.error("Missing required --payload <string> flag.");
      process.exit(1);
    }
    payload = decodePayload(flags.payload);
  } else if (command === "seed" || command === "preview") {
    const year = typeof flags.year === "string" ? Number(flags.year) : new Date().getUTCFullYear();
    const seed =
      typeof flags.seed === "string" ? Number(flags.seed) : Math.floor(Date.now() / 1000);
    const activeDays =
      typeof flags["active-days"] === "string" ? Number(flags["active-days"]) : undefined;
    const maxLevel = isPro ? 4 : 2;
    const generated = generateOrganicGrid(year, {
      seed,
      activeDays: activeDays ?? (isPro ? 180 : 80),
      maxLevel,
    });
    payload = {
      version: 1,
      year,
      peakCommits: 10,
      grid: generated.grid,
    };
    p.log.info(`Seed: ${pc.green(String(generated.seed))} | Year: ${year}`);
  } else {
    p.log.error(`Unknown command: ${command}`);
    process.exit(1);
  }

  const entitlement = validatePayloadEntitlement(payload, isPro);
  if (!entitlement.allowed) {
    p.log.error("Entitlement check failed:");
    for (const v of entitlement.violations) {
      p.log.warn(pc.red(`  • ${v}`));
    }
    process.exit(1);
  }

  const activeDaysCount = countActiveDays(payload.grid);
  const estimatedCommits = countTotalCommits(payload.grid, payload.peakCommits);

  console.log("");
  console.log(renderGridPreview(payload.grid, payload.year));
  console.log("");
  p.log.info(
    `Summary: ${pc.green(String(activeDaysCount))} active days | ${pc.green(String(estimatedCommits))} commits`
  );

  const isDryRun = Boolean(flags["dry-run"]) || command === "preview";
  if (isDryRun) {
    p.outro(pc.green("Dry-run / preview complete. No files were written."));
    return;
  }

  const targetDir =
    typeof flags.dir === "string" ? flags.dir : "./activity-graph-lab";

  const confirmed = await p.confirm({
    message: `Generate ${estimatedCommits} backdated commits in ${pc.cyan(path.resolve(targetDir))}?`,
    initialValue: true,
  });

  if (p.isCancel(confirmed) || !confirmed) {
    p.cancel("Operation cancelled.");
    process.exit(0);
  }

  const spinner = p.spinner();
  spinner.start("Creating backdated commits...");
  const result = applyGridToRepo({
    targetDir,
    year: payload.year,
    grid: payload.grid,
    peakCommits: payload.peakCommits,
  });
  spinner.stop(`Created ${result.commitsCreated} commits across ${result.activeDays} days.`);

  if (gitEnv.ghAuthenticated) {
    const pushWanted = await p.confirm({
      message: "GitHub CLI (gh) is authenticated. Create remote repo and push to origin main?",
      initialValue: false,
    });
    if (!p.isCancel(pushWanted) && pushWanted) {
      const repoName = await p.text({
        message: "Repository name:",
        initialValue: path.basename(result.targetDir),
      });
      const visibility = await p.select({
        message: "Repository visibility:",
        options: [
          { value: "private", label: "Private" },
          { value: "public", label: "Public" },
        ],
      });
      if (!p.isCancel(repoName) && !p.isCancel(visibility)) {
        createRemoteAndPush(result.targetDir, repoName, visibility as "public" | "private");
      }
    }
  }

  p.outro(pc.green("■ Commit Canvas applied successfully!"));
}

main().catch((err) => {
  console.error(pc.red(err instanceof Error ? err.message : String(err)));
  process.exit(1);
});
