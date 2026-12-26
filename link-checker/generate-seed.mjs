/**
 * Generates batched Cloudflare D1 SQL seed files directly from ../data/categories/*.js
 * Produces safe, idempotent INSERT OR IGNORE statements split into manageable chunks.
 * Usage: node generate-seed.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATS_DIR = path.resolve(__dirname, '..', 'data', 'categories');
const SEED_DIR = path.join(__dirname, 'seed');
const ROWS_PER_FILE = 1500;
const ROWS_PER_STMT = 25;

fs.rmSync(SEED_DIR, { recursive: true, force: true });
fs.mkdirSync(SEED_DIR, { recursive: true });

function sqlStr(val) {
  return "'" + String(val ?? '').replace(/'/g, "''").replace(/\r|\n/g, ' ') + "'";
}

function hashUrl(url) {
  return crypto.createHash('sha256').update(url).digest('hex').slice(0, 24);
}

function extractDomain(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

// Load all category JS modules safely in a sandboxed VM context
const cache = Object.create(null);
const ctx = { window: { __ETFI_REGISTER: (slug, data) => { cache[slug] = data; } } };
vm.createContext(ctx);

for (const fn of fs.readdirSync(CATS_DIR).sort()) {
  if (!fn.endsWith('.js')) continue;
  const code = fs.readFileSync(path.join(CATS_DIR, fn), 'utf8');
  vm.runInContext(code, ctx);
}

const seen = new Set();
const rows = [];
const now = Math.floor(Date.now() / 1000);
let torCount = 0;

function addLink(url, title, category) {
  if (!url || !/^https?:\/\//i.test(url)) return;
  const cleanUrl = url.trim();
  if (seen.has(cleanUrl)) return;
  seen.add(cleanUrl);

  const dom = extractDomain(cleanUrl);
  const isTor = dom.endsWith('.onion');
  if (isTor) torCount++;

  rows.push({
    url_hash: hashUrl(cleanUrl),
    url: cleanUrl,
    domain: dom,
    category,
    title: (title || dom || 'Link').slice(0, 140),
    status: isTor ? 'tor' : 'unchecked',
    created_at: now,
  });
}

function walkItems(items, catSlug) {
  for (const it of items || []) {
    if (it.u && !it.int) addLink(it.u, it.t, catSlug);
    for (const ex of it.x || []) {
      if (ex.u && !ex.int) addLink(ex.u, `${it.t} (${ex.l})`, catSlug);
    }
    if (it.sub) walkItems(it.sub, catSlug);
  }
}

for (const [slug, cat] of Object.entries(cache)) {
  for (const sec of cat.sections || []) {
    walkItems(sec.items, slug);
    for (const sub of sec.subs || []) {
      walkItems(sub.items, slug);
    }
  }
}

// Write chunked SQL files (each <= ~400 KB for fast, reliable wrangler d1 execute)
let fileIdx = 1;
const generatedFiles = [];
for (let i = 0; i < rows.length; i += ROWS_PER_FILE) {
  const chunk = rows.slice(i, i + ROWS_PER_FILE);
  const lines = [
    `-- Explore The Free Internet — D1 Seed Batch ${fileIdx} (${chunk.length} unique URLs)`,
  ];

  for (let j = 0; j < chunk.length; j += ROWS_PER_STMT) {
    const group = chunk.slice(j, j + ROWS_PER_STMT);
    const values = group.map(r =>
      `(${sqlStr(r.url_hash)},${sqlStr(r.url)},${sqlStr(r.domain)},${sqlStr(r.category)},${sqlStr(r.title)},${sqlStr(r.status)},${r.created_at})`
    ).join(',\n');
    lines.push(
      `INSERT OR IGNORE INTO links (url_hash, url, domain, category, title, status, created_at) VALUES\n${values};`
    );
  }

  const fname = `seed-${String(fileIdx).padStart(2, '0')}.sql`;
  fs.writeFileSync(path.join(SEED_DIR, fname), lines.join('\n\n') + '\n', 'utf8');
  generatedFiles.push(fname);
  fileIdx++;
}

console.log(`Generated ${generatedFiles.length} seed files in ${SEED_DIR}`);
console.log(`Total unique external URLs: ${rows.length} (Tor/.onion skipped from cron: ${torCount})`);
