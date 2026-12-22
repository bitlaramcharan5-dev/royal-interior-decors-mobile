# Hostinger Deployment & Customization Guide

This website is a **100% static architecture** (HTML, CSS, JavaScript, WebP, MP4).
It requires **zero SQL, zero database, zero Node.js server at runtime, zero Firebase/Supabase, zero authentication, and zero paid APIs**.

---

## 1. Before You Launch — Update Verified Business Info

Open `src/config/business.json` in any editor and update the unverified fields once confirmed from your Google Business Profile (`https://share.google/Id8CSDyRQyRxskYB0`):

- `brandName` — Confirm exact registered business name (currently `"Royal Interior Decors"`, extracted from the supplied Google redirect link).
- `address`, `city`, `state`, `postalCode` — Add verified street address (currently `null` so no fake address is displayed).
- `businessHours` — e.g. `"Mon – Sat: 10:00 AM – 7:30 PM"` (currently `null`).
- `googleMapsDirectionsUrl` — Paste exact Google Maps directions share link once opened.
- `studioPhotos` — Add verified studio photos: `[{ "src": "/media/studio/studio-1.webp", "alt": "Studio showroom" }]`.
- `verification.showTransparencyNotes` — Set to `false` once all details are manually verified.

### Confirming Services (`src/config/services.json`)
- For every service the business genuinely offers, set `"isConfirmed": true` (this removes the `"Confirm Scope"` tag).
- Delete any service object the business does not provide.

### Adding Real Completed Projects (`src/config/portfolio.json`)
- Drop real photos into `public/media/portfolio/`.
- Set `"isVerifiedProject": true` and `"mediaOrigin": "verified_project"`.
- The site automatically replaces the `"Concept · AI Visual"` badge with a green `"Completed Project"` badge and populates the **Completed Projects** filter tab!

### Updating Concept Lookbook Photos (`src/config/tour.json`)
- Replace or add portrait 9:16 concept photographs inside `public/media/portfolio/` and update `photoSrc` / `thumbSrc` in `src/config/tour.json`.
- Set `"isVerifiedProject": true` and `"mediaOrigin": "verified_project"` whenever replacing a concept photo with a real completed project photograph.

### Updating Your Live Domain for SEO
Replace `https://YOUR-DOMAIN.com` in:
- `public/sitemap.xml`
- `public/robots.txt`
- Optionally add `<link rel="canonical" ...>` inside `index.html`, `portfolio/index.html`, `services/index.html`, and `about/index.html`.

---

## 2. Build the Production Static Bundle

Run these commands inside the project folder:

```bash
npm install
npm run build
```

This creates the ready-to-upload **`dist/`** folder containing:
- `index.html` (Homepage)
- `portfolio/index.html` (Portfolio + 10-Room Concept Lookbook + Before/After Slider)
- `services/index.html` (Services + Enquiry Modal)
- `about/index.html` (About & Contact + Google Profile + WhatsApp Form)
- `assets/` (Minified JS & CSS)
- `media/` (Optimized WebP concept photographs only — no video files)
- `.htaccess`, `robots.txt`, `sitemap.xml`, `favicon.svg`, `site.webmanifest`

---

## 3. Upload to Hostinger (Standard Shared / Cloud Web Hosting)

1. Log in to **Hostinger hPanel**.
2. Go to **Websites → Manage → File Manager**.
3. Open **`public_html/`** (backup or clear any default Hostinger `default.php` file).
4. Zip the **contents inside** `dist/` (not the outer `dist` folder itself!).
5. Upload the zip into **`public_html/`** and click **Extract**.
6. Make sure hidden file **`.htaccess`** is present inside `public_html/` (enable *Show Hidden Files* in File Manager settings to double-check).
7. Once your SSL certificate is active in **hPanel → Security → SSL**, open `.htaccess` and uncomment these two lines to force HTTPS:
   ```apache
   RewriteCond %{HTTPS} off
   RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   ```
8. Visit your live domain on a smartphone (320px–430px) to verify:
   - Scroll-controlled 6-stage transformation on Home.
   - Portfolio galleries, 10-room concept photo lookbook (with fullscreen view), and Before/After drag slider.
   - `Call` opens `tel:+919704899390`.
   - `WhatsApp` and Consultation Form open `https://wa.me/919704899390?text=...`.

---

## 4. Re-running the Media Pipeline (Optional)

If you swap source photos in `assets-src/`:

```bash
node scripts/compose-stages.mjs
node scripts/build-media.mjs
npm run build
```
