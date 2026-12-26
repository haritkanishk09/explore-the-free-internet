# Explore The Free Internet — Cloudflare D1 Link Checker

Automated, low-cost link health checker powered by **Cloudflare Workers + D1 + Cron Triggers**.

## How It Works

1. **D1 Database (`etfi-links-db`)** stores every unique external link with indexed `last_checked` and `(category, status)` columns.
2. **Cron Trigger (`*/1 * * * *`)** runs every minute, grabbing the **25 oldest non-Tor links** (`HEAD` probe with automatic `GET` fallback guarded by `MAX_SUBREQUESTS: 48`) and updating their health status in one atomic D1 batch.
   - `online` (`2xx`–`3xx`) — working normally
   - `blocked` (`401`/`403`/`429`/`451`/bot challenge) — likely alive in a real browser
   - `dead` — flagged only after **3 consecutive failures** (`FAIL_THRESHOLD`) to avoid false alarms
   - `tor` — `.onion` addresses skipped automatically (unreachable from Cloudflare edge)
3. **Edge-Cached API** (`/api/status?cat=<slug>` cached 15 min, `/api/summary` cached 10 min) keeps D1 reads tiny and feeds live status badges directly into your website!

> **Free-Tier Math:** At 25 links every minute = **~36,000 checks/day** (1,440 cron invocations/day), well within Cloudflare's **100,000 requests/day**, **5M D1 rows read/day**, **100k D1 rows written/day**, **50 external subrequests/invocation** (guaranteed by `MAX_SUBREQUESTS: 48`), and **500 MB D1 storage**.

## Setup Steps

```bash
cd link-checker
npm install

# 1. Authenticate with Cloudflare
npx wrangler login

# 2. Generate SQL seed batches from your site's data/
npm run seed:generate

# 3. Create the D1 database (copy the returned database_id into wrangler.jsonc!)
npm run db:create

# 4. Apply schema & seed locally first to test
npm run db:schema:local
for f in seed/*.sql; do npx wrangler d1 execute etfi-links-db --local --file="$f"; done

# 5. Apply schema & seed remotely on Cloudflare
npm run db:schema:remote
for f in seed/*.sql; do npx wrangler d1 execute etfi-links-db --remote --file="$f"; done

# 6. Deploy the Worker
npm run deploy
```

*(On Windows PowerShell, replace the `for f` loop with:)*
```powershell
Get-ChildItem seed\*.sql | Sort-Object Name | ForEach-Object { npx wrangler d1 execute etfi-links-db --remote --file="$($_.FullName)" }
```

## Private Admin Backend UI (`/admin`)
Your Worker serves a private **Link Health Vault** dashboard at:
`https://etfi-link-checker.<your-subdomain>.workers.dev/admin`

It is **not linked anywhere** on the public website and stays locked behind a secret token + signed `HttpOnly; SameSite=Strict; Secure` cookie (7-day session).

1. Set your private secret password/token (never commit or share it):
   ```bash
   npx wrangler secret put ADMIN_TOKEN
   ```
2. Open `/admin`, enter your `ADMIN_TOKEN`, and you can:
   - View **KPI counts** (Dead, Protected, Online, Unchecked, Tor, Total) + health bar
   - Browse **categorized dead links** sorted with the most broken categories first
   - Search by URL, domain, title, or error
   - **Recheck** any link live, **Check Next 25 Now**, **Mark OK**, or **Delete** from D1
   - **Export CSV / JSON** of dead links grouped by category
   - Inspect recent automatic cron check runs

*(Extra layer — optional: protect `/admin*` with **Cloudflare Access / Zero Trust** email OTP for double authentication.)*

## Connect Live Badges to Your Website
Once deployed, copy your Worker URL (e.g., `https://etfi-link-checker.<your-subdomain>.workers.dev`) and set it in `../index.html`:

```html
window.__ETFI_STATUS_API = 'https://etfi-link-checker.<your-subdomain>.workers.dev';
```

Leave it blank (`''`) when running completely offline.
