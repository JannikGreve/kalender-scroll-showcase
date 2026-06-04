# Kalender – Scroll Showcase

Eine performante, scroll-getriebene Produkt-Landingpage nach dem Vorbild moderner
Hardware-Showcases: Ein gepinntes Dashboard-Bild (100vh) bleibt stehen, während
die „Kamera" beim Scrollen zoomend und schwenkend zu einzelnen Funktionen fährt.

Gebaut mit **Astro + Vite + GSAP (ScrollTrigger) + Lenis** in TypeScript (strict).

## Stack

| Bereich            | Technologie                          |
| ------------------ | ------------------------------------ |
| Build / Framework  | Astro 4 (static output, 0kB JS base) |
| Bundler            | Vite (über Astro)                    |
| Animation          | GSAP Core + ScrollTrigger            |
| Smooth Scroll      | Lenis (nativer Scrollbalken, SEO-ok) |
| Sprache            | TypeScript (strict)                  |
| Formatierung       | Prettier + prettier-plugin-astro     |

## Befehle

```bash
npm install        # Abhängigkeiten installieren
npm run dev        # Dev-Server auf http://localhost:4321
npm run build      # Typecheck (astro check) + Production-Build nach dist/
npm run preview    # Production-Build lokal ansehen
npm run format     # Code formatieren
```

## Projektstruktur

```
src/
├── data/
│   └── features.ts          # ► Single Source of Truth: hier Funktionen definieren
├── types/
│   └── showcase.ts          # Typdefinitionen
├── lib/
│   ├── smooth-scroll.ts     # Lenis-Setup, an GSAP-Ticker gekoppelt
│   ├── scroll-showcase.ts   # Controller-Klasse (Kamera-Math, Timeline, Responsive)
│   └── main.ts              # Client-Einstiegspunkt
├── components/
│   ├── Loader.astro
│   ├── Hero.astro
│   ├── DashboardShowcase.astro
│   └── CTASection.astro
├── layouts/
│   └── BaseLayout.astro
└── pages/
    └── index.astro
public/
└── assets/
    └── dashboard-placeholder.svg   # ► durch echtes WebP/AVIF ersetzen
```

## Funktionen anpassen

Alle Funktionen liegen in [`src/data/features.ts`](src/data/features.ts). Pro Eintrag:

```ts
{
  id: "team-sync",
  title: "Team-Sync",
  description: "Sieh sofort, wer verfügbar ist.",
  focus: { x: 0.93, y: 0.04 },  // Bildpunkt (0..1), den die Kamera anfährt
  zoom: 2.4,                     // Vergrößerung (1 = ganzes Bild)
}
```

Callouts, Progress-Dots und die Scroll-Distanz (ein 100vh-Step pro Feature) werden
automatisch aus diesem Array erzeugt – einfach Einträge ändern oder ergänzen.

## Dashboard-Bild ersetzen

1. Optimiertes **WebP** (oder AVIF mit WebP-Fallback) nach `public/assets/` legen.
   Ein 4000×2500-PNG (~5 MB) wird als WebP oft nur 300–500 kB.
2. Pfad in `src/pages/index.astro` (`DASHBOARD_IMAGE`) anpassen.
3. `focus`-Punkte in `features.ts` auf die echten UI-Bereiche justieren.

## Performance-Prinzipien

- Nur `transform` & `opacity` werden animiert → Compositing statt Layout-Reflow.
- `will-change: transform` lagert das Bild in den GPU-Speicher aus.
- `position: sticky`/GSAP-`pin` statt `fixed` – zerstört den Document-Flow nicht.
- Bild wird per `<link rel="preload">` zuerst geladen; Loader gibt erst bei
  `window.load` frei.
- Lenis & GSAP teilen sich **einen** rAF-Ticker → kein Zittern des gepinnten Bilds.
- `prefers-reduced-motion` wird respektiert (statische Darstellung).
