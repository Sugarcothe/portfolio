"use client";

import { useEffect } from "react";
import { getRequestedLanguage, useI18n } from "@/lib/i18n/client";

/**
 * Shows the page once the visitor's language is ready. The inline head script
 * hides the page (data-i18n="pending") when a saved language other than
 * English has to be downloaded first; this lifts it, and keeps <html lang> right.
 */
export function I18nReady() {
  const { lang, pending } = useI18n();

  useEffect(() => {
    if (pending || lang !== getRequestedLanguage()) return;
    const root = document.documentElement;
    root.lang = lang;
    delete root.dataset.i18n;
  }, [lang, pending]);

  return null;
}
