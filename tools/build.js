#!/usr/bin/env node
/*
  Rebuild profile pages from their profile.json.
    node tools/build.js sour          -> rebuilds sour/index.html
    node tools/build.js --all         -> rebuilds every folder that has a profile.json
    node tools/build.js sour --check  -> only checks that the media files exist
  Each <slug>/profile.json holds the settings (same format the dashboard exports)
  and a "_media" map of file paths relative to that folder.
*/
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const T = require(path.join(ROOT, 'dashboard', 'template.js'));
const SKIP = new Set(['dashboard', 'counter', 'tools', '.git', '.github', '.claude']);

const args = process.argv.slice(2), check = args.includes('--check');
let slugs = args.filter(a => !a.startsWith('--'));
if (args.includes('--all')) slugs = fs.readdirSync(ROOT).filter(d => !SKIP.has(d) && fs.existsSync(path.join(ROOT, d, 'profile.json')));
if (!slugs.length) { console.error('usage: node tools/build.js <slug> [more slugs] | --all  [--check]'); process.exit(1); }

// every page, for pages that list the staff (showStaff): name, username and avatar of each other page
const ALL = fs.readdirSync(ROOT).filter(d => !SKIP.has(d) && fs.existsSync(path.join(ROOT, d, 'profile.json'))).map(d => {
  try { const c = JSON.parse(fs.readFileSync(path.join(ROOT, d, 'profile.json'), 'utf8')), av = (c._media || {}).avatar;
    return { slug: d, name: c.displayName || d, username: c.username || '', avatar: av ? `/${d}/${av}` : '' }; } catch { return null; }
}).filter(Boolean);

let failed = false;
for (const slug of slugs) {
  const dir = path.join(ROOT, slug), pf = path.join(dir, 'profile.json');
  if (!fs.existsSync(pf)) { console.error(`✗ ${slug}: no profile.json`); failed = true; continue; }
  const cfg = JSON.parse(fs.readFileSync(pf, 'utf8'));
  if (cfg.slug && cfg.slug !== slug) console.warn(`! ${slug}: profile.json says slug "${cfg.slug}", using folder name`);
  cfg.slug = slug;
  const media = cfg._media || {};
  const listed = [media.avatar, media.background, media.poster, media.cursor, media.ogImage, ...(media.badges || []), ...(media.tracks || []), ...(media.gallery || []), ...(media.games || [])].filter(Boolean);
  const missing = [...new Set(listed)].filter(f => !fs.existsSync(path.join(dir, f)));
  if (missing.length) { console.error(`✗ ${slug}: missing files: ${missing.join(', ')}`); failed = true; continue; }
  if (check) { console.log(`✓ ${slug}: ${listed.length} media files OK`); continue; }
  const html = T.buildPage(cfg, media, { ogImage: media.ogImage || '', staff: ALL.filter(p => p.slug !== slug) });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
  console.log(`✓ built ${slug}/index.html (${(html.length / 1024).toFixed(1)} KB)`);
}
process.exit(failed ? 1 : 0);
