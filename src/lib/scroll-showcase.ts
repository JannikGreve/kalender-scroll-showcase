import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CameraTransform, Feature, ShowcaseOptions } from "@/types/showcase";

gsap.registerPlugin(ScrollTrigger);

/** Selektoren, gebündelt an einer Stelle. */
const SELECTORS = {
  showcase: "[data-showcase]",
  visual: "[data-visual-layer]",
  image: "[data-dashboard-image]",
  ring: "[data-focus-ring]",
  callout: "[data-callout]",
  dot: "[data-dot]",
} as const;

/**
 * Steuert die gepinnte Dashboard-Kamerafahrt.
 *
 * Architektur (Schichten-Modell):
 *  - visual-layer  : gepinnt, 100vh, enthält Bild + Overlays
 *  - scroll-track  : ein 100vh-Step pro Feature -> definiert die Scroll-Distanz
 *
 * Es werden ausschließlich `transform` und `opacity` animiert (Compositing,
 * kein Layout-Reflow). Responsives Verhalten via gsap.matchMedia.
 */
export class ScrollShowcase {
  private readonly root: HTMLElement;
  private readonly image: HTMLElement;
  private readonly ring: HTMLElement;
  private readonly callouts: HTMLElement[];
  private readonly dots: HTMLElement[];
  private readonly features: readonly Feature[];
  private mediaController?: gsap.MatchMedia;

  constructor(root: HTMLElement, features: readonly Feature[]) {
    this.root = root;
    this.features = features;
    this.image = this.required(SELECTORS.image);
    this.ring = this.required(SELECTORS.ring);
    this.callouts = Array.from(this.root.querySelectorAll<HTMLElement>(SELECTORS.callout));
    this.dots = Array.from(this.root.querySelectorAll<HTMLElement>(SELECTORS.dot));
  }

  /** Startet den responsiven Aufbau. Idempotent dank matchMedia-Revert. */
  public init(): void {
    this.mediaController = gsap.matchMedia();

    // Desktop & Tablet: volle Zoom-/Pan-Fahrt
    this.mediaController.add("(min-width: 768px)", () =>
      this.buildTimeline({ zoomCap: 3.0, ease: "power1.inOut" })
    );

    // Mobile: gleicher Ablauf, gedeckelter Zoom (ruhiger)
    this.mediaController.add("(max-width: 767px)", () =>
      this.buildTimeline({ zoomCap: 1.7, ease: "power1.out" })
    );

    // Reduced motion: keine Scroll-Animation, alles statisch sichtbar
    this.mediaController.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(this.callouts, { autoAlpha: 1, position: "static" });
    });
  }

  /** Räumt alle ScrollTrigger/Listener ab (z.B. für SPA-Navigation). */
  public destroy(): void {
    this.mediaController?.revert();
  }

  // ---------------------------------------------------------------------------

  private required(selector: string): HTMLElement {
    const el = this.root.querySelector<HTMLElement>(selector);
    if (!el) throw new Error(`ScrollShowcase: Element "${selector}" nicht gefunden.`);
    return el;
  }

  /**
   * Berechnet die Transformation, die `feature.focus` in die Viewport-Mitte holt.
   *
   * Das Bild ist im visual-layer zentriert (transform-origin: center). Ein Punkt
   * mit Offset (dx, dy) zur Bildmitte landet nach Skalierung s + Translation t
   * genau dann in der Mitte, wenn t = -d * s.
   */
  private cameraFor(feature: Feature, zoomCap: number): CameraTransform {
    const baseW = this.image.offsetWidth;
    const baseH = this.image.offsetHeight;
    const scale = Math.min(feature.zoom, zoomCap);
    const offsetX = (feature.focus.x - 0.5) * baseW;
    const offsetY = (feature.focus.y - 0.5) * baseH;
    return { scale, x: -offsetX * scale, y: -offsetY * scale };
  }

  private buildTimeline(options: ShowcaseOptions): () => void {
    const timeline = gsap.timeline({
      defaults: { duration: 0.6 },
      scrollTrigger: {
        trigger: this.root,
        start: "top top",
        // Pin-Distanz: ein Viewport pro Feature. Kein separater Scroll-Track mehr
        // im DOM – verhindert die leere Zone zwischen letztem Feature und CTA.
        end: () => "+=" + this.features.length * window.innerHeight,
        scrub: 1,
        pin: this.root.querySelector(SELECTORS.visual),
        invalidateOnRefresh: true, // Maße bei Resize neu berechnen
      },
    });

    this.features.forEach((feature, index) => {
      const camera = this.cameraFor(feature, options.zoomCap);
      const start = index; // ein Segment je Feature

      // Kamera zum Feature fahren (erstes Segment ohne Ease = sanfter Einstieg)
      timeline.to(this.image, { ...camera, ease: index === 0 ? "none" : options.ease }, start);

      // vorheriges Callout ausblenden
      if (index > 0) {
        timeline.to(this.callouts[index - 1], { autoAlpha: 0, duration: 0.25 }, start);
      }

      // aktuelles Callout + Fokus-Ring einblenden, Progress-Dot aktivieren
      timeline
        .to(this.callouts[index], { autoAlpha: 1, duration: 0.3 }, start + 0.3)
        .to(this.ring, { autoAlpha: feature.zoom > 1 ? 1 : 0, duration: 0.3 }, start + 0.3)
        .add(() => this.setActiveDot(index), start + 0.3);
    });

    // Dwell am Ende: gibt dem letzten Feature dieselbe Lesedauer wie den
    // anderen, bevor der Pin loslässt und die CTA in den Viewport rückt.
    timeline.to({}, { duration: 0.4 }, this.features.length);

    // Cleanup-Funktion für matchMedia
    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
      gsap.set(this.image, { clearProps: "transform" });
      gsap.set(this.callouts, { clearProps: "all" });
      this.dots.forEach((dot) => dot.classList.remove("is-active"));
    };
  }

  private setActiveDot(activeIndex: number): void {
    this.dots.forEach((dot, index) => {
      dot.classList.toggle("is-active", index === activeIndex);
    });
  }
}
