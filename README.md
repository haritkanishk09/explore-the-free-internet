# Free Internet Atlas

A modern-classic, richly animated web atlas organizing free tools, streaming platforms, anime & manga libraries, open knowledge, privacy guides, and creative utilities across the open web — featuring Day/Night mode, instant `Ctrl+K` search, compact mini-cards with real favicons, animated floating link previews, signature compass portal animations, branded GitHub/Discord/community icon buttons, a custom animated desktop cursor, and a polished mobile experience.

## Features
- **Modern Classic Theme** — Warm Parchment & Ink (Day) and Obsidian Library & Brass (Night) with circular wave theme transitions.
- **Instant Global Search (`Ctrl+K` / `/`)** — Live filtering across all categories with keyword highlighting and keyboard navigation.
- **Compact Cards & Floating Preview Window** — Real HD website favicons with monogram fallbacks, layout toggle (Compact / Detailed), branded community/repo buttons, and spring-animated preview modals (slide-up bottom sheets on mobile).
- **Signature Compass Animations** — GPU-composited rotating astrolabe portal on **Open Website** and broken-needle magnetic binding with stardust burst on **Copy Link**.
- **Custom Animated Cursor** — Smooth spring-lagged cursor with contextual pill labels on desktop fine-pointer devices (automatically disabled on touch devices and reduced-motion setups).
- **Mobile-First Navigation** — Crisp slide-over category drawer (`☰`), frosted floating bottom tab bar, and optimized 60fps touch performance.
- **Hardened Static Security** — Strict CSP, HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, URL protocol sanitization, and CSP-safe favicon listeners.

## Structure
- `index.html`, `styles.css`, `app.js` — Zero-dependency static web app (works via `file://` or any static host).
- `_headers` — Security and caching headers for Cloudflare Pages.
- `data/` — `manifest.js`, `search-index.js`, and 26 lazy-loaded category `.js` modules.
- `.github/workflows/deploy-pages.yml` — Automatic GitHub Pages deployment on push to `main`.

## Notice
This directory does not host any files; it links out to external third-party websites.
