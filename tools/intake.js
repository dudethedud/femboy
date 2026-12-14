#!/usr/bin/env node
/* ============================================================
   Turns staff submissions into pull requests. Run by .github/workflows/submissions.yml.
   For each finished submission waiting in the API:
     1. downloads the settings and files
     2. checks every file really is the picture/video/song its name says (magic bytes), then
        compresses it with ffmpeg (smaller site, and it drops hidden data like EXIF/GPS location)
     3. cleans the settings: only known options, page name and rank come from the invite code
     4. writes profiles/<slug>/ on branch submission/<slug> and opens (or updates) a pull request
   Nothing goes live until the owner merges the pull request.
   Env: API (worker URL), ACTION_KEY, GITHUB_TOKEN, GITHUB_REPOSITORY
   ============================================================ */
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const T = require(path.join(ROOT, 'dashboard', 'template.js'));
const S = require('./site.js');

const API = String(process.env.API || '').replace(/\/$/, ''), KEY = process.env.ACTION_KEY || '';
const GH = process.env.GITHUB_TOKEN || '', REPO = process.env.GITHUB_REPOSITORY || 'dudethedud/femboy';
const DRY = process.argv.includes('--dry');   // local testing: no git, no GitHub

const git = (...a) => execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();
async function api(p, opts = {}) {
  const r = await fetch(API + p, { ...opts, headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  if (!r.ok) throw new Error(`${p}: HTTP ${r.status}`);
  return r;
}
async function gh(p, opts = {}) {
  const r = await fetch(`https://api.github.com/repos/${REPO}${p}`, { ...opts, headers: { Authorization: `Bearer ${GH}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`GitHub ${p}: ${r.status} ${j.message || ''}`);
  return j;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const MERGE_TRIES = 10;

/*
 * Squash-merges a pull request once GitHub is ready. Right after a push GitHub spends a
 * few seconds working out whether the PR can merge (mergeable is null), and a merge sent
 * then fails with "405 Pull Request is not mergeable" even though it merges fine a moment
 * later. So: wait until GitHub has decided, then merge, retrying a "not mergeable" answer
 * a few times (about 2 minutes in all). A real conflict still fails after the retries.
 */
async function mergeWhenReady(number, body, { tries = MERGE_TRIES, wait = sleep, delayMs = 3000 } = {}) {
  for (let i = 1; ; i++) {
    const pr = await gh(`/pulls/${number}`);
    if (pr.merged) return { merged: true, already: true };
    if (pr.state !== 'open') throw new Error(`GitHub /pulls/${number}: the pull request was closed`);
    if (pr.mergeable === null && i < tries) { await wait(delayMs * i); continue; }
    try { return await gh(`/pulls/${number}/merge`, { method: 'PUT', body: JSON.stringify({ ...body, sha: pr.head.sha }) }); }
    catch (e) {
      // 405: not mergeable yet. 409: the branch moved under us. Both settle by themselves.
      if (i >= tries || !/: (405|409) /.test(e.message)) throw e;
      await wait(delayMs * i);
    }
  }
}

/* ---------- file checks ---------- */
const at = (b, o, s) => b.length >= o + s.length && b.slice(o, o + s.length).toString('latin1') === s;
const SNIFF = {
  png: b => at(b, 0, '\x89PNG\r\n\x1a\n'),
  jpg: b => b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF,
  gif: b => at(b, 0, 'GIF87a') || at(b, 0, 'GIF89a'),
  webp: b => at(b, 0, 'RIFF') && at(b, 8, 'WEBP'),
  mp4: b => at(b, 4, 'ftyp'),
  m4a: b => at(b, 4, 'ftyp'),
  webm: b => b[0] === 0x1A && b[1] === 0x45 && b[2] === 0xDF && b[3] === 0xA3,
  mp3: b => at(b, 0, 'ID3') || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0),
  ogg: b => at(b, 0, 'OggS'),
  wav: b => at(b, 0, 'RIFF') && at(b, 8, 'WAVE'),
  aac: b => b[0] === 0xFF && (b[1] & 0xF6) === 0xF0,
};
// remove APP1 (EXIF/XMP: camera, GPS) and APP13 (IPTC) from a JPEG; keeps everything else as is
function stripJpeg(b) {
  const out = [b.slice(0, 2)]; let i = 2;
  while (i + 4 <= b.length && b[i] === 0xFF) {
    const m = b[i + 1];
    if (m === 0xDA) break;                                  // start of scan: rest is image data
    if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { out.push(b.slice(i, i + 2)); i += 2; continue; }
    const len = b.readUInt16BE(i + 2);
    if (m !== 0xE1 && m !== 0xED) out.push(b.slice(i, i + 2 + len));
    i += 2 + len;
  }
  out.push(b.slice(i));
  return Buffer.concat(out);
}

/* ---------- compression ---------- */
// EXIF orientation of a JPEG (1 = upright), so phone photos stay the right way up once the EXIF is gone
function jpegOrientation(b) {
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xFF) {
    const m = b[i + 1], len = b.readUInt16BE(i + 2);
    if (m === 0xDA) break;
    if (m === 0xE1 && at(b, i + 4, 'Exif\0\0')) {
      const t = i + 10, le = at(b, t, 'II'), u16 = o => le ? b.readUInt16LE(t + o) : b.readUInt16BE(t + o), u32 = o => le ? b.readUInt32LE(t + o) : b.readUInt32BE(t + o);
      try { const ifd = u32(4), n = u16(ifd); for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (u16(e) === 0x0112) return u16(e + 8); } } catch {}
      return 1;
    }
    i += 2 + len;
  }
  return 1;
}
const ORIENT = { 2: 'hflip', 3: 'hflip,vflip', 4: 'vflip', 5: 'transpose=0', 6: 'transpose=1', 7: 'transpose=3', 8: 'transpose=2' };
const MAXW = { avatar: 512, background: 1920, preview: 1200, cursor: 64, badges: 128, gallery: 1600, games: 384, favs: 512 };
// untrusted files: force the input format, allow only local files, and give ffmpeg no secrets in its environment
const IN_FMT = { mp4: 'mov', webm: 'matroska', jpg: 'image2', png: 'image2', webp: 'image2', mp3: 'mp3', m4a: 'mov', ogg: 'ogg', wav: 'wav', aac: 'aac' };
function ffmpeg(input, ext, args, outExt, inArgs = []) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-')), src = path.join(dir, 'in.' + ext), out = path.join(dir, 'out.' + outExt);
  try {
    fs.writeFileSync(src, input);
    execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-protocol_whitelist', 'file', ...inArgs, '-f', IN_FMT[ext], '-i', src, ...args, '-map_metadata', '-1', '-y', out],
      { env: { PATH: process.env.PATH }, stdio: ['ignore', 'ignore', 'pipe'], timeout: 240_000 });
    return fs.readFileSync(out);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
// returns [newName, bytes]; the name changes when the format does (webm -> mp4, songs -> mp3)
function compress(name, b, cfg) {
  const ext = path.extname(name).slice(1), base = name.slice(0, -ext.length - 1), kind = base.split(/[/.-]/)[0];
  if (VIDEO.includes(ext)) {
    const sound = cfg.useVideoSound ? ['-c:a', 'aac', '-b:a', '128k'] : ['-an'];
    return [base + '.mp4', ffmpeg(b, ext, ['-t', '45', '-vf', "scale='min(1280,iw)':-2,fps=fps='min(source_fps,30)'", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ...sound], 'mp4')];
  }
  if (AUDIO.includes(ext)) return [base + '.mp3', ffmpeg(b, ext, ['-vn', '-t', '420', '-c:a', 'libmp3lame', '-b:a', '160k'], 'mp3')];
  if (ext === 'gif') return [name, b];                              // animated: keep as is
  const max = MAXW[kind] || 1600, rot = ext === 'jpg' ? ORIENT[jpegOrientation(b)] : '';
  const vf = (rot ? rot + ',' : '') + `scale='min(${max},iw)':-1`;
  const codec = ext === 'jpg' ? ['-q:v', '3'] : ext === 'webp' ? ['-c:v', 'libwebp', '-quality', '82'] : ['-c:v', 'png'];
  try {
    const out = ffmpeg(b, ext, ['-frames:v', '1', '-vf', vf, ...codec], ext, ['-noautorotate']);   // we rotate ourselves (ffmpeg versions differ)
    return [name, out];
  } catch (e) {
    if (ext === 'jpg') return [name, stripJpeg(b)];                 // odd but valid jpeg: at least drop the EXIF
    throw new Error(`${name} couldn't be read as a picture`);
  }
}
const VIDEO = ['mp4', 'webm'], AUDIO = ['mp3', 'm4a', 'ogg', 'wav', 'aac'];
const SITE_BUDGET = 900 * 1048576;                                   // GitHub Pages sites should stay under 1 GB
function dirSize(d) { let n = 0; if (!fs.existsSync(d)) return 0; for (const e of fs.readdirSync(d, { withFileTypes: true })) n += e.isDirectory() ? dirSize(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size; return n; }

/* ---------- settings ---------- */
const LISTS = ['badges', 'links', 'tracks', 'facts', 'games', 'favs', 'gallery', 'bio', 'titles'];
function cleanProfile(raw, sub, names) {
  const o = JSON.parse(raw), c = {};
  // every setting the template reads: DEFAULTS, the per-preset colours/fonts/effects, and a few titles with built-in fallbacks
  const KEYS = new Set([...Object.keys(T.DEFAULTS), ...Object.values(T.PRESETS).flatMap(Object.keys), 'videoTrackName', 'factsTitle', 'galleryTitle', ...LISTS]);
  for (const k of KEYS) if (k in o && !k.startsWith('_')) c[k] = o[k];
  for (const k of LISTS) if (k in c && !Array.isArray(c[k])) delete c[k];
  for (const k of LISTS) if (c[k]) c[k] = c[k].slice(0, 40).map(v => (v && typeof v === 'object') ? Object.fromEntries(Object.entries(v).filter(([kk, vv]) => !kk.startsWith('_') && typeof vv !== 'object').map(([kk, vv]) => [kk, String(vv).slice(0, 2000)])) : String(v ?? '').slice(0, 300));
  for (const [k, v] of Object.entries(c)) if (typeof v === 'string') c[k] = v.slice(0, 4000);
  c.slug = sub.slug;
  const have = new Set(names), M = (o._media && typeof o._media === 'object') ? o._media : {};
  const one = v => (typeof v === 'string' && have.has(v)) ? v : '';
  const list = (v, n) => (Array.isArray(v) ? v : []).slice(0, n).map(one);
  const media = {
    avatar: one(M.avatar), background: one(M.background), poster: one(M.poster), cursor: one(M.cursor), ogImage: one(M.ogImage),
    badges: list(M.badges, (c.badges || []).length), tracks: list(M.tracks, (c.tracks || []).length),
    gallery: list(M.gallery, (c.gallery || []).length), games: list(M.games, (c.games || []).length), favs: list(M.favs, (c.favs || []).length),
  };
  media.bgType = /\.(mp4|webm)$/.test(media.background) ? 'video' : 'image';
  for (const k of Object.keys(media)) if (media[k] === '' || (Array.isArray(media[k]) && !media[k].some(Boolean))) delete media[k];
  return Object.assign({ _v: 2, _role: S.roleOf(sub.role) }, c, { _media: media });
}

/* ---------- text check: things sour should look at before publishing ---------- */
// every piece of visible text on the page, as [label, text]
function texts(cfg) {
  const out = [];
  for (const [k, v] of Object.entries(cfg)) {
    if (k.startsWith('_') || typeof v === 'boolean' || typeof v === 'number' || k in T.CHOICES || ['preset', 'slug', 'nameFont', 'bodyFont', 'discordId'].includes(k)) continue;
    if (Array.isArray(v)) v.forEach((x, i) => x && typeof x === 'object' ? Object.entries(x).forEach(([kk, vv]) => out.push([`${k}[${i}].${kk}`, String(vv ?? '')])) : out.push([`${k}[${i}]`, String(x ?? '')]));
    else if (typeof v === 'string' && !/^#[0-9a-f]{6}$/i.test(v)) out.push([k, v]);
  }
  return out.filter(([, t]) => t.trim());
}
const LINK_HOSTS = /(^|\.)(discord\.gg|discord\.com|discordapp\.com|youtube\.com|youtu\.be|tiktok\.com|instagram\.com|twitter\.com|x\.com|twitch\.tv|kick\.com|spotify\.com|soundcloud\.com|github\.com|steamcommunity\.com|roblox\.com|reddit\.com|pinterest\.com|tumblr\.com|bsky\.app|threads\.net|last\.fm|music\.apple\.com|guns\.lol|femboii\.com|ko-fi\.com|linktr\.ee|carrd\.co|throne\.com|letterboxd\.com|myanimelist\.net|anilist\.co|osu\.ppy\.sh|vrchat\.com|deviantart\.com|artstation\.com|bandcamp\.com)$/i;
const FLAGS = [
  // ages are allowed (sour's call); under 13 is flagged because Discord itself requires 13+
  ['under 13', /\b(?:i'?m|im|i am|who'?s|whos|age(?:d)?\s*[:=-]?)\s*(?:1[0-2]|[1-9])\b(?!\s*(?:k|%|cm|ft|kg|lb|m\b|\d))/i],
  ['under 13', /\b(?:1[0-2]|[1-9])\s*(?:y\/?o\b|yrs?\b|years?\s*old)/i],
  ['email', /[\w.+-]+@[\w-]+\.[a-z]{2,}/i],
  ['phone number', /(?:\+?\d[\s().-]*){9,}/],
  ['sexual', /\b(?:nsfw|porn\w*|onlyfans|nudes?|horny|sexy|18\+|lewd|hentai|kinky?|kinks?|smut\w*|r34|rule ?34|milfs?|thots?|ahegao|futa|yiff\w*|seggs|segs|sexting|sex|sexual|orgasm\w*|cum(?:ming|shot|s)?|coom\w*|goon(?:ing|er|ers)|boners?|wank\w*|fap\w*|masturbat\w*|pussy|pussies|tits|titties|boobs?|boobies|dicks?|dickhead|cocks?|penis(?:es)?|vagina|feet ?pics?|bust(?:ing)? a nut|nutting)\b/i],
  ['slur', /\b(?:n[i1!]gg(?:a|er|uh)s?|f[a@]gg?(?:ot)?s?|tr[a@]nn(?:y|ies)|ret[a@]rd(?:ed|s)?|k[i1]kes?|sp[i1]cs?|ch[i1]nks?|dykes?)\b/i],
  ['real name / school / address', /\b(?:my (?:real )?name is|i go to|my school|\w+ (?:high|middle|elementary) school|\d+\s+\w+\s+(?:street|st|avenue|ave|road|rd)\b)/i],
];
const LEET = { '0': 'o', '1': 'i', '!': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '8': 'b' };
const deleet = t => t.toLowerCase().replace(/[01!34@57$8]/g, c => LEET[c]).replace(/(\w)[.\-_*]+(?=\w\b|\w[.\-_*])/g, '$1');   // n1gg4, n.i.g.g.a
// "shape" spelling for dodges like IORKiN / j0rkin / peanits / p e n i s: j, l, 1, ! and | look alike, repeats squeezed, spaced letters joined
const shape = t => deleet(t).replace(/\b(?:[a-z] ){3,}[a-z]\b/g, m => m.replace(/ /g, '')).replace(/[jl|]/g, 'i').replace(/([a-z])\1+/g, '$1');
const SHAPED = [
  ['sexual', /\biork\w*|\bierk(?:in\w*|ing)\b|\bierk(?: it| of| my)\b|\bpe+a?n+[aeiu]+[st]+\b|\bpe+n+[aeiu]+[st]+\b|\bpen(?:i|u)s\b|\bpeen\w*|\bdik\b|\bcok\b|\bpusy\b|\bnudes?\b|\bhorny\b|\bseks\b|\bcum\b|\bcoom\w*|\bgon(?:ing|er)\b|\bwank\w*|\bfap\w*|\bporn\w*|\bhentai\b|\bbobs\b|\bbobies\b|\btitis\b/],
  ['slur', /\bnig(?:a|er|uh|ers|as)\b|\bfag(?:ot)?s?\b|\btrany\b|\bretard\w*/],
];
const SHAPE_OK = /\bpeanuts?\b|\bpeonies\b|\bpennies\b|\bpenis(?:ula|ular)\b|\bpentest\w*/; // only for the loose penis patterns
function checkText(cfg) {
  const flags = [];
  for (const [label, t] of texts(cfg)) for (const [what, re] of FLAGS) {
    const m = re.exec(t) || ((what === 'slur' || what === 'sexual') && re.exec(deleet(t)));
    if (m) flags.push(`${what}? ${label}: "${m[0].trim().slice(0, 40)}"`);
  }
  for (const [label, t] of texts(cfg)) {
    const sh = shape(t.replace(SHAPE_OK, ' ').replace(/\bpeanuts?\b/gi, ' '));
    for (const [what, re] of SHAPED) { const m = re.exec(sh); if (m && !flags.some(f => f.startsWith(what + '? ' + label + ':'))) flags.push(`${what}? ${label}: "${t.trim().slice(0, 40)}"`); }
  }
  for (const l of Array.isArray(cfg.links) ? cfg.links : []) {
    let host = ''; try { host = new URL(/^https?:\/\//i.test(l.url) ? l.url : 'https://' + l.url).hostname; } catch {}
    if (host && !LINK_HOSTS.test(host)) flags.push(`unknown website: ${host}`);
  }
  for (const k of ['facts']) for (const f of Array.isArray(cfg[k]) ? cfg[k] : []) if (/\bage\b/i.test(f.k || '') && /^\D*(?:1[0-2]|[1-9])\D*$/.test(f.v || '')) flags.push(`under 13? facts: "${String(f.k).slice(0, 20)}: ${String(f.v).slice(0, 20)}"`);
  return [...new Set(flags)].slice(0, 12);
}

/* ---------- restyle only? then it can go live without review ---------- */
const STYLE_KEYS = new Set([...Object.keys(T.CHOICES), ...Object.values(T.PRESETS).flatMap(Object.keys), 'preset', 'nameFont', 'bodyFont']);
const mediaPaths = M => M && typeof M === 'object' ? [M.avatar, M.background, M.poster, M.cursor, M.ogImage, ...['badges', 'tracks', 'gallery', 'games', 'favs'].flatMap(k => Array.isArray(M[k]) ? M[k] : [])].filter(Boolean) : [];
// '' = only looks changed (colours, fonts, effects, layout, switches, removing/reordering things); otherwise why not
function notStyleOnly(live, cfg, newFiles) {
  if (!live) return 'new page';
  if (newFiles.length) return 'new files';
  const J = JSON.stringify, skip = new Set(['_media', '_role', '_v', '_files', 'slug', 'discordId']);
  for (const k of new Set([...Object.keys(live), ...Object.keys(cfg)])) {
    if (skip.has(k)) continue;
    const a = k in live ? live[k] : T.DEFAULTS[k], b = k in cfg ? cfg[k] : T.DEFAULTS[k];
    if (J(a) === J(b) || b === '' || b == null) continue;
    if (Array.isArray(b)) { const pool = (Array.isArray(a) ? a : []).map(x => J(x)); if (b.every(x => pool.includes(J(x)))) continue; return `changed ${k}`; }
    if (typeof b === 'boolean' || typeof b === 'number' || STYLE_KEYS.has(k) || /^#[0-9a-f]{6}$/i.test(String(b))) continue;
    return `changed ${k}`;
  }
  const had = new Set(mediaPaths(live._media));
  for (const p of mediaPaths(cfg._media)) if (!had.has(p)) return 'new picture';
  return '';
}

function summary(cfg, sub, files, flags = []) {
  const lines = [];
  const show = (k, v) => { v = String(v ?? '').trim(); if (v && !/^#[0-9a-f]{6}$/i.test(v)) lines.push(`${k}: ${v.replace(/\n/g, ' / ')}`); };
  for (const [k, v] of Object.entries(cfg)) {
    if (k.startsWith('_') || typeof v === 'boolean' || typeof v === 'number' || k in T.CHOICES || ['preset', 'slug', 'nameFont', 'bodyFont'].includes(k)) continue;
    if (v === T.DEFAULTS[k]) continue;
    if (Array.isArray(v)) v.forEach((x, i) => typeof x === 'object' ? Object.entries(x).forEach(([kk, vv]) => show(`${k}[${i}].${kk}`, vv)) : show(`${k}[${i}]`, x));
    else show(k, v);
  }
  const fence = '~~~~~~';
  const text = lines.join('\n').replace(/~{3,}/g, '~~');
  return `New page submission for **femboii.com/${sub.slug}** · rank **${S.roleOf(sub.role)}** (from their Discord roles).
${flags.length ? `\n> [!WARNING]\n> **Check these before publishing:**\n${flags.map(f => `> - ${f.replace(/[\r\n]/g, ' ')}`).join('\n')}\n` : ''}
**Before merging, check:** nothing hateful or sexual, no real names, schools, exact locations, face photos, phone numbers or emails. Pictures are in the *Files changed* tab.
Preview it as it will look: femboii.com/dashboard/admin.html → Submissions → preview.

#### Every bit of text on the page
${fence}text
${text || '(none)'}
${fence}

#### Files (${files.length})
${files.map(f => `- \`${f.name}\` · ${(f.size / 1048576).toFixed(2)} MB${f.kept ? ' (unchanged, kept from the live page)' : ''}`).join('\n') || '- none'}
Whole site after merging: about ${(dirSize(path.join(ROOT, 'profiles')) / 1048576).toFixed(0)} MB of the ~1 GB GitHub Pages allows.

Merging puts it live within a couple of minutes. Closing this pull request rejects it.
Submission id \`${sub.id}\`.`;
}

/* ---------- main ---------- */
async function handle(sub) {
  if (T.safeSlug(sub.slug) !== sub.slug || S.RESERVED.has(sub.slug)) throw new Error('bad page name');
  const d = await (await api(`/queue/sub?id=${sub.id}`)).json();
  const files = {};
  for (const f of d.files) {
    const parts = [];
    for (let i = 0; i < f.n; i++) parts.push(Buffer.from(await (await api(`/queue/chunk?id=${sub.id}&name=${encodeURIComponent(f.name)}&i=${i}`)).text(), 'base64'));
    const b = Buffer.concat(parts);
    if (b.length !== f.size) throw new Error(`${f.name}: size mismatch`);
    const ext = path.extname(f.name).slice(1);
    if (!SNIFF[ext] || !SNIFF[ext](b)) throw new Error(`${f.name} is not really a .${ext} file`);
    files[f.name] = b;
  }
  const raw = JSON.parse(d.profile);
  // compress everything; fix up the names in _media when a format changed
  const renamed = {}, out = {};
  for (const [name, b] of Object.entries(files)) {
    try { const [n2, b2] = compress(name, b, raw); out[n2] = b2; renamed[name] = n2; }
    catch (e) { throw new Error(e.message.startsWith(name) ? e.message : `${name} couldn't be processed`); }
  }
  if (raw._media && typeof raw._media === 'object') {
    const fix = v => typeof v === 'string' && renamed[v] ? renamed[v] : v;
    for (const k of Object.keys(raw._media)) raw._media[k] = Array.isArray(raw._media[k]) ? raw._media[k].map(fix) : fix(raw._media[k]);
  }
  // start from the live site, then keep files from this person's own live page that they didn't re-upload
  const dir = path.join(ROOT, 'profiles', sub.slug);
  if (!DRY) { git('fetch', '-q', 'origin', 'main'); git('checkout', '-q', '-B', `submission/${sub.slug}`, 'origin/main'); }
  const kept = {}, M = (raw._media && typeof raw._media === 'object') ? raw._media : {};
  const refs = [M.avatar, M.background, M.poster, M.cursor, M.ogImage, ...['badges', 'tracks', 'gallery', 'games', 'favs'].flatMap(k => Array.isArray(M[k]) ? M[k] : [])];
  for (const p of refs) {
    if (typeof p !== 'string' || !p || out[p] || kept[p] || !/^[a-z0-9_\-/.]+$/i.test(p) || p.includes('..') || p.startsWith('/')) continue;
    const f = path.join(dir, p);
    if (f.startsWith(dir + path.sep) && fs.existsSync(f) && fs.lstatSync(f).isFile()) kept[p] = fs.readFileSync(f);
  }
  const cfg = cleanProfile(JSON.stringify(raw), sub, Object.keys(out).concat(Object.keys(kept)));
  T.buildPage(cfg, cfg._media, { base: true });     // throws if something is badly broken
  // only keep files the page actually uses
  const used = new Set([cfg._media.avatar, cfg._media.background, cfg._media.poster, cfg._media.cursor, cfg._media.ogImage,
    ...(cfg._media.badges || []), ...(cfg._media.tracks || []), ...(cfg._media.gallery || []), ...(cfg._media.games || []), ...(cfg._media.favs || [])].filter(Boolean));

  let live = null; try { live = JSON.parse(fs.readFileSync(path.join(dir, 'profile.json'), 'utf8')); } catch {}
  const newFiles = Object.keys(out).filter(n => used.has(n)), flags = checkText(cfg);
  const why = notStyleOnly(live, cfg, newFiles), change = !live ? 'new' : why ? 'update' : 'restyle';
  // everything goes live by itself unless the text check found something; a restyle adds no text, so its flags were already live
  const auto = !flags.length || !why;
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, b] of Object.entries({ ...kept, ...out })) if (used.has(name)) { fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true }); fs.writeFileSync(path.join(dir, name), b); }
  fs.writeFileSync(path.join(dir, 'profile.json'), JSON.stringify(cfg, null, 2) + '\n');
  execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), sub.slug, '--check'], { stdio: 'inherit' });
  if (dirSize(path.join(ROOT, 'profiles')) > SITE_BUDGET) throw new Error('the site is full (GitHub Pages limit). Ask sour to make room.');
  const body = summary(cfg, sub, Object.keys(out).filter(n => used.has(n)).map(n => ({ name: n, size: out[n].length }))
    .concat(Object.keys(kept).filter(n => used.has(n) && !out[n]).map(n => ({ name: n, size: kept[n].length, kept: true }))), flags)
    + (auto ? '\n\n✅ Nothing was flagged, so this was published automatically. Look through it anyway: pictures are not checked.' : '\n\n🚩 The text check flagged something, so this waits for you: publish or reject it in admin.html.');
  if (DRY) { console.log(body); console.log(auto ? 'AUTO-PUBLISH (' + change + ')' : 'HELD: ' + flags.join(' | ')); return { pr: 'dry-run', auto, flags, change }; }

  git('add', '-A', `profiles/${sub.slug}`);
  git('-c', 'user.name=femboii submissions', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com',
    'commit', '-q', '--allow-empty', '-m', `Page submission: ${sub.slug}`);
  git('push', '-q', '-f', 'origin', `submission/${sub.slug}`);
  const owner = REPO.split('/')[0];
  const open = await gh(`/pulls?state=open&head=${owner}:submission/${sub.slug}`);
  let pr;
  if (open.length) { pr = open[0]; await gh(`/pulls/${pr.number}`, { method: 'PATCH', body: JSON.stringify({ body }) }); await gh(`/issues/${pr.number}/comments`, { method: 'POST', body: JSON.stringify({ body: 'They sent an updated version. The changes above are the new one.' }) }); }
  else pr = await gh('/pulls', { method: 'POST', body: JSON.stringify({ title: `${{ new: 'New page', update: 'Update', restyle: 'Restyle' }[change]}: femboii.com/${sub.slug}`, head: `submission/${sub.slug}`, base: 'main', body }) });
  if (auto) {
    // a merge made with the Actions token doesn't start build.yml, so the built html goes in with it
    execFileSync('node', [path.join(ROOT, 'tools', 'build.js'), '--all'], { cwd: ROOT, stdio: 'inherit' });
    git('add', '-A', '--', '*.html');
    try { git('-c', 'user.name=femboii build', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com', 'commit', '-q', '-m', 'Rebuild pages'); } catch {}
    git('push', '-q', '-f', 'origin', `submission/${sub.slug}`);
    await mergeWhenReady(pr.number, { merge_method: 'squash', commit_title: `${{ new: 'New page', update: 'Update', restyle: 'Restyle' }[change]}: femboii.com/${sub.slug} (published automatically)` });
    await gh(`/git/refs/heads/submission/${sub.slug}`, { method: 'DELETE' }).catch(() => {});
  }
  git('checkout', '-q', 'main');
  return { pr: pr.html_url, auto, flags, change };
}

module.exports = { compress, cleanProfile, stripJpeg, SNIFF, checkText, notStyleOnly, mergeWhenReady };
if (require.main === module) (async () => {
  if (!API || !KEY) { console.log('API or ACTION_KEY not set, nothing to do'); return; }
  const { subs } = await (await api('/queue')).json();
  if (!subs.length) { console.log('no submissions waiting'); return; }
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); }
  catch { execFileSync('bash', ['-c', 'sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg >/dev/null'], { stdio: 'inherit' }); }
  for (const sub of subs) {
    try { await api('/queue/take', { method: 'POST', body: JSON.stringify({ id: sub.id }) }); } catch { continue; }
    try {
      const r = await handle(sub);
      console.log(`✓ ${sub.slug}: ${r.pr}${r.auto ? ' (published automatically)' : ''}${r.flags.length ? ' flags: ' + r.flags.join(' | ') : ''}`);
      if (!DRY) await api('/queue/done', { method: 'POST', body: JSON.stringify({ id: sub.id, ok: true, pr: r.pr, auto: r.auto, change: r.change, msg: r.flags.join(' · ') }) });
    } catch (e) {
      console.error(`✗ ${sub.slug}: ${e.message}`);
      try { if (!DRY) git('checkout', '-q', '-f', 'main'); } catch {}
      await api('/queue/done', { method: 'POST', body: JSON.stringify({ id: sub.id, ok: false, msg: e.message }) }).catch(() => {});
    }
  }
})().catch(e => { console.error(e.message); process.exit(1); });
