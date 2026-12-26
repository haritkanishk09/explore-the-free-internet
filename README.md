# Explore The Free Internet

A modern-classic, richly animated web atlas organizing **25 categories**, **1,086 sections**, and **25,900+ unique curated links** across the open web — featuring Day/Night mode, instant `Ctrl+K` search, animated floating link previews, signature compass portal animations, personal bookmarks, and mobile-first navigation.

## Features
- **Modern Classic Theme** — Warm Parchment & Ink (Day) and Obsidian Library & Brass (Night) with circular wave theme transitions.
- **Instant Global Search (`Ctrl+K` / `/`)** — Live filtering across all categories with keyword highlighting and keyboard navigation.
- **Interactive Link Cards & Floating Preview Window** — Jewel-tinted monogram seals, radial hover sheen, and spring-animated preview modals (bottom sheets on mobile).
- **Signature Compass Animations** — Rotating astrolabe portal on **Open Website** and broken-needle magnetic binding with stardust burst on **Copy Link**.
- **Mobile-First Experience** — Frosted floating bottom navigation bar, single-column grids, and smooth touch controls.
- **Bookmarks** — Saved locally in `localStorage` with JSON export/import.
- **Optional Cloudflare D1 Link Checker** — See [`link-checker/README.md`](link-checker/README.md) to deploy the automated Worker + D1 health checker and enable live Online / Protected / Offline / Tor badges.

## Structure
- `index.html`, `styles.css`, `app.js` — Zero-dependency static web app (works via `file://` or any static host).
- `data/` — `manifest.js`, `search-index.js`, and 25 lazy-loaded category `.js` modules.
- `link-checker/` — Cloudflare Worker + D1 schema + pre-generated SQL seed batches (keeping the database on Cloudflare).

## Connecting Live Link Status Badges
Once your Cloudflare Worker is deployed, set your Worker URL in `index.html`:

```js
window.__ETFI_STATUS_API = 'https://etfi-link-checker.<your-subdomain>.workers.dev';
```

## License & Notice
This directory does not host any files; it links out to external third-party websites.
