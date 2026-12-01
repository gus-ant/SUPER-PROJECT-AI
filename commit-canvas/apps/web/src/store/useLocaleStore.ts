"use client";

import { create } from "zustand";
import { LOCALE_COOKIE_NAME, normalizeLocale, type Locale } from "@/lib/i18n";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  hydrateLocale: () => void;
}

function readCookieLocale(): Locale {
  if (typeof document === "undefined") return "pt";
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${LOCALE_COOKIE_NAME}=`));
  return normalizeLocale(match?.split("=")[1]);
}

export const useLocaleStore = create<LocaleState>((set) => ({
  locale: "pt",
  setLocale: (locale) => {
    if (typeof document !== "undefined") {
      document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
    }
    set({ locale });
  },
  hydrateLocale: () => {
    set({ locale: readCookieLocale() });
  },
}));
