import Link from "next/link";
import { getServerSessionUser } from "@/lib/auth";
import { MESSAGES } from "@/lib/i18n";
import { getServerLocale } from "@/lib/localeServer";
import { LandingPreviewGrid } from "@/components/LandingPreviewGrid";
import { LanguageSwitch } from "@/components/LanguageSwitch";

export const dynamic = "force-dynamic";

export default function LandingPage() {
  const user = getServerSessionUser();
  const locale = getServerLocale();
  const t = MESSAGES[locale];
  const primaryHref = user ? "/dashboard" : "/login";

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navigation Bar */}
      <header className="mx-auto w-full max-w-6xl px-4 pt-4">
        <nav className="square-card flex flex-wrap items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-3">
            <div className="grid grid-cols-3 gap-[2px]" aria-hidden="true">
              <span className="h-2 w-2 rounded-[2px] bg-[#0e4429]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#26a641]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#39d353]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#161b22]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#006d32]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#26a641]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#0e4429]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#39d353]" />
              <span className="h-2 w-2 rounded-[2px] bg-[#006d32]" />
            </div>
            <span className="text-sm font-bold tracking-tight text-[#e6edf3]">Commit Canvas</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <a href="#como-funciona" className="square-btn-secondary">
              {t.nav.howItWorks}
            </a>
            <a href="#recursos" className="square-btn-secondary">
              {t.nav.features}
            </a>
            <a href="#precos" className="square-btn-secondary">
              {t.nav.pricing}
            </a>
            <LanguageSwitch initialLocale={locale} />
            {user ? (
              <Link href="/dashboard" className="square-btn-primary text-xs">
                {t.nav.openDashboard} (@{user.login})
              </Link>
            ) : (
              <Link href="/login" className="square-btn-primary text-xs">
                {t.nav.loginGithub}
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
        {/* Hero */}
        <section className="square-card p-6 sm:p-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-[2px] border border-[#39d353]/50 bg-[#0e4429]/30 px-2.5 py-1 text-[11px] font-semibold text-[#39d353]">
            <span className="h-2 w-2 rounded-[2px] bg-[#39d353]" />
            {t.landing.badge}
          </div>

          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-[#e6edf3] sm:text-4xl">
            {t.landing.heroTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#8b949e]">
            {t.landing.heroSubtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href={primaryHref} className="square-btn-primary">
              {user ? t.landing.ctaPrimaryAuthed : t.landing.ctaPrimaryGuest}
            </Link>
            <a href="#como-funciona" className="square-btn-secondary px-4 py-2 text-sm">
              {t.landing.ctaSecondary}
            </a>
          </div>

          <div className="mt-8">
            <LandingPreviewGrid locale={locale} />
          </div>
        </section>

        {/* How it works (3 steps) */}
        <section id="como-funciona" className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
            {t.landing.howTitle}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="square-card p-5">
              <span className="inline-block rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2 py-0.5 text-[11px] font-bold text-[#39d353]">
                01
              </span>
              <h3 className="mt-3 text-sm font-bold text-[#e6edf3]">{t.landing.step1Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8b949e]">
                {t.landing.step1Desc}
              </p>
            </div>

            <div className="square-card p-5">
              <span className="inline-block rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2 py-0.5 text-[11px] font-bold text-[#39d353]">
                02
              </span>
              <h3 className="mt-3 text-sm font-bold text-[#e6edf3]">{t.landing.step2Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8b949e]">
                {t.landing.step2Desc}
              </p>
            </div>

            <div className="square-card p-5">
              <span className="inline-block rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2 py-0.5 text-[11px] font-bold text-[#39d353]">
                03
              </span>
              <h3 className="mt-3 text-sm font-bold text-[#e6edf3]">{t.landing.step3Title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8b949e]">
                {t.landing.step3DescPrefix}{" "}
                <code className="text-[#39d353]">npx commit-canvas apply</code>{" "}
                {t.landing.step3DescSuffix}
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="recursos" className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
            {t.landing.featuresTitle}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="square-card p-5">
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#0d1117] text-sm text-[#f85149]">
                ◆
              </div>
              <h3 className="text-sm font-bold text-[#e6edf3]">{t.landing.feat1Title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#8b949e]">
                {t.landing.feat1Desc}
              </p>
            </div>

            <div className="square-card p-5">
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#0d1117] text-sm text-[#39d353]">
                ■
              </div>
              <h3 className="text-sm font-bold text-[#e6edf3]">{t.landing.feat2Title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#8b949e]">
                {t.landing.feat2Desc}
              </p>
            </div>

            <div className="square-card p-5">
              <div className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-[#30363d] bg-[#0d1117] text-sm text-[#e6edf3]">
                &gt;_
              </div>
              <h3 className="text-sm font-bold text-[#e6edf3]">{t.landing.feat3Title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#8b949e]">
                {t.landing.feat3DescPrefix} <code className="text-[#39d353]">■</code>{" "}
                {t.landing.feat3DescSuffix}
              </p>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="precos" className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8b949e]">
            {t.landing.plansTitle}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="square-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#e6edf3]">{t.landing.freeTitle}</h3>
                  <span className="rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2.5 py-0.5 text-xs text-[#8b949e]">
                    {t.landing.freePrice}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#8b949e]">{t.landing.freeDesc}</p>
                <ul className="mt-4 space-y-2 text-xs text-[#8b949e]">
                  {t.landing.freeItems.map((item) => (
                    <li key={item}>■ {item}</li>
                  ))}
                </ul>
              </div>
              <Link href={primaryHref} className="square-btn-secondary mt-6 block w-full text-center">
                {user ? t.landing.freeCtaAuthed : t.landing.freeCtaGuest}
              </Link>
            </div>

            <div className="square-card flex flex-col justify-between border-[#39d353] p-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#e6edf3]">{t.landing.proTitle}</h3>
                  <span className="rounded-[2px] border border-[#39d353] bg-[#0e4429] px-2.5 py-0.5 text-xs font-bold text-[#39d353]">
                    {t.landing.proPrice}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#8b949e]">
                  {t.landing.proDescPrefix} <code className="text-[#39d353]">CCPRO...</code>{" "}
                  {t.landing.proDescSuffix}
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#e6edf3]">
                  {t.landing.proItems.map((item) => (
                    <li key={item}>■ {item}</li>
                  ))}
                </ul>
              </div>
              <Link href={primaryHref} className="square-btn-primary mt-6 block w-full text-center">
                {user ? t.landing.proCtaAuthed : t.landing.proCtaGuest}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-6">
        <div className="square-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-[#8b949e]">
          <span>{t.footer.tagline}</span>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://github.com/gus-ant"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#39d353]"
            >
              GitHub (@gus-ant)
            </a>
            <a
              href="mailto:gus.ant.rod.10@gmail.com"
              className="transition-colors hover:text-[#39d353]"
            >
              gus.ant.rod.10@gmail.com
            </a>
            <span>{t.footer.license}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
