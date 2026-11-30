"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LICENSE_STORAGE_KEY } from "@/store/useCanvasStore";

export function SuccessLicenseCard({
  licenseKey,
  email,
}: {
  licenseKey: string;
  email: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && licenseKey) {
      window.localStorage.setItem(LICENSE_STORAGE_KEY, licenseKey);
    }
  }, [licenseKey]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(licenseKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="square-card w-full max-w-xl p-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="h-3 w-3 rounded-[2px] bg-[#39d353]" />
        <h1 className="text-lg font-bold text-[#e6edf3]">Commit Canvas Pro Unlocked</h1>
      </div>

      <p className="mb-4 text-xs text-[#8b949e]">
        License issued for <strong className="text-[#e6edf3]">{email}</strong> and saved
        automatically to your browser.
      </p>

      <div className="mb-4 rounded-[2px] border border-[#30363d] bg-[#0d1117] p-3 text-xs text-[#39d353] break-all">
        {licenseKey}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleCopy} className="square-btn-primary">
          {copied ? "Copied!" : "Copy License Key"}
        </button>
        <Link href="/" className="square-btn-secondary">
          Back to Studio
        </Link>
      </div>
    </div>
  );
}
