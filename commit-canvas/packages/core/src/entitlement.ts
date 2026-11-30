import { countActiveDays } from "./calendar.js";
import type { CanvasPayload } from "./codec.js";

export interface LicensePayload {
  email: string;
  plan: "pro_lifetime";
  issuedAt: string;
  sessionId: string;
}

export interface EntitlementRules {
  isPro: boolean;
  plan: "free" | "pro_lifetime";
  maxLevel: 2 | 4;
  minYear: number;
  maxYear: number;
  canUseTextStamp: boolean;
  canAdjustPeakCommits: boolean;
  maxActiveDays: number | null;
}

export const FREE_MAX_ACTIVE_DAYS = 90;
export const PRO_MIN_YEAR = 2008;

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hmacSha256(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", key, enc.encode(message));
  return toBase64Url(new Uint8Array(sig));
}

export async function signLicense(payload: LicensePayload, secret: string): Promise<string> {
  if (!secret || secret.length < 16) {
    throw new Error("LICENSE_SIGNING_SECRET must be at least 16 characters.");
  }
  const json = JSON.stringify(payload);
  const encodedPayload = toBase64Url(new TextEncoder().encode(json));
  const signature = await hmacSha256(encodedPayload, secret);
  return `CCPRO.${encodedPayload}.${signature}`;
}

export function parseLicenseToken(
  token: string
): { payload: LicensePayload; encodedPayload: string; signature: string } | null {
  const trimmed = token.trim();
  const parts = trimmed.split(".");
  if (parts.length !== 3 || parts[0] !== "CCPRO") return null;

  const [, encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  try {
    const json = new TextDecoder().decode(fromBase64Url(encodedPayload));
    const parsed = JSON.parse(json) as Partial<LicensePayload>;
    if (
      typeof parsed.email !== "string" ||
      parsed.plan !== "pro_lifetime" ||
      typeof parsed.issuedAt !== "string" ||
      typeof parsed.sessionId !== "string"
    ) {
      return null;
    }
    return {
      payload: parsed as LicensePayload,
      encodedPayload,
      signature,
    };
  } catch {
    return null;
  }
}

export async function verifyLicense(
  token: string,
  secret: string
): Promise<{ valid: boolean; payload?: LicensePayload; error?: string }> {
  const parsed = parseLicenseToken(token);
  if (!parsed) {
    return { valid: false, error: "Invalid license key format." };
  }

  const expectedSig = await hmacSha256(parsed.encodedPayload, secret);
  if (expectedSig.length !== parsed.signature.length) {
    return { valid: false, error: "Invalid license signature." };
  }

  let diff = 0;
  for (let i = 0; i < expectedSig.length; i++) {
    diff |= expectedSig.charCodeAt(i) ^ parsed.signature.charCodeAt(i);
  }
  if (diff !== 0) {
    return { valid: false, error: "Invalid license signature." };
  }

  return { valid: true, payload: parsed.payload };
}

export function getEntitlementRules(
  isPro: boolean,
  currentYear = new Date().getUTCFullYear()
): EntitlementRules {
  if (isPro) {
    return {
      isPro: true,
      plan: "pro_lifetime",
      maxLevel: 4,
      minYear: PRO_MIN_YEAR,
      maxYear: currentYear,
      canUseTextStamp: true,
      canAdjustPeakCommits: true,
      maxActiveDays: null,
    };
  }

  return {
    isPro: false,
    plan: "free",
    maxLevel: 2,
    minYear: currentYear,
    maxYear: currentYear,
    canUseTextStamp: false,
    canAdjustPeakCommits: false,
    maxActiveDays: FREE_MAX_ACTIVE_DAYS,
  };
}

export function validatePayloadEntitlement(
  payload: CanvasPayload,
  isPro: boolean,
  currentYear = new Date().getUTCFullYear()
): { allowed: boolean; violations: string[] } {
  if (isPro) {
    return { allowed: true, violations: [] };
  }

  const violations: string[] = [];
  if (payload.year !== currentYear) {
    violations.push(`Free plan only supports the current year (${currentYear}).`);
  }

  let hasHighLevel = false;
  for (const col of payload.grid) {
    for (const cell of col) {
      if (cell > 2) {
        hasHighLevel = true;
        break;
      }
    }
    if (hasHighLevel) break;
  }
  if (hasHighLevel) {
    violations.push("Free plan is limited to intensity levels 0..2 (levels 3 and 4 require Pro).");
  }

  const activeDays = countActiveDays(payload.grid);
  if (activeDays > FREE_MAX_ACTIVE_DAYS) {
    violations.push(`Free plan is limited to ${FREE_MAX_ACTIVE_DAYS} active days (got ${activeDays}).`);
  }

  return {
    allowed: violations.length === 0,
    violations,
  };
}
