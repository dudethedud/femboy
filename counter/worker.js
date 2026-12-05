/* ============================================================
   femboii.com API: Cloudflare Worker + D1
   ------------------------------------------------------------
   View counter
     GET  /views?slug=sour        -> { views }
     GET  /stats                  -> { views: { slug: n, ... } }      (front page)
     POST /hit  { slug, token }   -> { views, counted }
   Profile submissions (staff, with an invite code)
     POST /submit/check  { code }                       -> { slug, role }
     POST /submit/start  { code, profile, files:[{name,size}] } -> { id, chunk }
     PUT  /submit/chunk?id=&name=&i=   (raw bytes, one piece of one file)
     POST /submit/finish { id }
   Intake (the GitHub Action, Authorization: Bearer ACTION_KEY)
     GET  /queue   POST /queue/take {id}   GET /queue/sub?id=   GET /queue/chunk?id=&name=&i=   POST /queue/done {id,ok,pr,msg}
   Admin (the site owner's admin page, Authorization: Bearer ADMIN_KEY)
     GET /admin/invites   POST /admin/invite {slug,role,note}   POST /admin/revoke {slug}
     GET /admin/subs      GET /admin/sub?id=   GET /admin/chunk?id=&name=&i=

   Secrets (set in Cloudflare only, never in the repo): TURNSTILE_SECRET, SALT, ACTION_KEY, ADMIN_KEY
   Vars: SITE (https://femboii.com). Binding: DB (D1).

   A view counts only if the visitor passed Turnstile, the page exists, and this visitor
   hasn't been counted on this page today (salted daily hash, no IPs stored).
   A submission needs a valid invite code. Each code belongs to exactly one page (slug) and one rank,
   both chosen by the owner, so staff can't make extra pages or promote themselves. Files are stored
   in D1 in pieces until the GitHub Action turns them into a pull request; nothing goes live until the
   owner merges that pull request.
   ============================================================ */

const SLUG_RE = /^[a-z0-9_-]{1,32}$/;
const DAILY_CAP_PER_VISITOR = 40;
const ROLES = ['owner', 'co-owner', 'admin', 'mod', 'helper', 'staff'];
const RESERVED = new Set(['dashboard', 'counter', 'tools', 'profiles', 'index', '404', 'favicon', 'icon-192', 'icon-512',
  'apple-touch-icon', 'site', 'site-config', 'cname', 'assets', 'api', 'admin', 'www', 'static', 'robots', 'sitemap']);

const CHUNK = 1_800_000;                 // D1 rows are capped at 2 MB
const MB = 1048576;
const MAX_TOTAL = 45 * MB, MAX_FILES = 40, MAX_PROFILE = 100_000, STARTS_PER_DAY = 6;
const IMG = ['png', 'jpg', 'webp', 'gif'], VID = ['mp4', 'webm'], AUD = ['mp3', 'm4a', 'ogg', 'wav', 'aac'];
// what a file may be called (the dashboard names them this way) -> allowed extensions and max size
const FILE_RULES = [
  [/^avatar\.([a-z0-9]+)$/, IMG, 4 * MB],
  [/^background\.([a-z0-9]+)$/, IMG.concat(VID), 22 * MB],
  [/^(?:cursor|preview)\.([a-z0-9]+)$/, IMG, 4 * MB],
  [/^badges\/badge-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, IMG, 1 * MB],
  [/^gallery\/pic-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, IMG, 4 * MB],
  [/^games\/game-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, IMG, 2 * MB],
  [/^music\/track-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, AUD, 12 * MB],
];
function fileRule(name) {
  for (const [re, exts, max] of FILE_RULES) { const m = re.exec(name); if (m) return exts.includes(m[1]) ? max : 0; }
  return 0;
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), p = url.pathname;
    const site = (env.SITE || 'https://femboii.com').replace(/\/$/, '');
    const allowed = [site, site.replace('://', '://www.')].concat(env.DEV_ORIGIN ? [env.DEV_ORIGIN] : []);
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : site,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '600',
      'Vary': 'Origin',
    };
    const json = (obj, status = 200, cache = 'no-store') =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': cache } });
    const body = async () => { try { const t = await req.text(); return t.length > 400_000 ? {} : JSON.parse(t); } catch { return {}; } };
    const DB = env.DB;

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      /* ---------------- views ---------------- */
      if (req.method === 'GET' && p === '/views') {
        const slug = url.searchParams.get('slug') || '';
        if (!SLUG_RE.test(slug)) return json({ error: 'bad slug' }, 400);
        const row = await DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
        return json({ views: row ? row.n : 0 });
      }

      if (req.method === 'GET' && p === '/stats') {
        const { results } = await DB.prepare('SELECT slug, n FROM views').all();
        const views = {}; for (const r of results) views[r.slug] = r.n;
        return json({ views }, 200, 'public, max-age=60');
      }

      if (req.method === 'POST' && p === '/hit') {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);
        const b = await body();
        const slug = String(b.slug || ''), token = String(b.token || '');
        if (!SLUG_RE.test(slug) || !token || token.length > 4096) return json({ error: 'bad request' }, 400);
        const ip = req.headers.get('CF-Connecting-IP') || '';

        const form = new FormData();
        form.append('secret', env.TURNSTILE_SECRET);
        form.append('response', token);
        if (ip) form.append('remoteip', ip);
        const ver = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form }).then(r => r.json());
        const hostOk = ver.hostname && allowed.some(a => new URL(a).hostname === ver.hostname);
        if (!ver.success || !hostOk) return json({ error: 'human check failed' }, 403);

        // page must exist (cached for an hour)
        const page = await fetch(`${site}/${slug}`, { method: 'HEAD', cf: { cacheTtl: 3600, cacheEverything: true } });
        if (!page.ok) return json({ error: 'no such page' }, 404);

        const day = today();
        const ua = (req.headers.get('User-Agent') || '').slice(0, 300);
        const visitor = await sha256(`${env.SALT}|${ip}|${ua}|${day}`);
        const seenKey = await sha256(`${visitor}|${slug}`);

        await DB.prepare('INSERT INTO caps (k, day, n) VALUES (?, ?, 0) ON CONFLICT(k) DO NOTHING').bind(visitor, day).run();
        const cap = await DB.prepare('SELECT n FROM caps WHERE k = ?').bind(visitor).first();
        if (cap && cap.n >= DAILY_CAP_PER_VISITOR) {
          const row = await DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
          return json({ views: row ? row.n : 0, counted: false });
        }
        const ins = await DB.prepare('INSERT OR IGNORE INTO seen (k, day) VALUES (?, ?)').bind(seenKey, day).run();
        let counted = false;
        if (ins.meta && ins.meta.changes === 1) {
          counted = true;
          await DB.batch([
            DB.prepare('INSERT INTO views (slug, n) VALUES (?, 1) ON CONFLICT(slug) DO UPDATE SET n = n + 1').bind(slug),
            DB.prepare('UPDATE caps SET n = n + 1 WHERE k = ?').bind(visitor),
          ]);
        }
        if (Math.random() < 0.02) {
          ctx.waitUntil(DB.batch([
            DB.prepare('DELETE FROM seen WHERE day < ?').bind(day),
            DB.prepare('DELETE FROM caps WHERE day < ?').bind(day),
          ]));
        }
        const row = await DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
        return json({ views: row ? row.n : 0, counted });
      }

      /* ---------------- submissions (staff) ---------------- */
      if (p.startsWith('/submit/')) {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);

        if (req.method === 'POST' && (p === '/submit/check' || p === '/submit/start')) {
          const b = await body();
          const inv = await findInvite(env, b.code);
          if (!inv) return json({ error: 'That invite code isn\'t valid. Ask sour for a new one.' }, 403);
          if (p === '/submit/check') return json({ slug: inv.slug, role: inv.role });

          const day = today(), starts = inv.day === day ? inv.starts : 0;
          if (starts >= STARTS_PER_DAY) return json({ error: 'You\'ve sent your page a lot today. Try again tomorrow.' }, 429);

          const profile = typeof b.profile === 'string' ? b.profile : '';
          if (!profile || profile.length > MAX_PROFILE) return json({ error: 'Your page settings are missing or too big.' }, 400);
          try { const o = JSON.parse(profile); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; } catch { return json({ error: 'Your page settings are broken.' }, 400); }

          const files = Array.isArray(b.files) ? b.files : [];
          if (files.length > MAX_FILES) return json({ error: 'Too many files.' }, 400);
          const seen = new Set(); let total = 0; const manifest = [];
          for (const f of files) {
            const name = String(f && f.name || ''), size = Number(f && f.size);
            const max = fileRule(name);
            if (!max || seen.has(name)) return json({ error: `This file isn't allowed: ${name.slice(0, 60)}` }, 400);
            if (!Number.isInteger(size) || size < 1 || size > max) return json({ error: `${name} is too big (max ${Math.round(max / MB)} MB).` }, 400);
            seen.add(name); total += size; manifest.push({ name, size, n: Math.ceil(size / CHUNK) });
          }
          if (total > MAX_TOTAL) return json({ error: `All your files together are ${Math.round(total / MB)} MB. The limit is ${MAX_TOTAL / MB} MB.` }, 400);

          // an unfinished earlier submission for this page is replaced by this one
          const old = await DB.prepare("SELECT id FROM subs WHERE slug = ? AND status IN ('uploading','ready')").bind(inv.slug).all();
          const id = randHex(16), now = Date.now();
          await DB.batch([
            ...old.results.map(o => DB.prepare('DELETE FROM chunks WHERE sub = ?').bind(o.id)),
            DB.prepare("UPDATE subs SET status = 'replaced', updated = ? WHERE slug = ? AND status IN ('uploading','ready')").bind(now, inv.slug),
            DB.prepare('INSERT INTO subs (id, slug, role, status, created, updated, profile, files, bytes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(id, inv.slug, inv.role, 'uploading', now, now, profile, JSON.stringify(manifest), total),
            DB.prepare('UPDATE invites SET day = ?, starts = ? WHERE slug = ?').bind(day, starts + 1, inv.slug),
          ]);
          ctx.waitUntil(cleanup(env));
          return json({ id, slug: inv.slug, chunk: CHUNK });
        }

        if (req.method === 'PUT' && p === '/submit/chunk') {
          const sub = await openSub(env, url.searchParams.get('id'));
          if (!sub) return json({ error: 'This upload expired. Please send your page again.' }, 404);
          const name = url.searchParams.get('name') || '', i = Number(url.searchParams.get('i'));
          const f = JSON.parse(sub.files).find(x => x.name === name);
          if (!f || !Number.isInteger(i) || i < 0 || i >= f.n) return json({ error: 'bad piece' }, 400);
          const expect = i < f.n - 1 ? CHUNK : f.size - CHUNK * (f.n - 1);
          const len = Number(req.headers.get('Content-Length') || 0);
          if (len && len !== expect) return json({ error: 'bad size' }, 400);
          const buf = await req.arrayBuffer();
          if (buf.byteLength !== expect) return json({ error: 'bad size' }, 400);
          await DB.prepare('INSERT OR REPLACE INTO chunks (sub, name, i, data) VALUES (?, ?, ?, ?)').bind(sub.id, name, i, buf).run();
          return json({ ok: true });
        }

        if (req.method === 'POST' && p === '/submit/finish') {
          const b = await body();
          const sub = await openSub(env, b.id);
          if (!sub) return json({ error: 'This upload expired. Please send your page again.' }, 404);
          const { results } = await DB.prepare('SELECT name, COUNT(*) AS c, SUM(LENGTH(data)) AS s FROM chunks WHERE sub = ? GROUP BY name').bind(sub.id).all();
          const got = Object.fromEntries(results.map(r => [r.name, r]));
          for (const f of JSON.parse(sub.files)) {
            const g = got[f.name];
            if (!g || g.c !== f.n || g.s !== f.size) return json({ error: `${f.name} didn't upload completely. Please try again.` }, 400);
          }
          await DB.prepare("UPDATE subs SET status = 'ready', updated = ? WHERE id = ?").bind(Date.now(), sub.id).run();
          return json({ ok: true, slug: sub.slug });
        }
        return json({ error: 'not found' }, 404);
      }

      /* ---------------- intake (GitHub Action) ---------------- */
      if (p.startsWith('/queue')) {
        if (!(await keyOk(req, env.ACTION_KEY))) return json({ error: 'unauthorized' }, 401);
        if (req.method === 'GET' && p === '/queue') {
          const stale = Date.now() - 3600_000;
          const { results } = await DB.prepare("SELECT id, slug, role, created, files, bytes FROM subs WHERE status = 'ready' OR (status = 'taken' AND updated < ?) ORDER BY created LIMIT 10").bind(stale).all();
          return json({ subs: results.map(r => ({ ...r, files: JSON.parse(r.files) })) });
        }
        if (req.method === 'POST' && p === '/queue/take') {
          const b = await body(), stale = Date.now() - 3600_000;
          const r = await DB.prepare("UPDATE subs SET status = 'taken', updated = ? WHERE id = ? AND (status = 'ready' OR (status = 'taken' AND updated < ?))").bind(Date.now(), String(b.id || ''), stale).run();
          return r.meta.changes === 1 ? json({ ok: true }) : json({ error: 'not available' }, 409);
        }
        if (req.method === 'GET' && p === '/queue/sub') return subDetails(env, json, url.searchParams.get('id'));
        if (req.method === 'GET' && p === '/queue/chunk') return chunkResponse(env, json, url.searchParams, cors);
        if (req.method === 'POST' && p === '/queue/done') {
          const b = await body();
          const pr = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+$/.test(String(b.pr || '')) ? b.pr : null;
          await DB.prepare("UPDATE subs SET status = ?, pr = ?, msg = ?, updated = ? WHERE id = ? AND status = 'taken'")
            .bind(b.ok ? 'pr' : 'failed', pr, String(b.msg || '').slice(0, 500), Date.now(), String(b.id || '')).run();
          return json({ ok: true });
        }
        return json({ error: 'not found' }, 404);
      }

      /* ---------------- admin (site owner) ---------------- */
      if (p.startsWith('/admin/')) {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);
        if (!(await keyOk(req, env.ADMIN_KEY))) return json({ error: 'Wrong admin key.' }, 401);
        if (req.method === 'GET' && p === '/admin/invites') {
          const { results } = await DB.prepare('SELECT slug, role, note, created, revoked FROM invites ORDER BY created DESC').all();
          return json({ invites: results });
        }
        if (req.method === 'POST' && p === '/admin/invite') {
          const b = await body();
          const slug = String(b.slug || '').toLowerCase(), role = String(b.role || 'staff'), note = String(b.note || '').slice(0, 80);
          if (!SLUG_RE.test(slug) || RESERVED.has(slug)) return json({ error: 'Page names use a-z, 0-9, _ and -, up to 32 characters, and some names are reserved.' }, 400);
          if (!ROLES.includes(role)) return json({ error: 'Unknown rank.' }, 400);
          const code = makeCode();
          await DB.prepare(`INSERT INTO invites (slug, code_hash, role, note, created, revoked, day, starts) VALUES (?, ?, ?, ?, ?, 0, '', 0)
            ON CONFLICT(slug) DO UPDATE SET code_hash = excluded.code_hash, role = excluded.role, note = excluded.note, created = excluded.created, revoked = 0`)
            .bind(slug, await codeHash(env, code), role, note, Date.now()).run();
          return json({ slug, role, code });
        }
        if (req.method === 'POST' && p === '/admin/revoke') {
          const b = await body();
          await DB.prepare('UPDATE invites SET revoked = 1 WHERE slug = ?').bind(String(b.slug || '')).run();
          return json({ ok: true });
        }
        if (req.method === 'GET' && p === '/admin/subs') {
          const { results } = await DB.prepare("SELECT id, slug, role, status, created, updated, bytes, pr, msg FROM subs WHERE status != 'uploading' OR updated > ? ORDER BY created DESC LIMIT 60").bind(Date.now() - 3 * 3600_000).all();
          return json({ subs: results });
        }
        if (req.method === 'GET' && p === '/admin/sub') return subDetails(env, json, url.searchParams.get('id'));
        if (req.method === 'GET' && p === '/admin/chunk') return chunkResponse(env, json, url.searchParams, cors);
        return json({ error: 'not found' }, 404);
      }

      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'server error' }, 500);
    }
  },
};

/* ---------------- helpers ---------------- */
function today() { return new Date().toISOString().slice(0, 10); }
async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function randHex(n) { return [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join(''); }
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';           // no 0/O, 1/I/L
function makeCode() {
  const out = []; const r = crypto.getRandomValues(new Uint8Array(24));
  for (const b of r) { if (b < ALPHA.length * 8) out.push(ALPHA[b % ALPHA.length]); if (out.length === 12) break; }
  while (out.length < 12) out.push(ALPHA[crypto.getRandomValues(new Uint8Array(1))[0] % ALPHA.length]);
  return `${out.slice(0, 4).join('')}-${out.slice(4, 8).join('')}-${out.slice(8).join('')}`;
}
function normCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24); }
async function codeHash(env, code) { return sha256(`invite|${env.SALT}|${normCode(code)}`); }
async function findInvite(env, code) {
  if (normCode(code).length !== 12) return null;
  const inv = await env.DB.prepare('SELECT slug, role, revoked, day, starts FROM invites WHERE code_hash = ?').bind(await codeHash(env, code)).first();
  return inv && !inv.revoked ? inv : null;
}
// compares hashes so the check takes the same time whatever the guess
async function keyOk(req, key) {
  if (!key || key.length < 16) return false;
  const got = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const [a, b] = await Promise.all([sha256('k|' + got), sha256('k|' + key)]);
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function openSub(env, id) {
  if (!/^[0-9a-f]{32}$/.test(String(id || ''))) return null;
  const s = await env.DB.prepare("SELECT id, slug, files FROM subs WHERE id = ? AND status = 'uploading' AND created > ?").bind(id, Date.now() - 3 * 3600_000).first();
  return s || null;
}
async function subDetails(env, json, id) {
  const s = await env.DB.prepare('SELECT id, slug, role, status, created, profile, files FROM subs WHERE id = ?').bind(String(id || '')).first();
  if (!s) return json({ error: 'not found' }, 404);
  return json({ ...s, files: JSON.parse(s.files) });
}
async function chunkResponse(env, json, q, cors) {
  const row = await env.DB.prepare('SELECT data FROM chunks WHERE sub = ? AND name = ? AND i = ?').bind(q.get('id') || '', q.get('name') || '', Number(q.get('i'))).first();
  if (!row) return json({ error: 'not found' }, 404);
  return new Response(new Uint8Array(row.data), { headers: { ...cors, 'Content-Type': 'application/octet-stream', 'Cache-Control': 'no-store' } });
}
// drop pieces of abandoned uploads (3 h) and of anything older than 14 days
async function cleanup(env) {
  const now = Date.now();
  const { results } = await env.DB.prepare("SELECT id FROM subs WHERE files != '[]' AND ((status = 'uploading' AND created < ?) OR created < ?) LIMIT 50").bind(now - 3 * 3600_000, now - 14 * 86400_000).all();
  if (!results.length) return;
  await env.DB.batch(results.flatMap(r => [
    env.DB.prepare('DELETE FROM chunks WHERE sub = ?').bind(r.id),
    env.DB.prepare("UPDATE subs SET status = CASE WHEN status = 'uploading' THEN 'expired' ELSE status END, files = '[]', profile = CASE WHEN created < ? THEN '{}' ELSE profile END WHERE id = ?").bind(now - 14 * 86400_000, r.id),
  ]));
}
