"use client";

import { Moon, Sun } from "lucide-react";
import { usePreferences } from "@/components/providers";

export function PreferenceControls({ compact = false }: { compact?: boolean }) {
  const { locale, theme, setLocale, setTheme, t } = usePreferences();

  return (
    <div className={compact ? "flex items-center gap-1.5" : "grid gap-2"}>
      <div className="flex items-center gap-1 rounded-full border border-line bg-card p-1" role="group" aria-label={t.language}>
        <SegButton active={locale === "ar"} label={t.langToAr} onClick={() => setLocale("ar")}>
          ع
        </SegButton>
        <SegButton active={locale === "en"} label={t.langToEn} onClick={() => setLocale("en")}>
          EN
        </SegButton>
      </div>
      <div className="flex items-center gap-1 rounded-full border border-line bg-card p-1" role="group" aria-label={t.appearance}>
        <SegButton active={theme === "dark"} label={t.themeToDark} onClick={() => setTheme("dark")}>
          <Moon className="size-3.5" strokeWidth={2.2} />
          {compact ? null : <span>{t.dark}</span>}
        </SegButton>
        <SegButton active={theme === "light"} label={t.themeToLight} onClick={() => setTheme("light")}>
          <Sun className="size-3.5" strokeWidth={2.2} />
          {compact ? null : <span>{t.light}</span>}
        </SegButton>
      </div>
    </div>
  );
}

function SegButton({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-cobalt/70 ${
        active ? "bg-cobalt text-white shadow-[0_0_16px_rgba(37,99,235,0.45)]" : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
