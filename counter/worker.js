/* ============================================================
   femboii.com API: Cloudflare Worker + D1
   ------------------------------------------------------------
   View counter
     GET  /views?slug=sour        -> { views }
     GET  /stats                  -> { views: {slug:n}, ranks: {slug:rank} }   (front page)
     POST /hit  { slug, token }   -> { views, counted }
   Accounts (Log in with Discord; only members of the Soft Hearts server)
     GET  /auth/login?to=dashboard|admin|templates|home   -> Discord -> /auth/callback -> back to the site with #session=...
     GET  /me                     -> account, page status, rank          (Authorization: Bearer <session>)
     POST /me/request {slug}      -> ask the owner for femboii.com/<slug>
     POST /me/logout
     GET/POST /me/draft           -> the builder's autosaved settings
   Templates (shared looks: colours, fonts, effects, optionally the sharer's live background)
     GET  /templates?sort=top|new -> { templates:[...] }
     POST /templates/use {id}     -> counts a use
     POST /me/templates {name, look, withBg}   POST /me/templates/delete {id}  (own, or any for admins)
   Page submissions (approved accounts only)
     POST /submit/start  { profile, files:[{name,size}] } -> { id, chunk }
     PUT  /submit/chunk?id=&name=&i=   (base64 text of one piece of one file)
     POST /submit/finish { id }
   Intake (the GitHub Action, Authorization: Bearer ACTION_KEY)
     GET /queue   POST /queue/take {id}   GET /queue/sub?id=   GET /queue/chunk?id=&name=&i=   POST /queue/done {id,ok,pr,msg}
   Admin (owner: Discord login with an id in ADMIN_IDS, or Authorization: Bearer ADMIN_KEY)
     GET /admin/accounts   POST /admin/approve {id}   POST /admin/decline {id,reason}   POST /admin/ban {id}   POST /admin/unban {id}
     GET /admin/roles      POST /admin/roles {map}    POST /admin/refresh-ranks
     GET /admin/subs       GET /admin/sub?id=          GET /admin/chunk?id=&name=&i=

   Vars:    SITE, DISCORD_APP_ID, GUILD_ID, ALERT_CHANNEL_ID, ADMIN_IDS (comma separated Discord user ids)
   Secrets: TURNSTILE_SECRET, SALT, ACTION_KEY, ADMIN_KEY, DISCORD_CLIENT_SECRET, DISCORD_BOT_TOKEN
   Binding: DB (D1).  Never commit secrets: the repo is public.

   Rules: one page per Discord account; the owner approves the page name first and every version of
   the page after that (each one becomes a pull request). Rank comes from the person's Discord roles
   (mapped in the admin page), never from anything they send. Files wait in D1 as base64 text
   (cheap for the Worker to store and hand over) until the GitHub Action collects them.
   ============================================================ */

const SLUG_RE = /^[a-z0-9_-]{1,32}$/;
const TPL_MAX_PER_USER = 8;
const ID_RE = /^\d{15,21}$/;
const DAILY_CAP_PER_VISITOR = 40;
const RANKS = ['owner', 'co-owner', 'admin', 'mod', 'helper', 'staff', 'member'];
const RESERVED = new Set(['dashboard', 'counter', 'tools', 'profiles', 'index', '404', 'favicon', 'icon-192', 'icon-512',
  'apple-touch-icon', 'site', 'site-config', 'cname', 'assets', 'api', 'admin', 'www', 'static', 'robots', 'sitemap', 'orientation', 'templates', 'tpl', 'site-nav']);

const CHUNK = 1_398_000;                 // raw bytes per piece (a multiple of 3); as base64 that's 1,864,000 chars, under D1's 2 MB row cap
const MB = 1048576;
const MAX_TOTAL = 45 * MB, MAX_FILES = 40, MAX_PROFILE = 100_000, STARTS_PER_DAY = 6;
const SESSION_DAYS = 30;
const IMG = ['png', 'jpg', 'webp', 'gif'], VID = ['mp4', 'webm'], AUD = ['mp3', 'm4a', 'ogg', 'wav', 'aac'];
const FILE_RULES = [
  [/^avatar\.([a-z0-9]+)$/, IMG, 4 * MB],
  [/^background\.([a-z0-9]+)$/, IMG.concat(VID), 25 * MB],
  [/^(?:cursor|preview)\.([a-z0-9]+)$/, IMG, 4 * MB],
  [/^badges\/badge-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, IMG, 1 * MB],
  [/^gallery\/pic-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, IMG, 5 * MB],
  [/^games\/game-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, IMG, 2 * MB],
  [/^favs\/fav-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, IMG, 2 * MB],
  [/^music\/track-(?:[1-9]|[1-3][0-9])\.([a-z0-9]+)$/, AUD, 15 * MB],
];
function fileRule(name) {
  for (const [re, exts, max] of FILE_RULES) { const m = re.exec(name); if (m) return exts.includes(m[1]) ? max : 0; }
  return 0;
}
const b64len = n => 4 * Math.ceil(n / 3);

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
    const alert = text => ctx.waitUntil(discordAlert(env, text).catch(() => {}));

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    try {
      /* ---------------- views ---------------- */
      if (req.method === 'GET' && p === '/views') {
        const slug = url.searchParams.get('slug') || '';
        if (!SLUG_RE.test(slug)) return json({ error: 'bad slug' }, 400);
        const row = await DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
        return json({ views: row ? row.n : 0 });
      }

      /* ---------------- server tag (every page reps it): found from a member who wears it, cached an hour ---------------- */
      if (req.method === 'GET' && p === '/server-tag') {
        const key = new Request('https://cache.femboii/server-tag');
        const cache = globalThis.caches && caches.default, hit = cache && await cache.match(key);
        if (hit) return json(await hit.json(), 200, 'public, max-age=600');
        const out = { name: 'Soft Hearts', tag: null, badge: null };
        try {
          const g = await discordApi(env, `/guilds/${env.GUILD_ID}`);
          if (g && g.name) out.name = String(g.name).slice(0, 60);
          const pick = u => { const pg = u && u.primary_guild; if (pg && pg.identity_guild_id === String(env.GUILD_ID) && pg.tag) { out.tag = String(pg.tag).slice(0, 8); if (/^[0-9a-f]{32}$/i.test(pg.badge || '')) out.badge = `https://cdn.discordapp.com/guild-tag-badges/${env.GUILD_ID}/${pg.badge}.png?size=32`; return true; } return false; };
          // the owner first, then people with pages, then (if the bot may list members) anyone
          const ids = String(env.ADMIN_IDS || '').split(',').map(x => x.trim()).filter(Boolean);
          const rows = await DB.prepare("SELECT id FROM accounts WHERE slug IS NOT NULL AND status = 'approved' ORDER BY updated DESC LIMIT 15").all().catch(() => ({ results: [] }));
          for (const id of [...ids, ...rows.results.map(r => String(r.id))]) { if (pick(await discordApi(env, `/users/${id}`).catch(() => null))) break; }
          if (!out.tag) { const list = await discordApi(env, `/guilds/${env.GUILD_ID}/members?limit=1000`).catch(() => null); for (const m of list || []) if (pick(m.user)) break; }
        } catch {}
        if (cache) ctx.waitUntil(cache.put(key, new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': out.tag ? 'public, max-age=3600' : 'public, max-age=300' } })));
        return json(out, 200, 'public, max-age=600');
      }

      /* ---------------- exclusive tags: pages whose owner wears one of these servers' tags show it too ---------------- */
      if (req.method === 'GET' && p === '/page-tags') {
        const cache = globalThis.caches && caches.default;
        const K = n => new Request('https://cache.femboii/' + n);
        const hit = cache && await cache.match(K('page-tags-v2'));
        if (hit) return json(await hit.json(), 200, 'public, max-age=300');
        const good = cache && await cache.match(K('page-tags-good')).then(r => r && r.json()).catch(() => null);
        const out = { tags: {} };
        let failed = false;
        try {
          const servers = [];
          for (const code of EXTRA_TAG_INVITES) {
            // a server's id never changes: remember it for a week (with the bot's login, so Discord doesn't rate-limit shared IPs)
            let sv = cache && await cache.match(K('invite-' + code)).then(r => r && r.json()).catch(() => null);
            if (!sv) {
              const inv = await discordApi(env, `/invites/${code}`).catch(() => null);
              if (inv && inv.guild && /^\d+$/.test(inv.guild.id)) { sv = { id: inv.guild.id, invite: code, name: String(inv.guild.name || code).slice(0, 60) }; if (cache) ctx.waitUntil(cache.put(K('invite-' + code), new Response(JSON.stringify(sv), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=604800' } }))); }
              else failed = true;
            }
            if (sv) servers.push(sv);
          }
          if (servers.length) {
            const owner = String(env.ADMIN_IDS || '').split(',')[0].trim();
            const rows = (await DB.prepare("SELECT id, slug FROM accounts WHERE slug IS NOT NULL AND status = 'approved'").all()).results;
            const people = rows.map(r => [String(r.id), r.slug]);
            if (owner && !people.some(([id]) => id === owner)) people.push([owner, env.OWNER_SLUG || 'sour']);
            for (const [id, slug] of people.slice(0, 60)) {
              let u = null;
              try { u = await discordApi(env, `/users/${id}`); } catch { failed = true; if (good && good.tags && good.tags[slug]) out.tags[slug] = good.tags[slug]; continue; }
              const pg = u && u.primary_guild, sv = pg && pg.identity_enabled !== false && pg.tag && servers.find(x => x.id === String(pg.identity_guild_id));
              if (sv) out.tags[slug] = { tag: String(pg.tag).slice(0, 8), badge: /^[0-9a-f]{32}$/i.test(pg.badge || '') ? `https://cdn.discordapp.com/guild-tag-badges/${sv.id}/${pg.badge}.png?size=32` : null, invite: sv.invite, name: sv.name };
            }
          }
        } catch { failed = true; }
        const res = failed && good && !Object.keys(out.tags).length ? good : out;   // a failed lookup never wipes everyone's tag
        if (cache) {
          ctx.waitUntil(cache.put(K('page-tags-v2'), new Response(JSON.stringify(res), { headers: { 'Content-Type': 'application/json', 'Cache-Control': failed ? 'public, max-age=60' : 'public, max-age=600' } })));
          if (!failed) ctx.waitUntil(cache.put(K('page-tags-good'), new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=604800' } })));
        }
        return json(res, 200, 'public, max-age=300');
      }

      /* ---------------- game icons: Steam store search (Steam has no browser CORS), cached a day ---------------- */
      if (req.method === 'GET' && p === '/game-search') {
        const q = (url.searchParams.get('q') || '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 60);
        if (q.length < 2) return json({ items: [] });
        const key = new Request('https://cache.femboii/game-search?q=' + encodeURIComponent(q));
        const cache = globalThis.caches && caches.default, hit = cache && await cache.match(key);
        if (hit) return json(await hit.json(), 200, 'public, max-age=86400');
        let items = [];
        try {
          const r = await fetch('https://store.steampowered.com/api/storesearch/?l=english&cc=US&term=' + encodeURIComponent(q), { headers: { 'User-Agent': 'femboii.com game icons' } });
          if (r.ok) items = ((await r.json()).items || []).filter(i => i.type === 'app' && Number.isInteger(i.id)).slice(0, 8).map(i => ({ id: i.id, name: String(i.name || '').slice(0, 100) }));
          else return json({ items: [], error: 'steam ' + r.status }, 502);
        } catch { return json({ items: [], error: 'steam unreachable' }, 502); }
        const out = { items };
        if (cache) ctx.waitUntil(cache.put(key, new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=86400' } })));
        return json(out, 200, 'public, max-age=86400');
      }

      /* ---------------- shared templates ---------------- */
      if (req.method === 'GET' && p === '/templates') {
        const order = url.searchParams.get('sort') === 'new' ? 'created DESC' : 'uses DESC, created DESC';
        const r = await DB.prepare(`SELECT id, owner, owner_name, owner_avatar, name, look, bg, poster, bg_type, uses, created FROM templates ORDER BY ${order} LIMIT 300`).all();
        const templates = (r.results || []).map(t => ({ ...t, look: JSON.parse(t.look) }));
        return new Response(JSON.stringify({ templates }), { headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
      }
      if (req.method === 'POST' && p === '/templates/use') {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);
        const b = await body(), id = String(b.id || '');
        if (!/^[a-z0-9]{8,24}$/.test(id)) return json({ error: 'bad id' }, 400);
        // once per visitor per template per day (salted hash, no IPs kept)
        const ip = req.headers.get('CF-Connecting-IP') || '', k = 'tu|' + await sha256(`${env.SALT || ''}|${today()}|${ip}|${id}`);
        const seen = await DB.prepare('INSERT OR IGNORE INTO seen (k, day) VALUES (?, ?)').bind(k, today()).run();
        if (seen.meta.changes) await DB.prepare('UPDATE templates SET uses = uses + 1 WHERE id = ?').bind(id).run();
        return json({ ok: true });
      }

      if (req.method === 'GET' && p === '/stats') {
        // ranks follow Discord roles by themselves: re-check everyone at most every 10 minutes, in the background
        const ra = await DB.prepare("SELECT v FROM settings WHERE k = 'ranksAt'").first().catch(() => null);
        if (!ra || Date.now() - Number(ra.v) > 600_000) {
          await DB.prepare("INSERT INTO settings (k, v) VALUES ('ranksAt', ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(String(Date.now())).run();
          ctx.waitUntil(refreshRanks(env).then(ch => { if (ch.length) return discordAlert(env, '🔁 ranks updated from Discord roles: ' + ch.map(c => `${c.slug || c.id} ${c.from} → ${c.to}`).join(', ')); }).catch(() => {}));
        }
        const [v, r] = await Promise.all([
          DB.prepare('SELECT slug, n FROM views').all(),
          DB.prepare("SELECT slug, rank FROM accounts WHERE status = 'approved' AND slug IS NOT NULL").all(),
        ]);
        const views = {}, ranks = {};
        for (const x of v.results) views[x.slug] = x.n;
        for (const x of r.results) ranks[x.slug] = x.rank;
        return json({ views, ranks }, 200, 'public, max-age=60');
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
            DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(Date.now()),
            DB.prepare('DELETE FROM oauth_states WHERE created < ?').bind(Date.now() - 3600_000),
          ]));
        }
        const row = await DB.prepare('SELECT n FROM views WHERE slug = ?').bind(slug).first();
        return json({ views: row ? row.n : 0, counted });
      }

      /* ---------------- Discord login ---------------- */
      if (req.method === 'GET' && p === '/auth/login') {
        if (!env.DISCORD_APP_ID || !env.DISCORD_CLIENT_SECRET) return Response.redirect(`${site}/dashboard/#error=login-off`, 302);
        const to = url.searchParams.get('to'), dest = ['admin', 'templates', 'home'].includes(to) ? to : 'dashboard';
        const state = randHex(16);
        await DB.prepare('INSERT INTO oauth_states (s, dest, created) VALUES (?, ?, ?)').bind(state, dest, Date.now()).run();
        const q = new URLSearchParams({ response_type: 'code', client_id: env.DISCORD_APP_ID, scope: 'identify', state,
          redirect_uri: `${url.origin}/auth/callback`, prompt: 'none' });
        return Response.redirect(`${env.DISCORD_WEB || 'https://discord.com'}/oauth2/authorize?${q}`, 302);
      }

      if (req.method === 'GET' && p === '/auth/callback') {
        const back = (dest, frag) => Response.redirect(`${site}${{ admin: '/dashboard/admin.html', templates: '/templates', home: '/' }[dest] || '/dashboard/'}#${frag}`, 302);
        const state = url.searchParams.get('state') || '', code = url.searchParams.get('code') || '';
        const st = /^[0-9a-f]{32}$/.test(state) ? await DB.prepare('DELETE FROM oauth_states WHERE s = ? AND created > ? RETURNING dest').bind(state, Date.now() - 900_000).first() : null;
        if (!st) return back('dashboard', 'error=expired');
        if (!code) return back(st.dest, 'error=cancelled');
        const tr = await fetch(`${dapi(env)}/oauth2/token`, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'DiscordBot (https://femboii.com, 1.0)' },
          body: new URLSearchParams({ client_id: env.DISCORD_APP_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: 'authorization_code', code, redirect_uri: `${url.origin}/auth/callback` }) });
        const tok = await tr.json().catch(() => ({}));
        if (!tok.access_token) { await logFail(env, `token ${tr.status} ${JSON.stringify(tok).slice(0, 200)}`); return back(st.dest, 'error=discord'); }
        const ur = await fetch(`${dapi(env)}/users/@me`, { headers: { Authorization: `Bearer ${tok.access_token}`, 'User-Agent': 'DiscordBot (https://femboii.com, 1.0)' } });
        const u = await ur.json().catch(() => ({}));
        if (!u || !ID_RE.test(String(u.id || ''))) { await logFail(env, `user ${ur.status} ${JSON.stringify(u).slice(0, 200)}`); return back(st.dest, 'error=discord'); }
        let member;
        try { member = await guildMember(env, u.id); } catch (e) { await logFail(env, `member lookup: ${e.message}`); return back(st.dest, 'error=bot'); }
        if (!member) { await logFail(env, `not a member (or bot not in server) ${u.id}`); return back(st.dest, 'error=not-member'); }
        const rank = await rankOf(env, u.id, member.roles);
        const name = String(u.global_name || u.username || '').slice(0, 40);
        const avatar = /^(a_)?[0-9a-f]{32}$/.test(String(u.avatar || '')) ? u.avatar : '';
        const now = Date.now();
        await DB.prepare(`INSERT INTO accounts (id, name, avatar, rank, status, created, updated, starts) VALUES (?, ?, ?, ?, 'none', ?, ?, 0)
          ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatar = excluded.avatar, rank = excluded.rank, updated = excluded.updated`)
          .bind(u.id, name, avatar, rank, now, now).run();
        const session = randHex(32);
        await DB.prepare('INSERT INTO sessions (h, uid, expires) VALUES (?, ?, ?)').bind(await sha256('s|' + session), u.id, now + SESSION_DAYS * 86400_000).run();
        return back(st.dest, `session=${session}`);
      }

      /* ---------------- my account ---------------- */
      if (p === '/me' || p.startsWith('/me/')) {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);
        const me = await sessionUser(env, req);
        if (!me) return json({ error: 'Please log in again.' }, 401);
        if (req.method === 'GET' && p === '/me') return json(publicMe(env, me));
        if (req.method === 'POST' && p === '/me/logout') {
          await DB.prepare('DELETE FROM sessions WHERE h = ?').bind(me._h).run();
          return json({ ok: true });
        }
        // the builder's settings (text only, no files), saved to the account so work survives refreshes and other devices
        if (p === '/me/draft') {
          if (req.method === 'GET') {
            const r = await DB.prepare('SELECT data, updated FROM drafts WHERE id = ?').bind(me.id).first().catch(() => null);
            return json(r ? { draft: JSON.parse(r.data), updated: r.updated } : { draft: null });
          }
          if (req.method === 'POST') {
            const t = await req.text().catch(() => '');
            if (t.length > 200_000) return json({ error: 'Your design is too big to save.' }, 413);
            let d; try { d = JSON.parse(t); } catch { return json({ error: 'bad draft' }, 400); }
            if (!d || typeof d !== 'object' || Array.isArray(d)) return json({ error: 'bad draft' }, 400);
            const now = Date.now();
            await DB.prepare('INSERT INTO drafts (id, data, updated) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated = excluded.updated')
              .bind(me.id, JSON.stringify(d), now).run();
            return json({ ok: true, updated: now });
          }
        }
        if (req.method === 'POST' && p === '/me/templates') {
          if (me.status === 'banned') return json({ error: 'You can\'t share templates.' }, 403);
          const b = await body();
          const name = String(b.name || '').replace(/\s+/g, ' ').trim();
          if (name.length < 2 || name.length > 32) return json({ error: 'Give your template a name (2 to 32 characters).' }, 400);
          if (/[<>"`\\]/.test(name)) return json({ error: 'Use letters, numbers and simple symbols in the name.' }, 400);
          const bad = badName(name);
          if (bad) { alert(`🚫 **${md(me.name)}** (<@${me.id}>) tried to share a template called \`${mask(name)}\` (${bad})`); return json({ error: 'That name isn\'t allowed. Pick something else.' }, 400); }
          const look = cleanLook(b.look);
          if (!look) return json({ error: 'That template doesn\'t look right. Reload the page and try again.' }, 400);
          const n = await DB.prepare('SELECT COUNT(*) AS n FROM templates WHERE owner = ?').bind(me.id).first();
          if (n && n.n >= TPL_MAX_PER_USER) return json({ error: `You can share up to ${TPL_MAX_PER_USER} templates. Delete one first.` }, 400);
          // the background can only come from the sharer's own live page (files already public in the repo)
          let bg = null, poster = null, bgType = null;
          if (b.withBg && me.status === 'approved' && me.slug) {
            const pj = await fetch(`${site}/profiles/${me.slug}/profile.json`, { cf: { cacheTtl: 60 } }).then(r => r.ok ? r.json() : null).catch(() => null);
            const M = (pj && pj._media) || {}, ok = v => typeof v === 'string' && /^[a-z0-9_\-\/.]{1,80}$/i.test(v) && !v.includes('..') && !v.startsWith('/');
            if (ok(M.background)) { bg = `/profiles/${me.slug}/${M.background}`; bgType = M.bgType === 'video' ? 'video' : 'image'; if (ok(M.poster)) poster = `/profiles/${me.slug}/${M.poster}`; }
          }
          const id = randHex(6), pub = publicMe(env, me);
          await DB.prepare('INSERT INTO templates (id, owner, owner_name, owner_avatar, name, look, bg, poster, bg_type, uses, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)')
            .bind(id, me.id, String(me.name || '').slice(0, 40), pub.avatar, name, JSON.stringify(look), bg, poster, bgType, Date.now()).run();
          alert(`🎨 **${md(me.name)}** (<@${me.id}>) shared a template: **${md(name)}**${bg ? ' (with their background)' : ''}`);
          return json({ ok: true, id });
        }
        if (req.method === 'POST' && p === '/me/templates/delete') {
          const b = await body(), id = String(b.id || '');
          const t = await DB.prepare('SELECT owner, name FROM templates WHERE id = ?').bind(id).first();
          if (!t) return json({ error: 'That template is already gone.' }, 404);
          if (t.owner !== me.id && !isAdmin(env, me.id)) return json({ error: 'That isn\'t your template.' }, 403);
          await DB.prepare('DELETE FROM templates WHERE id = ?').bind(id).run();
          if (t.owner !== me.id) alert(`🗑️ removed the template **${md(t.name)}** by <@${t.owner}>`);
          return json({ ok: true });
        }
        if (req.method === 'POST' && p === '/me/request') {
          if (me.status === 'banned') return json({ error: 'You can\'t make a page.' }, 403);
          if (me.status === 'approved') return json({ error: 'You already have a page.' }, 400);
          const b = await body();
          const slug = String(b.slug || '').toLowerCase().trim();
          if (!SLUG_RE.test(slug) || RESERVED.has(slug)) return json({ error: 'Use a-z, 0-9, _ and - only, up to 32 characters. Some names are reserved.' }, 400);
          const taken = await DB.prepare("SELECT id FROM accounts WHERE id != ? AND (slug = ? OR (requested = ? AND status = 'requested'))").bind(me.id, slug, slug).first();
          if (taken) return json({ error: 'That name is taken. Try another one.' }, 409);
          if (!isAdmin(env, me.id)) {
            const page = await fetch(`${site}/${slug}`, { method: 'HEAD' }).catch(() => null);
            if (page && page.ok) return json({ error: 'That name is taken. Try another one.' }, 409);
          }
          const bad = badName(slug);
          if (bad) {
            alert(`🚫 **${md(me.name)}** (<@${me.id}>) tried to take a page name that isn't allowed: \`${mask(slug)}\` (${bad})`);
            return json({ error: 'That name isn\'t allowed. Pick something else.' }, 400);
          }
          // names are approved straight away; the filter above keeps out slurs and sexual words
          await DB.prepare("UPDATE accounts SET status = 'approved', slug = ?, requested = ?, reason = NULL, updated = ? WHERE id = ?").bind(slug, slug, Date.now(), me.id).run();
          if (!isAdmin(env, me.id)) alert(`🆕 **${md(me.name)}** (<@${me.id}>) took **femboii.com/${slug}**`);
          return json(publicMe(env, { ...me, status: 'approved', slug, requested: slug, reason: null }));
        }
        return json({ error: 'not found' }, 404);
      }

      /* ---------------- submissions ---------------- */
      if (p.startsWith('/submit/')) {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);

        if (req.method === 'POST' && p === '/submit/start') {
          const me = await sessionUser(env, req);
          if (!me) return json({ error: 'Please log in again.' }, 401);
          if (me.status !== 'approved' || !me.slug) return json({ error: 'Your page name hasn\'t been approved yet.' }, 403);
          const member = await guildMember(env, me.id);
          if (!member) return json({ error: 'You need to be in the Soft Hearts server.' }, 403);
          const rank = await rankOf(env, me.id, member.roles);
          const day = today(), starts = me.day === day ? me.starts : 0;
          if (starts >= STARTS_PER_DAY) return json({ error: 'You\'ve sent your page a lot today. Try again tomorrow.' }, 429);

          const b = await body();
          let profile = typeof b.profile === 'string' ? b.profile : '';
          if (!profile || profile.length > MAX_PROFILE) return json({ error: 'Your page settings are missing or too big.' }, 400);
          try {
            const o = JSON.parse(profile); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0;
            o.discordId = me.id;          // live Discord status/picture can only ever be your own
            profile = JSON.stringify(o);
          } catch { return json({ error: 'Your page settings are broken.' }, 400); }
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

          const old = await DB.prepare("SELECT id FROM subs WHERE slug = ? AND status IN ('uploading','ready')").bind(me.slug).all();
          const id = randHex(16), now = Date.now();
          await DB.batch([
            ...old.results.map(o => DB.prepare('DELETE FROM chunks WHERE sub = ?').bind(o.id)),
            DB.prepare("UPDATE subs SET status = 'replaced', updated = ? WHERE slug = ? AND status IN ('uploading','ready')").bind(now, me.slug),
            DB.prepare('INSERT INTO subs (id, slug, role, status, created, updated, profile, files, bytes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(id, me.slug, rank, 'uploading', now, now, profile, JSON.stringify(manifest), total),
            DB.prepare('UPDATE accounts SET day = ?, starts = ?, rank = ? WHERE id = ?').bind(day, starts + 1, rank, me.id),
          ]);
          ctx.waitUntil(cleanup(env));
          return json({ id, slug: me.slug, chunk: CHUNK });
        }

        if (req.method === 'PUT' && p === '/submit/chunk') {
          const sub = await openSub(env, url.searchParams.get('id'));
          if (!sub) return json({ error: 'This upload expired. Please send your page again.' }, 404);
          const name = url.searchParams.get('name') || '', i = Number(url.searchParams.get('i'));
          const f = JSON.parse(sub.files).find(x => x.name === name);
          if (!f || !Number.isInteger(i) || i < 0 || i >= f.n) return json({ error: 'bad piece' }, 400);
          const expect = b64len(i < f.n - 1 ? CHUNK : f.size - CHUNK * (f.n - 1));
          const len = Number(req.headers.get('Content-Length') || 0);
          if (len && len !== expect) { ctx.waitUntil(logFail(env, `chunk ${sub.slug} ${name} #${i}: length ${len}, want ${expect}`)); return json({ error: 'bad size' }, 400); }
          const text = await req.text();
          if (text.length !== expect) { ctx.waitUntil(logFail(env, `chunk ${sub.slug} ${name} #${i}: got ${text.length}, want ${expect}`)); return json({ error: 'bad size' }, 400); }
          await DB.prepare('INSERT OR REPLACE INTO chunks (sub, name, i, data) VALUES (?, ?, ?, ?)').bind(sub.id, name, i, text).run();
          return json({ ok: true });
        }

        if (req.method === 'POST' && p === '/submit/finish') {
          const b = await body();
          const sub = await openSub(env, b.id);
          if (!sub) return json({ error: 'This upload expired. Please send your page again.' }, 404);
          const { results } = await DB.prepare('SELECT name, COUNT(*) AS c, SUM(LENGTH(data)) AS s FROM chunks WHERE sub = ? GROUP BY name').bind(sub.id).all();
          const got = Object.fromEntries(results.map(r => [r.name, r]));
          for (const f of JSON.parse(sub.files)) {
            const g = got[f.name], want = (f.n - 1) * b64len(CHUNK) + b64len(f.size - CHUNK * (f.n - 1));
            if (!g || g.c !== f.n || g.s !== want) return json({ error: `${f.name} didn't upload completely. Please try again.` }, 400);
          }
          await DB.prepare("UPDATE subs SET status = 'ready', updated = ? WHERE id = ?").bind(Date.now(), sub.id).run();
          ctx.waitUntil(startIntake(env));   // don't wait for the 10-minute schedule
          alert(`📬 **femboii.com/${sub.slug}** sent a new version. It's checked and published in a minute or two.`);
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
          return json({ subs: results.map(r => ({ ...r, files: JSON.parse(r.files) })), chunk: CHUNK });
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
          const s = await DB.prepare("UPDATE subs SET status = ?, pr = ?, msg = ?, updated = ? WHERE id = ? AND status = 'taken' RETURNING slug")
            .bind(!b.ok ? 'failed' : b.auto ? 'merged' : 'pr', pr, String(b.msg || '').slice(0, 500), Date.now(), String(b.id || '')).first();
          const flags = b.ok && b.msg ? `\n🚩 **Check:** ${String(b.msg).split(' · ').slice(0, 5).map(md).join(' · ')}` : '';
          const acct = s ? await DB.prepare('SELECT id FROM accounts WHERE slug = ?').bind(s.slug).first() : null;
          const what = { new: 'new page', update: 'updated their page', restyle: 'restyled their page' }[b.change] || 'page';
          if (s && b.ok && b.auto) {
            // everything is published automatically; this log is how sour sees every change
            alert(`${b.change === 'restyle' ? '🎨' : b.change === 'new' ? '🆕' : '✅'} **femboii.com/${s.slug}** ${what}, published automatically${acct ? ` (<@${acct.id}>)` : ''} · ${site}/${s.slug} · changes: ${pr}${flags}`);
            if (acct) ctx.waitUntil(discordDM(env, acct.id, `Your page is live at ${site}/${s.slug} in a minute or two ♡`));
          } else if (s && b.ok) {
            alert(`🚩 **femboii.com/${s.slug}** ${what}: **held for review**${acct ? ` (<@${acct.id}>)` : ''}${flags}\nPublish or reject: ${site}/dashboard/admin.html · ${pr}`);
            if (acct) ctx.waitUntil(discordDM(env, acct.id, `Your page for femboii.com/${s.slug} needs a quick check from sour before it goes live (something in the text got flagged). You'll get a message when it's done.`));
          } else if (s) alert(`⚠️ The page for **femboii.com/${s.slug}** couldn't be processed: ${md(String(b.msg || '').slice(0, 200))}`);
          return json({ ok: true });
        }
        return json({ error: 'not found' }, 404);
      }

      /* ---------------- admin (site owner) ---------------- */
      if (p.startsWith('/admin/')) {
        if (!allowed.includes(origin)) return json({ error: 'origin' }, 403);
        if (!(await adminOk(env, req))) return json({ error: 'Only the site owner can do this.' }, 401);

        if (req.method === 'GET' && p === '/admin/accounts') {
          const { results } = await DB.prepare('SELECT id, name, avatar, rank, status, slug, requested, reason, created, updated FROM accounts ORDER BY updated DESC LIMIT 500').all();
          return json({ accounts: results });
        }
        if (req.method === 'POST' && p === '/admin/approve') {
          const b = await body(), id = String(b.id || '');
          const a = await DB.prepare("SELECT requested FROM accounts WHERE id = ? AND status = 'requested'").bind(id).first();
          if (!a) return json({ error: 'Nothing to approve.' }, 404);
          const clash = await DB.prepare('SELECT id FROM accounts WHERE slug = ? AND id != ?').bind(a.requested, id).first();
          if (clash) return json({ error: 'Someone else already has that page name.' }, 409);
          await DB.prepare("UPDATE accounts SET status = 'approved', slug = requested, reason = NULL, updated = ? WHERE id = ?").bind(Date.now(), id).run();
          await discordDM(env, id, `Your page name **femboii.com/${a.requested}** was approved! ♡\nGo back to ${env.SITE || 'https://femboii.com'}/dashboard, press **Put it online**, then **Send my page**. sour checks it once more before it goes live.`);
          return json({ ok: true });
        }
        if (req.method === 'POST' && p === '/admin/decline') {
          const b = await body(), id = String(b.id || ''), reason = String(b.reason || '').slice(0, 200);
          const a = await DB.prepare("SELECT requested FROM accounts WHERE id = ? AND status = 'requested'").bind(id).first();
          await DB.prepare("UPDATE accounts SET status = 'declined', reason = ?, updated = ? WHERE id = ? AND status = 'requested'")
            .bind(reason, Date.now(), id).run();
          if (a) await discordDM(env, id, `Your page name femboii.com/${a.requested} wasn't approved${reason ? ': ' + reason : ''}. You can ask for a different name at ${env.SITE || 'https://femboii.com'}/dashboard.`);
          return json({ ok: true });
        }
        if (req.method === 'POST' && (p === '/admin/ban' || p === '/admin/unban')) {
          const b = await body(), id = String(b.id || '');
          if (p === '/admin/ban') await DB.batch([
            DB.prepare("UPDATE accounts SET status = 'banned', updated = ? WHERE id = ?").bind(Date.now(), id),
            DB.prepare('DELETE FROM sessions WHERE uid = ?').bind(id),
          ]);
          else await DB.prepare("UPDATE accounts SET status = CASE WHEN slug IS NOT NULL THEN 'approved' ELSE 'none' END, updated = ? WHERE id = ? AND status = 'banned'").bind(Date.now(), id).run();
          return json({ ok: true });
        }
        if (req.method === 'GET' && p === '/admin/roles') {
          const roles = await discordApi(env, `/guilds/${env.GUILD_ID}/roles`);
          return json({ roles: Array.isArray(roles) ? roles.filter(r => r.name !== '@everyone').map(r => ({ id: r.id, name: r.name, color: r.color, position: r.position })).sort((a, b) => b.position - a.position) : [],
            map: await roleMap(env), ranks: RANKS });
        }
        if (req.method === 'POST' && p === '/admin/roles') {
          const b = await body(), map = {};
          for (const [k, v] of Object.entries(b.map || {})) if (ID_RE.test(k) && RANKS.includes(v) && v !== 'member') map[k] = v;
          await DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind('roles', JSON.stringify(map)).run();
          return json({ ok: true, map });
        }
        if (req.method === 'POST' && p === '/admin/refresh-ranks') {
          const ch = await refreshRanks(env);
          return json({ ok: true, checked: ch.checked, changed: ch.length, changes: ch });
        }
        if (req.method === 'GET' && p === '/admin/subs') {
          const { results } = await DB.prepare("SELECT id, slug, role, status, created, updated, bytes, pr, msg FROM subs WHERE status != 'uploading' OR updated > ? ORDER BY created DESC LIMIT 60").bind(Date.now() - 3 * 3600_000).all();
          return json({ subs: results });
        }
        if (req.method === 'POST' && (p === '/admin/publish' || p === '/admin/reject')) {
          if (!env.GITHUB_TOKEN) return json({ error: 'No GITHUB_TOKEN saved in Cloudflare yet.' }, 500);
          const b = await body(), publish = p === '/admin/publish';
          const sub = await DB.prepare("SELECT id, slug, pr FROM subs WHERE id = ? AND status = 'pr'").bind(String(b.id || '')).first();
          if (!sub) return json({ error: 'That submission has no open pull request.' }, 404);
          const m = new RegExp(`^https://github\\.com/${REPO.replace('.', '\\.')}/pull/(\\d+)$`).exec(sub.pr || '');
          if (!m) return json({ error: 'Unknown pull request link.' }, 400);
          const pr = await github(env, `/pulls/${m[1]}`);
          // only ever touch the robot's own pull request for this page
          if (!pr || pr.head.ref !== `submission/${sub.slug}` || pr.head.repo?.full_name !== REPO || pr.base.ref !== 'main') return json({ error: 'That pull request doesn\'t match this submission.' }, 409);
          const done = st => DB.prepare("UPDATE subs SET status = ?, updated = ? WHERE id = ?").bind(st, Date.now(), sub.id).run();
          if (pr.merged) { await done('merged'); return json({ ok: true, already: true }); }
          if (pr.state !== 'open') { await done('rejected'); return json({ ok: true, already: true }); }
          const acct = await DB.prepare('SELECT id FROM accounts WHERE slug = ?').bind(sub.slug).first();
          if (publish) {
            await github(env, `/pulls/${m[1]}/merge`, { method: 'PUT', body: JSON.stringify({ merge_method: 'squash', sha: pr.head.sha }) });
            await done('merged');
            alert(`🚀 **femboii.com/${sub.slug}** was published. It's live in 1–2 minutes.`);
            if (acct) ctx.waitUntil(discordDM(env, acct.id, `Your page is approved! ♡ It goes live at ${site}/${sub.slug} in a minute or two.`));
          } else {
            const why = String(b.reason || '').slice(0, 200);
            if (why) await github(env, `/issues/${m[1]}/comments`, { method: 'POST', body: JSON.stringify({ body: `Rejected: ${why}` }) });
            await github(env, `/pulls/${m[1]}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) });
            await done('rejected');
            if (acct) ctx.waitUntil(discordDM(env, acct.id, `Your page for femboii.com/${sub.slug} wasn't approved${why ? ': ' + why : ''}. You can change it and send it again from ${site}/dashboard.`));
          }
          return json({ ok: true });
        }
        if (req.method === 'POST' && p === '/admin/takedown') {
          // remove a live page from the site in one commit (build.yml then rebuilds the front page)
          if (!env.GITHUB_TOKEN) return json({ error: 'No GITHUB_TOKEN saved in Cloudflare yet.' }, 500);
          const b = await body(), slug = String(b.slug || '');
          if (!SLUG_RE.test(slug)) return json({ error: 'bad page name' }, 400);
          const head = await github(env, '/git/ref/heads/main'), commit = await github(env, `/git/commits/${head.object.sha}`);
          const tree = await github(env, `/git/trees/${commit.tree.sha}?recursive=1`);
          const gone = tree.tree.filter(e => e.type === 'blob' && (e.path.startsWith(`profiles/${slug}/`) || e.path === `${slug}.html`));
          if (!gone.length) return json({ error: 'That page isn\'t on the site.' }, 404);
          const nt = await github(env, '/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: commit.tree.sha, tree: gone.map(e => ({ path: e.path, mode: '100644', type: 'blob', sha: null })) }) });
          const nc = await github(env, '/git/commits', { method: 'POST', body: JSON.stringify({ message: `Take down femboii.com/${slug}`, tree: nt.sha, parents: [head.object.sha] }) });
          await github(env, '/git/refs/heads/main', { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) });
          // close any waiting submission for it, and optionally ban the owner
          const open = await DB.prepare("SELECT id, pr FROM subs WHERE slug = ? AND status = 'pr'").bind(slug).all();
          for (const s of open.results) { const n = /\/pull\/(\d+)$/.exec(s.pr || ''); if (n) await github(env, `/pulls/${n[1]}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed' }) }).catch(() => {}); }
          await DB.prepare("UPDATE subs SET status = 'rejected', updated = ? WHERE slug = ? AND status IN ('pr','ready')").bind(Date.now(), slug).run();
          const acct = await DB.prepare('SELECT id FROM accounts WHERE slug = ?').bind(slug).first();
          if (acct && b.ban && !isAdmin(env, acct.id)) await DB.batch([
            DB.prepare("UPDATE accounts SET status = 'banned', updated = ? WHERE id = ?").bind(Date.now(), acct.id),
            DB.prepare('DELETE FROM sessions WHERE uid = ?').bind(acct.id)]);
          alert(`🗑️ **femboii.com/${slug}** was taken down by sour${b.ban ? ' and its owner was banned' : ''}.`);
          return json({ ok: true, removed: gone.length });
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
function md(s) { return String(s || '').replace(/[\\*_`~|>#@\[\]()<]/g, '\\$&').slice(0, 80); }   // safe for a Discord message
const dapi = env => env.DISCORD_API || 'https://discord.com/api/v10';
function isAdmin(env, id) { return String(env.ADMIN_IDS || '').split(',').map(s => s.trim()).filter(Boolean).includes(String(id)); }

async function discordApi(env, path, opts = {}) {
  if (!env.DISCORD_BOT_TOKEN) return null;
  const r = await fetch(dapi(env) + path, { ...opts, headers: { Authorization: `Bot ${env.DISCORD_BOT_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'DiscordBot (https://femboii.com, 1.0)' } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('discord ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 150));
  return r.json();
}
// last 50 login failures, for debugging (no tokens or secrets are stored)
async function logFail(env, msg) {
  try {
    await env.DB.batch([
      env.DB.prepare('CREATE TABLE IF NOT EXISTS login_log (t INTEGER, msg TEXT)'),
      env.DB.prepare('INSERT INTO login_log (t, msg) VALUES (?, ?)').bind(Date.now(), String(msg).slice(0, 400)),
      env.DB.prepare('DELETE FROM login_log WHERE t < (SELECT MIN(t) FROM (SELECT t FROM login_log ORDER BY t DESC LIMIT 50))'),
    ]);
  } catch {}
}
async function guildMember(env, id) {
  if (!env.GUILD_ID || !ID_RE.test(String(id))) return null;
  const m = await discordApi(env, `/guilds/${env.GUILD_ID}/members/${id}`);
  return m && Array.isArray(m.roles) ? m : null;
}
// re-read every page owner's Discord roles and update their rank; someone who left the server becomes member.
// A Discord error (rate limit, outage) skips that person instead of demoting them.
async function refreshRanks(env) {
  const { results } = await env.DB.prepare("SELECT id, slug, rank FROM accounts WHERE status = 'approved' ORDER BY RANDOM() LIMIT 40").all();
  const changes = [];
  for (const a of results) {
    let m;
    try { m = await guildMember(env, a.id); } catch { continue; }
    const rank = m ? await rankOf(env, a.id, m.roles) : (isAdmin(env, a.id) ? 'owner' : 'member');
    if (rank === a.rank) continue;
    await env.DB.prepare('UPDATE accounts SET rank = ? WHERE id = ?').bind(rank, a.id).run();
    changes.push({ id: a.id, slug: a.slug, from: a.rank, to: rank });
  }
  changes.checked = results.length;
  return changes;
}
async function roleMap(env) {
  const r = await env.DB.prepare("SELECT v FROM settings WHERE k = 'roles'").first();
  try { return r ? JSON.parse(r.v) : {}; } catch { return {}; }
}
// highest rank among the person's Discord roles; the owner ids are always "owner"
async function rankOf(env, id, roles) {
  if (isAdmin(env, id)) return 'owner';
  const map = await roleMap(env);
  let best = RANKS.length - 1;
  for (const r of roles || []) if (map[r]) best = Math.min(best, RANKS.indexOf(map[r]));
  return RANKS[best];
}
async function discordAlert(env, content) {
  if (!env.ALERT_CHANNEL_ID) return;
  await discordApi(env, `/channels/${env.ALERT_CHANNEL_ID}/messages`, { method: 'POST', body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
}
// GitHub (token in the GITHUB_TOKEN secret: fine-grained, this repo only)
// servers whose (exclusive) tag a page shows when its owner wears it, by invite code
const EXTRA_TAG_INVITES = ['preem'];
const REPO = 'dudethedud/femboy';
async function github(env, path, opts = {}) {
  const r = await fetch((env.GITHUB_API || 'https://api.github.com') + `/repos/${REPO}` + path, { ...opts, headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'femboii-views', 'Content-Type': 'application/json' } });
  if (!r.ok) throw new Error('GitHub said ' + r.status + ': ' + (await r.text().catch(() => '')).slice(0, 150));
  return r.status === 204 ? {} : r.json().catch(() => ({}));
}
async function startIntake(env) {
  if (!env.GITHUB_TOKEN) return;
  try { await github(env, '/actions/workflows/submissions.yml/dispatches', { method: 'POST', body: JSON.stringify({ ref: 'main' }) }); }
  catch (e) { await logFail(env, 'intake start ' + e.message); }
}
// page-name filter: slurs, hate and sexual words, also spelled with numbers/symbols (n1gg4, f_4_g)
const LEET = { '0': 'o', '1': 'i', '!': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '8': 'b', '9': 'g' };
const BAD_ANYWHERE = ['nigg', 'nigga', 'fagg', 'niga', 'nlgg', 'faggot', 'fagot', 'tranny', 'trannie', 'retard', 'kike', 'chink', 'beaner', 'wetback', 'porn', 'hentai',
  'pedo', 'paedo', 'onlyfans', 'hitler', 'nazi', 'kkk', 'whitepower', 'heilhitler', 'molest', 'blowjob', 'handjob', 'cumslut', 'jizz', 'dildo', 'milf'];
const BAD_WORD = ['fag', 'fags', 'spic', 'spics', 'dyke', 'coon', 'coons', 'gook', 'cum', 'sex', 'sexy', 'rape', 'loli', 'shota', 'nsfw', 'nude', 'nudes', 'dick',
  'cock', 'pussy', 'slut', 'whore', 'tits', 'boobs', 'anal', 'cp', 'horny', 'kys', 'nig', 'negro', 'rapist', 'raper'];
function badName(s) {
  const raw = String(s || '').toLowerCase(), deleet = [...raw].map(c => LEET[c] || c).join('');
  const flat = deleet.replace(/[^a-z]/g, ''), squeeze = flat.replace(/(.)\1+/g, '$1');
  if (/1488|88$/.test(raw) && /14|88/.test(raw) && /(^|\D)(1488|14\D*88)(\D|$)/.test(raw)) return 'hate number';
  for (const w of BAD_ANYWHERE) { const sw = w.replace(/(.)\1+/g, '$1'); if (flat.includes(w) || (sw.length >= 4 && squeeze.includes(sw))) return 'slur or explicit word'; }
  if (BAD_WORD.includes(flat) || BAD_WORD.includes(squeeze) || /^fag|fag$/.test(flat)) return 'slur or explicit word';   // spelled out: f_4_g, s.e.x
  const words = deleet.split(/[^a-z]+/).filter(Boolean);
  for (const w of words) if (BAD_WORD.includes(w) || BAD_WORD.includes(w.replace(/(.)\1+/g, '$1'))) return 'slur or explicit word';
  return '';
}
// a template's look: only plain settings (colours, fonts, choices, numbers, switches), never text or lists
function cleanLook(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const out = {}; let n = 0;
  for (const [k, x] of Object.entries(v)) {
    if (!/^[a-zA-Z][a-zA-Z0-9]{0,29}$/.test(k) || ++n > 150) continue;
    if (typeof x === 'boolean' || (typeof x === 'number' && Number.isFinite(x))) out[k] = x;
    else if (typeof x === 'string' && x.length <= 40 && /^[\w #.,()+\-'&]*$/.test(x) && !badName(x)) out[k] = x;
  }
  return Object.keys(out).length >= 3 ? out : null;
}
const mask = s => String(s).replace(/^(.)(.*)(.)$/, (_, a, b, c) => a + '*'.repeat(b.length) + c);
// direct message from the bot (fails quietly if they have DMs from server members turned off)
async function discordDM(env, id, content) {
  try {
    const ch = await discordApi(env, '/users/@me/channels', { method: 'POST', body: JSON.stringify({ recipient_id: id }) });
    if (ch && ch.id) await discordApi(env, `/channels/${ch.id}/messages`, { method: 'POST', body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
  } catch (e) { await logFail(env, 'dm ' + e.message); }
}
async function sessionUser(env, req) {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!/^[0-9a-f]{64}$/.test(t)) return null;
  const h = await sha256('s|' + t);
  const a = await env.DB.prepare('SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.uid WHERE s.h = ? AND s.expires > ?').bind(h, Date.now()).first();
  return a ? { ...a, _h: h } : null;
}
function publicMe(env, a) {
  // no custom picture -> Discord's default one for this user
  const avatar = a.avatar ? `https://cdn.discordapp.com/avatars/${a.id}/${a.avatar}.${a.avatar.startsWith('a_') ? 'gif' : 'png'}?size=64`
    : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(a.id) >> 22n) % 6n)}.png`;
  return { id: a.id, name: a.name, avatar,
    rank: a.rank, status: a.status, slug: a.slug || null, requested: a.requested || null, reason: a.reason || null, admin: isAdmin(env, a.id) };
}
// compares hashes so the check takes the same time whatever the guess
async function keyOk(req, key) {
  if (!key || key.length < 16) return false;
  const got = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  const [a, b] = await Promise.all([sha256('k|' + got), sha256('k|' + key)]);
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
async function adminOk(env, req) {
  if (await keyOk(req, env.ADMIN_KEY)) return true;
  const me = await sessionUser(env, req);
  return !!(me && isAdmin(env, me.id));
}
async function openSub(env, id) {
  if (!/^[0-9a-f]{32}$/.test(String(id || ''))) return null;
  return (await env.DB.prepare("SELECT id, slug, files FROM subs WHERE id = ? AND status = 'uploading' AND created > ?").bind(id, Date.now() - 3 * 3600_000).first()) || null;
}
async function subDetails(env, json, id) {
  const s = await env.DB.prepare('SELECT id, slug, role, status, created, profile, files FROM subs WHERE id = ?').bind(String(id || '')).first();
  if (!s) return json({ error: 'not found' }, 404);
  return json({ ...s, files: JSON.parse(s.files) });
}
// hands back the stored base64 text as is (no work for the Worker); the caller decodes it
async function chunkResponse(env, json, q, cors) {
  const row = await env.DB.prepare('SELECT data FROM chunks WHERE sub = ? AND name = ? AND i = ?').bind(q.get('id') || '', q.get('name') || '', Number(q.get('i'))).first();
  if (!row || typeof row.data !== 'string') return json({ error: 'not found' }, 404);
  return new Response(row.data, { headers: { ...cors, 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });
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
