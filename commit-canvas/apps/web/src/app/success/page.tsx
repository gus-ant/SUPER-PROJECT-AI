import Link from "next/link";
import { signLicense } from "@commit-canvas/core";
import { getStripeClient } from "@/lib/stripe";
import { SuccessLicenseCard } from "@/components/SuccessLicenseCard";

export const dynamic = "force-dynamic";

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId = searchParams.session_id;

  if (!sessionId) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="square-card max-w-md p-6 text-center">
          <h1 className="text-base font-bold text-[#e6edf3]">Missing Checkout Session</h1>
          <p className="mt-2 text-xs text-[#8b949e]">
            No Stripe session_id was provided in the URL.
          </p>
          <Link href="/" className="square-btn-primary mt-4 inline-block">
            Return to Studio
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
            <h1 className="text-base font-bold text-[#e6edf3]">Payment Pending</h1>
            <p className="mt-2 text-xs text-[#8b949e]">
              Your payment status is currently: {session.payment_status}.
            </p>
            <Link href="/" className="square-btn-secondary mt-4 inline-block">
              Return to Studio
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
        <SuccessLicenseCard licenseKey={licenseKey} email={email} />
      </main>
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to verify Stripe session.";
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="square-card max-w-md p-6 text-center">
          <h1 className="text-base font-bold text-[#f85149]">Verification Error</h1>
          <p className="mt-2 text-xs text-[#8b949e]">{message}</p>
          <Link href="/" className="square-btn-secondary mt-4 inline-block">
            Return to Studio
          </Link>
        </div>
      </main>
    );
  }
}
