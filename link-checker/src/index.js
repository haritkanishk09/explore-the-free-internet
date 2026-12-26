/**
 * Explore The Free Internet — Cloudflare Worker Link Health Checker + Private Admin Vault
 *
 * Scheduled Cron (every 1 min):
 *   Checks the oldest batch of non-Tor links in D1 using HEAD -> GET fallback,
 *   tracks consecutive failures before marking a link "dead", and distinguishes
 *   bot-protected sites ("blocked") from genuinely dead links.
 *
 * Public Edge-Cached API (for live badges on Explore The Free Internet):
 *   GET  /api/health                -> Worker status & config
 *   GET  /api/summary               -> Cached aggregate counts + recent runs
 *   GET  /api/status?cat=<slug>     -> Compact URL -> [status, httpCode, latencyMs, checkedAt]
 *
 * Private Admin Backend (protected by ADMIN_TOKEN secret + HttpOnly HMAC cookie):
 *   GET    /admin                   -> Private categorized dead-link dashboard UI
 *   POST   /api/admin/login         -> Verify ADMIN_TOKEN and issue 7-day HttpOnly cookie
 *   POST   /api/admin/logout        -> Clear session cookie
 *   GET    /api/admin/summary       -> Fresh live D1 summary
 *   GET    /api/admin/links         -> Filterable/paginated categorized links list
 *   POST   /api/admin/recheck       -> Re-probe one link immediately & update D1
 *   PATCH  /api/admin/link          -> Manually override a link's status
 *   DELETE /api/admin/link          -> Remove a dead link from D1
 *   GET    /api/admin/export        -> Export filtered links as CSV or JSON
 *   POST   /api/check-batch         -> Run next batch immediately (cookie OR Bearer ADMIN_TOKEN)
 */

import { renderAdminHtml } from './admin.js';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const SESSION_COOKIE = 'etfi_admin_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days
const VALID_STATUSES = new Set(['online', 'blocked', 'dead', 'tor', 'unchecked']);

function corsHeaders(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function jsonResponse(data, env, status = 200, cacheSeconds = 0, extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    ...corsHeaders(env),
    ...extraHeaders,
  };
  if (cacheSeconds > 0) {
    headers['Cache-Control'] = `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`;
  } else {
    headers['Cache-Control'] = 'no-store';
  }
  return new Response(JSON.stringify(data), { status, headers });
}

/* --------------------------------------------------------------------------
   ADMIN AUTH HELPERS (Constant-Time Compare + HMAC-SHA256 Signed Cookie)
   -------------------------------------------------------------------------- */
function timingSafeEqualStr(a, b) {
  const enc = new TextEncoder();
  const ba = enc.encode(String(a));
  const bb = enc.encode(String(b));
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i++) diff |= ba[i] ^ bb[i];
  return diff === 0;
}

async function hmacSignHex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function createSessionCookie(secret, request) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const sig = await hmacSignHex(secret, `admin:${exp}`);
  const isHttps = new URL(request.url).protocol === 'https:';
  return `${SESSION_COOKIE}=${exp}.${sig}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SEC}${isHttps ? '; Secure' : ''}`;
}

function clearSessionCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

function getCookie(request, name) {
  const raw = request.headers.get('Cookie') || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) return part.slice(idx + 1).trim();
  }
  return '';
}

async function isAuthorizedAdmin(request, env) {
  const secret = env.ADMIN_TOKEN;
  if (!secret) return false;

  // Support Bearer token (for scripts / curl)
  const auth = request.headers.get('Authorization') || '';
  if (auth.startsWith('Bearer ') && timingSafeEqualStr(auth.slice(7).trim(), secret)) {
    return true;
  }

  // Support signed HttpOnly session cookie (for /admin UI)
  const cookieVal = getCookie(request, SESSION_COOKIE);
  const dot = cookieVal.indexOf('.');
  if (dot <= 0) return false;
  const expStr = cookieVal.slice(0, dot);
  const sig = cookieVal.slice(dot + 1);
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;

  const expected = await hmacSignHex(secret, `admin:${exp}`);
  return timingSafeEqualStr(sig, expected);
}

/* --------------------------------------------------------------------------
   LINK PROBING ENGINE
   -------------------------------------------------------------------------- */
function isChallengeResponse(res) {
  const server = (res.headers.get('server') || '').toLowerCase();
  if (res.headers.get('cf-mitigated')) return true;
  return [401, 403, 429, 503].includes(res.status) &&
    (server.includes('cloudflare') || server.includes('ddos-guard') || server.includes('sucuri'));
}

async function fetchWithTimeout(url, method, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    try { await res.body?.cancel(); } catch {}
    return { res, latencyMs: Date.now() - start, error: null };
  } catch (err) {
    const msg = err?.name === 'AbortError' ? 'timeout' : String(err?.message || err).slice(0, 120);
    return { res: null, latencyMs: Date.now() - start, error: msg };
  } finally {
    clearTimeout(timer);
  }
}

async function probeUrl(row, timeoutMs, failThreshold, budget) {
  budget.used += 1;
  let attempt = await fetchWithTimeout(row.url, 'HEAD', timeoutMs);

  if (attempt.res && [400, 403, 405, 501].includes(attempt.res.status) && budget.used < budget.max) {
    budget.used += 1;
    const getAttempt = await fetchWithTimeout(row.url, 'GET', timeoutMs);
    if (getAttempt.res || !attempt.res) attempt = getAttempt;
  }

  let status = 'dead';
  let httpCode = null;
  let failCount = Number(row.fail_count || 0);
  let lastError = null;

  if (attempt.res) {
    httpCode = attempt.res.status;
    if (httpCode >= 200 && httpCode < 400) {
      status = 'online';
      failCount = 0;
    } else if (httpCode === 401 || httpCode === 403 || httpCode === 429 || httpCode === 451 || isChallengeResponse(attempt.res)) {
      status = 'blocked';
      failCount = 0;
      lastError = `http_${httpCode}_protected`;
    } else {
      failCount += 1;
      lastError = `http_${httpCode}`;
      status = failCount >= failThreshold ? 'dead' : (row.status === 'online' ? 'blocked' : 'dead');
    }
  } else {
    failCount += 1;
    lastError = attempt.error || 'network_error';
    status = failCount >= failThreshold ? 'dead' : (row.status === 'online' ? 'blocked' : 'dead');
  }

  return {
    url_hash: row.url_hash,
    status,
    http_code: httpCode,
    latency_ms: attempt.latencyMs,
    fail_count: failCount,
    last_error: lastError,
  };
}

async function runBatch(env, overrideSize) {
  const started = Date.now();
  const batchSize = Math.min(45, Math.max(1, Number(overrideSize || env.BATCH_SIZE || 25)));
  const timeoutMs = Math.min(15000, Math.max(2000, Number(env.REQUEST_TIMEOUT_MS || 6500)));
  const failThreshold = Math.max(1, Number(env.FAIL_THRESHOLD || 3));
  const budget = { used: 0, max: Math.max(batchSize, Number(env.MAX_SUBREQUESTS || 48)) };

  const { results: rows } = await env.DB.prepare(
    `SELECT url_hash, url, status, fail_count
     FROM links
     WHERE status != 'tor'
     ORDER BY last_checked ASC
     LIMIT ?`
  ).bind(batchSize).all();

  if (!rows || rows.length === 0) {
    return { checked: 0, online: 0, blocked: 0, dead: 0, subrequests: 0, durationMs: Date.now() - started };
  }

  const waveSize = 10;
  const outcomes = [];
  for (let i = 0; i < rows.length; i += waveSize) {
    const wave = rows.slice(i, i + waveSize);
    const settled = await Promise.all(wave.map(r => probeUrl(r, timeoutMs, failThreshold, budget)));
    outcomes.push(...settled);
  }

  const now = Math.floor(Date.now() / 1000);
  const counts = { online: 0, blocked: 0, dead: 0 };
  const stmts = outcomes.map(o => {
    if (o.status === 'online') counts.online++;
    else if (o.status === 'blocked') counts.blocked++;
    else counts.dead++;

    return env.DB.prepare(
      `UPDATE links
       SET status = ?, http_code = ?, latency_ms = ?, fail_count = ?, last_error = ?, last_checked = ?
       WHERE url_hash = ?`
    ).bind(o.status, o.http_code, o.latency_ms, o.fail_count, o.last_error, now, o.url_hash);
  });

  const durationMs = Date.now() - started;
  stmts.push(
    env.DB.prepare(
      `INSERT INTO check_runs (ran_at, checked, online, blocked, dead, duration_ms)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).bind(now, outcomes.length, counts.online, counts.blocked, counts.dead, durationMs)
  );

  await env.DB.batch(stmts);

  const summary = { event: 'link_check_batch', checked: outcomes.length, subrequests: budget.used, ...counts, durationMs };
  console.log(JSON.stringify(summary));
  return summary;
}

async function fetchSummaryData(env) {
  const [totals, byCat, recentRuns] = await Promise.all([
    env.DB.prepare(`SELECT status, COUNT(*) AS count FROM links GROUP BY status`).all(),
    env.DB.prepare(`SELECT category, status, COUNT(*) AS count FROM links GROUP BY category, status`).all(),
    env.DB.prepare(`SELECT ran_at, checked, online, blocked, dead, duration_ms FROM check_runs ORDER BY id DESC LIMIT 12`).all(),
  ]);
  return {
    updatedAt: Math.floor(Date.now() / 1000),
    totals: totals.results || [],
    categories: byCat.results || [],
    recentRuns: recentRuns.results || [],
  };
}

function csvCell(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return `"${s.replace(/"/g, '""')}"`;
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runBatch(env));
  },

  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // ------------------------------------------------------------------------
    // PRIVATE ADMIN UI
    // ------------------------------------------------------------------------
    if (path === '/admin' || path === '/admin/') {
      return new Response(renderAdminHtml({ configured: Boolean(env.ADMIN_TOKEN) }), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
          'X-Frame-Options': 'DENY',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // Admin login / logout
    if (path === '/api/admin/login' && request.method === 'POST') {
      if (!env.ADMIN_TOKEN) {
        return jsonResponse({ error: 'ADMIN_TOKEN secret is not configured' }, env, 503);
      }
      let body = {};
      try { body = await request.json(); } catch {}
      const provided = String(body.token || '').trim();
      if (!provided || !timingSafeEqualStr(provided, env.ADMIN_TOKEN)) {
        return jsonResponse({ error: 'Invalid token' }, env, 401);
      }
      const cookie = await createSessionCookie(env.ADMIN_TOKEN, request);
      return jsonResponse({ ok: true }, env, 200, 0, { 'Set-Cookie': cookie });
    }

    if (path === '/api/admin/logout' && request.method === 'POST') {
      return jsonResponse({ ok: true }, env, 200, 0, { 'Set-Cookie': clearSessionCookie() });
    }

    // Gate ALL /api/admin/* endpoints behind verified secret/cookie
    if (path.startsWith('/api/admin/')) {
      const ok = await isAuthorizedAdmin(request, env);
      if (!ok) return jsonResponse({ error: 'Unauthorized' }, env, 401);

      // Fresh live summary
      if (path === '/api/admin/summary' && request.method === 'GET') {
        const data = await fetchSummaryData(env);
        return jsonResponse(data, env, 200);
      }

      // Filterable categorized links list
      if (path === '/api/admin/links' && request.method === 'GET') {
        const status = (url.searchParams.get('status') || 'dead').toLowerCase();
        const category = (url.searchParams.get('category') || 'all').toLowerCase();
        const q = (url.searchParams.get('q') || '').trim();
        const limit = Math.min(200, Math.max(10, Number(url.searchParams.get('limit') || 100)));
        const offset = Math.max(0, Number(url.searchParams.get('offset') || 0));

        const where = [];
        const binds = [];
        if (status !== 'all' && VALID_STATUSES.has(status)) {
          where.push('status = ?');
          binds.push(status);
        }
        if (category !== 'all' && /^[a-z0-9-]+$/.test(category)) {
          where.push('category = ?');
          binds.push(category);
        }
        if (q) {
          const like = `%${q}%`;
          where.push('(title LIKE ? OR url LIKE ? OR domain LIKE ? OR last_error LIKE ?)');
          binds.push(like, like, like, like);
        }
        const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

        const countRes = await env.DB.prepare(`SELECT COUNT(*) AS cnt FROM links ${whereSql}`).bind(...binds).first();
        const listRes = await env.DB.prepare(
          `SELECT url_hash, url, domain, category, title, status, http_code, latency_ms, fail_count, last_error, last_checked
           FROM links ${whereSql}
           ORDER BY category ASC, fail_count DESC, last_checked DESC
           LIMIT ? OFFSET ?`
        ).bind(...binds, limit, offset).all();

        return jsonResponse({
          total: Number(countRes?.cnt || 0),
          items: listRes.results || [],
        }, env, 200);
      }

      // Single-link instant recheck
      if (path === '/api/admin/recheck' && request.method === 'POST') {
        let body = {};
        try { body = await request.json(); } catch {}
        const hash = String(body.url_hash || '').trim();
        if (!hash) return jsonResponse({ error: 'Missing url_hash' }, env, 400);

        const row = await env.DB.prepare(
          `SELECT url_hash, url, status, fail_count FROM links WHERE url_hash = ?`
        ).bind(hash).first();
        if (!row) return jsonResponse({ error: 'Link not found' }, env, 404);

        const budget = { used: 0, max: 4 };
        const outcome = await probeUrl(row, Number(env.REQUEST_TIMEOUT_MS || 6500), 1, budget);
        const now = Math.floor(Date.now() / 1000);
        await env.DB.prepare(
          `UPDATE links SET status = ?, http_code = ?, latency_ms = ?, fail_count = ?, last_error = ?, last_checked = ? WHERE url_hash = ?`
        ).bind(outcome.status, outcome.http_code, outcome.latency_ms, outcome.fail_count, outcome.last_error, now, hash).run();

        return jsonResponse({ ...outcome, last_checked: now }, env, 200);
      }

      // Manual status override (e.g. Mark OK)
      if (path === '/api/admin/link' && request.method === 'PATCH') {
        let body = {};
        try { body = await request.json(); } catch {}
        const hash = String(body.url_hash || '').trim();
        const nextStatus = String(body.status || '').trim();
        if (!hash || !VALID_STATUSES.has(nextStatus)) {
          return jsonResponse({ error: 'Invalid url_hash or status' }, env, 400);
        }
        const now = Math.floor(Date.now() / 1000);
        await env.DB.prepare(
          `UPDATE links SET status = ?, fail_count = 0, last_error = NULL, last_checked = ? WHERE url_hash = ?`
        ).bind(nextStatus, now, hash).run();
        return jsonResponse({ ok: true, status: nextStatus }, env, 200);
      }

      // Delete a link from D1
      if (path === '/api/admin/link' && request.method === 'DELETE') {
        const hash = (url.searchParams.get('url_hash') || '').trim();
        if (!hash) return jsonResponse({ error: 'Missing url_hash' }, env, 400);
        await env.DB.prepare(`DELETE FROM links WHERE url_hash = ?`).bind(hash).run();
        return jsonResponse({ ok: true }, env, 200);
      }

      // Export categorized dead/filtered links as CSV or JSON
      if (path === '/api/admin/export' && request.method === 'GET') {
        const status = (url.searchParams.get('status') || 'dead').toLowerCase();
        const format = (url.searchParams.get('format') || 'csv').toLowerCase();
        const whereSql = status !== 'all' && VALID_STATUSES.has(status) ? `WHERE status = ?` : '';
        const stmt = env.DB.prepare(
          `SELECT category, title, url, domain, status, http_code, fail_count, last_error, latency_ms, last_checked
           FROM links ${whereSql} ORDER BY category ASC, fail_count DESC`
        );
        const { results } = whereSql ? await stmt.bind(status).all() : await stmt.all();
        const rows = results || [];

        if (format === 'json') {
          return new Response(JSON.stringify(rows, null, 2), {
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'Content-Disposition': `attachment; filename="etfi-${status}-links.json"`,
              'Cache-Control': 'no-store',
            },
          });
        }
        const header = 'category,title,url,domain,status,http_code,fail_count,last_error,latency_ms,last_checked';
        const csv = [header, ...rows.map(r => [r.category, r.title, r.url, r.domain, r.status, r.http_code, r.fail_count, r.last_error, r.latency_ms, r.last_checked].map(csvCell).join(','))].join('\n');
        return new Response(csv, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="etfi-${status}-links.csv"`,
            'Cache-Control': 'no-store',
          },
        });
      }

      return jsonResponse({ error: 'Not found' }, env, 404);
    }

    // ------------------------------------------------------------------------
    // PUBLIC EDGE-CACHED API (for live badges on Explore The Free Internet)
    // ------------------------------------------------------------------------
    if (path === '/api/health') {
      return jsonResponse({
        ok: true,
        service: 'etfi-link-checker',
        batchSize: Number(env.BATCH_SIZE || 25),
        maxSubrequests: Number(env.MAX_SUBREQUESTS || 48),
        failThreshold: Number(env.FAIL_THRESHOLD || 3),
        adminConfigured: Boolean(env.ADMIN_TOKEN),
      }, env, 200, 60);
    }

    if (path === '/api/summary' && request.method === 'GET') {
      const cache = caches.default;
      const cacheKey = new Request(url.toString(), request);
      const hit = await cache.match(cacheKey);
      if (hit) return hit;

      const data = await fetchSummaryData(env);
      const response = jsonResponse(data, env, 200, 600);
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
      return response;
    }

    if (path === '/api/status' && request.method === 'GET') {
      const cat = (url.searchParams.get('cat') || '').trim().toLowerCase();
      if (!cat || !/^[a-z0-9-]+$/.test(cat)) {
        return jsonResponse({ error: 'Invalid or missing ?cat= parameter' }, env, 400);
      }

      const cache = caches.default;
      const cacheKey = new Request(url.toString(), request);
      const hit = await cache.match(cacheKey);
      if (hit) return hit;

      const { results } = await env.DB.prepare(
        `SELECT url, status, http_code, latency_ms, last_checked FROM links WHERE category = ?`
      ).bind(cat).all();

      const map = Object.create(null);
      for (const r of results || []) {
        map[r.url] = [r.status, r.http_code, r.latency_ms, r.last_checked];
      }

      const response = jsonResponse({
        category: cat,
        count: (results || []).length,
        updatedAt: Math.floor(Date.now() / 1000),
        map,
      }, env, 200, 900);
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
      return response;
    }

    // Manual batch trigger (protected by Bearer ADMIN_TOKEN OR signed Admin cookie)
    if (path === '/api/check-batch' && request.method === 'POST') {
      const ok = await isAuthorizedAdmin(request, env);
      if (!ok) return jsonResponse({ error: 'Unauthorized' }, env, 401);
      const size = Number(url.searchParams.get('size') || 0) || undefined;
      const summary = await runBatch(env, size);
      return jsonResponse(summary, env, 200);
    }

    return jsonResponse({ error: 'Not found' }, env, 404);
  },
};
