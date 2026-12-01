"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MESSAGES, type Locale } from "@/lib/i18n";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { LICENSE_STORAGE_KEY } from "@/store/useCanvasStore";
import { useLocaleStore } from "@/store/useLocaleStore";

export function SuccessLicenseCard({
  licenseKey,
  email,
  initialLocale = "pt",
}: {
  licenseKey: string;
  email: string;
  initialLocale?: Locale;
}) {
  const storeLocale = useLocaleStore((s) => s.locale);
  const locale = typeof window === "undefined" ? initialLocale : storeLocale;
  const t = MESSAGES[locale].success;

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
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-[2px] bg-[#39d353]" />
          <h1 className="text-lg font-bold text-[#e6edf3]">{t.unlockedTitle}</h1>
        </div>
        <LanguageSwitch initialLocale={initialLocale} />
      </div>

      <p className="mb-4 text-xs text-[#8b949e]">
        {t.issuedFor} <strong className="text-[#e6edf3]">{email}</strong> {t.savedAuto}
      </p>

      <div className="mb-4 break-all rounded-[2px] border border-[#30363d] bg-[#0d1117] p-3 text-xs text-[#39d353]">
        {licenseKey}
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={handleCopy} className="square-btn-primary">
          {copied ? t.copied : t.copyKey}
        </button>
        <Link href="/dashboard" className="square-btn-secondary">
          {t.backDashboard}
        </Link>
      </div>
    </div>
  );
}
