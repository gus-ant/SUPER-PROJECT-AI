import { redirect } from "next/navigation";
import {
  detectLocalGhUser,
  getServerSessionUser,
  isGitHubOAuthConfigured,
} from "@/lib/auth";
import { MESSAGES } from "@/lib/i18n";
import { getServerLocale } from "@/lib/localeServer";
import { GitHubLoginForm } from "@/components/GitHubLoginForm";

export const dynamic = "force-dynamic";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const existingUser = getServerSessionUser();
  if (existingUser) {
    redirect("/dashboard");
  }

  const locale = getServerLocale();
  const oauthConfigured = isGitHubOAuthConfigured();
  const localGhUser = detectLocalGhUser();

  const initialError = searchParams.error ? MESSAGES[locale].login.oauthError : undefined;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <GitHubLoginForm
        oauthConfigured={oauthConfigured}
        localGhUser={localGhUser}
        initialError={initialError}
        initialLocale={locale}
      />
    </main>
  );
}
