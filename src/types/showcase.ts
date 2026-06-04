/**
 * Typdefinitionen für die Scroll-Showcase.
 */

/** Ein Fokuspunkt im Bild, normiert auf 0..1 (x: links→rechts, y: oben→unten). */
export interface FocusPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * Minimaler Feature-Typ für den client-seitigen Showcase-Controller.
 * Texte (title, description) leben in src/i18n/ und werden nur serverseitig gebraucht.
 */
export interface Feature {
  readonly id: string;
  readonly focus: FocusPoint;
  readonly zoom: number;
}

/** Erweiterter Typ mit übersetzten Texten – nur serverseitig in Astro-Komponenten. */
export interface FeatureWithText extends Feature {
  readonly title: string;
  readonly description: string;
}

/** Eine bereits berechnete Kamera-Transformation. */
export interface CameraTransform {
  readonly scale: number;
  readonly x: number;
  readonly y: number;
}

/** Konfiguration des Controllers. */
export interface ShowcaseOptions {
  /** Maximaler Zoom (deckelt feature.zoom, z.B. kleiner auf Mobile). */
  readonly zoomCap: number;
  /** Easing für die Kamerafahrt zwischen den Features. */
  readonly ease: string;
}
