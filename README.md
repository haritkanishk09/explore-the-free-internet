# Explore The Free Internet

A modern-classic, richly animated web atlas organizing **25 categories**, **1,086 sections**, and **16,864 curated entries** (**28,000+ links**) across the open web — featuring Day/Night mode, instant `Ctrl+K` search, animated floating link previews, signature compass portal animations, branded GitHub/Discord/community icon buttons, personal bookmarks, and a polished mobile experience.

## Features
- **Modern Classic Theme** — Warm Parchment & Ink (Day) and Obsidian Library & Brass (Night) with circular wave theme transitions.
- **Instant Global Search (`Ctrl+K` / `/`)** — Live filtering across all categories with keyword highlighting and keyboard navigation.
- **Interactive Link Cards & Floating Preview Window** — Jewel-tinted monogram seals, kicker eyebrows, slash-to-pill tags, branded community/repo buttons, and spring-animated preview modals (slide-up bottom sheets on mobile).
- **Signature Compass Animations** — GPU-composited rotating astrolabe portal on **Open Website** and broken-needle magnetic binding with stardust burst on **Copy Link**.
- **Mobile-First Navigation** — Crisp slide-over category drawer (`☰`), frosted floating bottom tab bar, and optimized 60fps touch performance.
- **Bookmarks** — Saved locally in `localStorage` with JSON export/import.

## Structure
- `index.html`, `styles.css`, `app.js` — Zero-dependency static web app (works via `file://` or any static host).
- `data/` — `manifest.js`, `search-index.js`, and 25 lazy-loaded category `.js` modules.
- `.github/workflows/deploy-pages.yml` — Automatic GitHub Pages deployment on push to `main`.

## Notice
This directory does not host any files; it links out to external third-party websites.
