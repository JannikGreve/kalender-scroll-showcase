import { initSmoothScroll } from "@/lib/smooth-scroll";
import { ScrollShowcase } from "@/lib/scroll-showcase";
import { FEATURES } from "@/data/features";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Client-Einstiegspunkt. Wird von Astro gezielt als Modul-Script geladen
 * (kein JS auf der Seite, wenn nicht gebraucht).
 *
 * Ablauf:
 *  1. Auf vollständiges Laden warten (großes Dashboard-Bild liegt dann im Speicher)
 *  2. Loader ausblenden + Scroll freigeben
 *  3. Lenis + Showcase initialisieren
 */
function boot(): void {
  const root = document.querySelector<HTMLElement>("[data-showcase]");
  const loader = document.querySelector<HTMLElement>("[data-loader]");

  document.body.classList.remove("is-loading");
  loader?.classList.add("is-hidden");

  initSmoothScroll();

  if (root) {
    const showcase = new ScrollShowcase(root, FEATURES);
    showcase.init();
  }

  // Layout-Maße nach Font-/Bild-Load final berechnen
  ScrollTrigger.refresh();
}

if (document.readyState === "complete") {
  boot();
} else {
  window.addEventListener("load", boot, { once: true });
}
