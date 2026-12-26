"use client";

import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import { setThemePreference, useResolvedTheme } from "@/lib/theme";

/** Switches between light and dark; the new theme grows from the button. */
export function ThemeToggle() {
  const { t } = useI18n();
  const theme = useResolvedTheme();
  const label = theme ? `${t.theme}: ${theme === "dark" ? t.themeDark : t.themeLight}` : t.theme;

  return (
    <button
      type="button"
      className="btn btn-ghost btn-icon relative overflow-hidden"
      aria-label={label}
      title={label}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        setThemePreference(next, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
    >
      <Sun
        className="size-[18px] transition-[rotate,scale,opacity] duration-500 ease-out-expo dark:-rotate-90 dark:scale-50 dark:opacity-0"
        aria-hidden="true"
      />
      <Moon
        className="absolute size-[18px] rotate-90 scale-50 opacity-0 transition-[rotate,scale,opacity] duration-500 ease-out-expo dark:rotate-0 dark:scale-100 dark:opacity-100"
        aria-hidden="true"
      />
    </button>
  );
}
