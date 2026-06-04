import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Initialisiert Lenis und koppelt es an den GSAP-Ticker.
 *
 * Wichtig: Lenis und GSAP MÜSSEN über denselben requestAnimationFrame-Loop
 * laufen, sonst zittert das gepinnte Bild (zwei konkurrierende rAF-Loops).
 *
 * @returns die Lenis-Instanz (für Cleanup bzw. programmatisches Scrollen)
 */
export function initSmoothScroll(): Lenis {
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  // ScrollTrigger bei jedem Lenis-Scroll updaten
  lenis.on("scroll", ScrollTrigger.update);

  // Lenis aus dem GSAP-Ticker treiben (eine einzige rAF-Quelle)
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return lenis;
}
