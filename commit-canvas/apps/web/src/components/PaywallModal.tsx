"use client";

import { useState } from "react";
import { useCanvasStore } from "@/store/useCanvasStore";
import { SquareLoader } from "./SquareLoader";

export function PaywallModal() {
  const { paywallOpen, paywallReason, closePaywall, activateLicense } = useCanvasStore();
  const [currency, setCurrency] = useState<"brl" | "usd">("brl");
  const [loading, setLoading] = useState(false);
  const [licenseInput, setLicenseInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!paywallOpen) return null;

  const handleCheckout = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currency }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error ?? "Failed to create Stripe Checkout session.");
      }
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout error");
      setLoading(false);
    }
  };

  const handleVerifyLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/license/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: licenseInput.trim() }),
      });
      const data = (await res.json()) as { valid?: boolean; email?: string; error?: string };
      if (!res.ok || !data.valid) {
        throw new Error(data.error ?? "Invalid license key.");
      }
      activateLicense(licenseInput.trim(), data.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="square-card w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between border-b border-[#30363d] pb-3">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-[2px] bg-[#39d353]" />
            <h2 className="text-base font-bold text-[#e6edf3]">Unlock Commit Canvas Pro</h2>
          </div>
          <button type="button" onClick={closePaywall} className="square-btn-secondary">
            Close
          </button>
        </div>

        {paywallReason ? (
          <div className="mb-4 rounded-[2px] border border-[#39d353]/50 bg-[#0e4429]/30 p-3 text-xs text-[#e6edf3]">
            {paywallReason}
          </div>
        ) : null}

        <ul className="mb-4 space-y-1.5 text-xs text-[#8b949e]">
          <li>■ Full intensity scale 0..4 (including peak neon #39d353)</li>
          <li>■ Historical years back to 2008</li>
          <li>■ Pixel Text Stamp (5×7 bitmap font) & custom peakCommits</li>
          <li>■ Unlimited CLI & standalone Python (.py) exports</li>
        </ul>

        <div className="mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrency("brl")}
            className={`rounded-[2px] border px-3 py-1.5 text-xs ${
              currency === "brl"
                ? "border-[#39d353] bg-[#0e4429] text-[#e6edf3]"
                : "border-[#30363d] bg-[#0d1117] text-[#8b949e]"
            }`}
          >
            BRL (R$ 29 · Card / PIX)
          </button>
          <button
            type="button"
            onClick={() => setCurrency("usd")}
            className={`rounded-[2px] border px-3 py-1.5 text-xs ${
              currency === "usd"
                ? "border-[#39d353] bg-[#0e4429] text-[#e6edf3]"
                : "border-[#30363d] bg-[#0d1117] text-[#8b949e]"
            }`}
          >
            USD ($9 · Card)
          </button>
        </div>

        <button
          type="button"
          onClick={handleCheckout}
          disabled={loading}
          className="square-btn-primary w-full text-center disabled:opacity-60"
        >
          {loading ? "Redirecting to Stripe..." : "Buy Pro Lifetime"}
        </button>

        <form onSubmit={handleVerifyLicense} className="mt-5 border-t border-[#30363d] pt-4">
          <label className="mb-1.5 block text-xs text-[#8b949e]">
            Already have a license key?
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={licenseInput}
              onChange={(e) => setLicenseInput(e.target.value)}
              placeholder="CCPRO.eyJ..."
              className="w-full rounded-[2px] border border-[#30363d] bg-[#0d1117] px-2.5 py-1.5 text-xs text-[#e6edf3] focus:border-[#39d353] focus:outline-none"
            />
            <button type="submit" disabled={loading} className="square-btn-secondary">
              Activate
            </button>
          </div>
        </form>

        {loading ? (
          <div className="mt-3">
            <SquareLoader label="Processing..." />
          </div>
        ) : null}

        {error ? (
          <p className="mt-3 rounded-[2px] border border-[#f85149] bg-[#0d1117] p-2 text-xs text-[#f85149]">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
