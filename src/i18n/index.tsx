"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import en from "./locales/en.json";
import ru from "./locales/ru.json";
import km from "./locales/km.json";
import zh from "./locales/zh.json";

export type Locale = "en" | "ru" | "km" | "zh";

export const LOCALES: { code: Locale; label: string; flag: string }[] = [
  { code: "en", label: "English",  flag: "🇬🇧" },
  { code: "ru", label: "Русский",  flag: "🇷🇺" },
  { code: "km", label: "ខ្មែរ",      flag: "🇰🇭" },
  { code: "zh", label: "中文",      flag: "🇨🇳" },
];

const translations: Record<Locale, Record<string, unknown>> = { en, ru, km, zh };

// Resolve dot-notation key like "nav.home"
function resolve(obj: Record<string, unknown>, path: string): string {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object") return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj) as string ?? path;
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, vars?: Record<string, string>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");

  const t = useCallback(
    (key: string, vars?: Record<string, string>): string => {
      let value = resolve(translations[locale] as Record<string, unknown>, key);
      if (!value || value === key) {
        value = resolve(translations.en as Record<string, unknown>, key);
      }
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          value = value.replace(`{${k}}`, v);
        });
      }
      return value;
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
