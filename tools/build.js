#!/usr/bin/env node
/*
  Build the site from profiles/<slug>/profile.json.
    node tools/build.js --all          -> every page + the front page (index.html) + 404.html
    node tools/build.js sour           -> just /sour.html (front page and 404 too)
    node tools/build.js --all --check  -> only check that every media file exists
  Output:
    /<slug>.html   the profile page, served as femboii.com/<slug>. Its media stays in profiles/<slug>/
                   (the page has <base href="/profiles/<slug>/">, so the relative paths in _media just work).
    /index.html    the front page: staff hierarchy + live stats
    /404.html      sends old links (/sour/) to the new address (/sour)
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const PROFILES = path.join(ROOT, 'profiles');
const T = require(path.join(ROOT, 'dashboard', 'template.js'));
const S = require('./site.js');

const args = process.argv.slice(2), check = args.includes('--check');
const exists = fs.existsSync(PROFILES) ? fs.readdirSync(PROFILES).filter(d => fs.existsSync(path.join(PROFILES, d, 'profile.json'))) : [];
let slugs = args.includes('--all') ? exists : args.filter(a => !a.startsWith('--'));
if (!slugs.length) { console.error('usage: node tools/build.js <slug> [more slugs] | --all  [--check]'); process.exit(1); }

let failed = false;
const bad = d => T.safeSlug(d) !== d || S.RESERVED.has(d);
for (const d of exists) if (bad(d)) { console.error(`✗ profiles/${d}: not an allowed page name`); failed = true; }

// every page: name, username, avatar, role (for the front page and for pages that list the staff)
const ALL = exists.filter(d => !bad(d)).map(d => {
  try {
    const c = JSON.parse(fs.readFileSync(path.join(PROFILES, d, 'profile.json'), 'utf8')), av = T.safeMediaPath((c._media || {}).avatar), og = T.safeMediaPath((c._media || {}).ogImage);
    return { slug: d, name: c.displayName || d, username: c.username || '', avatar: av ? `/profiles/${d}/${av}` : '',
      shot: og && og !== av ? `/profiles/${d}/${og}` : '',
      // the page's own background picture (or its video's poster), shown in the art band on the front page
      art: (m => { const f = T.safeMediaPath(m.bgType === 'image' ? m.background : m.poster); return f ? `/profiles/${d}/${f}` : ''; })(c._media || {}),
      role: S.roleOf(c._role), discordId: c.presence ? String(c.discordId || '') : '' };
  } catch (e) { console.error(`✗ ${d}: profile.json is not valid JSON`); failed = true; return null; }
}).filter(Boolean);
const order = p => S.ROLE_IDS.indexOf(p.role);

for (const slug of slugs) {
  const dir = path.join(PROFILES, slug), pf = path.join(dir, 'profile.json');
  if (bad(slug)) continue;
  if (!fs.existsSync(pf)) { console.error(`✗ ${slug}: no profiles/${slug}/profile.json`); failed = true; continue; }
  let cfg; try { cfg = JSON.parse(fs.readFileSync(pf, 'utf8')); } catch { continue; }
  if (cfg.slug && cfg.slug !== slug) console.warn(`! ${slug}: profile.json says slug "${cfg.slug}", using folder name`);
  cfg.slug = slug;
  const media = cfg._media || {};
  const listed = [media.avatar, media.background, media.poster, media.cursor, media.ogImage, ...(media.badges || []), ...(media.tracks || []), ...(media.gallery || []), ...(media.games || []), ...(media.favs || [])].filter(Boolean);
  const missing = [...new Set(listed)].filter(f => !T.safeMediaPath(f) || !fs.existsSync(path.join(dir, f)));
  if (missing.length) { console.error(`✗ ${slug}: missing files: ${missing.join(', ')}`); failed = true; continue; }
  if (check) { console.log(`✓ ${slug}: ${listed.length} media files OK`); continue; }
  const staff = ALL.filter(p => p.slug !== slug && p.role !== 'member')   // members get a page but aren't staff.sort((a, b) => order(a) - order(b) || String(a.name).localeCompare(String(b.name)));
  const html = T.buildPage(cfg, media, { ogImage: media.ogImage || '', staff, base: true, owner: cfg._role === 'owner' });   // owner-only aura pack
  fs.writeFileSync(path.join(ROOT, `${slug}.html`), html);
  console.log(`✓ built ${slug}.html (${(html.length / 1024).toFixed(1)} KB)`);
}

if (!check) {
  // the server directory (its listings come from the API; tools/directory.js keeps s/servers.json fresh)
  let dir = []; try { dir = JSON.parse(fs.readFileSync(path.join(ROOT, 's', 'servers.json'), 'utf8')); } catch {}
  fs.writeFileSync(path.join(ROOT, 'index.html'), S.buildHome(ALL, dir));
  fs.writeFileSync(path.join(ROOT, 'pages.html'), S.buildPages(ALL));
  fs.writeFileSync(path.join(ROOT, '404.html'), S.build404(ALL));
  fs.writeFileSync(path.join(ROOT, 'templates.html'), S.buildTemplates());
  // folders, so both femboii.com/terms and /terms/ work (the posting app's developer accounts link to them)
  for (const [dir, html] of [['terms', S.buildTerms()], ['privacy', S.buildPrivacy()]]) {
    fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
    fs.writeFileSync(path.join(ROOT, dir, 'index.html'), html);
    if (fs.existsSync(path.join(ROOT, dir + '.html'))) fs.unlinkSync(path.join(ROOT, dir + '.html'));
  }
  fs.writeFileSync(path.join(ROOT, 'servers.html'), S.buildServers(dir));
  require('./directory.js').writeSitemap(dir.map(S.cleanServer).filter(Boolean));
  // remove pages whose profile folder is gone
  for (const f of fs.readdirSync(ROOT)) {
    const m = /^([a-z0-9_-]{1,32})\.html$/.exec(f);
    if (m && !['index', '404', 'templates', 'servers', 'pages', 'terms', 'privacy'].includes(m[1]) && !ALL.some(p => p.slug === m[1])) { fs.unlinkSync(path.join(ROOT, f)); console.log(`- removed ${f} (no profile)`); }
  }
  console.log(`✓ built index.html, pages.html (${ALL.length} profiles), templates.html, terms/, privacy/, servers.html, sitemap.xml and 404.html`);
}
process.exit(failed ? 1 : 0);
