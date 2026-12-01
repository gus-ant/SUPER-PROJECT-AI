import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { currency?: string };
    const currency = body.currency === "usd" ? "usd" : "brl";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const stripe = getStripeClient();

    const priceId = process.env.STRIPE_PRICE_ID_PRO;
    const lineItem =
      priceId && !priceId.includes("...")
        ? { price: priceId, quantity: 1 }
        : {
            price_data: {
              currency,
              product_data: {
                name: "Commit Canvas Pro (Lifetime Unlock)",
                description:
                  "Full 0..4 intensity palette, historical years (2008+), Pixel Text Stamp, and unlimited CLI exports.",
              },
              unit_amount: currency === "brl" ? 2900 : 900,
            },
            quantity: 1,
          };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: currency === "brl" ? ["card", "pix"] : ["card"],
      line_items: [lineItem],
      success_url: `${appUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/dashboard`,
      metadata: {
        plan: "pro_lifetime",
      },
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create checkout session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
