import Link from "next/link";
import { signLicense } from "@commit-canvas/core";
import { MESSAGES } from "@/lib/i18n";
import { getServerLocale } from "@/lib/localeServer";
import { getStripeClient } from "@/lib/stripe";
import { SuccessLicenseCard } from "@/components/SuccessLicenseCard";

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const locale = getServerLocale();
  const t = MESSAGES[locale].success;
  const sessionId = searchParams.session_id;

  if (!sessionId) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="square-card max-w-md p-6 text-center">
          <h1 className="text-base font-bold text-[#e6edf3]">{t.missingTitle}</h1>
          <p className="mt-2 text-xs text-[#8b949e]">{t.missingDesc}</p>
          <Link href="/dashboard" className="square-btn-primary mt-4 inline-block">
            {t.returnDashboard}
          </Link>
        </div>
      </main>
    );
  }

  try {
    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["payment_intent"],
    });

    if (session.payment_status !== "paid") {
      return (
        <main className="flex min-h-screen items-center justify-center p-4">
          <div className="square-card max-w-md p-6 text-center">
            <h1 className="text-base font-bold text-[#e6edf3]">{t.pendingTitle}</h1>
            <p className="mt-2 text-xs text-[#8b949e]">
              {t.pendingDesc} {session.payment_status}.
            </p>
            <Link href="/dashboard" className="square-btn-secondary mt-4 inline-block">
              {t.returnDashboard}
            </Link>
          </div>
        </main>
      );
    }

    const email =
      session.customer_details?.email ?? session.customer_email ?? "pro@commitcanvas.dev";

    let licenseKey =
      typeof session.payment_intent === "object" && session.payment_intent
        ? session.payment_intent.metadata?.commit_canvas_license
        : undefined;

    if (!licenseKey) {
      const secret = process.env.LICENSE_SIGNING_SECRET;
      if (!secret) {
        throw new Error("LICENSE_SIGNING_SECRET is not configured.");
      }
      licenseKey = await signLicense(
        {
          email,
          plan: "pro_lifetime",
          issuedAt: new Date().toISOString(),
          sessionId: session.id,
        },
        secret
      );
    }

    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <SuccessLicenseCard licenseKey={licenseKey} email={email} initialLocale={locale} />
      </main>
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to verify Stripe session.";
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="square-card max-w-md p-6 text-center">
          <h1 className="text-base font-bold text-[#f85149]">{t.errorTitle}</h1>
          <p className="mt-2 text-xs text-[#8b949e]">{message}</p>
          <Link href="/dashboard" className="square-btn-secondary mt-4 inline-block">
            {t.returnDashboard}
          </Link>
        </div>
      </main>
    );
  }
}
