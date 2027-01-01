"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { copy, type Locale, type Messages } from "@/lib/copy";

export type { Messages };

export type Theme = "dark" | "light";
export type DraftKind = "post" | "story";

export type Draft = {
  id: string;
  kind: DraftKind;
  text: string;
  createdAt: number;
};

type Preferences = {
  locale: Locale;
  theme: Theme;
  t: Messages;
  dir: "rtl" | "ltr";
  setLocale: (locale: Locale) => void;
  setTheme: (theme: Theme) => void;
  drafts: Draft[];
  addDraft: (kind: DraftKind, text: string) => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

const DAY = 24 * 60 * 60 * 1000;

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

function applyDocument(locale: Locale, theme: Theme) {
  const root = document.documentElement;
  root.lang = locale === "en" ? "en" : "ar";
  root.dir = locale === "en" ? "ltr" : "rtl";
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme === "dark");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#F5F6F8" : "#0A0A0C");
}

export function Providers({
  children,
  initialLocale,
  initialTheme,
}: {
  children: React.ReactNode;
  initialLocale: Locale;
  initialTheme: Theme;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [theme, setThemeState] = useState<Theme>(initialTheme);
  const [drafts, setDrafts] = useState<Draft[]>([]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      applyDocument(next, theme);
      writeCookie("wexk-locale", next);
    },
    [theme],
  );

  const setTheme = useCallback(
    (next: Theme) => {
      setThemeState(next);
      applyDocument(locale, next);
      writeCookie("wexk-theme", next);
    },
    [locale],
  );

  const addDraft = useCallback((kind: DraftKind, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setDrafts((current) => [
      {
        id: crypto.randomUUID(),
        kind,
        text: trimmed,
        createdAt: Date.now(),
      },
      ...current,
    ]);
  }, []);

  const visibleDrafts = useMemo(
    () => drafts.filter((draft) => draft.kind === "post" || Date.now() - draft.createdAt < DAY),
    [drafts],
  );

  const value = useMemo<Preferences>(
    () => ({
      locale,
      theme,
      t: copy[locale],
      dir: locale === "en" ? "ltr" : "rtl",
      setLocale,
      setTheme,
      drafts: visibleDrafts,
      addDraft,
    }),
    [addDraft, locale, setLocale, setTheme, theme, visibleDrafts],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside Providers");
  return value;
}
