import { NextResponse } from "next/server";
import { verifyLicense } from "@commit-canvas/core";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { licenseKey?: string };
    const token = body.licenseKey?.trim();
    if (!token) {
      return NextResponse.json({ valid: false, error: "License key is required." }, { status: 400 });
    }

    const secret = process.env.LICENSE_SIGNING_SECRET;
    if (!secret) {
      return NextResponse.json(
        { valid: false, error: "LICENSE_SIGNING_SECRET is not configured on the server." },
        { status: 500 }
      );
    }

    const result = await verifyLicense(token, secret);
    if (!result.valid || !result.payload) {
      return NextResponse.json(
        { valid: false, error: result.error ?? "Invalid license key." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      valid: true,
      email: result.payload.email,
      plan: result.payload.plan,
      issuedAt: result.payload.issuedAt,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification error.";
    return NextResponse.json({ valid: false, error: message }, { status: 500 });
  }
}
