"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { useLocaleStore } from "@/store/useLocaleStore";

export function LanguageSwitch({ initialLocale = "pt" }: { initialLocale?: Locale }) {
  const router = useRouter();
  const { locale, setLocale, hydrateLocale } = useLocaleStore();

  useEffect(() => {
    hydrateLocale();
  }, [hydrateLocale]);

  const active = typeof window === "undefined" ? initialLocale : locale;

  const handleSelect = (next: Locale) => {
    if (next === active) return;
    setLocale(next);
    router.refresh();
  };

  return (
    <div
      className="inline-flex items-center rounded-[2px] border border-[#30363d] bg-[#0d1117] p-[2px] text-[11px] font-semibold"
      role="group"
      aria-label="Language switch"
    >
      <button
        type="button"
        onClick={() => handleSelect("pt")}
        className={`rounded-[2px] border px-2 py-1 transition-colors ${
          active === "pt"
            ? "border-[#39d353]/70 bg-[#0e4429] text-[#39d353]"
            : "border-transparent text-[#8b949e] hover:text-[#e6edf3]"
        }`}
      >
        PT
      </button>
      <button
        type="button"
        onClick={() => handleSelect("en")}
        className={`rounded-[2px] border px-2 py-1 transition-colors ${
          active === "en"
            ? "border-[#39d353]/70 bg-[#0e4429] text-[#39d353]"
            : "border-transparent text-[#8b949e] hover:text-[#e6edf3]"
        }`}
      >
        EN
      </button>
    </div>
  );
}
