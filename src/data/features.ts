import type { FocusPoint } from "@/types/showcase";

/**
 * Kamera-Daten für die Scroll-Showcase.
 * title + description leben in src/i18n/{de,en}.ts.
 *
 * focus : welcher Bildpunkt (0..1) in die Mitte gefahren wird
 * zoom  : Vergrößerung (1 = ganzes Bild)
 */
export interface FeatureCamera {
  readonly id: string;
  readonly focus: FocusPoint;
  readonly zoom: number;
}

export const FEATURE_CAMERAS: readonly FeatureCamera[] = [
  { id: "overview", focus: { x: 0.5, y: 0.5 }, zoom: 1.0 },
  { id: "event-details", focus: { x: 0.24, y: 0.22 }, zoom: 2.6 },
  { id: "project-colors", focus: { x: 0.48, y: 0.42 }, zoom: 2.2 },
  { id: "team-sync", focus: { x: 0.93, y: 0.04 }, zoom: 2.4 },
  { id: "quick-search", focus: { x: 0.22, y: 0.04 }, zoom: 2.6 },
  { id: "focus-time", focus: { x: 0.83, y: 0.62 }, zoom: 2.4 },
  { id: "drag-drop", focus: { x: 0.24, y: 0.62 }, zoom: 2.5 },
  { id: "navigation", focus: { x: 0.08, y: 0.13 }, zoom: 2.6 },
] as const;

/**
 * Alias für den client-seitigen ScrollShowcase-Controller.
 * Nur Kamera-Felder werden zur Laufzeit benötigt.
 */
export const FEATURES = FEATURE_CAMERAS;
