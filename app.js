/* ============================================================================
   EXPLORE THE FREE INTERNET — Application Engine
   Pure Vanilla JS · Zero Dependencies · file:// & HTTP Compatible
   ============================================================================ */
(function () {
  'use strict';

  const MANIFEST = window.__ETFI_MANIFEST;
  const CATEGORIES = MANIFEST.categories;
  const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.slug, c]));
  const GROUP_ORDER = [
    'Essentials',
    'Media & Entertainment',
    'Knowledge & Platforms',
    'Tools & Utilities',
    'Safety Reference',
  ];

  /* --------------------------------------------------------------------------
     SVG ICONS
     -------------------------------------------------------------------------- */
  const ICONS = {
    compass: '<circle cx="12" cy="12" r="9.5"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    sparkles: '<path d="M12 3l1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3L12 3z"/>',
    film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 12h18M3 16h4M17 8h4M17 16h4"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    gamepad: '<line x1="6" x2="10" y1="12" y2="12"/><line x1="8" x2="8" y1="10" y2="14"/><circle cx="15" cy="13" r="1"/><circle cx="18" cy="11" r="1"/><rect width="20" height="12" x="2" y="6" rx="3"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" x2="15.4" y1="13.5" y2="17.5"/><line x1="15.4" x2="8.6" y1="6.5" y2="10.5"/>',
    graduation: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    smartphone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" x2="12.01" y1="20" y2="20"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" x2="15" y1="20" y2="20"/><line x1="12" x2="12" y1="4" y2="20"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    video: '<polygon points="23 7 16 12 23 17 23 7"/><rect width="15" height="14" x="1" y="5" rx="2"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    arrowUpRight: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/>',
  };

  // Crisp official SVG brand icons for community & repository links
  const SOCIAL_META = {
    github: {
      label: 'GitHub',
      color: '#6e7681',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>',
    },
    discord: {
      label: 'Discord',
      color: '#5865F2',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.32 4.37A19.8 19.8 0 0 0 15.43 2.86a.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.26a18.27 18.27 0 0 0-5.48 0c-.16-.4-.41-.88-.62-1.26a.08.08 0 0 0-.08-.04c-1.7.29-3.33.8-4.88 1.51a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.89.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.25.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .09.03 19.83 19.83 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z"/></svg>',
    },
    telegram: {
      label: 'Telegram',
      color: '#26A5E4',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.93 4.02a1.2 1.2 0 0 0-1.27-.18L2.86 11.1c-.87.35-.83 1.6.07 1.88l4.53 1.42 1.75 5.4c.23.7 1.1.9 1.61.37l2.53-2.64 4.78 3.51c.66.49 1.61.13 1.78-.68l2.9-14.95a1.2 1.2 0 0 0-.88-1.39zm-4.18 4.44-7.24 6.6-.29 3.09-1.4-4.3 8.93-5.39z"/></svg>',
    },
    reddit: {
      label: 'Reddit',
      color: '#FF4500',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12.1a2.2 2.2 0 0 0-3.7-1.6 10.6 10.6 0 0 0-5.7-1.8l1-4.6 3.2.7a1.6 1.6 0 1 0 .2-1l-3.6-.8a.6.6 0 0 0-.7.4l-1.1 5.2a10.7 10.7 0 0 0-5.8 1.8A2.2 2.2 0 1 0 3.3 14c0 .3 0 .5.1.8a5.8 5.8 0 0 0 0 .8c0 3.4 3.9 6.2 8.7 6.2s8.7-2.8 8.7-6.2a5.8 5.8 0 0 0 0-.8c.1-.3.2-.5.2-.7zm-13.5 1.4a1.4 1.4 0 1 1 2.8 0 1.4 1.4 0 0 1-2.8 0zm7.6 3.8a4.7 4.7 0 0 1-8.2 0 .5.5 0 0 1 .7-.6 3.8 3.8 0 0 0 6.8 0 .5.5 0 0 1 .7.6zm-.6-2.4a1.4 1.4 0 1 1 0-2.8 1.4 1.4 0 0 1 0 2.8z"/></svg>',
    },
    x: {
      label: 'X',
      color: '#6e7681',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z"/></svg>',
    },
    gitlab: {
      label: 'GitLab',
      color: '#FC6D26',
      svg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m22.65 14.39-1.4-4.3a.8.8 0 0 0-.08-.19L18.7 2.25a.65.65 0 0 0-1.24 0l-2.46 7.57H9L6.54 2.25a.65.65 0 0 0-1.24 0L2.83 9.9a.8.8 0 0 0-.08.19l-1.4 4.3a1.2 1.2 0 0 0 .44 1.34l9.65 7a.9.9 0 0 0 1.12 0l9.65-7a1.2 1.2 0 0 0 .44-1.34z"/></svg>',
    },
    code: {
      label: 'Source',
      color: '#2185D0',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    },
    chat: {
      label: 'Chat',
      color: '#1e7e5c',
      svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    },
  };

  function inferSocialType(ex) {
    if (!ex) return '';
    if (ex.i && SOCIAL_META[ex.i]) return ex.i;
    const u = String(ex.u || '').toLowerCase();
    const l = String(ex.l || '').toLowerCase();
    if (/^https?:\/\/(?:www\.)?(?:discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\//.test(u)) {
      if (!l || /discord|server|invite|community|chat/.test(l)) return 'discord';
    }
    if (/^https?:\/\/(?:www\.|old\.)?reddit\.com\/r\//.test(u)) {
      if (!l || /reddit|subreddit|^r\//.test(l)) return 'reddit';
    }
    if (/^https?:\/\/(?:www\.)?(?:t\.me|telegram\.me)\//.test(u)) {
      if (!l || /telegram|channel|group|tg/.test(l)) return 'telegram';
    }
    if (/^https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\//.test(u)) {
      if (!l || /^x$|^twitter$/.test(l)) return 'x';
    }
    if (/^https?:\/\/(?:www\.)?github\.com\//.test(u)) {
      if (/^github$|^repo$|^source$|^git$/.test(l)) return 'github';
    }
    if (/^https?:\/\/(?:www\.)?gitlab\.com\//.test(u)) {
      if (/^gitlab$|^repo$|^source$/.test(l)) return 'gitlab';
    }
    if (/^https?:\/\/(?:www\.)?codeberg\.org\//.test(u)) {
      if (/^codeberg$|^source$|^git$/.test(l)) return 'code';
    }
    return '';
  }

  function isSocialLink(ex) {
    return Boolean(inferSocialType(ex));
  }

  function findFullItem(catSlug, url) {
    const cat = window.__ETFI_CACHE[catSlug];
    if (!cat || !url) return null;
    function walk(items) {
      for (const it of items || []) {
        if (it.u === url) return it;
        if (it.sub) {
          const hit = walk(it.sub);
          if (hit) return hit;
        }
      }
      return null;
    }
    for (const s of cat.sections || []) {
      const h1 = walk(s.items);
      if (h1) return h1;
      for (const ss of s.subs || []) {
        const h2 = walk(ss.items);
        if (h2) return h2;
      }
    }
    return null;
  }

  function icon(name, size = 18, extraAttrs = '') {
    const body = ICONS[name] || ICONS.globe;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extraAttrs}>${body}</svg>`;
  }

  /* --------------------------------------------------------------------------
     STATE & BOOKMARKS
     -------------------------------------------------------------------------- */
  const BOOKMARKS_KEY = 'etfi-bookmarks-v1';
  let state = {
    view: 'home',
    catSlug: null,
    anchor: null,
    homeGroup: 'All',
    catFilter: 'all',
    catSort: 'default',
    catQuery: '',
    layout: localStorage.getItem('etfi-layout') || 'grid',
    dirCat: 'all',
    dirQuery: '',
    dirLimit: 90,
    topCat: 'all',
    topQuery: '',
    topLimit: 90,
    searchOpen: false,
    searchFilter: 'all',
    searchSelected: 0,
    searchMatches: [],
    loadingIndex: false,
    bookmarks: loadBookmarks(),
  };

  function loadBookmarks() {
    try {
      const raw = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch { return []; }
  }
  function saveBookmarks() {
    try { localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(state.bookmarks)); } catch {}
    updateBookmarkBadge();
  }
  function isBookmarked(url) {
    return state.bookmarks.some(b => b.u === url);
  }
  function toggleBookmark(entry) {
    if (!entry || !entry.u) return false;
    const idx = state.bookmarks.findIndex(b => b.u === entry.u);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
      saveBookmarks();
      showToast('Removed from bookmarks');
      return false;
    } else {
      state.bookmarks.unshift({
        t: entry.t || 'Saved Link',
        u: entry.u,
        d: entry.d || '',
        dom: entry.dom || extractDomain(entry.u),
        c: entry.c || '',
        s: entry.s ? 1 : 0,
        at: Date.now(),
      });
      saveBookmarks();
      showToast('Saved to bookmarks ★');
      return true;
    }
  }
  function updateBookmarkBadge() {
    const el = document.getElementById('navBookmarkCount');
    if (el) el.textContent = state.bookmarks.length;
    const mel = document.getElementById('mbnBookmarkCount');
    if (mel) mel.textContent = state.bookmarks.length;
  }

  // Classic jewel-tone palette giving each card lively individuality
  const CARD_TINTS = [
    '#b36624', // Burnished Bronze
    '#1e7e5c', // Library Emerald
    '#2e6da4', // Royal Sapphire
    '#9c4a6e', // Vintage Plum
    '#b54d3e', // Terracotta
    '#5e548e', // Midnight Iris
    '#256d85', // Deep Teal
    '#a97723', // Antique Gold
    '#7c5cbf', // Amethyst
    '#2d7d6f', // Verdigris
    '#a33b46', // Garnet
    '#3c5e91', // Slate Cobalt
  ];
  function pickCardTint(str, fallback) {
    if (!str) return fallback || CARD_TINTS[0];
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h) + str.charCodeAt(i);
      h |= 0;
    }
    return CARD_TINTS[Math.abs(h) % CARD_TINTS.length];
  }

  /* --------------------------------------------------------------------------
     HELPERS
     -------------------------------------------------------------------------- */
  const appRoot = document.getElementById('appRoot');
  const scriptPromises = Object.create(null);

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }
  function formatNum(n) {
    return Number(n || 0).toLocaleString('en-US');
  }
  function extractDomain(url) {
    if (!url || url.startsWith('#/')) return '';
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
  }
  function highlight(text, query) {
    const safe = esc(text);
    if (!query) return safe;
    const terms = query.trim().split(/\s+/).filter(Boolean).slice(0, 4);
    if (!terms.length) return safe;
    const re = new RegExp('(' + terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  }
  function loadScriptOnce(src) {
    if (scriptPromises[src]) return scriptPromises[src];
    scriptPromises[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
    return scriptPromises[src];
  }
  async function loadCategory(slug) {
    if (window.__ETFI_CACHE[slug]) return window.__ETFI_CACHE[slug];
    await loadScriptOnce(`data/categories/${slug}.js`);
    return window.__ETFI_CACHE[slug];
  }
  async function ensureSearchIndex() {
    if (window.__ETFI_SEARCH_INDEX) return window.__ETFI_SEARCH_INDEX;
    state.loadingIndex = true;
    await loadScriptOnce('data/search-index.js');
    state.loadingIndex = false;
    return window.__ETFI_SEARCH_INDEX || [];
  }

  function showToast(msg) {
    const box = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function copyToClipboard(text, btn) {
    const done = () => {
      if (btn) {
        btn.classList.add('copied');
        btn.innerHTML = icon('check', 14);
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.innerHTML = icon('copy', 14);
        }, 1400);
      }
      showToast('Link copied to clipboard');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(done);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      ta.remove();
      done();
    }
  }

  /* --------------------------------------------------------------------------
     THEME TOGGLE WITH CIRCULAR VIEW TRANSITION WAVE
     -------------------------------------------------------------------------- */
  const themeToggle = document.getElementById('themeToggle');
  function setTheme(next, ev) {
    const apply = () => {
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('etfi-theme', next);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', next === 'dark' ? '#0b0e14' : '#f6f2ea');
    };

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduceMotion || !ev) {
      apply();
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = ev.clientX || rect.left + rect.width / 2;
    const y = ev.clientY || rect.top + rect.height / 2;
    const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    const transition = document.startViewTransition(apply);
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
        { duration: 680, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }
  function toggleTheme(ev) {
    const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    setTheme(cur === 'dark' ? 'light' : 'dark', ev);
  }
  themeToggle.addEventListener('click', toggleTheme);

  /* --------------------------------------------------------------------------
     AMBIENT CONSTELLATION / MERIDIAN CANVAS BACKGROUND
     -------------------------------------------------------------------------- */
  (function initCanvas() {
    const canvas = document.getElementById('atlas-canvas');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pointer = { x: 0.5, y: 0.4, tx: 0.5, ty: 0.4 };
    let pts = [];

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(68, Math.max(26, Math.floor((w * h) / 24000)));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.24,
        r: Math.random() * 1.8 + 0.7,
        alpha: Math.random() * 0.55 + 0.2,
      }));
    }
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', e => {
      pointer.tx = e.clientX / Math.max(1, w);
      pointer.ty = e.clientY / Math.max(1, h);
      // Subtly aim the hero astrolabe needle if present
      const needle = document.getElementById('astroNeedle');
      if (needle) {
        const rect = needle.ownerSVGElement.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const deg = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI) + 90;
        needle.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      }
    }, { passive: true });

    resize();
    let t = 0;
    function frame() {
      if (window.__ETFI_PAUSE_CANVAS) {
        requestAnimationFrame(frame);
        return;
      }
      t += 0.004;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.clearRect(0, 0, w, h);

      // Delicate rotating cartographic meridian rings
      const ox = w * (0.5 + (pointer.x - 0.5) * 0.04);
      const oy = h * (0.36 + (pointer.y - 0.5) * 0.04);
      ctx.save();
      ctx.strokeStyle = dark ? 'rgba(217, 164, 91, 0.055)' : 'rgba(179, 102, 36, 0.065)';
      ctx.lineWidth = 1;
      [260, 420, 620].forEach((rad, i) => {
        ctx.beginPath();
        ctx.ellipse(ox, oy, rad, rad * (0.72 + Math.sin(t + i) * 0.06), t * (i % 2 === 0 ? 0.4 : -0.3), 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();

      // Update & draw particles + constellation links
      const pxShift = (pointer.x - 0.5) * 28;
      const pyShift = (pointer.y - 0.5) * 22;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        const sx = p.x + pxShift * (p.r / 2.2);
        const sy = p.y + pyShift * (p.r / 2.2);

        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const qx = q.x + pxShift * (q.r / 2.2);
          const qy = q.y + pyShift * (q.r / 2.2);
          const dist = Math.hypot(sx - qx, sy - qy);
          if (dist < 138) {
            const a = (1 - dist / 138) * (dark ? 0.14 : 0.09);
            ctx.strokeStyle = dark ? `rgba(217, 164, 91, ${a})` : `rgba(140, 96, 48, ${a})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(qx, qy);
            ctx.stroke();
          }
        }

        ctx.fillStyle = dark
          ? `rgba(235, 192, 125, ${p.alpha * 0.7})`
          : `rgba(179, 102, 36, ${p.alpha * 0.45})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* --------------------------------------------------------------------------
     SCROLL PROGRESS, HEADER ELEVATION & BACK TO TOP
     -------------------------------------------------------------------------- */
  const ribbon = document.getElementById('scrollRibbon');
  const header = document.getElementById('siteHeader');
  const backToTop = document.getElementById('backToTop');
  const progressRing = document.getElementById('progressRing');
  const RING_CIRC = 131.95;

  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, sy / max);
    ribbon.style.width = (pct * 100).toFixed(2) + '%';
    header.classList.toggle('scrolled', sy > 12);
    backToTop.classList.toggle('show', sy > 420);
    if (progressRing) {
      progressRing.style.strokeDashoffset = (RING_CIRC * (1 - pct)).toFixed(2);
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* --------------------------------------------------------------------------
     INTERSECTION REVEAL & 3D CARD TILT
     -------------------------------------------------------------------------- */
  let revealObserver;
  function initReveals() {
    if (revealObserver) revealObserver.disconnect();
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('in'));
      return;
    }
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });
    els.forEach(el => revealObserver.observe(el));
  }

  function bindTiltCards() {
    if (window.matchMedia('(hover: none)').matches) return;
    document.querySelectorAll('.atlas-card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const rx = (0.5 - y) * 7.5;
        const ry = (x - 0.5) * 9;
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  function animateCounters() {
    document.querySelectorAll('[data-count]').forEach(el => {
      const target = Number(el.getAttribute('data-count')) || 0;
      const start = performance.now();
      const dur = 1150;
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = formatNum(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* --------------------------------------------------------------------------
     MOBILE SIDEBAR DRAWER
     -------------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const sidebarBackdrop = document.getElementById('sidebarBackdrop');
  function closeDrawer() {
    const sb = document.querySelector('.sidebar');
    if (sb) sb.classList.remove('open');
    sidebarBackdrop.classList.remove('open');
  }
  mobileMenuBtn.addEventListener('click', () => {
    const sb = document.querySelector('.sidebar');
    if (!sb) {
      location.hash = '#/cat/privacy';
      return;
    }
    sb.classList.toggle('open');
    sidebarBackdrop.classList.toggle('open');
  });
  sidebarBackdrop.addEventListener('click', closeDrawer);

  /* --------------------------------------------------------------------------
     NAV ACTIVE STATE
     -------------------------------------------------------------------------- */
  function syncNav() {
    document.querySelectorAll('.nav-pill').forEach(a => {
      const k = a.getAttribute('data-nav');
      const active =
        (k === 'home' && state.view === 'home') ||
        (k === 'top-picks' && state.view === 'top-picks') ||
        (k === 'bookmarks' && state.view === 'bookmarks') ||
        (k === 'guide' && state.view === 'cat' && state.catSlug === 'beginners-guide');
      a.classList.toggle('active', active);
    });
    document.querySelectorAll('.mbn-item[data-mbn]').forEach(a => {
      const k = a.getAttribute('data-mbn');
      const active =
        (k === 'home' && state.view === 'home') ||
        (k === 'top-picks' && state.view === 'top-picks') ||
        (k === 'bookmarks' && state.view === 'bookmarks') ||
        (k === 'guide' && state.view === 'cat' && state.catSlug === 'beginners-guide');
      a.classList.toggle('active', active);
    });
  }

  /* --------------------------------------------------------------------------
     OPTIONAL LIVE LINK STATUS INTEGRATION (Cloudflare D1 Worker)
     -------------------------------------------------------------------------- */
  const statusCache = Object.create(null);
  const statusInflight = Object.create(null);

  function getStatusMeta(url, catSlug) {
    if (!url || !catSlug) return null;
    const catMap = statusCache[catSlug];
    if (!catMap || !catMap[url]) return null;
    const [st, code, latency, checkedAt] = catMap[url];
    if (!st || st === 'unchecked') return null;
    return { st, code, latency, checkedAt };
  }

  function renderStatusBadge(meta) {
    if (!meta) return '';
    const labels = {
      online: meta.latency ? `Online · ${meta.latency}ms` : 'Online',
      blocked: meta.code ? `Protected (${meta.code})` : 'Protected',
      dead: meta.code ? `Offline (${meta.code})` : 'Offline',
      tor: 'Tor (.onion)',
    };
    const lbl = labels[meta.st] || meta.st;
    return `<span class="badge badge-status ${esc(meta.st)}" title="Checked via Cloudflare D1"><span class="status-dot"></span>${esc(lbl)}</span>`;
  }

  async function fetchCategoryStatus(catSlug) {
    const api = (window.__ETFI_STATUS_API || '').trim().replace(/\/+$/, '');
    if (!api || !catSlug) return null;
    if (statusCache[catSlug]) return statusCache[catSlug];
    if (statusInflight[catSlug]) return statusInflight[catSlug];

    statusInflight[catSlug] = fetch(`${api}/api/status?cat=${encodeURIComponent(catSlug)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(payload => {
        if (payload && payload.map) {
          statusCache[catSlug] = payload.map;
          return payload.map;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => { delete statusInflight[catSlug]; });
    return statusInflight[catSlug];
  }

  function hydrateLiveStatusBadges(catSlug, rootEl) {
    if (!window.__ETFI_STATUS_API || !catSlug || !rootEl) return;
    fetchCategoryStatus(catSlug).then(map => {
      if (!map || state.catSlug !== catSlug) return;
      rootEl.querySelectorAll('.res-card[data-url]').forEach(card => {
        const u = card.getAttribute('data-url');
        const meta = getStatusMeta(u, catSlug);
        if (!meta) return;
        let badgesRow = card.querySelector('.res-badges');
        if (!badgesRow) {
          badgesRow = document.createElement('div');
          badgesRow.className = 'res-badges';
          const head = card.querySelector('.res-head');
          if (head) head.insertAdjacentElement('afterend', badgesRow);
        }
        const existing = badgesRow.querySelector('.badge-status');
        if (existing) existing.remove();
        badgesRow.insertAdjacentHTML('beforeend', renderStatusBadge(meta));
      });
    });
  }

  /* --------------------------------------------------------------------------
     SMART TITLE & DESCRIPTION FORMATTER (eliminates slash clutter & duplicates)
     -------------------------------------------------------------------------- */
  function normToken(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function splitSlashRespectingUrls(text) {
    if (!text || !text.includes(' / ')) return [text].filter(Boolean);
    return text.split(/\s+\/\s+/).map(p => p.trim()).filter(Boolean);
  }

  function parseCardContent(rawTitle, rawDesc, extraLinks) {
    let title = (rawTitle || '').trim();
    let desc = (rawDesc || '').trim();
    let kicker = '';
    let titleAlts = [];

    // 1. Extract "Category: Item A / Item B / Item C" into clean kicker + main title + chips
    const colonMatch = title.match(/^([A-Za-z0-9 &+\-]{2,28}):\s+(.+)$/);
    if (colonMatch) {
      kicker = colonMatch[1].trim();
      title = colonMatch[2].trim();
    }

    // 2. Split slash-clustered titles into clean headline + rounded chips
    const tParts = splitSlashRespectingUrls(title);
    if (tParts.length > 1) {
      title = tParts[0];
      titleAlts = tParts.slice(1);
    }

    // 3. Remove redundant/duplicate subtext (e.g. "Torrenting: Nyaa / Hayase" under "Torrenting: Nyaa / Hayase / Extensions")
    const fullTitleNorm = normToken(rawTitle);
    const descNorm = normToken(desc);
    const extraLabelSet = new Set((extraLinks || []).map(x => normToken(x.l)).filter(Boolean));

    let summary = '';
    let descTags = [];

    if (desc && descNorm) {
      const titleTokens = new Set(fullTitleNorm.split(' ').filter(w => w.length > 1));
      const descTokens = descNorm.split(' ').filter(w => w.length > 1);
      const isSubset = descTokens.length > 0 && descTokens.every(w => titleTokens.has(w));
      const isExactOrPrefix =
        descNorm === fullTitleNorm ||
        fullTitleNorm.startsWith(descNorm) ||
        descNorm === normToken(title);

      if (!isSubset && !isExactOrPrefix) {
        // Split off "Main Summary — Tag1 / Tag2 / Tag3"
        const dashSplit = desc.split(/\s+[—–]\s+/);
        if (dashSplit.length >= 2) {
          summary = dashSplit[0].trim();
          const tail = dashSplit.slice(1).join(' / ');
          descTags = splitSlashRespectingUrls(tail);
        } else if (desc.includes(' / ')) {
          const parts = splitSlashRespectingUrls(desc);
          // If first part is a descriptive phrase (>= 2 words and no colon), keep as summary and rest as chips
          if (parts.length > 1 && parts[0].split(/\s+/).length >= 3 && !parts[0].includes(':')) {
            summary = parts[0];
            descTags = parts.slice(1);
          } else {
            descTags = parts;
          }
        } else {
          summary = desc;
        }

        // Deduplicate descTags against title, titleAlts, kicker & extra pill labels
        const seenNorm = new Set([
          normToken(title),
          normToken(kicker),
          ...titleAlts.map(normToken),
        ].filter(Boolean));

        descTags = descTags.filter(tag => {
          const nt = normToken(tag);
          if (!nt || seenNorm.has(nt)) return false;
          // Also drop single-word tags already covered by extra link pills
          if (extraLabelSet.has(nt)) return false;
          seenNorm.add(nt);
          return true;
        });

        // If summary itself just repeats the title/kicker words, clear it too
        const sumNorm = normToken(summary);
        if (sumNorm) {
          const sumTokens = sumNorm.split(' ').filter(w => w.length > 1);
          if (sumNorm === normToken(title) || (sumTokens.length > 0 && sumTokens.every(w => titleTokens.has(w)))) {
            summary = '';
          }
        }
      }
    }

    // Deduplicate titleAlts cleanly
    const seenAlt = new Set([normToken(title)].filter(Boolean));
    titleAlts = titleAlts.filter(a => {
      const na = normToken(a);
      if (!na || seenAlt.has(na)) return false;
      seenAlt.add(na);
      return true;
    });

    return { kicker, title, titleAlts, summary, descTags };
  }

  /* --------------------------------------------------------------------------
     RENDER: RICH INTERACTIVE RESOURCE CARD
     (Click anywhere on card → Floating Link Preview Window)
     -------------------------------------------------------------------------- */
  function renderResourceCard(item, catAccent, catSlug, compact = false) {
    const isExt = item.u && !item.int && item.u.startsWith('http');
    const url = item.u || '';
    const dom = item.dom || (isExt ? extractDomain(url) : '');
    const parsed = parseCardContent(item.t, item.d, item.x);
    const letter = (parsed.title || item.t || '?').replace(/[^a-zA-Z0-9]/g, '').charAt(0).toUpperCase() || '·';
    const bmk = isBookmarked(url);
    const tint = pickCardTint(dom || parsed.title || item.t, catAccent);

    const badges = [];
    if (item.s) badges.push('<span class="badge badge-star">★ Top Pick</span>');
    if (item.idx) badges.push('<span class="badge badge-index">Index</span>');
    if (item.n) badges.push('<span class="badge badge-new">✦ New</span>');
    if (item.xr || item.int) badges.push('<span class="badge badge-ref">Guide Link</span>');
    if (item.p && item.p.length) {
      item.p.slice(0, 3).forEach(pl => badges.push(`<span class="badge badge-plat">${esc(pl)}</span>`));
    }
    const liveStatus = getStatusMeta(url, catSlug);
    if (liveStatus) badges.push(renderStatusBadge(liveStatus));

    // Render slash-separated title items as sleek rounded chips (no ugly raw slashes!)
    const altChipsHtml = (!compact && parsed.titleAlts.length)
      ? `<div class="res-alt-list">${parsed.titleAlts.slice(0, 5).map(a => `<span class="alt-chip">${esc(a)}</span>`).join('')}${parsed.titleAlts.length > 5 ? `<span class="meta-tag-chip">+${parsed.titleAlts.length - 5} more</span>` : ''}</div>`
      : '';

    // Render slash-separated description tags as refined micro-chips
    const descTagsHtml = (!compact && parsed.descTags.length)
      ? `<div class="res-meta-chips">${parsed.descTags.slice(0, 5).map(tg => `<span class="meta-tag-chip">${esc(tg)}</span>`).join('')}${parsed.descTags.length > 5 ? `<span class="meta-tag-chip">+${parsed.descTags.length - 5}</span>` : ''}</div>`
      : '';

    // Separate official community/repo icon links from related site/mirror pills
    const allExtras = item.x || [];
    const socialLinks = allExtras.filter(isSocialLink);
    const otherExtras = allExtras.filter(ex => !isSocialLink(ex));

    // Render branded community/repo icon buttons (GitHub, Discord, Telegram, Reddit, X, GitLab, Source)
    const socialRowHtml = (!compact && socialLinks.length)
      ? `<div class="res-social-row">${socialLinks.map(ex => {
          const stype = inferSocialType(ex);
          const sm = SOCIAL_META[stype];
          const exDom = extractDomain(ex.u);
          const lbl = ex.l && ex.l.trim() && ex.l.trim().toLowerCase() !== stype ? `${sm.label} (${ex.l})` : sm.label;
          const sPayload = esc(JSON.stringify({
            t: `${parsed.title} — ${lbl}`,
            u: ex.u,
            d: `Official ${sm.label} link for ${parsed.title}${parsed.summary ? ' · ' + parsed.summary : ''}`,
            dom: exDom,
            c: catSlug || '',
            s: 0,
            int: 0,
            p: [],
            x: [],
            sub: [],
            tint: sm.color,
          }));
          return `<button class="soc-btn soc-${esc(stype)} js-extra-preview" type="button" data-preview='${sPayload}' title="${esc(lbl)} · ${esc(exDom)}" aria-label="${esc(parsed.title)} on ${esc(lbl)}">${sm.svg}</button>`;
        }).join('')}</div>`
      : '';

    const extras = otherExtras.slice(0, compact ? 3 : 5).map(ex => {
      const exExt = ex.u && !ex.int && ex.u.startsWith('http');
      const exDom = exExt ? extractDomain(ex.u) : '';
      const exPayload = esc(JSON.stringify({
        t: `${ex.l}`,
        u: ex.u,
        d: `Related to ${parsed.title}${parsed.summary ? ' — ' + parsed.summary : ''}`,
        dom: exDom,
        c: catSlug || '',
        s: item.s ? 1 : 0,
        int: ex.int ? 1 : 0,
        p: item.p || [],
        x: [],
        sub: [],
        tint: pickCardTint(exDom || ex.l, catAccent),
      }));
      return `<button class="extra-pill js-extra-preview" type="button" data-preview='${exPayload}' title="Preview ${esc(ex.l)}">${esc(ex.l)}</button>`;
    }).join('');
    const moreExtras = otherExtras.length > (compact ? 3 : 5)
      ? `<span class="badge badge-plat">+${otherExtras.length - (compact ? 3 : 5)}</span>` : '';

    const fullPayload = esc(JSON.stringify({
      t: item.t,
      u: url,
      d: item.d || '',
      dom,
      c: catSlug || '',
      s: item.s ? 1 : 0,
      idx: item.idx ? 1 : 0,
      n: item.n ? 1 : 0,
      int: item.int ? 1 : 0,
      p: item.p || [],
      x: item.x || [],
      sub: item.sub || [],
      tint,
    }));
    const bmkPayload = esc(JSON.stringify({ t: item.t, u: url, d: (item.d || '').slice(0, 140), dom, c: catSlug || '', s: item.s ? 1 : 0 }));

    return `
      <article class="res-card ${item.s ? 'starred' : ''} ${compact ? 'compact-row' : ''}" tabindex="0" role="button" aria-label="Preview ${esc(parsed.title)}" style="--cat-accent:${catAccent || 'var(--accent)'};--card-tint:${tint}" data-url="${esc(url)}" data-preview='${fullPayload}'>
        <div class="res-head">
          <div class="res-title-row">
            <span class="res-monogram" aria-hidden="true">${esc(letter)}</span>
            <div class="res-title-wrap">
              ${parsed.kicker ? `<span class="res-kicker">${esc(parsed.kicker)}</span>` : ''}
              <div class="res-title">${esc(parsed.title)}</div>
              ${dom ? `<span class="res-domain" title="${esc(dom)}">${esc(dom)}</span>` : (item.int ? '<span class="res-domain">Atlas Guide</span>' : '')}
            </div>
          </div>
          ${url ? `
            <div class="res-actions">
              <button class="icon-act js-bookmark ${bmk ? 'bookmarked' : ''}" type="button" data-entry='${bmkPayload}' title="${bmk ? 'Remove bookmark' : 'Save bookmark'}" aria-label="Bookmark">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="${bmk ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS.bookmark}</svg>
              </button>
              <button class="icon-act js-copy" type="button" data-url="${esc(url)}" data-title="${esc(parsed.title)}" title="Copy link" aria-label="Copy link">${icon('copy', 14)}</button>
            </div>
          ` : ''}
        </div>
        ${badges.length && !compact ? `<div class="res-badges">${badges.join('')}</div>` : ''}
        ${altChipsHtml}
        ${parsed.summary ? `<p class="res-desc">${esc(parsed.summary)}</p>` : ''}
        ${descTagsHtml}
        ${socialRowHtml}
        <div class="res-footer">
          <div class="res-extras-wrap">${extras}${moreExtras}</div>
          ${url ? `<span class="res-inspect-hint">Preview ${icon('arrowUpRight', 12)}</span>` : ''}
        </div>
      </article>
    `;
  }

  /* --------------------------------------------------------------------------
     RENDER: HOME ATLAS VIEW
     -------------------------------------------------------------------------- */
  function renderHome() {
    const t = MANIFEST.totals;
    const groups = ['All', ...GROUP_ORDER];
    const filteredCats = state.homeGroup === 'All'
      ? CATEGORIES
      : CATEGORIES.filter(c => c.group === state.homeGroup);

    const marqueeItems = CATEGORIES.concat(CATEGORIES).map(c =>
      `<a href="#/cat/${c.slug}" class="marquee-item">${esc(c.title)} <span class="marquee-sep">✦</span></a>`
    ).join('');

    const groupedHtml = GROUP_ORDER
      .filter(g => filteredCats.some(c => c.group === g))
      .map((g, gi) => {
        const list = filteredCats.filter(c => c.group === g);
        const linkSum = list.reduce((a, c) => a + c.stats.links, 0);
        return `
          <section class="group-block reveal">
            <div class="group-header">
              <div>
                <span class="group-index">Volume 0${gi + 1}</span>
                <h2 class="group-title">${esc(g)}</h2>
              </div>
              <span class="group-count">${list.length} categories · ${formatNum(linkSum)} links</span>
            </div>
            <div class="atlas-grid">
              ${list.map(c => `
                <a href="#/cat/${c.slug}" class="atlas-card" style="--card-accent:${c.accent}">
                  <div class="atlas-card-top">
                    <span class="cat-icon-box">${icon(c.icon, 21)}</span>
                    <span class="atlas-card-arrow">${icon('arrowUpRight', 16)}</span>
                  </div>
                  <h3 class="atlas-card-title">${esc(c.title)}</h3>
                  <p class="atlas-card-desc">${esc(c.desc)}</p>
                  <div class="atlas-card-meta">
                    <span class="meta-pill"><strong>${formatNum(c.stats.links)}</strong> links</span>
                    <span class="meta-pill">· ${c.stats.sections} sections</span>
                    ${c.stats.starred ? `<span class="meta-pill star">★ ${c.stats.starred}</span>` : ''}
                  </div>
                </a>
              `).join('')}
            </div>
          </section>
        `;
      }).join('');

    appRoot.innerHTML = `
      <div class="view-enter">
        <section class="hero">
          <div class="hero-copy">
            <div class="hero-eyebrow">
              <span class="eyebrow-dot"></span>
              <span>Curated Open Web Atlas · ${t.categories} Volumes</span>
            </div>
            <h1 class="hero-title">
              <span class="word-mask"><span class="word">Explore</span></span>
              <span class="word-mask"><span class="word italic-accent">The Free</span></span><br/>
              <span class="word-mask"><span class="word">Internet</span></span>
            </h1>
            <p class="hero-subtitle">
              A timeless, thoughtfully organized directory gathering the finest free tools, streaming platforms,
              open knowledge, privacy guides, creative utilities, and software across the modern web — all searchable in an instant.
            </p>
            <div class="hero-actions">
              <a href="#/top-picks" class="btn btn-primary">
                <span style="color:var(--gold)">★</span>
                <span>Explore Top Picks</span>
                ${icon('arrowUpRight', 16)}
              </a>
              <button class="btn btn-ghost js-open-search" type="button">
                ${icon('search', 15)}
                <span>Instant Search</span>
                <span class="kbd">Ctrl K</span>
              </button>
              <a href="#/cat/beginners-guide" class="btn btn-ghost">
                ${icon('compass', 15)}
                <span>Beginners Guide</span>
              </a>
            </div>
            <div class="hero-stats">
              <div class="stat-box">
                <span class="stat-val" data-count="${t.links}">0</span>
                <span class="stat-label">External Links</span>
              </div>
              <div class="stat-box">
                <span class="stat-val" data-count="${t.categories}">0</span>
                <span class="stat-label">Categories</span>
              </div>
              <div class="stat-box">
                <span class="stat-val" data-count="${t.sections}">0</span>
                <span class="stat-label">Sections</span>
              </div>
              <div class="stat-box">
                <span class="stat-val" data-count="${t.starred}">0</span>
                <span class="stat-label">Top Picks</span>
              </div>
            </div>
          </div>

          <div class="hero-visual" aria-hidden="true">
            <svg class="astrolabe" viewBox="0 0 400 400" fill="none" stroke="currentColor">
              <g class="astro-ring-outer" opacity="0.55">
                <circle cx="200" cy="200" r="180" stroke-width="1" stroke-dasharray="3 6"/>
                <circle cx="200" cy="200" r="168" stroke-width="0.9"/>
                ${Array.from({ length: 24 }, (_, i) => {
                  const a = (i * 15) * Math.PI / 180;
                  const x1 = 200 + Math.cos(a) * 168;
                  const y1 = 200 + Math.sin(a) * 168;
                  const x2 = 200 + Math.cos(a) * (i % 3 === 0 ? 154 : 161);
                  const y2 = 200 + Math.sin(a) * (i % 3 === 0 ? 154 : 161);
                  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${i % 3 === 0 ? 1.6 : 0.9}"/>`;
                }).join('')}
              </g>
              <g class="astro-ring-mid" opacity="0.65">
                <circle cx="200" cy="200" r="126" stroke-width="1.2"/>
                <ellipse cx="200" cy="200" rx="126" ry="54" stroke-width="0.9"/>
                <ellipse cx="200" cy="200" rx="54" ry="126" stroke-width="0.9"/>
              </g>
              <g class="astro-ring-inner" opacity="0.75">
                <circle cx="200" cy="200" r="78" stroke-width="1" stroke-dasharray="6 4"/>
                <circle cx="200" cy="200" r="46" stroke-width="1.1"/>
              </g>
              <g class="astro-needle" id="astroNeedle">
                <polygon points="200,48 214,200 200,224 186,200" fill="currentColor" fill-opacity="0.28" stroke-width="1.4"/>
                <polygon points="200,352 214,200 200,176 186,200" fill="none" stroke-width="1.1" opacity="0.55"/>
                <circle cx="200" cy="200" r="9" fill="var(--bg)" stroke-width="2"/>
                <circle cx="200" cy="200" r="3" fill="currentColor"/>
              </g>
            </svg>
            <a href="#/cat/ai" class="orbit-chip c1">✦ AI Tools</a>
            <a href="#/cat/privacy" class="orbit-chip c2">🛡 Privacy</a>
            <a href="#/cat/video" class="orbit-chip c3">▶ Streaming</a>
            <a href="#/cat/educational" class="orbit-chip c4">🎓 Learning</a>
          </div>
        </section>

        <div class="marquee-band" aria-label="Categories ticker">
          <div class="marquee-track">${marqueeItems}</div>
        </div>

        <div class="atlas-wrap">
          <div class="home-quick-bar reveal">
            <div class="home-filter-chips">
              ${groups.map(g => `
                <button class="chip ${state.homeGroup === g ? 'active' : ''}" type="button" data-hgroup="${esc(g)}">${esc(g)}</button>
              `).join('')}
            </div>
            <span class="group-count">Showing ${filteredCats.length} of ${CATEGORIES.length} volumes</span>
          </div>
          ${groupedHtml}
        </div>
      </div>
    `;

    animateCounters();
    initReveals();
    bindTiltCards();

    appRoot.querySelectorAll('[data-hgroup]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.homeGroup = btn.getAttribute('data-hgroup');
        renderHome();
      });
    });
    appRoot.querySelectorAll('.js-open-search').forEach(btn => {
      btn.addEventListener('click', openSearch);
    });
  }

  /* --------------------------------------------------------------------------
     RENDER: CATEGORY SIDEBAR
     -------------------------------------------------------------------------- */
  function renderSidebar(activeSlug) {
    return `
      <aside class="sidebar" id="catSidebar" aria-label="Categories">
        ${GROUP_ORDER.map(g => `
          <div class="sidebar-group">
            <div class="sidebar-group-title">${esc(g)}</div>
            ${CATEGORIES.filter(c => c.group === g).map(c => `
              <a href="#/cat/${c.slug}" class="sidebar-link ${c.slug === activeSlug ? 'active' : ''}">
                <span class="sidebar-link-left">
                  <span class="sidebar-dot" style="background:${c.accent}"></span>
                  <span>${esc(c.title)}</span>
                </span>
                <span class="sidebar-count">${formatNum(c.stats.links)}</span>
              </a>
            `).join('')}
          </div>
        `).join('')}
      </aside>
    `;
  }

  /* --------------------------------------------------------------------------
     RENDER: CATEGORY VIEW
     -------------------------------------------------------------------------- */
  async function renderCategory(slug, anchor) {
    const meta = CAT_MAP[slug];
    if (!meta) {
      location.hash = '#/';
      return;
    }

    const catIdx = CATEGORIES.findIndex(c => c.slug === slug);
    const prevCat = catIdx > 0 ? CATEGORIES[catIdx - 1] : null;
    const nextCat = catIdx < CATEGORIES.length - 1 ? CATEGORIES[catIdx + 1] : null;

    // Immediate shell with skeleton
    appRoot.innerHTML = `
      <div class="cat-layout view-enter" style="--cat-accent:${meta.accent}">
        ${renderSidebar(slug)}
        <div class="cat-main">
          <div class="cat-hero">
            <div class="cat-breadcrumb">
              <a href="#/">Atlas</a> <span>/</span> <span>${esc(meta.group)}</span> <span>/</span> <span>${esc(meta.title)}</span>
            </div>
            <div class="cat-hero-row">
              <div class="cat-hero-title-wrap">
                <span class="cat-hero-icon">${icon(meta.icon, 26)}</span>
                <div>
                  <h1 class="cat-title">${esc(meta.title)}</h1>
                  <p class="cat-desc">${esc(meta.desc)}</p>
                </div>
              </div>
            </div>
            <div class="cat-stats-row">
              <span class="cat-stat-pill"><strong>${formatNum(meta.stats.links)}</strong> links</span>
              <span class="cat-stat-pill"><strong>${meta.stats.sections}</strong> sections</span>
              <span class="cat-stat-pill"><strong>${formatNum(meta.stats.items)}</strong> entries</span>
              ${meta.stats.starred ? `<span class="cat-stat-pill" style="color:var(--gold)">★ <strong>${meta.stats.starred}</strong> top picks</span>` : ''}
            </div>
          </div>
          <div class="skeleton-grid">${'<div class="skeleton-card"></div>'.repeat(9)}</div>
        </div>
        <aside class="toc"></aside>
      </div>
    `;

    let data;
    try {
      data = await loadCategory(slug);
    } catch (e) {
      appRoot.querySelector('.cat-main').innerHTML += `<div class="empty-state"><h3>Unable to load volume</h3><p>${esc(e.message)}</p></div>`;
      return;
    }

    // Re-check route in case user navigated away
    if (state.view !== 'cat' || state.catSlug !== slug) return;

    function filterAndSort(items) {
      const q = state.catQuery.trim().toLowerCase();
      let list = items.filter(it => {
        if (state.catFilter === 'star' && !it.s) return false;
        if (state.catFilter === 'index' && !it.idx) return false;
        if (state.catFilter === 'new' && !it.n) return false;
        if (q) {
          const hay = `${it.t} ${it.d || ''} ${it.dom || ''} ${(it.x || []).map(e => e.l).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      if (state.catSort === 'az') {
        list = [...list].sort((a, b) => (a.t || '').localeCompare(b.t || ''));
      } else if (state.catSort === 'star') {
        list = [...list].sort((a, b) => (b.s || 0) - (a.s || 0));
      }
      return list;
    }

    function renderNotes(notes) {
      if (!notes || !notes.length || state.catQuery.trim()) return '';
      return notes.map(n => `
        <div class="note-box ${esc(n.k)}">
          <div class="note-title">${esc(n.t)}</div>
          <div>${esc(n.b)}</div>
          ${(n.x && n.x.length) ? `<div class="note-links">${n.x.map(lx => `<a class="note-link-pill" href="${esc(lx.u)}" ${lx.u.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${esc(lx.l)}</a>`).join('')}</div>` : ''}
        </div>
      `).join('');
    }

    function buildContent() {
      const sectionsHtml = data.sections.map(sec => {
        const topItems = filterAndSort(sec.items);
        const subBlocks = (sec.subs || []).map(sub => {
          const si = filterAndSort(sub.items);
          if (!si.length && (!sub.notes || !sub.notes.length || state.catQuery.trim() || state.catFilter !== 'all')) return '';
          return `
            <div class="subsec-block" id="sec-${esc(sub.id)}">
              <h3 class="subsec-title">${esc(sub.title)}</h3>
              ${renderNotes(sub.notes)}
              <div class="links-grid ${state.layout === 'compact' ? 'compact' : ''}">
                ${si.map(it => renderResourceCard(it, meta.accent, slug, state.layout === 'compact')).join('')}
              </div>
            </div>
          `;
        }).filter(Boolean).join('');

        if (!topItems.length && !subBlocks && (!sec.notes || !sec.notes.length || state.catQuery.trim() || state.catFilter !== 'all')) {
          return '';
        }

        const totalShown = topItems.length + (sec.subs || []).reduce((acc, s) => acc + filterAndSort(s.items).length, 0);
        return `
          <section class="sec-block" id="sec-${esc(sec.id)}">
            <div class="sec-header">
              <h2 class="sec-title">${esc(sec.title)}</h2>
              <span class="sec-badge">${totalShown}</span>
            </div>
            ${renderNotes(sec.notes)}
            ${topItems.length ? `<div class="links-grid ${state.layout === 'compact' ? 'compact' : ''}">${topItems.map(it => renderResourceCard(it, meta.accent, slug, state.layout === 'compact')).join('')}</div>` : ''}
            ${subBlocks}
          </section>
        `;
      }).filter(Boolean).join('');

      return sectionsHtml || `
        <div class="empty-state">
          <h3>No matching resources</h3>
          <p>Try clearing your filter or searching across the entire atlas with Ctrl+K.</p>
          <button class="btn btn-ghost js-reset-cat" type="button">Reset filters</button>
        </div>
      `;
    }

    const tocHtml = `
      <div class="toc-title">On This Page</div>
      ${data.sections.map(sec => {
        const cnt = sec.items.length + (sec.subs || []).reduce((a, s) => a + s.items.length, 0);
        return `<a href="javascript:void(0)" class="toc-link" data-jump="sec-${esc(sec.id)}"><span>${esc(sec.title)}</span><small>${cnt}</small></a>`;
      }).join('')}
    `;

    const pagerHtml = `
      <div class="cat-pager">
        ${prevCat ? `<a href="#/cat/${prevCat.slug}" class="pager-card"><span class="pager-dir">← Previous Volume</span><span class="pager-title">${esc(prevCat.title)}</span></a>` : '<div></div>'}
        ${nextCat ? `<a href="#/cat/${nextCat.slug}" class="pager-card next"><span class="pager-dir">Next Volume →</span><span class="pager-title">${esc(nextCat.title)}</span></a>` : '<div></div>'}
      </div>
    `;

    const mainEl = appRoot.querySelector('.cat-main');
    const heroHtml = mainEl.querySelector('.cat-hero').outerHTML;
    mainEl.innerHTML = `
      ${heroHtml}
      <div class="cat-toolbar">
        <div class="toolbar-search">
          ${icon('search', 14)}
          <input id="catSearchInput" type="text" placeholder="Filter ${esc(meta.title)}…" value="${esc(state.catQuery)}" />
        </div>
        <div class="toolbar-controls">
          <button class="chip ${state.catFilter === 'all' ? 'active' : ''}" data-cfilter="all" type="button">All</button>
          <button class="chip ${state.catFilter === 'star' ? 'active' : ''}" data-cfilter="star" type="button">★ Top</button>
          <button class="chip ${state.catFilter === 'index' ? 'active' : ''}" data-cfilter="index" type="button">Indexes</button>
          <button class="chip ${state.catFilter === 'new' ? 'active' : ''}" data-cfilter="new" type="button">✦ New</button>
          <select class="select-pill" id="catSortSelect" aria-label="Sort order">
            <option value="default" ${state.catSort === 'default' ? 'selected' : ''}>Curated Order</option>
            <option value="star" ${state.catSort === 'star' ? 'selected' : ''}>Top Picks First</option>
            <option value="az" ${state.catSort === 'az' ? 'selected' : ''}>Alphabetical (A–Z)</option>
          </select>
          <div class="view-switch">
            <button class="view-btn ${state.layout === 'grid' ? 'active' : ''}" data-layout="grid" type="button" title="Card grid">${icon('grid', 14)}</button>
            <button class="view-btn ${state.layout === 'compact' ? 'active' : ''}" data-layout="compact" type="button" title="Compact list">${icon('list', 14)}</button>
          </div>
        </div>
      </div>
      <div id="catSectionsHost">${buildContent()}</div>
      ${pagerHtml}
    `;

    const tocEl = appRoot.querySelector('.toc');
    tocEl.innerHTML = tocHtml;

    const host = document.getElementById('catSectionsHost');
    function refreshHost() {
      host.innerHTML = buildContent();
      bindCardActions(host);
      const reset = host.querySelector('.js-reset-cat');
      if (reset) {
        reset.addEventListener('click', () => {
          state.catQuery = '';
          state.catFilter = 'all';
          state.catSort = 'default';
          renderCategory(slug);
        });
      }
    }

    let debTimer;
    document.getElementById('catSearchInput').addEventListener('input', e => {
      clearTimeout(debTimer);
      debTimer = setTimeout(() => {
        state.catQuery = e.target.value;
        refreshHost();
      }, 120);
    });
    mainEl.querySelectorAll('[data-cfilter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.catFilter = btn.getAttribute('data-cfilter');
        mainEl.querySelectorAll('[data-cfilter]').forEach(b => b.classList.toggle('active', b === btn));
        refreshHost();
      });
    });
    document.getElementById('catSortSelect').addEventListener('change', e => {
      state.catSort = e.target.value;
      refreshHost();
    });
    mainEl.querySelectorAll('[data-layout]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.layout = btn.getAttribute('data-layout');
        localStorage.setItem('etfi-layout', state.layout);
        mainEl.querySelectorAll('[data-layout]').forEach(b => b.classList.toggle('active', b === btn));
        refreshHost();
      });
    });

    tocEl.querySelectorAll('[data-jump]').forEach(a => {
      a.addEventListener('click', () => {
        const el = document.getElementById(a.getAttribute('data-jump'));
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    bindCardActions(host);
    setupTocScrollspy(tocEl);
    hydrateLiveStatusBadges(slug, host);

    if (anchor) {
      setTimeout(() => {
        const target = document.getElementById('sec-' + anchor) || document.getElementById(anchor);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }

  let tocObs;
  function setupTocScrollspy(tocEl) {
    if (tocObs) tocObs.disconnect();
    const secs = document.querySelectorAll('.sec-block');
    if (!secs.length || !('IntersectionObserver' in window)) return;
    tocObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const id = en.target.id;
          tocEl.querySelectorAll('.toc-link').forEach(l => l.classList.toggle('active', l.getAttribute('data-jump') === id));
        }
      });
    }, { rootMargin: '-120px 0px -65% 0px' });
    secs.forEach(s => tocObs.observe(s));
  }

  /* --------------------------------------------------------------------------
     RENDER: INDEXED COLLECTION VIEWS (ALL LINKS / TOP PICKS)
     -------------------------------------------------------------------------- */
  async function renderIndexCollection(mode) {
    const isTop = mode === 'top-picks';
    const title = isTop ? 'Curated Top Picks' : 'Master Directory — All Links';
    const sub = isTop
      ? `The ${formatNum(MANIFEST.totals.starred)} highest-rated, community-starred resources across every category in the atlas.`
      : `Browse and filter all ${formatNum(MANIFEST.totals.items)} entries (${formatNum(MANIFEST.totals.links)} external links) gathered from every volume into one unified directory.`;

    appRoot.innerHTML = `
      <div class="page-wrap view-enter">
        <div class="page-header">
          <div class="hero-eyebrow" style="margin-bottom:14px">
            <span class="eyebrow-dot"></span>
            <span>${isTop ? '★ Essential Recommendations' : 'Complete Atlas Index'}</span>
          </div>
          <h1 class="page-title">${title}</h1>
          <p class="page-sub">${sub}</p>
        </div>
        <div class="cat-toolbar" style="position:relative;top:0">
          <div class="toolbar-search">
            ${icon('search', 14)}
            <input id="colSearchInput" type="text" placeholder="Filter by title, domain, or description…" value="${esc(isTop ? state.topQuery : state.dirQuery)}" />
          </div>
          <div class="toolbar-controls">
            <select class="select-pill" id="colCatSelect" aria-label="Filter category">
              <option value="all">All 25 Categories</option>
              ${CATEGORIES.map(c => `<option value="${c.slug}" ${(isTop ? state.topCat : state.dirCat) === c.slug ? 'selected' : ''}>${esc(c.title)} (${formatNum(isTop ? c.stats.starred : c.stats.items)})</option>`).join('')}
            </select>
            <span class="sec-badge" id="colCountBadge">Loading…</span>
          </div>
        </div>
        <div id="colHost"><div class="skeleton-grid">${'<div class="skeleton-card"></div>'.repeat(9)}</div></div>
      </div>
    `;

    const index = await ensureSearchIndex();
    if (state.view !== mode) return;

    const host = document.getElementById('colHost');
    const badge = document.getElementById('colCountBadge');
    const triedCats = new Set();

    function draw() {
      const cat = isTop ? state.topCat : state.dirCat;
      const q = (isTop ? state.topQuery : state.dirQuery).trim().toLowerCase();
      const lim = isTop ? state.topLimit : state.dirLimit;

      const matches = [];
      for (let i = 0; i < index.length; i++) {
        const row = index[i]; // [catSlug, secId, secTitle, title, url, desc, flags, domain]
        if (isTop && !(row[6] & 1)) continue;
        if (row[6] & 8) continue; // skip internal cross-ref pointers in master directory
        if (cat !== 'all' && row[0] !== cat) continue;
        if (q) {
          const hay = `${row[3]} ${row[5]} ${row[7]} ${row[2]}`.toLowerCase();
          if (!hay.includes(q)) continue;
        }
        matches.push(row);
      }

      badge.textContent = `${formatNum(matches.length)} results`;
      const slice = matches.slice(0, lim);

      if (!slice.length) {
        host.innerHTML = `<div class="empty-state"><h3>No results found</h3><p>Try adjusting your search or category filter.</p></div>`;
        return;
      }

      host.innerHTML = `
        <div class="links-grid">
          ${slice.map(r => {
            const cm = CAT_MAP[r[0]];
            // Hydrate full rich entry (including GitHub/Discord/Reddit/Telegram/X links) if category is loaded
            const full = findFullItem(r[0], r[4]);
            if (full) return renderResourceCard(full, cm ? cm.accent : 'var(--accent)', r[0], false);
            return renderResourceCard({
              t: r[3],
              u: r[4],
              d: r[5],
              dom: r[7],
              s: (r[6] & 1) ? 1 : 0,
              idx: (r[6] & 2) ? 1 : 0,
              n: (r[6] & 4) ? 1 : 0,
            }, cm ? cm.accent : 'var(--accent)', r[0], false);
          }).join('')}
        </div>
        ${matches.length > lim ? `
          <div class="load-more-wrap">
            <button class="btn btn-ghost" id="colLoadMore" type="button">
              Load More (${formatNum(matches.length - lim)} remaining)
            </button>
          </div>
        ` : ''}
      `;
      bindCardActions(host);
      // Lazy-load category modules for visible Top Picks so every card shows its official GitHub/Discord/contact icons!
      const missingCats = [...new Set(slice.map(r => r[0]).filter(slug => slug && !window.__ETFI_CACHE[slug] && !triedCats.has(slug)))];
      if (missingCats.length) {
        missingCats.forEach(s => triedCats.add(s));
        Promise.all(missingCats.map(slug => loadCategory(slug).catch(() => null))).then(() => {
          if (state.view === mode) draw();
        });
      }
      const more = document.getElementById('colLoadMore');
      if (more) {
        more.addEventListener('click', () => {
          if (isTop) state.topLimit += 90; else state.dirLimit += 90;
          draw();
        });
      }
    }

    draw();

    let deb;
    document.getElementById('colSearchInput').addEventListener('input', e => {
      clearTimeout(deb);
      deb = setTimeout(() => {
        if (isTop) { state.topQuery = e.target.value; state.topLimit = 90; }
        else { state.dirQuery = e.target.value; state.dirLimit = 90; }
        draw();
      }, 150);
    });
    document.getElementById('colCatSelect').addEventListener('change', e => {
      if (isTop) { state.topCat = e.target.value; state.topLimit = 90; }
      else { state.dirCat = e.target.value; state.dirLimit = 90; }
      draw();
    });
  }

  /* --------------------------------------------------------------------------
     RENDER: BOOKMARKS VIEW
     -------------------------------------------------------------------------- */
  function renderBookmarks() {
    const items = state.bookmarks;
    appRoot.innerHTML = `
      <div class="page-wrap view-enter">
        <div class="page-header">
          <div class="hero-eyebrow" style="margin-bottom:14px">
            <span class="eyebrow-dot"></span>
            <span>Personal Collection · Stored Locally</span>
          </div>
          <h1 class="page-title">Saved Bookmarks</h1>
          <p class="page-sub">Your personal shelf of favorite links from Explore The Free Internet. Export or import anytime as JSON.</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:20px">
            <button class="btn btn-ghost" id="bmkExportBtn" type="button" ${items.length ? '' : 'disabled'}>Export JSON</button>
            <label class="btn btn-ghost" style="cursor:pointer">
              Import JSON
              <input id="bmkImportInput" type="file" accept="application/json" style="display:none" />
            </label>
            ${items.length ? `<button class="btn btn-ghost" id="bmkClearBtn" type="button" style="color:var(--danger)">Clear All</button>` : ''}
          </div>
        </div>
        <div id="bmkHost">
          ${items.length ? `
            <div class="links-grid">
              ${items.map(it => {
                const cm = CAT_MAP[it.c];
                return renderResourceCard(it, cm ? cm.accent : 'var(--gold)', it.c, false);
              }).join('')}
            </div>
          ` : `
            <div class="empty-state">
              <div style="color:var(--gold);display:grid;place-items:center">${icon('bookmark', 34)}</div>
              <h3>Your shelf is empty</h3>
              <p>Click the bookmark icon on any resource card to keep your favorite corners of the web right here.</p>
              <a href="#/top-picks" class="btn btn-primary">Explore Top Picks</a>
            </div>
          `}
        </div>
      </div>
    `;
    bindCardActions(document.getElementById('bmkHost'), () => {
      if (state.view === 'bookmarks') renderBookmarks();
    });

    const exp = document.getElementById('bmkExportBtn');
    if (exp) exp.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.bookmarks, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'explore-the-free-internet-bookmarks.json';
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('Bookmarks exported');
    });

    const imp = document.getElementById('bmkImportInput');
    if (imp) imp.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed)) throw new Error('Invalid format');
          const seen = new Set(state.bookmarks.map(b => b.u));
          let added = 0;
          parsed.forEach(item => {
            if (item && item.u && !seen.has(item.u)) {
              state.bookmarks.push(item);
              seen.add(item.u);
              added++;
            }
          });
          saveBookmarks();
          showToast(`Imported ${added} bookmark${added === 1 ? '' : 's'}`);
          renderBookmarks();
        } catch {
          showToast('Could not import JSON file');
        }
      };
      reader.readAsText(file);
    });

    const clr = document.getElementById('bmkClearBtn');
    if (clr) clr.addEventListener('click', () => {
      state.bookmarks = [];
      saveBookmarks();
      showToast('Cleared all bookmarks');
      renderBookmarks();
    });
  }

  /* --------------------------------------------------------------------------
     FLOATING LINK PREVIEW WINDOW & 60-120fps WAAPI COMPASS PORTAL
     -------------------------------------------------------------------------- */
  const previewBackdrop = document.getElementById('linkPreviewBackdrop');
  const previewModal = document.getElementById('linkPreviewModal');
  const previewContent = document.getElementById('linkPreviewContent');
  const compassPortal = document.getElementById('compassPortal');
  const compassSparks = document.getElementById('compassSparks');
  const compassStatus = document.getElementById('compassStatus');
  const compassSub = document.getElementById('compassSub');
  const compassActions = document.getElementById('compassActions');
  const pRingOuter = compassPortal.querySelector('.p-ring-outer');
  const pRingMid = compassPortal.querySelector('.p-ring-mid');
  const pRingInner = compassPortal.querySelector('.p-ring-inner');
  const pNeedleWhole = document.getElementById('pNeedleWhole');
  const pNeedleBroken = document.getElementById('pNeedleBroken');
  const pHalfTop = compassPortal.querySelector('.p-half-top');
  const pHalfBottom = compassPortal.querySelector('.p-half-bottom');
  const pWeldSeam = compassPortal.querySelector('.p-weld-seam');
  const pPivot = compassPortal.querySelector('.p-pivot');
  const pPivotCore = compassPortal.querySelector('.p-pivot-core');
  const cHalo = compassPortal.querySelector('.compass-halo');
  const cFlash = compassPortal.querySelector('.compass-flash');
  const cSw1 = compassPortal.querySelector('.compass-shockwave:not(.sw2)');
  const cSw2 = compassPortal.querySelector('.compass-shockwave.sw2');

  let activeAnims = [];
  let compassTimerA = null, compassTimerB = null, compassRunId = 0;
  let previewOpen = false;
  let activePreviewEntry = null;

  function trackAnim(anim) {
    if (anim) activeAnims.push(anim);
    return anim;
  }
  function cancelActiveAnims() {
    activeAnims.forEach(a => { try { a.cancel(); } catch {} });
    activeAnims = [];
  }
  function setStatus(text) {
    compassStatus.textContent = text;
    compassStatus.classList.remove('swap');
    // trigger reflow only on text label
    void compassStatus.offsetWidth;
    compassStatus.classList.add('swap');
  }

  function closeCompass(immediate = false) {
    compassRunId++;
    clearTimeout(compassTimerA);
    clearTimeout(compassTimerB);
    if (immediate || !compassPortal.classList.contains('open')) {
      cancelActiveAnims();
      compassPortal.classList.remove('open', 'closing', 'mode-open', 'mode-copy', 'bound');
      compassPortal.setAttribute('aria-hidden', 'true');
      compassSparks.innerHTML = '';
      compassActions.innerHTML = '';
      window.__ETFI_PAUSE_CANVAS = previewOpen;
      return;
    }
    compassPortal.classList.add('closing');
    compassTimerB = setTimeout(() => {
      cancelActiveAnims();
      compassPortal.classList.remove('open', 'closing', 'mode-open', 'mode-copy', 'bound');
      compassPortal.setAttribute('aria-hidden', 'true');
      compassSparks.innerHTML = '';
      compassActions.innerHTML = '';
      window.__ETFI_PAUSE_CANVAS = previewOpen;
    }, 330);
  }

  function fireShockwaves(primaryDelay = 0) {
    trackAnim(cSw1.animate([
      { transform: 'scale(0.42)', opacity: 0.92 },
      { transform: 'scale(1.68)', opacity: 0 }
    ], { duration: 760, delay: primaryDelay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));

    trackAnim(cSw2.animate([
      { transform: 'scale(0.36)', opacity: 0.78 },
      { transform: 'scale(1.92)', opacity: 0 }
    ], { duration: 920, delay: primaryDelay + 110, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));
  }

  function fireFlash() {
    trackAnim(cFlash.animate([
      { transform: 'scale(0.28)', opacity: 0 },
      { transform: 'scale(1.12)', opacity: 0.95, offset: 0.24 },
      { transform: 'scale(1.72)', opacity: 0 }
    ], { duration: 640, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));
  }

  function spawnMagicSparks(count = 26) {
    compassSparks.innerHTML = '';
    const palette = ['#fff3c4', '#ffd36b', '#e3b464', '#43b589', '#ffad66', '#ffffff'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'magic-spark';
      const angle = ((Math.PI * 2) / count) * i + (Math.random() * 0.22 - 0.11);
      const dist = 88 + Math.random() * 96;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const sz = (3.5 + Math.random() * 4.5).toFixed(1);
      const col = palette[i % palette.length];
      sp.style.width = `${sz}px`;
      sp.style.height = `${sz}px`;
      sp.style.background = col;
      frag.appendChild(sp);

      trackAnim(sp.animate([
        { transform: 'translate3d(-50%, -50%, 0) scale(1.15)', opacity: 1 },
        { transform: `translate3d(calc(-50% + ${(dx * 0.65).toFixed(1)}px), calc(-50% + ${(dy * 0.65).toFixed(1)}px), 0) scale(0.92)`, opacity: 0.9, offset: 0.55 },
        { transform: `translate3d(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px), 0) scale(0.08)`, opacity: 0 }
      ], {
        duration: 620 + Math.random() * 340,
        delay: Math.random() * 70,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'forwards'
      }));
    }
    compassSparks.appendChild(frag);
  }

  function launchWithCompass(url, title, isInternal) {
    if (!url) return;
    closeCompass(true);
    const runId = compassRunId;
    window.__ETFI_PAUSE_CANVAS = true;

    const dom = isInternal ? 'Atlas Volume' : (extractDomain(url) || url);
    compassPortal.classList.remove('mode-copy', 'closing', 'bound');
    compassPortal.classList.add('open', 'mode-open');
    compassPortal.setAttribute('aria-hidden', 'false');
    setStatus(isInternal ? 'Charting passage…' : `Charting course to ${dom}`);
    compassSub.textContent = title || url;
    compassActions.innerHTML = `<button class="btn btn-ghost" id="compassSkipBtn" type="button" style="padding:8px 16px;font-size:12.5px">Open Now</button>`;

    const dur = 1120;
    const smoothEase = 'cubic-bezier(0.22, 1, 0.36, 1)';

    // Synchronized silky single-timeline rotation on rings & whole needle
    trackAnim(pRingOuter.animate([
      { transform: 'rotate(-24deg)' },
      { transform: 'rotate(156deg)' }
    ], { duration: dur, easing: smoothEase, fill: 'forwards' }));

    trackAnim(pRingMid.animate([
      { transform: 'rotate(36deg)' },
      { transform: 'rotate(-204deg)' }
    ], { duration: dur, easing: smoothEase, fill: 'forwards' }));

    trackAnim(pRingInner.animate([
      { transform: 'rotate(-45deg)' },
      { transform: 'rotate(315deg)' }
    ], { duration: dur, easing: smoothEase, fill: 'forwards' }));

    // Continuous smooth needle spin settling with a crisp cushioned magnetic North lock
    const needleAnim = trackAnim(pNeedleWhole.animate([
      { transform: 'rotate(-160deg) scale(0.86)', offset: 0 },
      { transform: 'rotate(245deg) scale(1.03)', offset: 0.45 },
      { transform: 'rotate(374deg) scale(1.04)', offset: 0.78 },
      { transform: 'rotate(356deg) scale(1.01)', offset: 0.9 },
      { transform: 'rotate(360deg) scale(1)', offset: 1 }
    ], { duration: dur, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)', fill: 'forwards' }));

    trackAnim(cHalo.animate([
      { transform: 'scale(0.88)', opacity: 0.42 },
      { transform: 'scale(1.18)', opacity: 0.95, offset: 0.75 },
      { transform: 'scale(1.04)', opacity: 0.72 }
    ], { duration: dur, easing: smoothEase, fill: 'forwards' }));

    fireShockwaves(Math.round(dur * 0.56));

    let launched = false;
    const doLaunch = () => {
      if (launched || runId !== compassRunId) return;
      launched = true;
      if (isInternal || !url.startsWith('http')) {
        closeCompass();
        closeLinkPreview();
        location.hash = url.startsWith('#') ? url : '#/' + url;
        return;
      }
      fireFlash();
      spawnMagicSparks(18);
      const win = window.open(url, '_blank', 'noopener,noreferrer');
      if (win) {
        setStatus('Destination Reached ✦');
        compassTimerB = setTimeout(() => { if (runId === compassRunId) closeCompass(); }, 460);
      } else {
        setStatus('Course Locked — Ready to Launch');
        compassActions.innerHTML = `
          <a class="btn btn-primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer" id="compassDirectLink" style="padding:11px 22px">Open ${esc(dom)} ${icon('arrowUpRight', 15)}</a>
          <button class="btn btn-ghost" id="compassDismissBtn" type="button" style="padding:11px 16px">Close</button>
        `;
        const dl = document.getElementById('compassDirectLink');
        if (dl) dl.addEventListener('click', () => setTimeout(() => closeCompass(), 160));
        const dm = document.getElementById('compassDismissBtn');
        if (dm) dm.addEventListener('click', () => closeCompass());
      }
    };

    const skip = document.getElementById('compassSkipBtn');
    if (skip) skip.addEventListener('click', doLaunch);

    needleAnim.finished.then(doLaunch).catch(() => {});
  }

  function copyWithCompass(url, title, triggerBtn) {
    if (!url) return;
    // Copy immediately inside user gesture so clipboard always succeeds
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }

    if (triggerBtn) {
      triggerBtn.classList.add('copied');
      const oldHtml = triggerBtn.innerHTML;
      triggerBtn.innerHTML = icon('check', 14);
      setTimeout(() => {
        triggerBtn.classList.remove('copied');
        triggerBtn.innerHTML = oldHtml;
      }, 1900);
    }

    closeCompass(true);
    const runId = compassRunId;
    window.__ETFI_PAUSE_CANVAS = true;

    compassPortal.classList.remove('mode-open', 'closing', 'bound');
    compassPortal.classList.add('open', 'mode-copy');
    compassPortal.setAttribute('aria-hidden', 'false');
    setStatus('Binding fractured link…');
    compassSub.textContent = title || url;
    compassActions.innerHTML = '';

    // Ambient slow smooth ring drift synchronized via WAAPI
    trackAnim(pRingOuter.animate([
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(48deg)' }
    ], { duration: 1950, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }));

    trackAnim(pRingMid.animate([
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(-76deg)' }
    ], { duration: 1950, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }));

    trackAnim(pRingInner.animate([
      { transform: 'rotate(0deg)' },
      { transform: 'rotate(110deg)' }
    ], { duration: 1950, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }));

    // Phase 1 → 2 → 3: Anticipation pullback → silky magnetic curve → exact cushioned snap!
    const bindDur = 880;
    const topAnim = trackAnim(pHalfTop.animate([
      { transform: 'translate3d(-20px, -36px, 0) rotate(-18deg)', opacity: 0.9, offset: 0 },
      { transform: 'translate3d(-26px, -44px, 0) rotate(-23deg)', opacity: 0.95, offset: 0.28 },
      { transform: 'translate3d(-4px, -7px, 0) rotate(-3deg)', opacity: 1, offset: 0.82 },
      { transform: 'translate3d(0px, 0px, 0) rotate(0deg)', opacity: 1, offset: 1 }
    ], { duration: bindDur, easing: 'cubic-bezier(0.32, 0, 0.12, 1)', fill: 'forwards' }));

    trackAnim(pHalfBottom.animate([
      { transform: 'translate3d(20px, 36px, 0) rotate(18deg)', opacity: 0.9, offset: 0 },
      { transform: 'translate3d(26px, 44px, 0) rotate(23deg)', opacity: 0.95, offset: 0.28 },
      { transform: 'translate3d(4px, 7px, 0) rotate(3deg)', opacity: 1, offset: 0.82 },
      { transform: 'translate3d(0px, 0px, 0) rotate(0deg)', opacity: 1, offset: 1 }
    ], { duration: bindDur, easing: 'cubic-bezier(0.32, 0, 0.12, 1)', fill: 'forwards' }));

    trackAnim(pPivot.animate([
      { opacity: 0.3, transform: 'scale(0.8)' },
      { opacity: 0.3, transform: 'scale(0.8)', offset: 0.78 },
      { opacity: 1, transform: 'scale(1.18)', offset: 0.92 },
      { opacity: 1, transform: 'scale(1)', offset: 1 }
    ], { duration: bindDur, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));

    trackAnim(pPivotCore.animate([
      { opacity: 0, transform: 'scale(0.2)' },
      { opacity: 0, transform: 'scale(0.2)', offset: 0.82 },
      { opacity: 1, transform: 'scale(1.3)', offset: 0.94 },
      { opacity: 1, transform: 'scale(1)', offset: 1 }
    ], { duration: bindDur, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));

    // Trigger flash, weld star, shockwaves & stardust on the EXACT frame the halves unite!
    topAnim.finished.then(() => {
      if (runId !== compassRunId) return;
      compassPortal.classList.add('bound');
      fireFlash();
      fireShockwaves(0);
      spawnMagicSparks(28);
      setStatus('Link Sealed & Copied ✦');
      compassSub.textContent = extractDomain(url) || url;

      trackAnim(pWeldSeam.animate([
        { opacity: 0, transform: 'scale(0.18) rotate(-40deg)' },
        { opacity: 1, transform: 'scale(1.32) rotate(0deg)', offset: 0.28 },
        { opacity: 0.85, transform: 'scale(0.96) rotate(0deg)', offset: 1 }
      ], { duration: 680, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));

      trackAnim(pNeedleBroken.animate([
        { transform: 'scale(1)' },
        { transform: 'scale(1.06)', offset: 0.22 },
        { transform: 'scale(1)' }
      ], { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));

      trackAnim(cHalo.animate([
        { transform: 'scale(0.92)', opacity: 0.6 },
        { transform: 'scale(1.26)', opacity: 1, offset: 0.3 },
        { transform: 'scale(1.04)', opacity: 0.72 }
      ], { duration: 760, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }));

      compassTimerB = setTimeout(() => { if (runId === compassRunId) closeCompass(); }, 940);
    }).catch(() => {});
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    ta.remove();
  }

  function openLinkPreview(entry) {
    if (!entry || !entry.u) return;
    activePreviewEntry = entry;
    previewOpen = true;
    const cm = CAT_MAP[entry.c];
    const accent = entry.tint || (cm ? cm.accent : 'var(--accent)');
    const pvParsed = parseCardContent(entry.t, entry.d, entry.x);
    const letter = (pvParsed.title || entry.t || '?').replace(/[^a-zA-Z0-9]/g, '').charAt(0).toUpperCase() || '·';
    const isExt = !entry.int && entry.u.startsWith('http');
    const bmk = isBookmarked(entry.u);

    const badges = [];
    if (entry.s) badges.push('<span class="badge badge-star">★ Top Pick</span>');
    if (entry.idx) badges.push('<span class="badge badge-index">Index</span>');
    if (entry.n) badges.push('<span class="badge badge-new">✦ New</span>');
    if (entry.int) badges.push('<span class="badge badge-ref">Atlas Guide</span>');
    (entry.p || []).forEach(pl => badges.push(`<span class="badge badge-plat">${esc(pl)}</span>`));
    const pvStatus = getStatusMeta(entry.u, entry.c);
    if (pvStatus) badges.push(renderStatusBadge(pvStatus));

    const pvAllExtras = entry.x || [];
    const pvSocials = pvAllExtras.filter(isSocialLink);
    const pvOthers = pvAllExtras.filter(ex => !isSocialLink(ex));

    const socialsHtml = pvSocials.length ? `
      <div class="preview-section-label">Official Source &amp; Community (${pvSocials.length})</div>
      <div class="preview-socials">
        ${pvSocials.map(ex => {
          const stype = inferSocialType(ex);
          const sm = SOCIAL_META[stype];
          return `<a class="soc-pill soc-${esc(stype)}" href="${esc(ex.u)}" target="_blank" rel="noopener noreferrer" title="${esc(ex.u)}">${sm.svg}<span>${esc(ex.l || sm.label)}</span></a>`;
        }).join('')}
      </div>
    ` : '';

    const extrasHtml = pvOthers.length ? `
      <div class="preview-section-label">Related Mirrors &amp; Links (${pvOthers.length})</div>
      <div class="preview-extras">
        ${pvOthers.map(ex => `<a class="extra-pill" href="${esc(ex.u)}" ${ex.u.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${esc(ex.l)}</a>`).join('')}
      </div>
    ` : '';

    const subsHtml = (entry.sub && entry.sub.length) ? `
      <div class="preview-section-label">Included Sub-Resources</div>
      <div class="sub-items-list" style="margin-top:0;border-top:0;padding-top:0">
        ${entry.sub.slice(0, 8).map(sb => `
          <div class="sub-item-link">
            <span>↳</span>
            ${sb.u ? `<a href="${esc(sb.u)}" ${sb.u.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${esc(sb.t)}</a>` : `<span>${esc(sb.t)}</span>`}
            ${sb.d ? `<span style="color:var(--ink-faint)">— ${esc(sb.d.slice(0, 90))}</span>` : ''}
          </div>
        `).join('')}
      </div>
    ` : '';

    previewModal.style.setProperty('--pv-accent', accent);
    previewModal.style.setProperty('--card-tint', accent);
    const pvAltsHtml = pvParsed.titleAlts.length
      ? `<div class="res-alt-list" style="margin:0 0 14px">${pvParsed.titleAlts.map(a => `<span class="alt-chip">${esc(a)}</span>`).join('')}</div>` : '';
    const pvTagsHtml = pvParsed.descTags.length
      ? `<div class="res-meta-chips" style="margin:0 0 14px">${pvParsed.descTags.map(tg => `<span class="meta-tag-chip">${esc(tg)}</span>`).join('')}</div>` : '';

    previewContent.innerHTML = `
      <div class="preview-hero">
        <button class="preview-close" id="previewCloseBtn" type="button" aria-label="Close preview">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
        <div class="preview-top-row">
          <span class="preview-seal">${esc(letter)}</span>
          <div style="min-width:0">
            <div class="preview-cat-label">${pvParsed.kicker ? esc(pvParsed.kicker) : (cm ? esc(cm.title) : 'Atlas Entry')}${entry.dom ? ` · ${esc(entry.dom)}` : ''}</div>
            <h2 class="preview-title">${esc(pvParsed.title)}</h2>
          </div>
        </div>
        ${badges.length ? `<div class="res-badges" style="margin:14px 0 0">${badges.join('')}</div>` : ''}
      </div>
      <div class="preview-body">
        ${pvAltsHtml}
        <div class="preview-url-vault">
          ${icon('globe', 15, 'style="color:var(--pv-accent);flex-shrink:0"')}
          <span class="preview-url-text">${esc(entry.u)}</span>
        </div>
        ${pvParsed.summary ? `<p class="preview-desc">${esc(pvParsed.summary)}</p>` : ''}
        ${pvTagsHtml}
        <div class="preview-actions">
          <button class="btn btn-open-magic" id="pvOpenBtn" type="button">
            ${icon('compass', 17)}
            <span>${isExt ? 'Open Website' : 'Open Guide'}</span>
          </button>
          <button class="btn btn-copy-magic" id="pvCopyBtn" type="button">
            ${icon('copy', 16)}
            <span>Copy Link</span>
          </button>
          <button class="btn-bmk-icon ${bmk ? 'bookmarked' : ''}" id="pvBmkBtn" type="button" aria-label="Bookmark">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="${bmk ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS.bookmark}</svg>
          </button>
        </div>
        ${socialsHtml}
        ${extrasHtml}
        ${subsHtml}
      </div>
    `;

    previewBackdrop.classList.add('open');
    previewBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.__ETFI_PAUSE_CANVAS = true;

    document.getElementById('previewCloseBtn').addEventListener('click', closeLinkPreview);
    document.getElementById('pvOpenBtn').addEventListener('click', () => {
      launchWithCompass(entry.u, entry.t, !isExt);
    });
    document.getElementById('pvCopyBtn').addEventListener('click', () => {
      copyWithCompass(entry.u, entry.t, null);
    });
    const dm = document.getElementById('pvBmkBtn');
    dm.addEventListener('click', e => {
      const saved = toggleBookmark(entry);
      const btn = e.currentTarget;
      btn.classList.toggle('bookmarked', saved);
      btn.querySelector('svg').setAttribute('fill', saved ? 'currentColor' : 'none');
    });

    // If opened from Search (no x[] attached yet), lazily load category to populate official source & community buttons!
    if (entry.c && (!entry.x || !entry.x.length)) {
      loadCategory(entry.c).then(() => {
        if (!previewOpen || activePreviewEntry !== entry) return;
        const full = findFullItem(entry.c, entry.u);
        if (full && full.x && full.x.length) {
          openLinkPreview({ ...entry, x: full.x, p: full.p || entry.p, sub: full.sub || entry.sub, d: full.d || entry.d });
        }
      }).catch(() => {});
    }
  }

  function closeLinkPreview() {
    previewOpen = false;
    previewBackdrop.classList.remove('open');
    previewBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    window.__ETFI_PAUSE_CANVAS = compassPortal.classList.contains('open');
  }

  previewBackdrop.addEventListener('click', e => {
    if (e.target === previewBackdrop) closeLinkPreview();
  });
  compassPortal.addEventListener('click', e => {
    if (e.target.classList.contains('compass-portal-bg')) closeCompass();
  });

  /* --------------------------------------------------------------------------
     BIND CARD ACTIONS (PREVIEW WINDOW + SPOTLIGHT SHEEN + BOOKMARK + COPY)
     -------------------------------------------------------------------------- */
  function bindCardActions(scope, onBookmarkChange) {
    if (!scope) return;
    const canHover = !window.matchMedia('(hover: none)').matches;

    scope.querySelectorAll('.res-card').forEach(card => {
      // Dynamic radial spotlight sheen following pointer
      if (canHover) {
        card.addEventListener('pointermove', e => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
        });
      }
      // Click anywhere on card (outside action buttons & extra links) → Floating Preview Window!
      card.addEventListener('click', e => {
        if (e.target.closest('.js-bookmark, .js-copy, .extra-pill')) return;
        try {
          const payload = JSON.parse(card.getAttribute('data-preview'));
          openLinkPreview(payload);
        } catch {}
      });
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (e.target !== card) return;
          e.preventDefault();
          try {
            const payload = JSON.parse(card.getAttribute('data-preview'));
            openLinkPreview(payload);
          } catch {}
        }
      });
    });

    scope.querySelectorAll('.js-bookmark').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        try {
          const entry = JSON.parse(btn.getAttribute('data-entry'));
          const saved = toggleBookmark(entry);
          btn.classList.toggle('bookmarked', saved);
          const svg = btn.querySelector('svg');
          if (svg) svg.setAttribute('fill', saved ? 'currentColor' : 'none');
          if (onBookmarkChange) onBookmarkChange(saved, entry);
        } catch {}
      });
    });
    scope.querySelectorAll('.js-copy').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        copyWithCompass(btn.getAttribute('data-url'), btn.getAttribute('data-title'), btn);
      });
    });
    scope.querySelectorAll('.js-extra-preview').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        try {
          const payload = JSON.parse(btn.getAttribute('data-preview'));
          openLinkPreview(payload);
        } catch {}
      });
    });
  }

  /* --------------------------------------------------------------------------
     GLOBAL COMMAND PALETTE SEARCH (Ctrl+K / /)
     -------------------------------------------------------------------------- */
  const searchBackdrop = document.getElementById('searchBackdrop');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const searchCountLabel = document.getElementById('searchCountLabel');

  document.getElementById('searchTrigger').addEventListener('click', openSearch);
  const mbnSearchBtn = document.getElementById('mbnSearchBtn');
  if (mbnSearchBtn) mbnSearchBtn.addEventListener('click', openSearch);
  document.getElementById('searchCloseBtn').addEventListener('click', closeSearch);
  searchBackdrop.addEventListener('click', e => {
    if (e.target === searchBackdrop) closeSearch();
  });

  document.querySelectorAll('[data-sfilter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.searchFilter = btn.getAttribute('data-sfilter');
      document.querySelectorAll('[data-sfilter]').forEach(b => b.classList.toggle('active', b === btn));
      runSearch();
    });
  });

  async function openSearch() {
    state.searchOpen = true;
    searchBackdrop.classList.add('open');
    searchBackdrop.setAttribute('aria-hidden', 'false');
    setTimeout(() => searchInput.focus(), 40);
    if (!window.__ETFI_SEARCH_INDEX) {
      searchResults.innerHTML = `<div style="padding:28px;text-align:center;color:var(--ink-muted)">Loading search index across all 25 volumes…</div>`;
      await ensureSearchIndex();
    }
    runSearch();
  }

  function closeSearch() {
    state.searchOpen = false;
    searchBackdrop.classList.remove('open');
    searchBackdrop.setAttribute('aria-hidden', 'true');
  }

  function runSearch() {
    const index = window.__ETFI_SEARCH_INDEX || [];
    const q = searchInput.value.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);
    const filt = state.searchFilter;

    if (!terms.length && filt === 'all') {
      // Show quick jump categories + top suggestions
      state.searchMatches = CATEGORIES.slice(0, 10).map(c => ({ kind: 'cat', c }));
      searchCountLabel.textContent = `${formatNum(index.length)} entries indexed`;
      searchResults.innerHTML = `
        <div style="padding:6px 12px 4px;font-family:var(--font-mono);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-faint)">Jump to Category</div>
        ${state.searchMatches.map((m, idx) => `
          <div class="search-result-row ${idx === 0 ? 'selected' : ''}" data-sidx="${idx}">
            <div class="search-result-main">
              <div class="search-result-title">
                <span class="sidebar-dot" style="background:${m.c.accent}"></span>
                ${esc(m.c.title)}
              </div>
              <div class="search-result-desc">${esc(m.c.desc)}</div>
            </div>
            <span class="search-result-cat">${formatNum(m.c.stats.links)} links</span>
          </div>
        `).join('')}
      `;
      state.searchSelected = 0;
      bindSearchRows();
      return;
    }

    const scored = [];
    for (let i = 0; i < index.length; i++) {
      const r = index[i]; // [catSlug, secId, secTitle, title, url, desc, flags, domain]
      const flags = r[6];
      if (filt === 'star' && !(flags & 1)) continue;
      if (filt === 'index' && !(flags & 2)) continue;
      if (filt === 'new' && !(flags & 4)) continue;
      if (flags & 8) continue;

      const tLow = r[3].toLowerCase();
      const dLow = r[5].toLowerCase();
      const domLow = r[7].toLowerCase();
      const sLow = r[2].toLowerCase();

      let score = 0;
      let ok = true;
      for (let ti = 0; ti < terms.length; ti++) {
        const term = terms[ti];
        if (tLow.startsWith(term)) score += 16;
        else if (tLow.includes(term)) score += 10;
        else if (domLow.includes(term)) score += 7;
        else if (sLow.includes(term)) score += 4;
        else if (dLow.includes(term)) score += 2;
        else { ok = false; break; }
      }
      if (!ok) continue;
      if (flags & 1) score += 3;
      scored.push({ score, r });
    }

    scored.sort((a, b) => b.score - a.score);
    const top = scored.slice(0, 60);
    state.searchMatches = top.map(x => ({ kind: 'item', r: x.r }));
    state.searchSelected = 0;
    searchCountLabel.textContent = `${formatNum(scored.length)} match${scored.length === 1 ? '' : 'es'}`;

    if (!top.length) {
      searchResults.innerHTML = `<div style="padding:36px;text-align:center;color:var(--ink-muted)">No matches for "<strong>${esc(searchInput.value)}</strong>". Try a shorter keyword.</div>`;
      return;
    }

    searchResults.innerHTML = top.map(({ r }, idx) => {
      const cm = CAT_MAP[r[0]];
      const isStar = r[6] & 1;
      return `
        <div class="search-result-row ${idx === 0 ? 'selected' : ''}" data-sidx="${idx}">
          <div class="search-result-main">
            <div class="search-result-title">
              ${isStar ? '<span style="color:var(--gold)">★</span>' : ''}
              <span>${highlight(r[3], q)}</span>
            </div>
            <div class="search-result-desc">${r[7] ? `<span style="color:var(--accent)">${highlight(r[7], q)}</span> · ` : ''}${highlight(r[5] || r[2], q)}</div>
          </div>
          <span class="search-result-cat">${cm ? esc(cm.title) : esc(r[0])}</span>
        </div>
      `;
    }).join('');
    bindSearchRows();
  }

  function bindSearchRows() {
    searchResults.querySelectorAll('.search-result-row').forEach(row => {
      row.addEventListener('click', () => activateSearchMatch(Number(row.getAttribute('data-sidx'))));
    });
  }

  function activateSearchMatch(idx) {
    const m = state.searchMatches[idx];
    if (!m) return;
    closeSearch();
    if (m.kind === 'cat') {
      location.hash = `#/cat/${m.c.slug}`;
    } else {
      const r = m.r;
      const cm = CAT_MAP[r[0]];
      openLinkPreview({
        t: r[3],
        u: r[4],
        d: r[5],
        dom: r[7],
        c: r[0],
        s: (r[6] & 1) ? 1 : 0,
        idx: (r[6] & 2) ? 1 : 0,
        n: (r[6] & 4) ? 1 : 0,
        int: (r[6] & 8) ? 1 : 0,
        tint: pickCardTint(r[7] || r[3], cm ? cm.accent : undefined),
      });
    }
  }

  let sDeb;
  searchInput.addEventListener('input', () => {
    clearTimeout(sDeb);
    sDeb = setTimeout(runSearch, 90);
  });

  // Global keyboard shortcuts
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      state.searchOpen ? closeSearch() : openSearch();
      return;
    }
    if (state.searchOpen) {
      if (e.key === 'Escape') { closeSearch(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const len = state.searchMatches.length;
        if (!len) return;
        state.searchSelected = (state.searchSelected + (e.key === 'ArrowDown' ? 1 : -1) + len) % len;
        const rows = searchResults.querySelectorAll('.search-result-row');
        rows.forEach((r, i) => r.classList.toggle('selected', i === state.searchSelected));
        if (rows[state.searchSelected]) rows[state.searchSelected].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        activateSearchMatch(state.searchSelected);
      }
      return;
    }
    if (!typing && e.key === '/') {
      e.preventDefault();
      openSearch();
    } else if (!typing && e.key.toLowerCase() === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      toggleTheme();
    } else if (e.key === 'Escape') {
      if (compassPortal.classList.contains('open')) closeCompass();
      else if (previewOpen) closeLinkPreview();
      else closeDrawer();
    }
  });

  /* --------------------------------------------------------------------------
     ROUTER
     -------------------------------------------------------------------------- */
  function route() {
    closeDrawer();
    const raw = (location.hash || '#/').replace(/^#\/?/, '');
    const [pathPart, anchorPart] = raw.split('#');
    const parts = pathPart.split('/').filter(Boolean);

    if (!parts.length) {
      state.view = 'home';
      state.catSlug = null;
      syncNav();
      renderHome();
      window.scrollTo({ top: 0 });
    } else if (parts[0] === 'cat' && parts[1]) {
      const changed = state.catSlug !== parts[1];
      state.view = 'cat';
      state.catSlug = parts[1];
      state.anchor = anchorPart || null;
      if (changed) {
        state.catQuery = '';
        state.catFilter = 'all';
        window.scrollTo({ top: 0 });
      }
      syncNav();
      renderCategory(parts[1], state.anchor);
    } else if (parts[0] === 'top-picks') {
      state.view = 'top-picks';
      state.catSlug = null;
      syncNav();
      renderIndexCollection('top-picks');
      window.scrollTo({ top: 0 });
    } else if (parts[0] === 'bookmarks') {
      state.view = 'bookmarks';
      state.catSlug = null;
      syncNav();
      renderBookmarks();
      window.scrollTo({ top: 0 });
    } else {
      state.view = 'home';
      syncNav();
      renderHome();
    }
  }

  window.addEventListener('hashchange', route);
  updateBookmarkBadge();
  route();
})();
