/**
 * Private Manual Admin Console — Explore The Free Internet
 * Served at /admin. Locked behind ADMIN_TOKEN secret + HttpOnly HMAC cookie.
 *   1. Reported Links (STRICTLY >= 5 unique reports only!)
 *   2. Search & Edit Any Link (searches live catalog directly!)
 *   3. Add New Link (appears live via /api/overrides)
 *   4. Manual Changes & Hidden (1-click Restore)
 */
export function renderAdminHtml({ configured = true, reportThreshold = 5, publicSiteUrl = '' } = {}) {
  const safeSite = String(publicSiteUrl || '').replace(/\/+$/, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <title>Admin Vault — Explore The Free Internet</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg:#0b0e14; --bg-elev:#111620; --surface:#151b26; --surface-2:#1c2432;
      --border:rgba(242,236,225,0.1); --border-strong:rgba(242,236,225,0.2);
      --ink:#f2ece1; --ink-2:#cbc4b6; --muted:#8f98a8;
      --gold:#d9a45b; --gold-soft:rgba(217,164,91,0.14);
      --ok:#43b589; --ok-soft:rgba(67,181,137,0.14);
      --warn:#e6b85c; --warn-soft:rgba(230,184,92,0.14);
      --dead:#e56a6a; --dead-soft:rgba(229,106,106,0.14);
      --font-display:'Instrument Serif',Georgia,serif;
      --font-sans:'Plus Jakarta Sans',system-ui,sans-serif;
      --font-mono:'JetBrains Mono',ui-monospace,monospace;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; font-family: var(--font-sans); color: var(--ink); min-height: 100vh;
      background: radial-gradient(ellipse 70% 42% at 50% 0%, rgba(217,164,91,0.12), transparent 68%), var(--bg);
      -webkit-font-smoothing: antialiased;
    }
    button, input, select, textarea { font: inherit; color: inherit; }
    button { cursor: pointer; background: none; border: 0; }
    a { color: inherit; text-decoration: none; }
    .hidden { display: none !important; }

    /* Login Gate */
    .gate { min-height: 100vh; display: grid; place-items: center; padding: 20px; }
    .gate-card {
      width: 100%; max-width: 420px; padding: 36px 28px; border-radius: 24px;
      background: var(--surface); border: 1px solid var(--border-strong);
      box-shadow: 0 30px 80px rgba(0,0,0,0.55); text-align: center;
    }
    .crest {
      width: 54px; height: 54px; margin: 0 auto 16px; border-radius: 50%;
      display: grid; place-items: center; border: 1px solid var(--gold);
      background: var(--gold-soft); color: var(--gold);
    }
    .gate-title { font-family: var(--font-display); font-size: 34px; font-weight: 400; margin: 0 0 6px; }
    .gate-sub { color: var(--muted); font-size: 13.5px; margin: 0 0 22px; line-height: 1.5; }
    .field {
      width: 100%; padding: 11px 14px; border-radius: 12px;
      border: 1px solid var(--border-strong); background: var(--bg-elev);
      font-size: 13.5px; outline: none; transition: border-color .2s, box-shadow .2s;
    }
    .field:focus { border-color: var(--gold); box-shadow: 0 0 0 3px var(--gold-soft); }
    textarea.field { min-height: 78px; resize: vertical; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      padding: 9px 15px; border-radius: 10px; font-size: 12.5px; font-weight: 600;
      border: 1px solid var(--border-strong); background: var(--surface-2);
      transition: transform .18s, border-color .18s;
    }
    .btn:hover { border-color: var(--gold); transform: translateY(-1px); }
    .btn:disabled { opacity: .55; cursor: not-allowed; transform: none; }
    .btn-primary {
      background: linear-gradient(135deg, var(--gold), #b87c32);
      color: #10141c; border: 0; font-weight: 700;
    }
    .btn-full { width: 100%; height: 46px; font-size: 14px; border-radius: 12px; margin-top: 10px; }
    .btn-sm { padding: 6px 11px; font-size: 11.5px; border-radius: 8px; }
    .btn-danger { color: var(--dead); border-color: rgba(229,106,106,0.35); background: var(--dead-soft); }
    .btn-ok { color: var(--ok); border-color: rgba(67,181,137,0.35); background: var(--ok-soft); }
    .err { color: var(--dead); font-size: 12.5px; min-height: 18px; margin-top: 10px; }

    /* Top Bar */
    .topbar {
      position: sticky; top: 0; z-index: 40; display: flex; flex-wrap: wrap; gap: 10px;
      align-items: center; justify-content: space-between;
      padding: 13px clamp(14px, 3vw, 28px);
      background: rgba(11,14,20,0.92); backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-title { font-family: var(--font-display); font-size: 25px; line-height: 1; }
    .badge {
      font-family: var(--font-mono); font-size: 10px; text-transform: uppercase; letter-spacing: .12em;
      padding: 3px 8px; border-radius: 999px; background: var(--gold-soft); color: var(--gold);
      border: 1px solid rgba(217,164,91,0.35);
    }
    .badge-dead { background: var(--dead-soft); color: var(--dead); border-color: rgba(229,106,106,0.35); }
    .badge-ok { background: var(--ok-soft); color: var(--ok); border-color: rgba(67,181,137,0.35); }

    .wrap { max-width: 1120px; margin: 0 auto; padding: 22px clamp(14px, 3vw, 28px) 64px; }
    .tabs {
      display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px;
      padding: 6px; border-radius: 14px; background: var(--surface); border: 1px solid var(--border);
    }
    .tab {
      flex: 1; min-width: 130px; padding: 10px 14px; border-radius: 10px;
      font-size: 13px; font-weight: 600; color: var(--muted); text-align: center;
      transition: background .18s, color .18s;
    }
    .tab.active { background: var(--ink); color: var(--bg); }

    .card {
      padding: 18px; border-radius: 16px; background: var(--surface);
      border: 1px solid var(--border); margin-bottom: 12px;
    }
    .card-row {
      display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; justify-content: space-between;
    }
    .item-title { font-weight: 700; font-size: 15px; color: var(--ink); }
    .item-url {
      display: inline-block; font-family: var(--font-mono); font-size: 11.5px; color: var(--gold);
      word-break: break-all; margin: 3px 0 6px;
    }
    .item-desc { font-size: 12.8px; color: var(--muted); margin: 0 0 8px; line-height: 1.5; }
    .meta-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .actions { display: flex; flex-wrap: wrap; gap: 6px; }
    .form-grid { display: grid; gap: 12px; }
    .form-label { font-family: var(--font-mono); font-size: 10.5px; text-transform: uppercase; letter-spacing: .12em; color: var(--muted); display: block; margin-bottom: 5px; }
    .empty {
      padding: 48px 20px; text-align: center; border-radius: 18px;
      background: var(--surface); border: 1px dashed var(--border-strong); color: var(--muted);
    }
    .empty h3 { font-family: var(--font-display); font-size: 27px; font-weight: 400; color: var(--ink); margin: 0 0 6px; }
    .note-item { font-size: 12px; color: var(--ink-2); padding: 6px 10px; border-radius: 8px; background: var(--bg-elev); margin-top: 6px; border: 1px solid var(--border); }

    /* Modal Editor */
    .modal-bg {
      position: fixed; inset: 0; z-index: 80; background: rgba(6,8,12,0.72);
      display: grid; place-items: center; padding: 16px;
    }
    .modal {
      width: 100%; max-width: 520px; padding: 24px; border-radius: 22px;
      background: var(--surface); border: 1px solid var(--border-strong);
      box-shadow: 0 28px 80px rgba(0,0,0,0.6); max-height: 92vh; overflow-y: auto;
    }
    .modal h2 { font-family: var(--font-display); font-size: 28px; font-weight: 400; margin: 0 0 16px; }
    .toast {
      position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
      padding: 10px 18px; border-radius: 999px; background: var(--ink); color: var(--bg);
      font-size: 13px; font-weight: 600; box-shadow: 0 14px 36px rgba(0,0,0,0.5); z-index: 100;
    }
  </style>
</head>
<body>
  <section class="gate" id="loginGate">
    <div class="gate-card">
      <div class="crest">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
      </div>
      <h1 class="gate-title">Admin Vault</h1>
      <p class="gate-sub">Private link editor &amp; report queue for <strong>Explore The Free Internet</strong>.</p>
      ${configured ? `
        <form id="loginForm">
          <input class="field" id="tokenInput" type="password" placeholder="Enter ADMIN_TOKEN…" autocomplete="current-password" required />
          <button class="btn btn-primary btn-full" id="loginBtn" type="submit">Unlock Vault</button>
          <div class="err" id="loginErr"></div>
        </form>
      ` : `<div class="note-item">Set your secret first: <code>npx wrangler secret put ADMIN_TOKEN</code></div>`}
    </div>
  </section>

  <div id="dash" class="hidden">
    <header class="topbar">
      <div class="brand">
        <span class="brand-title">Admin Vault</span>
        <span class="badge">Private</span>
      </div>
      <div class="actions">
        <button class="btn btn-sm" id="refreshBtn" type="button">↻ Refresh</button>
        <button class="btn btn-sm btn-danger" id="logoutBtn" type="button">Lock</button>
      </div>
    </header>

    <main class="wrap">
      <div class="tabs">
        <button class="tab active" data-tab="reports" type="button">Reported (≥ ${reportThreshold})</button>
        <button class="tab" data-tab="search" type="button">Search &amp; Edit</button>
        <button class="tab" data-tab="add" type="button">+ Add Link</button>
        <button class="tab" data-tab="overrides" type="button">Saved Changes</button>
      </div>

      <!-- TAB 1: REPORTED LINKS (>= 5 ONLY) -->
      <section id="tab-reports"></section>

      <!-- TAB 2: SEARCH & EDIT ANY LINK -->
      <section id="tab-search" class="hidden">
        <div class="card">
          <label class="form-label" for="liveSearchInput">Search any link across all categories</label>
          <input class="field" id="liveSearchInput" type="text" placeholder="Type site name, domain, or URL (e.g. uBlock, reanime, github)…" />
          <div id="searchStatus" style="font-size:12px;color:var(--muted);margin-top:8px"></div>
        </div>
        <div id="searchResults"></div>
      </section>

      <!-- TAB 3: ADD NEW LINK -->
      <section id="tab-add" class="hidden">
        <form class="card form-grid" id="addLinkForm">
          <div>
            <label class="form-label">Category Slug</label>
            <select class="field" id="addCategory" required></select>
          </div>
          <div>
            <label class="form-label">Title</label>
            <input class="field" id="addTitle" type="text" placeholder="Example Site" required />
          </div>
          <div>
            <label class="form-label">URL</label>
            <input class="field" id="addUrl" type="url" placeholder="https://example.com" required />
          </div>
          <div>
            <label class="form-label">Description (optional)</label>
            <textarea class="field" id="addDesc" placeholder="Short description of this resource…"></textarea>
          </div>
          <button class="btn btn-primary" type="submit" style="height:44px">Add Link to Live Site</button>
        </form>
      </section>

      <!-- TAB 4: ACTIVE OVERRIDES / HIDDEN -->
      <section id="tab-overrides" class="hidden"></section>
    </main>
  </div>

  <!-- EDIT MODAL -->
  <div class="modal-bg hidden" id="editModalBg">
    <div class="modal">
      <h2>Edit / Replace Link</h2>
      <form class="form-grid" id="editForm">
        <input type="hidden" id="edOrigUrl" />
        <div>
          <label class="form-label">Category</label>
          <input class="field" id="edCategory" type="text" readonly />
        </div>
        <div>
          <label class="form-label">Title</label>
          <input class="field" id="edTitle" type="text" required />
        </div>
        <div>
          <label class="form-label">New URL (replace broken link here)</label>
          <input class="field" id="edUrl" type="url" required />
        </div>
        <div>
          <label class="form-label">Description</label>
          <textarea class="field" id="edDesc"></textarea>
        </div>
        <div class="actions" style="justify-content:flex-end;margin-top:6px">
          <button class="btn" id="edCancelBtn" type="button">Cancel</button>
          <button class="btn btn-danger" id="edHideBtn" type="button">Hide from Site</button>
          <button class="btn btn-primary" type="submit">Save Changes</button>
        </div>
      </form>
    </div>
  </div>

  <div id="toast" class="toast hidden"></div>

  <script>
    (function () {
      const PUBLIC_SITE = ${JSON.stringify(safeSite)};
      const CATS = [
        'beginners-guide','privacy','ai','video','anime','audio','gaming','reading',
        'downloading','torrenting','educational','mobile','linux-macos','non-english',
        'misc','system-tools','file-tools','internet-tools','social-media-tools',
        'text-tools','gaming-tools','image-tools','video-tools','developer-tools','storage','unsafe'
      ];
      let catalogIndex = null;

      function esc(s) {
        return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
      }
      function toast(msg) {
        const el = document.getElementById('toast');
        el.textContent = msg; el.classList.remove('hidden');
        clearTimeout(el._t); el._t = setTimeout(() => el.classList.add('hidden'), 2400);
      }
      async function api(path, opts = {}) {
        const r = await fetch(path, { credentials: 'include', ...opts });
        if (r.status === 401) { showGate(); throw new Error('Unauthorized'); }
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || 'Request failed');
        return j;
      }
      function showGate() {
        document.getElementById('loginGate').classList.remove('hidden');
        document.getElementById('dash').classList.add('hidden');
      }
      function showDash() {
        document.getElementById('loginGate').classList.add('hidden');
        document.getElementById('dash').classList.remove('hidden');
        const sel = document.getElementById('addCategory');
        if (!sel.options.length) {
          sel.innerHTML = CATS.map(c => '<option value="' + c + '">' + c.replace(/-/g, ' ') + '</option>').join('');
        }
      }

      function switchTab(name) {
        document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
        ['reports','search','add','overrides'].forEach(k => {
          document.getElementById('tab-' + k).classList.toggle('hidden', k !== name);
        });
        if (name === 'reports') loadReports();
        if (name === 'overrides') loadOverrides();
        if (name === 'search') ensureCatalog();
      }
      document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));

      async function loadReports() {
        const host = document.getElementById('tab-reports');
        host.innerHTML = '<div class="empty">Loading reported links…</div>';
        const data = await api('/api/admin/reports');
        const items = data.items || [];
        if (!items.length) {
          host.innerHTML = '<div class="empty"><h3>All clear</h3><p>Only links with at least ${reportThreshold} unique reports appear here.</p></div>';
          return;
        }
        host.innerHTML = items.map(it => {
          const notes = (it.notes || []).filter(Boolean).slice(0, 5);
          return '<div class="card">' +
            '<div class="card-row">' +
              '<div style="flex:1;min-width:220px">' +
                '<div class="meta-row" style="margin-bottom:6px">' +
                  '<span class="badge badge-dead">' + it.report_count + ' reports</span>' +
                  '<span class="badge">' + esc(it.category.replace(/-/g, ' ')) + '</span>' +
                  (it.reasons ? '<span class="badge">' + esc(it.reasons) + '</span>' : '') +
                '</div>' +
                '<div class="item-title">' + esc(it.title) + '</div>' +
                '<a class="item-url" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(it.url) + '</a>' +
                notes.map(n => '<div class="note-item">' + esc(n) + '</div>').join('') +
              '</div>' +
              '<div class="actions">' +
                '<button class="btn btn-sm btn-primary js-edit" data-item="' + esc(JSON.stringify({ orig_url: it.url, category: it.category, title: it.title, url: it.url, description: '' })) + '" type="button">Edit / Replace</button>' +
                '<button class="btn btn-sm btn-danger js-hide" data-url="' + esc(it.url) + '" data-cat="' + esc(it.category) + '" data-title="' + esc(it.title) + '" type="button">Hide</button>' +
                '<button class="btn btn-sm btn-ok js-dismiss" data-hash="' + esc(it.url_hash) + '" type="button">Dismiss</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');
        bindItemButtons(host);
      }

      async function loadOverrides() {
        const host = document.getElementById('tab-overrides');
        host.innerHTML = '<div class="empty">Loading manual changes…</div>';
        const data = await api('/api/admin/overrides');
        const items = data.items || [];
        if (!items.length) {
          host.innerHTML = '<div class="empty"><h3>No manual changes yet</h3><p>Use Search &amp; Edit or + Add Link to make live updates.</p></div>';
          return;
        }
        host.innerHTML = items.map(it =>
          '<div class="card">' +
            '<div class="card-row">' +
              '<div style="flex:1;min-width:220px">' +
                '<div class="meta-row" style="margin-bottom:6px">' +
                  '<span class="badge ' + (it.action === 'hide' ? 'badge-dead' : 'badge-ok') + '">' + esc(it.action.toUpperCase()) + '</span>' +
                  '<span class="badge">' + esc(it.category.replace(/-/g, ' ')) + '</span>' +
                '</div>' +
                '<div class="item-title">' + esc(it.title || it.orig_url) + '</div>' +
                '<div class="item-url">' + esc(it.url || it.orig_url) + '</div>' +
                (it.description ? '<div class="item-desc">' + esc(it.description) + '</div>' : '') +
              '</div>' +
              '<div class="actions">' +
                (it.action !== 'hide' ? '<button class="btn btn-sm js-edit" data-item="' + esc(JSON.stringify(it)) + '" type="button">Edit</button>' : '') +
                '<button class="btn btn-sm btn-danger js-restore" data-hash="' + esc(it.orig_hash) + '" type="button">Undo / Restore</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        ).join('');
        bindItemButtons(host);
      }

      async function ensureCatalog() {
        const st = document.getElementById('searchStatus');
        if (catalogIndex) { st.textContent = 'Ready to search live catalog.'; return; }
        st.textContent = 'Loading live catalog index…';
        try {
          const src = (PUBLIC_SITE || '') + '/data/search-index.js';
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src + '?t=' + Date.now();
            s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
          });
          catalogIndex = window.__ETFI_SEARCH_INDEX || [];
          st.textContent = 'Catalog loaded. Type to search any link.';
        } catch {
          st.textContent = 'Could not load remote catalog index automatically.';
        }
      }

      function runCatalogSearch() {
        const q = document.getElementById('liveSearchInput').value.trim().toLowerCase();
        const host = document.getElementById('searchResults');
        if (!q || !catalogIndex) { host.innerHTML = ''; return; }
        const matches = [];
        for (let i = 0; i < catalogIndex.length; i++) {
          const r = catalogIndex[i]; // [catSlug, secId, secTitle, title, url, desc, flags, domain]
          if ((r[3] + ' ' + r[4] + ' ' + r[7] + ' ' + r[0]).toLowerCase().includes(q)) {
            matches.push(r);
            if (matches.length >= 60) break;
          }
        }
        if (!matches.length) {
          host.innerHTML = '<div class="empty"><p>No matching links found.</p></div>';
          return;
        }
        host.innerHTML = matches.map(r =>
          '<div class="card">' +
            '<div class="card-row">' +
              '<div style="flex:1;min-width:220px">' +
                '<div class="meta-row" style="margin-bottom:5px"><span class="badge">' + esc(r[0].replace(/-/g, ' ')) + '</span></div>' +
                '<div class="item-title">' + esc(r[3]) + '</div>' +
                '<a class="item-url" href="' + esc(r[4]) + '" target="_blank" rel="noopener noreferrer">' + esc(r[4]) + '</a>' +
                (r[5] ? '<div class="item-desc">' + esc(r[5]) + '</div>' : '') +
              '</div>' +
              '<div class="actions">' +
                '<button class="btn btn-sm btn-primary js-edit" data-item="' + esc(JSON.stringify({ orig_url: r[4], category: r[0], title: r[3], url: r[4], description: r[5] })) + '" type="button">Edit</button>' +
                '<button class="btn btn-sm btn-danger js-hide" data-url="' + esc(r[4]) + '" data-cat="' + esc(r[0]) + '" data-title="' + esc(r[3]) + '" type="button">Hide</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        ).join('');
        bindItemButtons(host);
      }
      let sDeb;
      document.getElementById('liveSearchInput').addEventListener('input', () => {
        clearTimeout(sDeb); sDeb = setTimeout(runCatalogSearch, 140);
      });

      function bindItemButtons(scope) {
        scope.querySelectorAll('.js-edit').forEach(btn => {
          btn.addEventListener('click', () => {
            const it = JSON.parse(btn.dataset.item);
            document.getElementById('edOrigUrl').value = it.orig_url || it.url;
            document.getElementById('edCategory').value = it.category || '';
            document.getElementById('edTitle').value = it.title || '';
            document.getElementById('edUrl').value = it.url || '';
            document.getElementById('edDesc').value = it.description || '';
            document.getElementById('editModalBg').classList.remove('hidden');
          });
        });
        scope.querySelectorAll('.js-hide').forEach(btn => {
          btn.addEventListener('click', async () => {
            if (!confirm('Hide this link from the live website?')) return;
            await api('/api/admin/override', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ action: 'hide', orig_url: btn.dataset.url, category: btn.dataset.cat, title: btn.dataset.title, url: btn.dataset.url }),
            });
            toast('Link hidden from live site');
            loadReports(); loadOverrides();
          });
        });
        scope.querySelectorAll('.js-dismiss').forEach(btn => {
          btn.addEventListener('click', async () => {
            await api('/api/admin/reports?url_hash=' + encodeURIComponent(btn.dataset.hash), { method: 'DELETE' });
            toast('Reports dismissed');
            loadReports();
          });
        });
        scope.querySelectorAll('.js-restore').forEach(btn => {
          btn.addEventListener('click', async () => {
            await api('/api/admin/override?orig_hash=' + encodeURIComponent(btn.dataset.hash), { method: 'DELETE' });
            toast('Restored original entry');
            loadOverrides();
          });
        });
      }

      document.getElementById('edCancelBtn').addEventListener('click', () => document.getElementById('editModalBg').classList.add('hidden'));
      document.getElementById('edHideBtn').addEventListener('click', async () => {
        const orig_url = document.getElementById('edOrigUrl').value;
        const category = document.getElementById('edCategory').value;
        const title = document.getElementById('edTitle').value;
        await api('/api/admin/override', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'hide', orig_url, category, title, url: orig_url }),
        });
        document.getElementById('editModalBg').classList.add('hidden');
        toast('Link hidden from live site');
        loadReports(); loadOverrides();
      });
      document.getElementById('editForm').addEventListener('submit', async e => {
        e.preventDefault();
        await api('/api/admin/override', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'edit',
            orig_url: document.getElementById('edOrigUrl').value,
            category: document.getElementById('edCategory').value,
            title: document.getElementById('edTitle').value.trim(),
            url: document.getElementById('edUrl').value.trim(),
            description: document.getElementById('edDesc').value.trim(),
          }),
        });
        document.getElementById('editModalBg').classList.add('hidden');
        toast('Updated live on website!');
        loadReports(); loadOverrides();
      });
      document.getElementById('addLinkForm').addEventListener('submit', async e => {
        e.preventDefault();
        const url = document.getElementById('addUrl').value.trim();
        await api('/api/admin/override', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'add',
            orig_url: url,
            category: document.getElementById('addCategory').value,
            title: document.getElementById('addTitle').value.trim(),
            url,
            description: document.getElementById('addDesc').value.trim(),
          }),
        });
        e.target.reset();
        toast('Added link to live site!');
      });

      document.getElementById('refreshBtn').addEventListener('click', () => { loadReports(); loadOverrides(); toast('Refreshed'); });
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
          err.textContent = ''; btn.disabled = true; btn.textContent = 'Verifying…';
          try {
            const res = await fetch('/api/admin/login', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              credentials: 'include', body: JSON.stringify({ token: document.getElementById('tokenInput').value.trim() }),
            });
            if (!res.ok) throw new Error('Invalid ADMIN_TOKEN');
            document.getElementById('tokenInput').value = '';
            showDash(); loadReports();
          } catch (ex) { err.textContent = ex.message; }
          finally { btn.disabled = false; btn.textContent = 'Unlock Vault'; }
        });
      }

      fetch('/api/admin/reports', { credentials: 'include' }).then(r => {
        if (r.ok) { showDash(); loadReports(); }
      }).catch(() => {});
    })();
  </script>
</body>
</html>`;
}
