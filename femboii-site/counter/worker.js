/* ============================================================
   femboii.com view counter — Cloudflare Worker + D1
   GET  /views?slug=sour        -> { views }
   POST /hit  { slug, token }   -> { views, counted }
   A view counts only if:
     - the visitor passed Cloudflare Turnstile (invisible human check)
     - the page really exists on the site
     - this visitor hasn't been counted on this page today
     - this visitor hasn't hit the daily cap across all pages
   No IP addresses are stored: only a salted, one-way hash that changes daily.
   ============================================================ */

const SLUG_RE = /^[a-z0-9_-]{1,32}$/;
const DAILY_CAP_PER_VISITOR = 40;   // max pages one visitor can add views to per day

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const site = (env.SITE || 'https://femboii.com').replace(/\/$/, '');
    const allowed = [site, site.replace('://', '://www.')];
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : site,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      if (req.method === 'GET' && url.pathname === '/views') {
        const slug = url.searchParams.get('slug') || '';
        if (!SLUG_RE.test(slug)) return json({ error: 'bad slug' }, 400);
        const row = await env.DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
        return json({ views: row ? row.n : 0 });
      }

      if (req.method === 'POST' && url.pathname === '/hit') {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);
        const body = await req.json().catch(() => ({}));
        const slug = String(body.slug || '');
        const token = String(body.token || '');
        if (!SLUG_RE.test(slug) || !token || token.length > 4096) return json({ error: 'bad request' }, 400);

        const ip = req.headers.get('CF-Connecting-IP') || '';

        // 1) human check
        const form = new FormData();
        form.append('secret', env.TURNSTILE_SECRET);
        form.append('response', token);
        if (ip) form.append('remoteip', ip);
        const ver = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form }).then(r => r.json());
        const hostOk = ver.hostname && allowed.some(a => new URL(a).hostname === ver.hostname);
        if (!ver.success || !hostOk) return json({ error: 'human check failed' }, 403);

        // 2) page must exist (cached for an hour so we don't spam GitHub)
        const page = await fetch(`${site}/${slug}/`, { method: 'HEAD', cf: { cacheTtl: 3600, cacheEverything: true } });
        if (!page.ok) return json({ error: 'no such page' }, 404);

        // 3) one view per visitor per page per day, using a salted daily hash (no raw IPs stored)
        const day = new Date().toISOString().slice(0, 10);
        const ua = (req.headers.get('User-Agent') || '').slice(0, 300);
        const visitor = await sha256(`${env.SALT}|${ip}|${ua}|${day}`);
        const seenKey = await sha256(`${visitor}|${slug}`);

        // 4) daily cap per visitor across all pages
        await env.DB.prepare('INSERT INTO caps (k, day, n) VALUES (?, ?, 0) ON CONFLICT(k) DO NOTHING').bind(visitor, day).run();
        const cap = await env.DB.prepare('SELECT n FROM caps WHERE k = ?').bind(visitor).first();
        if (cap && cap.n >= DAILY_CAP_PER_VISITOR) {
          const row = await env.DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
          return json({ views: row ? row.n : 0, counted: false });
        }

        const ins = await env.DB.prepare('INSERT OR IGNORE INTO seen (k, day) VALUES (?, ?)').bind(seenKey, day).run();
        let counted = false;
        if (ins.meta && ins.meta.changes === 1) {
          counted = true;
          await env.DB.batch([
            env.DB.prepare('INSERT INTO views (slug, n) VALUES (?, 1) ON CONFLICT(slug) DO UPDATE SET n = n + 1').bind(slug),
            env.DB.prepare('UPDATE caps SET n = n + 1 WHERE k = ?').bind(visitor),
          ]);
        }

        // tidy up old rows now and then
        if (Math.random() < 0.02) {
          ctx.waitUntil(env.DB.batch([
            env.DB.prepare('DELETE FROM seen WHERE day < ?').bind(day),
            env.DB.prepare('DELETE FROM caps WHERE day < ?').bind(day),
          ]));
        }

        const row = await env.DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
        return json({ views: row ? row.n : 0, counted });
      }

      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'server error' }, 500);
    }
  },
};

async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
