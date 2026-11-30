import { NextResponse } from "next/server";
import { signLicense } from "@commit-canvas/core";
import { getStripeClient } from "@/lib/stripe";

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signingSecret = process.env.LICENSE_SIGNING_SECRET;

  if (!webhookSecret || !signingSecret) {
    return NextResponse.json(
      { error: "Stripe webhook or license signing secret is not configured." },
      { status: 500 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const rawBody = await req.text();
  const stripe = getStripeClient();

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook signature verification failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const email =
      session.customer_details?.email ?? session.customer_email ?? "pro@commitcanvas.dev";

    const licenseKey = await signLicense(
      {
        email,
        plan: "pro_lifetime",
        issuedAt: new Date().toISOString(),
        sessionId: session.id,
      },
      signingSecret
    );

    if (typeof session.payment_intent === "string") {
      await stripe.paymentIntents.update(session.payment_intent, {
        metadata: { commit_canvas_license: licenseKey },
      });
    }

    if (typeof session.customer === "string") {
      await stripe.customers.update(session.customer, {
        metadata: { commit_canvas_license: licenseKey },
      });
    }
  }

  return NextResponse.json({ received: true });
}
