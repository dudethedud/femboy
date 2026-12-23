#!/usr/bin/env node
/*
  Server directory pages for search engines. Run by .github/workflows/directory.yml (every 6 hours, and right after
  a listing is approved or removed). Fetches the approved listings from the API and writes:
    s/servers.json      snapshot of the listings (build.js uses it for servers.html too)
    s/<slug>.html       one page per server, served as femboii.com/s/<slug>
    servers.html        femboii.com/servers with every server already in the html
    sitemap.xml         every public page on the site
  node tools/directory.js                 -> fetch from the API in site-config.json
  node tools/directory.js --from file.json -> use a saved /dir answer instead (for testing)
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 's');
const S = require('./site.js');

async function main() {
  const i = process.argv.indexOf('--from');
  let data;
  if (i > 0) data = JSON.parse(fs.readFileSync(process.argv[i + 1], 'utf8'));
  else {
    const api = String(JSON.parse(fs.readFileSync(path.join(ROOT, 'site-config.json'), 'utf8')).counterApi || '').replace(/\/$/, '');
    if (!/^https:\/\//.test(api)) throw new Error('no counterApi in site-config.json');
    const r = await fetch(api + '/dir?sort=top', { headers: { 'User-Agent': 'femboii directory build' } });
    if (!r.ok) throw new Error('API said ' + r.status);
    data = await r.json();
  }
  const list = (data.servers || []).map(S.cleanServer).filter(Boolean);
  if (!Array.isArray(data.servers)) throw new Error('unexpected answer from the API');
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'servers.json'), JSON.stringify(list, null, 1) + '\n');
  const keep = new Set();
  list.forEach((s, n) => {
    // "more servers": the ones around it in the ranking, so every page links to others
    const others = list.slice(Math.max(0, n - 3), n).concat(list.slice(n + 1, n + 7)).slice(0, 6);
    fs.writeFileSync(path.join(OUT, `${s.slug}.html`), S.buildServerPage(s, others));
    keep.add(`${s.slug}.html`);
  });
  for (const f of fs.readdirSync(OUT)) if (f.endsWith('.html') && !keep.has(f)) { fs.unlinkSync(path.join(OUT, f)); console.log(`- removed s/${f}`); }
  fs.writeFileSync(path.join(ROOT, 'servers.html'), S.buildServers(list));
  writeSitemap(list);
  console.log(`✓ ${list.length} server pages, servers.html and sitemap.xml`);
}
function writeSitemap(list) {
  const profiles = fs.existsSync(path.join(ROOT, 'profiles')) ? fs.readdirSync(path.join(ROOT, 'profiles')).filter(d => fs.existsSync(path.join(ROOT, `${d}.html`))) : [];
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), S.buildSitemap(['/', '/servers', '/pages', '/templates', '/terms/', '/privacy/', ...list.map(s => `/s/${s.slug}`), ...profiles.map(d => `/${d}`)]));
}
module.exports = { writeSitemap };
if (require.main === module) main().catch(e => { console.error('✗ ' + e.message); process.exit(1); });
