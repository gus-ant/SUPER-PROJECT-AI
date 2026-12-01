import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE,
  SESSION_COOKIE_NAME,
  isGitHubOAuthConfigured,
  signSessionToken,
  type GitHubUser,
} from "@/lib/auth";

export async function GET(req: Request) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const storedState = cookies().get(OAUTH_STATE_COOKIE)?.value;

  if (!isGitHubOAuthConfigured() || !code || !state || state !== storedState) {
    return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
  }

  try {
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    });
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(`${appUrl}/login?error=token_exchange_failed`);
    }

    const userRes = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: "application/vnd.github+json",
      },
    });
    const ghProfile = (await userRes.json()) as {
      login?: string;
      name?: string;
      email?: string | null;
      avatar_url?: string;
    };

    if (!ghProfile.login) {
      return NextResponse.redirect(`${appUrl}/login?error=profile_fetch_failed`);
    }

    let email = ghProfile.email ?? "";
    if (!email) {
      const emailsRes = await fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: "application/vnd.github+json",
        },
      });
      if (emailsRes.ok) {
        const emails = (await emailsRes.json()) as Array<{
          email: string;
          primary: boolean;
          verified: boolean;
        }>;
        const primary = emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified);
        email = primary?.email ?? `${ghProfile.login}@users.noreply.github.com`;
      }
    }

    const sessionUser: GitHubUser = {
      login: ghProfile.login,
      name: ghProfile.name ?? ghProfile.login,
      email: email || `${ghProfile.login}@users.noreply.github.com`,
      avatarUrl: ghProfile.avatar_url ?? `https://github.com/${ghProfile.login}.png`,
      provider: "github_oauth",
      signedInAt: new Date().toISOString(),
    };

    const res = NextResponse.redirect(`${appUrl}/dashboard`);
    res.cookies.delete(OAUTH_STATE_COOKIE);
    res.cookies.set(SESSION_COOKIE_NAME, signSessionToken(sessionUser), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch {
    return NextResponse.redirect(`${appUrl}/login?error=oauth_exception`);
  }
}
