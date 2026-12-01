"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MESSAGES, type Locale } from "@/lib/i18n";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { SquareLoader } from "@/components/SquareLoader";
import { useLocaleStore } from "@/store/useLocaleStore";

interface LocalGhUser {
  login: string;
  name: string;
  email: string;
  avatarUrl: string;
}

export function GitHubLoginForm({
  oauthConfigured,
  localGhUser,
  initialError,
  initialLocale = "pt",
}: {
  oauthConfigured: boolean;
  localGhUser: LocalGhUser | null;
  initialError?: string;
  initialLocale?: Locale;
}) {
  const router = useRouter();
  const storeLocale = useLocaleStore((s) => s.locale);
  const locale = typeof window === "undefined" ? initialLocale : storeLocale;
  const t = MESSAGES[locale];

  const [username, setUsername] = useState(localGhUser?.login ?? "");
  const [email, setEmail] = useState(localGhUser?.email ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const handleLocalGhLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "gh_cli" }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? t.login.ghCliError);
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.login.ghCliError);
      setLoading(false);
    }
  };

  const handleHandleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "handle",
          username: username.trim(),
          email: email.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? t.login.handleError);
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.login.handleError);
      setLoading(false);
    }
  };

  return (
    <div className="square-card w-full max-w-md p-6">
      <div className="mb-5 flex items-center justify-between border-b border-[#30363d] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="grid grid-cols-2 gap-[2px]" aria-hidden="true">
            <span className="h-2 w-2 rounded-[2px] bg-[#0e4429]" />
            <span className="h-2 w-2 rounded-[2px] bg-[#39d353]" />
            <span className="h-2 w-2 rounded-[2px] bg-[#26a641]" />
            <span className="h-2 w-2 rounded-[2px] bg-[#006d32]" />
          </div>
          <h1 className="text-base font-bold text-[#e6edf3]">{t.login.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitch initialLocale={initialLocale} />
          <Link href="/" className="text-xs text-[#8b949e] hover:text-[#39d353]">
            {t.nav.back}
          </Link>
        </div>
      </div>

      <p className="mb-5 text-xs leading-relaxed text-[#8b949e]">{t.login.subtitle}</p>

      {oauthConfigured ? (
        <a
          href="/api/auth/github"
          className="square-btn-primary mb-4 flex w-full items-center justify-center gap-2 text-center"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span>{t.login.oauthBtn}</span>
        </a>
      ) : null}

      {localGhUser ? (
        <div className="mb-5 rounded-[2px] border border-[#39d353]/50 bg-[#0e4429]/20 p-3">
          <div className="mb-2.5 flex items-center gap-2.5">
            <img
              src={localGhUser.avatarUrl}
              alt={localGhUser.login}
              className="h-8 w-8 rounded-[2px] border border-[#30363d]"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#e6edf3]">@{localGhUser.login}</p>
              <p className="truncate text-[11px] text-[#8b949e]">{localGhUser.email}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleLocalGhLogin}
            className="square-btn-primary w-full text-center disabled:opacity-60"
          >
            {loading
              ? t.login.localBtnLoading
              : `${t.login.localBtnPrefix} (@${localGhUser.login})`}
          </button>
        </div>
      ) : null}

      <form onSubmit={handleHandleSubmit} className="space-y-3 border-t border-[#30363d] pt-4">
        <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8b949e]">
          {localGhUser ? t.login.otherTitle : t.login.createTitle}
        </span>

        <div>
          <label htmlFor="gh-username" className="mb-1 block text-xs text-[#8b949e]">
            {t.login.usernameLabel}
          </label>
          <input
            id="gh-username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t.login.usernamePlaceholder}
            className="w-full rounded-[2px] border border-[#30363d] bg-[#0d1117] px-3 py-2 text-xs text-[#e6edf3] focus:border-[#39d353] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="gh-email" className="mb-1 block text-xs text-[#8b949e]">
            {t.login.emailLabel}
          </label>
          <input
            id="gh-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.login.emailPlaceholder}
            className="w-full rounded-[2px] border border-[#30363d] bg-[#0d1117] px-3 py-2 text-xs text-[#e6edf3] focus:border-[#39d353] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`${localGhUser || oauthConfigured ? "square-btn-secondary" : "square-btn-primary"} w-full py-2 text-center disabled:opacity-60`}
        >
          {loading ? t.login.submitLoading : t.login.submitBtn}
        </button>
      </form>

      {loading ? (
        <div className="mt-4">
          <SquareLoader label={t.login.loaderLabel} />
        </div>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-[2px] border border-[#f85149] bg-[#0d1117] p-2.5 text-xs text-[#f85149]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
