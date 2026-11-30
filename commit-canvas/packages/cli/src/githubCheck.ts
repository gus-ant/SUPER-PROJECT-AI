import { execFileSync } from "node:child_process";

export interface GitEnvironmentStatus {
  gitInstalled: boolean;
  userEmail: string | null;
  ghAuthenticated: boolean;
}

function tryExec(cmd: string, args: string[]): string | null {
  try {
    return execFileSync(cmd, args, { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch {
    return null;
  }
}

export function checkGitEnvironment(): GitEnvironmentStatus {
  const gitVersion = tryExec("git", ["--version"]);
  if (!gitVersion) {
    return { gitInstalled: false, userEmail: null, ghAuthenticated: false };
  }

  const userEmail = tryExec("git", ["config", "user.email"]);
  const ghStatus = tryExec("gh", ["auth", "status"]);

  return {
    gitInstalled: true,
    userEmail: userEmail && userEmail.length > 0 ? userEmail : null,
    ghAuthenticated: ghStatus !== null,
  };
}
