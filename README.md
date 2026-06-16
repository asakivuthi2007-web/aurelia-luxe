# Aurelia Luxe — Private Real Estate

A refined, premium real estate agency website. Dubai · London · New York.

Built with **React 19 · Vite 7 · Tailwind CSS v4 · Framer Motion 12 · Lucide icons**,
with **self-hosted fonts** (no external font CDN).

> This is the *Pro* edition — a rebuilt, more interactive evolution of the original
> Aurelia Estates template.

## What's new in Pro

- **Interactive cinematic hero** — a complete redesign:
  - A **mouse-scrub residence reel**: moving the cursor scrubs through a gallery of
    signature residences (a lightweight, robust analogue of native video scrubbing);
    it **auto-advances on touch devices** and is also **click/keyboard controllable**
    via a filmstrip.
  - A **cycling typewriter headline** ("Find your *waterfront villa.* …") with a
    blinking cursor.
  - **Multi-select intent pills** with a spring check-icon and a contingent feedback
    banner — selections genuinely **filter the live collection** below.
- **Finance calculator** (`#finance`) — an interactive mortgage model: sliders for
  price, deposit, rate and term, with live monthly repayment, a principal-vs-interest
  split and full cost breakdown.
- **Shortlist / favourites** — save any residence (heart on each card), persisted to
  `localStorage` and synced across tabs; filter the collection to **Saved** only.
- **Self-hosted typography** — Marcellus, Jost and Cormorant Garamond are bundled via
  `@fontsource`, so the design renders identically offline and in browsers that block
  the Google Fonts CDN (e.g. Brave).

Everything from the original remains: smooth scroll, custom cursor, preloader,
parallax & 3D-tilt imagery, marquee testimonials, hide-on-scroll navbar, WhatsApp
deep-links, valuation/seller/callback forms, full SEO + JSON-LD.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production bundle → dist/
npm run preview  # serve the production build
```

## Deploy to Vercel

A `vercel.json` is included, so Vercel auto-configures itself (Vite · `npm run build`
· output `dist/` · SPA fallback). No environment variables are required.

**Easiest — no command line:**
1. Put this folder on GitHub with the [GitHub Desktop](https://desktop.github.com) app
   (*Add Local Repository → Publish repository*) — no PowerShell needed.
2. At [vercel.com](https://vercel.com): **Add New → Project → Import** the repo, leave
   every detected setting as-is, and click **Deploy**.

**Or via the Vercel CLI:**
```bash
npm i -g vercel
vercel          # first run links/creates the project
vercel --prod   # production deploy
```

## Repository size

The committed source is **~0.2 MB**. `node_modules/` and `dist/` are git-ignored, and
all photography is loaded from a CDN at runtime — so the repo stays far below GitHub's
100 MB limit with no large binaries to manage.

## Structure

```
src/
  main.jsx                    Entry — imports self-hosted fonts + styles
  App.jsx                     Page assembly + shared listing filter state
  index.css                   Design tokens (@theme): palette, fonts, easing, keyframes
  lib/
    motion.js                 Shared easing curve, reveal preset, smooth-scroll helper
    SmoothScroll.jsx          Lenis smooth scroll + hash/deep-link routing
    useFavorites.js           localStorage-backed shortlist store (useSyncExternalStore)
  data/                       All content lives here — edit copy without touching UI
    site.js                   Brand, contacts, WhatsApp number, nav, stats, offices
    hero.js                   Hero reel residences, intent pills, typewriter phrases
    properties.js             Featured listings
    categories.js             Collection cards
    agents.js                 Advisory team
    testimonials.js           Client reviews
  components/
    ui/                       Button, Container, SectionHeader, Reveal, AnimatedNumber,
                              Cursor, Magnetic, MaskText, ParallaxImg, Tilt3D, Preloader
    layout/                   Navbar, Footer, sticky WhatsAppButton
    sections/                 Hero, PressStrip, FeaturedProperties, PropertyCard,
                              WhyChooseUs, Categories, ShowcaseBand, Agents,
                              FinanceCalculator, Testimonials, LeadGeneration
```

## Wiring it up for production

- **Forms** — `LeadGeneration.jsx` simulates submission (`setTimeout`). Replace the
  marked block with a `fetch` to your CRM, API route, or a service such as
  Formspree / Basin. The same applies to the newsletter form in `Footer.jsx`.
- **WhatsApp** — set the real number in `src/data/site.js` (`whatsapp`, digits only,
  country code included). All WhatsApp deep links across the site derive from it.
- **Listings** — swap the Unsplash URLs in `src/data/properties.js` (and the hero reel
  in `src/data/hero.js`) for your own photography (keep ~4:3 / 16:9, ≥1100px wide) and
  update prices, specs and badges.
- **Finance** — defaults and ranges live at the top of `FinanceCalculator.jsx`; the
  calculation is a standard capital-and-interest repayment formula.
- **SEO** — title, description, Open Graph and `RealEstateAgent` JSON-LD live in
  `index.html`.

## Design system

| Token | Value | Use |
|---|---|---|
| `ink / ink-deep / ink-soft` | `#0c1322 / #080d18 / #131d31` | Dark sections, footer |
| `ivory / ivory-soft / paper` | `#f5f1e8 / #faf8f2 / #ffffff` | Light sections, cards |
| `gold / gold-bright / gold-deep` | `#c5a572 / #ddc394 / #7e6133` | Accents, CTAs, text-on-light |
| `stone / mist` | `#67635a / #a9b1c0` | Muted text on light / dark |

Typography: **Marcellus** (display) · **Jost** (body/UI) · **Cormorant Garamond
italic** (editorial accents) — all self-hosted via `@fontsource`. Motion: a single
shared ease `cubic-bezier(0.22, 1, 0.36, 1)` everywhere; reduced motion is respected
globally via `MotionConfig` and CSS media queries.
