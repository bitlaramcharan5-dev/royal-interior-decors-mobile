# Royal Interior Decors — Mobile-First Static Portfolio

Smartphone-first (`320px`–`430px`) static interior design portfolio built for **Royal Interior Decors** with zero backend, zero database, zero authentication, and zero paid APIs. Compatible with standard Hostinger shared/cloud web hosting.

## Highlights

- **Page 1 — Cinematic Homepage:** HTML5 `<canvas>` + GSAP ScrollTrigger 6-stage living room transformation locked to a single camera angle, with reduced-motion and low-bandwidth stepper fallbacks and direct WhatsApp CTA (`Get Your Dream Interiors`).
- **Page 2 — Interior Portfolio:** 12 interior categories with swipeable full-screen galleries, a 2-column **More Concept Photography** grid (**24 portrait concept WebPs total, `0` videos**), a **10-Room Concept Photo Lookbook**, and a touch-draggable **Before-and-After** slider.
- **Page 3 — Services:** 10 interior service disciplines with expandable highlights, `"Confirm Scope"` status flags, and service-specific WhatsApp enquiry links.
- **Page 4 — About & Contact:** Direct Call (`tel:+919704899390`), WhatsApp (`https://wa.me/919704899390`), Google Business Profile link, Google Maps search link, and a zero-database consultation brief form that opens a pre-filled WhatsApp message.
- **Fixed Bottom Navigation:** `Home | Portfolio | Services | Call | WhatsApp`.

## Editable Configuration

All site content lives in local JSON files under `src/config/`:

- `src/config/business.json` — Business name, phone, WhatsApp, Google links, address, hours, and studio photos.
- `src/config/transform.json` — 6 transformation stages, overlays, and optional external WebP frame sequence config.
- `src/config/portfolio.json` — 12 categories, swipe galleries, before/after comparison, and extended concept moodboard.
- `src/config/tour.json` — 10-room portrait concept photo lookbook.
- `src/config/services.json` — 10 service disciplines with `isConfirmed` flags.
- `src/config/seo.json` — Per-page titles and meta descriptions.

## Verification Status

Before going live, confirm unverified business fields (address, business hours, exact name spelling, confirmed services, and real completed project photographs) inside `src/config/*.json`. Concept imagery is explicitly labelled as **Concept · AI Visual** or **Concept · Inspiration** until real project photos are supplied.

## Commands

```bash
npm install
npm run dev      # Local dev server
npm run build    # Production static build -> dist/
npm run preview  # Preview dist/ locally on port 4173
npm run media    # Rebuild WebP assets from assets-src/
```

See [docs/HOSTINGER_DEPLOYMENT.md](docs/HOSTINGER_DEPLOYMENT.md) for Hostinger hPanel upload steps and [docs/MEDIA_PROMPTS.md](docs/MEDIA_PROMPTS.md) for optional AI image upgrade prompts.
