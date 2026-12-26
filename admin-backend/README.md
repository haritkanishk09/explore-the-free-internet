# Explore The Free Internet — Private Admin & Report Backend

Pure **manual link management + 5-report threshold** backend (NO automatic cron link-checking).

## Features
- **Public Report API (`POST /api/report`)** — Deduplicated per visitor (`UNIQUE(url_hash, reporter_hash)`).
- **Strict 5-Report Threshold** — A reported link stays hidden from `/admin` until it reaches **`>= 5` unique reports**.
- **Search & Manually Edit Any Link** — Directly searches your live website catalog inside `/admin`. Edits, additions, and hidden links are saved in D1 (`overrides`) and applied **live** via `GET /api/overrides`.
- **Private `/admin` Console** — Locked behind your secret `ADMIN_TOKEN` + HMAC-SHA256 signed `HttpOnly; SameSite=Strict; Secure` cookie.

## Setup (PowerShell)
```powershell
cd D:\FMHY\FMHY\admin-backend
npm install
npm run db:schema:remote
npx wrangler secret put ADMIN_TOKEN
npm run deploy
```

Paste the deployed Worker URL into `window.__ETFI_ADMIN_API` inside `../index.html` to connect live reporting & manual overrides!
