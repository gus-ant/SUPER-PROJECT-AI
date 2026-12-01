import { cookies } from "next/headers";
import { LOCALE_COOKIE_NAME, normalizeLocale, type Locale } from "./i18n";

export function getServerLocale(): Locale {
  const value = cookies().get(LOCALE_COOKIE_NAME)?.value;
  return normalizeLocale(value);
}
