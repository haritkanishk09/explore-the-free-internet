/**
 * Explore The Free Internet — Manual Admin & 5-Report Threshold Backend
 * (Zero automatic cron link checking — 100% private manual control + report inbox!)
 */
import { renderAdminHtml } from './admin.js';

const SESSION_COOKIE = 'etfi_vault_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 7;
const VALID_REASONS = new Set(['dead', 'wrong', 'unsafe', 'spam']);

function corsHeaders(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function json(data, env, status = 200, cacheSec = 0, extraHeaders = {}) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(env), ...extraHeaders };
  headers['Cache-Control'] = cacheSec > 0 ? `public, max-age=${cacheSec}, s-maxage=${cacheSec}` : 'no-store';
  return new Response(JSON.stringify(data), { status, headers });
}

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEq(a, b) {
  const enc = new TextEncoder();
  const ba = enc.encode(String(a)), bb = enc.encode(String(b));
  if (ba.length !== bb.length) return false;
  let d = 0;
  for (let i = 0; i < ba.length; i++) d |= ba[i] ^ bb[i];
  return d === 0;
}

async function hmacHex(secret, msg) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function makeCookie(secret, req) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const sig = await hmacHex(secret, `vault:${exp}`);
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${exp}.${sig}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_TTL_SEC}${secure}`;
}

function getCookie(req, name) {
  for (const part of (req.headers.get('Cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

async function isAdmin(req, env) {
  const secret = env.ADMIN_TOKEN;
  if (!secret) return false;
  const auth = req.headers.get('Authorization') || '';
  if (auth.startsWith('Bearer ') && timingSafeEq(auth.slice(7).trim(), secret)) return true;
  const cv = getCookie(req, SESSION_COOKIE);
  const dot = cv.indexOf('.');
  if (dot <= 0) return false;
  const exp = Number(cv.slice(0, dot));
  const sig = cv.slice(dot + 1);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  return timingSafeEq(sig, await hmacHex(secret, `vault:${exp}`));
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(env) });

    const url = new URL(req.url);
    const path = url.pathname;
    const threshold = Math.max(1, Number(env.REPORT_THRESHOLD || 5));

    // ---- PUBLIC: health check ----
    if (path === '/api/health') {
      return json({ ok: true, service: 'etfi-admin-backend', reportThreshold: threshold }, env, 200, 60);
    }

    // ---- PUBLIC: manual overrides applied live on the website (edge-cached 60s) ----
    if (path === '/api/overrides' && req.method === 'GET') {
      const cache = caches.default;
      const cacheKey = new Request(url.toString(), req);
      const hit = await cache.match(cacheKey);
      if (hit) return hit;

      const { results } = await env.DB.prepare(
        `SELECT orig_url, category, action, title, url, description, updated_at FROM overrides ORDER BY updated_at DESC`
      ).all();
      const res = json({ updatedAt: Math.floor(Date.now() / 1000), items: results || [] }, env, 200, 60);
      ctx.waitUntil(cache.put(cacheKey, res.clone()));
      return res;
    }

    // ---- PUBLIC: submit a link report (1 unique report per visitor per link) ----
    if (path === '/api/report' && req.method === 'POST') {
      let body = {};
      try { body = await req.json(); } catch {}
      const targetUrl = String(body.url || '').trim();
      const title = String(body.title || targetUrl).trim().slice(0, 140);
      const category = String(body.category || 'misc').trim().toLowerCase().slice(0, 40);
      const reason = VALID_REASONS.has(body.reason) ? body.reason : 'dead';
      const note = String(body.note || '').trim().slice(0, 220);

      if (!targetUrl || !/^(https?:\/\/|#\/)/.test(targetUrl)) {
        return json({ error: 'Invalid link URL' }, env, 400);
      }

      const ip = req.headers.get('CF-Connecting-IP') || 'local';
      const ua = req.headers.get('User-Agent') || 'ua';
      const urlHash = (await sha256Hex(targetUrl)).slice(0, 24);
      const reporterHash = (await sha256Hex(`${ip}|${ua}|${urlHash}`)).slice(0, 24);
      const now = Math.floor(Date.now() / 1000);

      await env.DB.prepare(
        `INSERT OR IGNORE INTO reports (url_hash, reporter_hash, url, title, category, reason, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(urlHash, reporterHash, targetUrl, title, category, reason, note, now).run();

      return json({ ok: true, message: 'Thank you for reporting this link.' }, env, 200);
    }

    // ---- PRIVATE ADMIN UI (/admin) ----
    if (path === '/admin' || path === '/admin/') {
      return new Response(
        renderAdminHtml({
          configured: Boolean(env.ADMIN_TOKEN),
          reportThreshold: threshold,
          publicSiteUrl: env.PUBLIC_SITE_URL || '',
        }),
        {
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'X-Frame-Options': 'DENY',
            'X-Content-Type-Options': 'nosniff',
          },
        }
      );
    }

    if (path === '/api/admin/login' && req.method === 'POST') {
      if (!env.ADMIN_TOKEN) return json({ error: 'ADMIN_TOKEN not configured' }, env, 503);
      let body = {};
      try { body = await req.json(); } catch {}
      if (!body.token || !timingSafeEq(String(body.token).trim(), env.ADMIN_TOKEN)) {
        return json({ error: 'Invalid token' }, env, 401);
      }
      return json({ ok: true }, env, 200, 0, { 'Set-Cookie': await makeCookie(env.ADMIN_TOKEN, req) });
    }

    if (path === '/api/admin/logout' && req.method === 'POST') {
      return json({ ok: true }, env, 200, 0, { 'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0` });
    }

    // ---- GATED ADMIN API ----
    if (path.startsWith('/api/admin/')) {
      if (!(await isAdmin(req, env))) return json({ error: 'Unauthorized' }, env, 401);

      // STRICT >= 5 UNIQUE REPORTS THRESHOLD!
      if (path === '/api/admin/reports' && req.method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT url_hash, url, MAX(title) AS title, MAX(category) AS category,
                  COUNT(*) AS report_count,
                  GROUP_CONCAT(DISTINCT reason) AS reasons,
                  MAX(created_at) AS latest_at
           FROM reports
           GROUP BY url_hash
           HAVING COUNT(*) >= ?
           ORDER BY report_count DESC, latest_at DESC`
        ).bind(threshold).all();

        const items = [];
        for (const row of results || []) {
          const { results: noteRows } = await env.DB.prepare(
            `SELECT note FROM reports WHERE url_hash = ? AND note != '' ORDER BY created_at DESC LIMIT 5`
          ).bind(row.url_hash).all();
          items.push({ ...row, notes: (noteRows || []).map(n => n.note) });
        }
        return json({ threshold, items }, env, 200);
      }

      if (path === '/api/admin/reports' && req.method === 'DELETE') {
        const hash = (url.searchParams.get('url_hash') || '').trim();
        if (!hash) return json({ error: 'Missing url_hash' }, env, 400);
        await env.DB.prepare(`DELETE FROM reports WHERE url_hash = ?`).bind(hash).run();
        return json({ ok: true }, env, 200);
      }

      if (path === '/api/admin/overrides' && req.method === 'GET') {
        const { results } = await env.DB.prepare(
          `SELECT orig_hash, orig_url, category, action, title, url, description, updated_at
           FROM overrides ORDER BY updated_at DESC`
        ).all();
        return json({ items: results || [] }, env, 200);
      }

      if (path === '/api/admin/override' && req.method === 'POST') {
        let b = {};
        try { b = await req.json(); } catch {}
        const action = ['edit', 'add', 'hide'].includes(b.action) ? b.action : 'edit';
        const origUrl = String(b.orig_url || b.url || '').trim();
        const category = String(b.category || 'misc').trim().toLowerCase();
        if (!origUrl || !/^[a-z0-9-]+$/.test(category)) return json({ error: 'Invalid input' }, env, 400);

        const origHash = (await sha256Hex(origUrl)).slice(0, 24);
        const now = Math.floor(Date.now() / 1000);
        await env.DB.prepare(
          `INSERT INTO overrides (orig_hash, orig_url, category, action, title, url, description, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(orig_hash) DO UPDATE SET
             category = excluded.category,
             action = excluded.action,
             title = excluded.title,
             url = excluded.url,
             description = excluded.description,
             updated_at = excluded.updated_at`
        ).bind(
          origHash, origUrl, category, action,
          String(b.title || '').trim().slice(0, 140),
          String(b.url || origUrl).trim(),
          String(b.description || '').trim().slice(0, 320),
          now
        ).run();

        // Clear any pending reports when link is fixed or hidden
        if (action === 'edit' || action === 'hide') {
          await env.DB.prepare(`DELETE FROM reports WHERE url_hash = ?`).bind(origHash).run();
        }
        // Bust edge cache for /api/overrides
        ctx.waitUntil(caches.default.delete(new Request(`${url.origin}/api/overrides`)));
        return json({ ok: true, orig_hash: origHash }, env, 200);
      }

      if (path === '/api/admin/override' && req.method === 'DELETE') {
        const hash = (url.searchParams.get('orig_hash') || '').trim();
        if (!hash) return json({ error: 'Missing orig_hash' }, env, 400);
        await env.DB.prepare(`DELETE FROM overrides WHERE orig_hash = ?`).bind(hash).run();
        ctx.waitUntil(caches.default.delete(new Request(`${url.origin}/api/overrides`)));
        return json({ ok: true }, env, 200);
      }

      return json({ error: 'Not found' }, env, 404);
    }

    return json({ error: 'Not found' }, env, 404);
  },
};
