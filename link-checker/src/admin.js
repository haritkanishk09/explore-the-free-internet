/**
 * Private Admin Backend UI for Explore The Free Internet — Cloudflare D1 Link Health
 * Served at /admin directly by the Worker. Every /api/admin/* call requires a valid
 * HttpOnly signed session cookie created from the secret ADMIN_TOKEN.
 */
export function renderAdminHtml({ configured = true } = {}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Link Health Vault — Private Admin</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0b0e14;
      --bg-elev: #111620;
      --surface: #151b26;
      --surface-2: #1c2432;
      --border: rgba(242, 236, 225, 0.1);
      --border-strong: rgba(242, 236, 225, 0.2);
      --ink: #f2ece1;
      --ink-2: #cbc4b6;
      --muted: #8f98a8;
      --gold: #d9a45b;
      --gold-soft: rgba(217, 164, 91, 0.14);
      --ok: #43b589;
      --ok-soft: rgba(67, 181, 137, 0.14);
      --warn: #e6b85c;
      --warn-soft: rgba(230, 184, 92, 0.14);
      --dead: #e56a6a;
      --dead-soft: rgba(229, 106, 106, 0.14);
      --tor: #a78bfa;
      --tor-soft: rgba(167, 139, 250, 0.14);
      --font-display: 'Instrument Serif', Georgia, serif;
      --font-sans: 'Plus Jakarta Sans', system-ui, sans-serif;
      --font-mono: 'JetBrains Mono', ui-monospace, monospace;
      --ease: cubic-bezier(0.22, 1, 0.36, 1);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: var(--font-sans);
      background:
        radial-gradient(ellipse 70% 45% at 50% 0%, rgba(217, 164, 91, 0.12), transparent 68%),
        var(--bg);
      color: var(--ink);
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }
    button, input, select { font: inherit; color: inherit; }
    button { cursor: pointer; background: none; border: 0; }
    a { color: inherit; text-decoration: none; }
    .hidden { display: none !important; }

    /* Login Gate */
    .gate {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
    }
    .gate-card {
      width: 100%;
      max-width: 430px;
      padding: 36px 32px;
      border-radius: 24px;
      background: var(--surface);
      border: 1px solid var(--border-strong);
      box-shadow: 0 30px 80px rgba(0, 0, 0, 0.55);
      text-align: center;
      animation: rise 0.5s var(--ease);
    }
    @keyframes rise {
      from { opacity: 0; transform: translateY(18px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .crest {
      width: 56px;
      height: 56px;
      margin: 0 auto 18px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      border: 1px solid var(--gold);
      background: var(--gold-soft);
      color: var(--gold);
    }
    .gate-title {
      font-family: var(--font-display);
      font-size: 34px;
      font-weight: 400;
      margin: 0 0 6px;
      letter-spacing: -0.015em;
    }
    .gate-sub {
      color: var(--muted);
      font-size: 13.5px;
      margin: 0 0 24px;
      line-height: 1.5;
    }
    .field {
      width: 100%;
      height: 46px;
      padding: 0 14px;
      border-radius: 12px;
      border: 1px solid var(--border-strong);
      background: var(--bg-elev);
      font-family: var(--font-mono);
      font-size: 13.5px;
      margin-bottom: 12px;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .field:focus {
      border-color: var(--gold);
      box-shadow: 0 0 0 3px var(--gold-soft);
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 10px 16px;
      border-radius: 11px;
      font-size: 13px;
      font-weight: 600;
      border: 1px solid var(--border-strong);
      background: var(--surface-2);
      transition: transform 0.2s var(--ease), border-color 0.2s, background 0.2s;
    }
    .btn:hover { border-color: var(--gold); transform: translateY(-1px); }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; transform: none; }
    .btn-primary {
      width: 100%;
      height: 46px;
      border-radius: 12px;
      border: 0;
      background: linear-gradient(135deg, var(--gold), #b87c32);
      color: #10141c;
      font-size: 14px;
      font-weight: 700;
    }
    .btn-sm { padding: 6px 10px; font-size: 11.5px; border-radius: 8px; }
    .btn-danger { color: var(--dead); border-color: rgba(229, 106, 106, 0.35); background: var(--dead-soft); }
    .btn-ok { color: var(--ok); border-color: rgba(67, 181, 137, 0.35); background: var(--ok-soft); }
    .err-msg { color: var(--dead); font-size: 12.5px; margin-top: 10px; min-height: 18px; }
    .setup-warn {
      padding: 12px 14px;
      border-radius: 12px;
      background: var(--dead-soft);
      border: 1px solid rgba(229, 106, 106, 0.35);
      color: var(--ink-2);
      font-size: 12.5px;
      text-align: left;
      line-height: 1.5;
    }
    .setup-warn code { font-family: var(--font-mono); color: var(--gold); }

    /* Dashboard */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding: 14px clamp(16px, 3vw, 32px);
      background: rgba(11, 14, 20, 0.86);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .brand { display: flex; align-items: center; gap: 11px; }
    .brand-title { font-family: var(--font-display); font-size: 25px; line-height: 1; }
    .brand-badge {
      font-family: var(--font-mono);
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      padding: 3px 8px;
      border-radius: 999px;
      background: var(--gold-soft);
      color: var(--gold);
      border: 1px solid rgba(217, 164, 91, 0.35);
    }
    .top-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }

    .wrap {
      max-width: 1440px;
      margin: 0 auto;
      padding: 24px clamp(16px, 3vw, 32px) 64px;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
      margin-bottom: 18px;
    }
    .kpi {
      padding: 16px 18px;
      border-radius: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      cursor: pointer;
      transition: transform 0.2s var(--ease), border-color 0.2s;
    }
    .kpi:hover { transform: translateY(-2px); border-color: var(--border-strong); }
    .kpi.active { border-color: var(--gold); box-shadow: 0 0 0 1px var(--gold-soft); }
    .kpi-label {
      font-family: var(--font-mono);
      font-size: 10.5px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--muted);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
    .kpi-val {
      font-family: var(--font-display);
      font-size: 36px;
      line-height: 1.1;
      margin-top: 6px;
    }
    .health-bar {
      height: 8px;
      border-radius: 999px;
      overflow: hidden;
      display: flex;
      background: var(--surface-2);
      margin-bottom: 24px;
      border: 1px solid var(--border);
    }
    .health-bar > span { height: 100%; transition: width 0.5s var(--ease); }

    .layout {
      display: grid;
      grid-template-columns: 270px minmax(0, 1fr);
      gap: 20px;
      align-items: start;
    }
    .cat-panel {
      position: sticky;
      top: 78px;
      max-height: calc(100vh - 104px);
      overflow-y: auto;
      padding: 14px;
      border-radius: 18px;
      background: var(--surface);
      border: 1px solid var(--border);
    }
    .panel-title {
      font-family: var(--font-mono);
      font-size: 10px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: var(--muted);
      padding: 0 8px 10px;
    }
    .cat-row {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-radius: 10px;
      font-size: 13px;
      color: var(--ink-2);
      text-align: left;
      transition: background 0.15s, color 0.15s;
    }
    .cat-row:hover { background: var(--surface-2); color: var(--ink); }
    .cat-row.active { background: var(--gold-soft); color: var(--gold); font-weight: 600; }
    .pill-num {
      font-family: var(--font-mono);
      font-size: 10.5px;
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--bg-elev);
      color: var(--muted);
    }
    .pill-num.dead { background: var(--dead-soft); color: var(--dead); }

    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
      padding: 12px 14px;
      border-radius: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
    }
    .search-input {
      flex: 1;
      min-width: 200px;
      height: 38px;
      padding: 0 13px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg-elev);
      font-size: 13px;
      outline: none;
    }
    .search-input:focus { border-color: var(--gold); }
    .status-tabs { display: flex; flex-wrap: wrap; gap: 6px; }
    .tab {
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      background: var(--bg-elev);
      border: 1px solid var(--border);
    }
    .tab.active { background: var(--ink); color: var(--bg); border-color: var(--ink); }

    .group-card {
      margin-bottom: 18px;
      border-radius: 18px;
      background: var(--surface);
      border: 1px solid var(--border);
      overflow: hidden;
    }
    .group-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 18px;
      background: var(--bg-elev);
      border-bottom: 1px solid var(--border);
    }
    .group-name {
      font-family: var(--font-display);
      font-size: 22px;
      text-transform: capitalize;
    }
    .link-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 12px;
      align-items: center;
      padding: 13px 18px;
      border-bottom: 1px solid var(--border);
    }
    .link-row:last-child { border-bottom: 0; }
    .link-title { font-weight: 600; font-size: 14px; color: var(--ink); word-break: break-word; }
    .link-url {
      display: inline-block;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--gold);
      margin-top: 2px;
      word-break: break-all;
    }
    .link-url:hover { text-decoration: underline; }
    .link-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 6px;
      font-family: var(--font-mono);
      font-size: 10.5px;
      color: var(--muted);
    }
    .tag {
      padding: 2px 7px;
      border-radius: 6px;
      background: var(--bg-elev);
      border: 1px solid var(--border);
    }
    .tag.dead { color: var(--dead); background: var(--dead-soft); border-color: rgba(229,106,106,0.3); }
    .tag.blocked { color: var(--warn); background: var(--warn-soft); border-color: rgba(230,184,92,0.3); }
    .tag.online { color: var(--ok); background: var(--ok-soft); border-color: rgba(67,181,137,0.3); }
    .tag.tor { color: var(--tor); background: var(--tor-soft); border-color: rgba(167,139,250,0.3); }
    .row-actions { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; }

    .empty {
      padding: 52px 24px;
      text-align: center;
      border-radius: 18px;
      background: var(--surface);
      border: 1px dashed var(--border-strong);
      color: var(--muted);
    }
    .empty h3 { font-family: var(--font-display); font-size: 28px; color: var(--ink); margin: 0 0 6px; font-weight: 400; }

    .runs-box {
      margin-top: 26px;
      border-radius: 18px;
      background: var(--surface);
      border: 1px solid var(--border);
      overflow-x: auto;
    }
    table { width: 100%; border-collapse: collapse; font-family: var(--font-mono); font-size: 11.5px; }
    th, td { padding: 10px 14px; text-align: left; border-bottom: 1px solid var(--border); white-space: nowrap; }
    th { color: var(--muted); font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; background: var(--bg-elev); }
    tr:last-child td { border-bottom: 0; }

    .toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      padding: 10px 18px;
      border-radius: 999px;
      background: var(--ink);
      color: var(--bg);
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 14px 36px rgba(0,0,0,0.45);
      z-index: 90;
    }
    @media (max-width: 900px) {
      .layout { grid-template-columns: 1fr; }
      .cat-panel { position: relative; top: 0; max-height: 240px; }
      .link-row { grid-template-columns: 1fr; }
      .row-actions { justify-content: flex-start; }
    }
  </style>
</head>
<body>
  <!-- LOGIN GATE -->
  <section class="gate" id="loginGate">
    <div class="gate-card">
      <div class="crest">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>
      <h1 class="gate-title">Link Health Vault</h1>
      <p class="gate-sub">Private admin console for <strong>Explore The Free Internet</strong>. Enter your secret token to inspect categorized dead &amp; protected links.</p>
      ${configured ? `
        <form id="loginForm">
          <input class="field" id="tokenInput" type="password" placeholder="Enter ADMIN_TOKEN…" autocomplete="current-password" required />
          <button class="btn-primary" id="loginBtn" type="submit">Unlock Admin Vault</button>
          <div class="err-msg" id="loginErr"></div>
        </form>
      ` : `
        <div class="setup-warn">
          <strong>Setup required:</strong> Set your private secret first using:<br/><br/>
          <code>npx wrangler secret put ADMIN_TOKEN</code><br/><br/>
          This dashboard stays locked until <code>ADMIN_TOKEN</code> is configured in Cloudflare Workers.
        </div>
      `}
    </div>
  </section>

  <!-- PRIVATE DASHBOARD -->
  <div id="dashboard" class="hidden">
    <header class="topbar">
      <div class="brand">
        <span class="brand-title">Link Health Vault</span>
        <span class="brand-badge">Private Admin</span>
      </div>
      <div class="top-actions">
        <button class="btn btn-sm" id="runBatchBtn" type="button">▶ Check Next 25 Now</button>
        <button class="btn btn-sm" id="exportCsvBtn" type="button">⬇ Export CSV</button>
        <button class="btn btn-sm" id="exportJsonBtn" type="button">⬇ Export JSON</button>
        <button class="btn btn-sm" id="refreshBtn" type="button">↻ Refresh</button>
        <button class="btn btn-sm btn-danger" id="logoutBtn" type="button">Lock</button>
      </div>
    </header>

    <main class="wrap">
      <div class="kpi-grid" id="kpiGrid"></div>
      <div class="health-bar" id="healthBar"></div>

      <div class="layout">
        <aside class="cat-panel">
          <div class="panel-title">Categories</div>
          <div id="catList"></div>
        </aside>

        <div>
          <div class="toolbar">
            <input class="search-input" id="searchInput" type="text" placeholder="Search URL, domain, title, or error…" />
            <div class="status-tabs" id="statusTabs">
              <button class="tab active" data-st="dead" type="button">Dead</button>
              <button class="tab" data-st="blocked" type="button">Protected</button>
              <button class="tab" data-st="online" type="button">Online</button>
              <button class="tab" data-st="unchecked" type="button">Unchecked</button>
              <button class="tab" data-st="tor" type="button">Tor</button>
              <button class="tab" data-st="all" type="button">All</button>
            </div>
          </div>

          <div id="linksHost"></div>
          <div style="text-align:center;margin-top:16px">
            <button class="btn hidden" id="loadMoreBtn" type="button">Load More</button>
          </div>

          <div class="runs-box">
            <div class="panel-title" style="padding:12px 16px 8px">Recent Automatic Cron Runs</div>
            <table>
              <thead>
                <tr><th>Time</th><th>Checked</th><th>Online</th><th>Protected</th><th>Dead</th><th>Duration</th></tr>
              </thead>
              <tbody id="runsBody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  </div>

  <div id="toast" class="toast hidden"></div>

  <script>
    (function () {
      let state = { status: 'dead', category: 'all', q: '', offset: 0, limit: 100, total: 0, items: [], summary: null };

      function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
      }
      function fmtTime(ts) {
        if (!ts) return 'Never';
        return new Date(ts * 1000).toLocaleString();
      }
      function toast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.remove('hidden');
        clearTimeout(el._t);
        el._t = setTimeout(() => el.classList.add('hidden'), 2400);
      }

      async function api(path, opts = {}) {
        const res = await fetch(path, { credentials: 'include', ...opts });
        if (res.status === 401) {
          showGate();
          throw new Error('Unauthorized');
        }
        if (!res.ok) {
          let err = 'Request failed';
          try { const j = await res.json(); if (j.error) err = j.error; } catch {}
          throw new Error(err);
        }
        return res.json();
      }

      function showGate() {
        document.getElementById('loginGate').classList.remove('hidden');
        document.getElementById('dashboard').classList.add('hidden');
      }
      function showDash() {
        document.getElementById('loginGate').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
      }

      async function loadSummary() {
        const data = await api('/api/admin/summary');
        state.summary = data;
        const t = { total: 0, online: 0, blocked: 0, dead: 0, tor: 0, unchecked: 0 };
        for (const r of data.totals || []) { t[r.status] = r.count; t.total += r.count; }

        const kpis = [
          { k: 'dead', label: 'Dead / Offline', val: t.dead, color: 'var(--dead)' },
          { k: 'blocked', label: 'Protected', val: t.blocked, color: 'var(--warn)' },
          { k: 'online', label: 'Online', val: t.online, color: 'var(--ok)' },
          { k: 'unchecked', label: 'Unchecked', val: t.unchecked, color: 'var(--muted)' },
          { k: 'tor', label: 'Tor (.onion)', val: t.tor, color: 'var(--tor)' },
          { k: 'all', label: 'Total URLs', val: t.total, color: 'var(--gold)' },
        ];
        document.getElementById('kpiGrid').innerHTML = kpis.map(k =>
          '<div class="kpi ' + (state.status === k.k ? 'active' : '') + '" data-kpi="' + k.k + '">' +
            '<div class="kpi-label"><span class="dot" style="background:' + k.color + '"></span>' + k.label + '</div>' +
            '<div class="kpi-val">' + Number(k.val).toLocaleString() + '</div>' +
          '</div>'
        ).join('');
        document.querySelectorAll('[data-kpi]').forEach(el => {
          el.addEventListener('click', () => setStatus(el.getAttribute('data-kpi')));
        });

        const tot = Math.max(1, t.total);
        document.getElementById('healthBar').innerHTML =
          '<span style="width:' + (t.online/tot*100).toFixed(2) + '%;background:var(--ok)"></span>' +
          '<span style="width:' + (t.blocked/tot*100).toFixed(2) + '%;background:var(--warn)"></span>' +
          '<span style="width:' + (t.dead/tot*100).toFixed(2) + '%;background:var(--dead)"></span>' +
          '<span style="width:' + (t.tor/tot*100).toFixed(2) + '%;background:var(--tor)"></span>';

        // Build per-category breakdown prioritizing active status count
        const catMap = {};
        for (const row of data.categories || []) {
          if (!catMap[row.category]) catMap[row.category] = { cat: row.category, total: 0, dead: 0, blocked: 0, online: 0, unchecked: 0, tor: 0 };
          catMap[row.category][row.status] = row.count;
          catMap[row.category].total += row.count;
        }
        const catArr = Object.values(catMap).sort((a, b) => (b[state.status] || b.total) - (a[state.status] || a.total));
        const allCount = state.status === 'all' ? t.total : (t[state.status] || 0);
        document.getElementById('catList').innerHTML =
          '<button class="cat-row ' + (state.category === 'all' ? 'active' : '') + '" data-cat="all" type="button">' +
            '<span>All Categories</span><span class="pill-num ' + (state.status === 'dead' && allCount ? 'dead' : '') + '">' + allCount + '</span>' +
          '</button>' +
          catArr.map(c => {
            const cnt = state.status === 'all' ? c.total : (c[state.status] || 0);
            return '<button class="cat-row ' + (state.category === c.cat ? 'active' : '') + '" data-cat="' + esc(c.cat) + '" type="button">' +
              '<span>' + esc(c.cat.replace(/-/g, ' ')) + '</span>' +
              '<span class="pill-num ' + (state.status === 'dead' && cnt > 0 ? 'dead' : '') + '">' + cnt + '</span>' +
            '</button>';
          }).join('');
        document.querySelectorAll('[data-cat]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.category = btn.getAttribute('data-cat');
            state.offset = 0;
            loadLinks(false);
            loadSummary();
          });
        });

        document.getElementById('runsBody').innerHTML = (data.recentRuns || []).length
          ? data.recentRuns.map(r =>
              '<tr><td>' + esc(fmtTime(r.ran_at)) + '</td><td>' + r.checked + '</td><td style="color:var(--ok)">' + r.online + '</td><td style="color:var(--warn)">' + r.blocked + '</td><td style="color:var(--dead)">' + r.dead + '</td><td>' + r.duration_ms + 'ms</td></tr>'
            ).join('')
          : '<tr><td colspan="6" style="color:var(--muted);text-align:center;padding:18px">No cron runs recorded yet.</td></tr>';
      }

      async function loadLinks(append = false) {
        const params = new URLSearchParams({
          status: state.status,
          category: state.category,
          q: state.q,
          limit: String(state.limit),
          offset: String(append ? state.offset : 0),
        });
        const data = await api('/api/admin/links?' + params.toString());
        state.total = data.total;
        state.items = append ? state.items.concat(data.items) : data.items;
        state.offset = state.items.length;
        renderLinks();
      }

      function renderLinks() {
        const host = document.getElementById('linksHost');
        const more = document.getElementById('loadMoreBtn');
        if (!state.items.length) {
          host.innerHTML = '<div class="empty"><h3>No ' + esc(state.status === 'all' ? '' : state.status + ' ') + 'links found</h3><p>Everything in this view looks clean right now.</p></div>';
          more.classList.add('hidden');
          return;
        }
        // Group links cleanly by category!
        const grouped = {};
        for (const it of state.items) {
          if (!grouped[it.category]) grouped[it.category] = [];
          grouped[it.category].push(it);
        }
        host.innerHTML = Object.entries(grouped).map(([cat, rows]) =>
          '<section class="group-card">' +
            '<div class="group-head">' +
              '<span class="group-name">' + esc(cat.replace(/-/g, ' ')) + '</span>' +
              '<span class="pill-num ' + (state.status === 'dead' ? 'dead' : '') + '">' + rows.length + ' shown</span>' +
            '</div>' +
            rows.map(r =>
              '<div class="link-row" data-hash="' + esc(r.url_hash) + '">' +
                '<div>' +
                  '<div class="link-title">' + esc(r.title) + '</div>' +
                  '<a class="link-url" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.url) + '</a>' +
                  '<div class="link-meta">' +
                    '<span class="tag ' + esc(r.status) + '">' + esc(r.status.toUpperCase()) + (r.http_code ? ' · ' + r.http_code : '') + '</span>' +
                    (r.last_error ? '<span class="tag">' + esc(r.last_error) + '</span>' : '') +
                    (r.fail_count ? '<span class="tag">Fails: ' + r.fail_count + '</span>' : '') +
                    (r.latency_ms ? '<span class="tag">' + r.latency_ms + 'ms</span>' : '') +
                    '<span class="tag">Checked: ' + esc(fmtTime(r.last_checked)) + '</span>' +
                  '</div>' +
                '</div>' +
                '<div class="row-actions">' +
                  '<button class="btn btn-sm js-recheck" data-hash="' + esc(r.url_hash) + '" type="button">↻ Recheck</button>' +
                  '<button class="btn btn-sm btn-ok js-mark-ok" data-hash="' + esc(r.url_hash) + '" type="button">✓ Mark OK</button>' +
                  '<button class="btn btn-sm btn-danger js-delete" data-hash="' + esc(r.url_hash) + '" type="button">Delete</button>' +
                '</div>' +
              '</div>'
            ).join('') +
          '</section>'
        ).join('');

        more.classList.toggle('hidden', state.items.length >= state.total);
        more.textContent = 'Load More (' + (state.total - state.items.length) + ' remaining)';

        host.querySelectorAll('.js-recheck').forEach(btn => {
          btn.addEventListener('click', async () => {
            btn.disabled = true; btn.textContent = 'Checking…';
            try {
              const res = await api('/api/admin/recheck', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ url_hash: btn.dataset.hash }) });
              toast('Rechecked → ' + res.status.toUpperCase() + (res.http_code ? ' (' + res.http_code + ')' : ''));
              await Promise.all([loadSummary(), loadLinks(false)]);
            } catch (e) { toast(e.message); btn.disabled = false; btn.textContent = '↻ Recheck'; }
          });
        });
        host.querySelectorAll('.js-mark-ok').forEach(btn => {
          btn.addEventListener('click', async () => {
            try {
              await api('/api/admin/link', { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ url_hash: btn.dataset.hash, status: 'online' }) });
              toast('Marked online');
              await Promise.all([loadSummary(), loadLinks(false)]);
            } catch (e) { toast(e.message); }
          });
        });
        host.querySelectorAll('.js-delete').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (!confirm('Remove this link from the Cloudflare D1 database?')) return;
            try {
              await api('/api/admin/link?url_hash=' + encodeURIComponent(btn.dataset.hash), { method: 'DELETE' });
              toast('Removed from D1');
              await Promise.all([loadSummary(), loadLinks(false)]);
            } catch (e) { toast(e.message); }
          });
        });
      }

      function setStatus(st) {
        state.status = st;
        state.offset = 0;
        document.querySelectorAll('[data-st]').forEach(t => t.classList.toggle('active', t.dataset.st === st));
        loadSummary();
        loadLinks(false);
      }

      document.querySelectorAll('[data-st]').forEach(t => t.addEventListener('click', () => setStatus(t.dataset.st)));
      let deb;
      document.getElementById('searchInput').addEventListener('input', e => {
        clearTimeout(deb);
        deb = setTimeout(() => { state.q = e.target.value.trim(); state.offset = 0; loadLinks(false); }, 180);
      });
      document.getElementById('loadMoreBtn').addEventListener('click', () => loadLinks(true));
      document.getElementById('refreshBtn').addEventListener('click', () => { loadSummary(); loadLinks(false); toast('Refreshed'); });
      document.getElementById('runBatchBtn').addEventListener('click', async e => {
        const b = e.currentTarget; b.disabled = true; b.textContent = 'Running batch…';
        try {
          const res = await api('/api/check-batch', { method: 'POST' });
          toast('Checked ' + res.checked + ' links (' + res.online + ' ok, ' + res.blocked + ' protected, ' + res.dead + ' dead)');
          await Promise.all([loadSummary(), loadLinks(false)]);
        } catch (err) { toast(err.message); }
        finally { b.disabled = false; b.textContent = '▶ Check Next 25 Now'; }
      });
      document.getElementById('exportCsvBtn').addEventListener('click', () => {
        window.location.href = '/api/admin/export?format=csv&status=' + encodeURIComponent(state.status);
      });
      document.getElementById('exportJsonBtn').addEventListener('click', () => {
        window.location.href = '/api/admin/export?format=json&status=' + encodeURIComponent(state.status);
      });
      document.getElementById('logoutBtn').addEventListener('click', async () => {
        await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' });
        showGate();
      });

      const loginForm = document.getElementById('loginForm');
      if (loginForm) {
        loginForm.addEventListener('submit', async e => {
          e.preventDefault();
          const btn = document.getElementById('loginBtn');
          const err = document.getElementById('loginErr');
          const token = document.getElementById('tokenInput').value.trim();
          err.textContent = ''; btn.disabled = true; btn.textContent = 'Verifying…';
          try {
            const res = await fetch('/api/admin/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ token }),
            });
            if (!res.ok) throw new Error('Invalid ADMIN_TOKEN');
            document.getElementById('tokenInput').value = '';
            showDash();
            await Promise.all([loadSummary(), loadLinks(false)]);
          } catch (ex) {
            err.textContent = ex.message;
          } finally {
            btn.disabled = false; btn.textContent = 'Unlock Admin Vault';
          }
        });
      }

      // Auto-check if session cookie is already valid
      fetch('/api/admin/summary', { credentials: 'include' }).then(r => {
        if (r.ok) {
          showDash();
          loadSummary();
          loadLinks(false);
        }
      }).catch(() => {});
    })();
  </script>
</body>
</html>`;
}
