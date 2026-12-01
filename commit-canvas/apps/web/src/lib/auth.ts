import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "commit_canvas_session";
export const OAUTH_STATE_COOKIE = "commit_canvas_oauth_state";

export interface GitHubUser {
  login: string;
  name: string;
  email: string;
  avatarUrl: string;
  provider: "github_oauth" | "github_cli" | "github_handle";
  signedInAt: string;
}

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.LICENSE_SIGNING_SECRET ||
    "commit-canvas-local-dev-session-secret-change-in-prod"
  );
}

function signHmac(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function signSessionToken(user: GitHubUser): string {
  const encoded = Buffer.from(JSON.stringify(user), "utf-8").toString("base64url");
  const sig = signHmac(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): GitHubUser | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = signHmac(encoded);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8")) as Partial<GitHubUser>;
    if (!parsed.login || !parsed.email) return null;
    return parsed as GitHubUser;
  } catch {
    return null;
  }
}

export function getServerSessionUser(): GitHubUser | null {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function isGitHubOAuthConfigured(): boolean {
  return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
}

export function detectLocalGhUser(): {
  login: string;
  name: string;
  email: string;
  avatarUrl: string;
} | null {
  try {
    const raw = execFileSync(
      "gh",
      ["api", "user", "--jq", "{login: .login, name: (.name // .login), email: (.email // \"\"), avatarUrl: .avatar_url}"],
      { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }
    ).trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      login?: string;
      name?: string;
      email?: string;
      avatarUrl?: string;
    };
    if (!parsed.login) return null;

    let email = parsed.email || "";
    if (!email) {
      try {
        email = execFileSync("git", ["config", "user.email"], {
          encoding: "utf-8",
          stdio: ["ignore", "pipe", "pipe"],
        }).trim();
      } catch {
        email = `${parsed.login}@users.noreply.github.com`;
      }
    }

    return {
      login: parsed.login,
      name: parsed.name || parsed.login,
      email: email || `${parsed.login}@users.noreply.github.com`,
      avatarUrl: parsed.avatarUrl || `https://github.com/${parsed.login}.png`,
    };
  } catch {
    return null;
  }
}
