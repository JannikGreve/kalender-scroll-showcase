import { de } from "./de";
import { en } from "./en";

export type Locale = "de" | "en";

const translations = { de, en } as const;

/** Liest einen verschachtelten Schlüssel wie "features.overview.title" aus dem Objekt. */
function get(obj: Record<string, unknown>, path: string): string {
  const value = path
    .split(".")
    .reduce<unknown>(
      (acc, key) =>
        acc && typeof acc === "object" ? (acc as Record<string, unknown>)[key] : undefined,
      obj
    );
  return typeof value === "string" ? value : path;
}

/**
 * Wendet eine Sprache auf alle markierten DOM-Elemente an.
 *
 * data-i18n="key.path"      → el.textContent
 * data-i18n-html="key.path" → el.innerHTML  (für Inhalte mit Tags, z.B. <br>)
 */
export function applyTranslations(locale: Locale): void {
  const t = translations[locale] as unknown as Record<string, unknown>;
  document.documentElement.lang = locale;

  document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
    el.textContent = get(t, el.dataset.i18n!);
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-html]").forEach((el) => {
    el.innerHTML = get(t, el.dataset.i18nHtml!);
  });

  localStorage.setItem("lang", locale);
}

/**
 * Initialisiert i18n beim Seitenload.
 * Reihenfolge: localStorage → Browser-Sprache → Fallback "de"
 */
export function initI18n(): void {
  const stored = localStorage.getItem("lang") as Locale | null;
  const browser: Locale = navigator.language.startsWith("en") ? "en" : "de";
  const locale: Locale = stored ?? browser;
  if (locale !== "de") applyTranslations(locale);
}
