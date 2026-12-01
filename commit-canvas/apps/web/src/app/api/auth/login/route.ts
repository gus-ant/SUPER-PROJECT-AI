import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  detectLocalGhUser,
  signSessionToken,
  type GitHubUser,
} from "@/lib/auth";

const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      mode?: "gh_cli" | "handle";
      username?: string;
      email?: string;
    };

    let user: GitHubUser;

    if (body.mode === "gh_cli") {
      const detected = detectLocalGhUser();
      if (!detected) {
        return NextResponse.json(
          { error: "GitHub CLI (gh) is not authenticated on this machine." },
          { status: 400 }
        );
      }
      user = {
        ...detected,
        provider: "github_cli",
        signedInAt: new Date().toISOString(),
      };
    } else {
      const username = (body.username ?? "").trim().replace(/^@/, "");
      const email = (body.email ?? "").trim();

      if (!GITHUB_USERNAME_REGEX.test(username)) {
        return NextResponse.json(
          { error: "Please enter a valid GitHub username." },
          { status: 400 }
        );
      }
      if (!email || !email.includes("@")) {
        return NextResponse.json(
          { error: "Please enter the verified GitHub email for your commits." },
          { status: 400 }
        );
      }

      let name = username;
      let avatarUrl = `https://github.com/${username}.png`;
      try {
        const ghRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
          headers: { Accept: "application/vnd.github+json" },
          signal: AbortSignal.timeout(3000),
        });
        if (ghRes.ok) {
          const data = (await ghRes.json()) as { name?: string; avatar_url?: string };
          if (data.name) name = data.name;
          if (data.avatar_url) avatarUrl = data.avatar_url;
        }
      } catch {
        // Offline or rate-limited: fallback to handle + GitHub avatar URL
      }

      user = {
        login: username,
        name,
        email,
        avatarUrl,
        provider: "github_handle",
        signedInAt: new Date().toISOString(),
      };
    }

    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE_NAME, signSessionToken(user), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Failed to authenticate with GitHub." }, { status: 500 });
  }
}
