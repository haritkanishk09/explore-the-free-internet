/**
 * Explore The Free Internet — Cloudflare Worker Link Health Checker
 *
 * Scheduled Cron:
 *   Checks the oldest batch of non-Tor links in D1 using HEAD -> GET fallback,
 *   tracks consecutive failures before marking a link "dead", and distinguishes
 *   bot-protected sites ("blocked") from genuinely dead links.
 *
 * HTTP API (edge-cached):
 *   GET  /api/health                -> Worker status & config
 *   GET  /api/summary               -> Aggregate counts + per-category breakdown + recent runs
 *   GET  /api/status?cat=<slug>     -> Compact URL -> [status, httpCode, latencyMs] map for UI badges
 *   POST /api/check-batch           -> Manual batch trigger (requires Bearer ADMIN_TOKEN secret)
 */

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function corsHeaders(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
}

function jsonResponse(data, env, status = 200, cacheSeconds = 0) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    ...corsHeaders(env),
  };
  if (cacheSeconds > 0) {
    headers['Cache-Control'] = `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}`;
  } else {
    headers['Cache-Control'] = 'no-store';
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function isChallengeResponse(res) {
  const server = (res.headers.get('server') || '').toLowerCase();
  const cfMitigated = res.headers.get('cf-mitigated');
  if (cfMitigated) return true;
  if ([401, 403, 429, 503].includes(res.status) && (server.includes('cloudflare') || server.includes('ddos-guard') || server.includes('sucuri'))) {
    return true;
  }
  return false;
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
    // Cancel body immediately so Workers don't waste bandwidth/memory downloading big pages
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
  // Fast HEAD probe first
  budget.used += 1;
  let attempt = await fetchWithTimeout(row.url, 'HEAD', timeoutMs);

  // Many sites reject HEAD with 400/403/405/501 — retry with lightweight GET if subrequest budget allows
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
      // Bot-protected or geo/rate-limited — usually alive in a real browser!
      status = 'blocked';
      failCount = 0;
      lastError = `http_${httpCode}_protected`;
    } else {
      // 404, 410, 500, 502, 504, etc.
      failCount += 1;
      lastError = `http_${httpCode}`;
      status = failCount >= failThreshold ? 'dead' : (row.status === 'online' ? 'blocked' : 'dead');
    }
  } else {
    failCount += 1;
    lastError = attempt.error || 'network_error';
    // Require repeated failures before flagging an established site dead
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

  // Probe in gentle concurrent waves (10 at a time) to avoid spiking Worker memory/sockets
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

  const summary = {
    event: 'link_check_batch',
    checked: outcomes.length,
    subrequests: budget.used,
    ...counts,
    durationMs,
  };
  console.log(JSON.stringify(summary));
  return summary;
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

    // 1. Health check
    if (path === '/api/health') {
      return jsonResponse({
        ok: true,
        service: 'etfi-link-checker',
        batchSize: Number(env.BATCH_SIZE || 25),
        maxSubrequests: Number(env.MAX_SUBREQUESTS || 48),
        failThreshold: Number(env.FAIL_THRESHOLD || 3),
      }, env, 200, 60);
    }

    // 2. Summary dashboard endpoint (edge-cached 10 minutes)
    if (path === '/api/summary' && request.method === 'GET') {
      const cache = caches.default;
      const cacheKey = new Request(url.toString(), request);
      const hit = await cache.match(cacheKey);
      if (hit) return hit;

      const [totals, byCat, recentRuns] = await Promise.all([
        env.DB.prepare(`SELECT status, COUNT(*) AS count FROM links GROUP BY status`).all(),
        env.DB.prepare(`SELECT category, status, COUNT(*) AS count FROM links GROUP BY category, status`).all(),
        env.DB.prepare(`SELECT ran_at, checked, online, blocked, dead, duration_ms FROM check_runs ORDER BY id DESC LIMIT 10`).all(),
      ]);

      const response = jsonResponse({
        updatedAt: Math.floor(Date.now() / 1000),
        totals: totals.results || [],
        categories: byCat.results || [],
        recentRuns: recentRuns.results || [],
      }, env, 200, 600);
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
      return response;
    }

    // 3. Per-category compact status map (edge-cached 15 minutes)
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
        `SELECT url, status, http_code, latency_ms, last_checked
         FROM links
         WHERE category = ?`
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

    // 4. Optional manual trigger (protected by ADMIN_TOKEN secret)
    if (path === '/api/check-batch' && request.method === 'POST') {
      const token = env.ADMIN_TOKEN;
      if (!token) {
        return jsonResponse({ error: 'ADMIN_TOKEN secret is not configured' }, env, 503);
      }
      const auth = request.headers.get('Authorization') || '';
      if (auth !== `Bearer ${token}`) {
        return jsonResponse({ error: 'Unauthorized' }, env, 401);
      }
      const size = Number(url.searchParams.get('size') || 0) || undefined;
      const summary = await runBatch(env, size);
      return jsonResponse(summary, env, 200);
    }

    return jsonResponse({ error: 'Not found' }, env, 404);
  },
};
