/* ============================================================
   Site-level pages, built by tools/build.js:
     buildHome(pages)  -> /index.html  (the staff hierarchy + live stats)
     build404(pages)   -> /404.html    (sends old /slug/ links to /slug)
   Same security rules as template.js: all text through esc(), page data
   only as JSON (jsData), runtime JS is a constant string.
   ============================================================ */
const T = require('../dashboard/template.js');
const { esc, safeSlug } = T;

// highest first. A page's rank comes from "_role" in its profile.json, which only the site owner sets
// (the submission system writes the role that belongs to the invite code, never one the staff member picked).
const ROLES = [
  ['owner', 'owner', 'owner'],
  ['co-owner', 'co-owner', 'co-owners'],
  ['admin', 'admin', 'admins'],
  ['mod', 'mod', 'mods'],
  ['helper', 'helper', 'helpers'],
  ['staff', 'staff', 'staff'],
];
const ROLE_IDS = ROLES.map(r => r[0]);
function roleOf(r) { return ROLE_IDS.includes(r) ? r : 'staff'; }

// slugs that can never be a page (they are folders or files of the site itself)
const RESERVED = new Set(['dashboard', 'counter', 'tools', 'profiles', 'index', '404', 'favicon', 'icon-192', 'icon-512',
  'apple-touch-icon', 'site', 'site-config', 'cname', 'assets', 'api', 'admin', 'www', 'static', 'robots', 'sitemap']);

function jsData(v) { return JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/\u2028|\u2029/g, ''); }
const SCRIPT_END = '</' + 'script>';

const HEAD = (title, desc) => `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#FF2D6F">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">`;

const CSS = `
:root{--a:#FF2D6F;--a2:#FFB3CF;--bg:#0E0610;--card:rgba(24,10,22,.62);--line:rgba(255,179,207,.13);--text:#FBEFF5;--muted:#C9A3BC}
*{box-sizing:border-box;margin:0;padding:0}
html{background:var(--bg)}
body{min-height:100vh;color:var(--text);font:15px/1.55 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;
  background:radial-gradient(1100px 600px at 50% -10%,rgba(255,45,111,.20),transparent 70%),radial-gradient(900px 500px at 100% 100%,rgba(255,179,207,.07),transparent 70%),var(--bg)}
a{color:inherit;text-decoration:none}
.wrap{max-width:1080px;margin:0 auto;padding:64px 22px 48px}
header{text-align:center;margin-bottom:34px}
.kicker{display:inline-block;font-size:12px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--a2);opacity:.8;margin-bottom:12px}
h1{font-size:clamp(40px,7vw,68px);font-weight:800;letter-spacing:-.035em;line-height:1}
h1 span{color:var(--a)}
.sub{color:var(--muted);margin-top:12px;font-size:16px}
.join{display:inline-flex;align-items:center;gap:9px;margin-top:22px;padding:12px 20px;border-radius:999px;background:var(--a);color:#fff;font-weight:700;font-size:14px;box-shadow:0 10px 34px -10px rgba(255,45,111,.7);transition:transform .2s,box-shadow .2s}
.join:hover{transform:translateY(-2px);box-shadow:0 14px 40px -10px rgba(255,45,111,.85)}
.join svg{width:18px;height:18px;fill:#fff}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:620px;margin:0 auto 54px}
.stat,.card{background:var(--card);border:1px solid var(--line);backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%)}
.stat{border-radius:18px;padding:16px 10px;text-align:center}
.stat b{display:block;font-size:26px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.stat span{font-size:12px;color:var(--muted);letter-spacing:.04em}
.stat.on b{color:#3BD671}
.tier{position:relative;text-align:center;margin-bottom:38px}
.tier+.tier:before{content:"";position:absolute;left:50%;top:-38px;height:38px;border-left:1px dashed rgba(255,179,207,.25)}
.tier h2{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--a2);
  padding:5px 14px;border:1px solid var(--line);border-radius:999px;background:rgba(14,6,16,.7);margin-bottom:16px}
.row{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}
.card{position:relative;width:210px;border-radius:22px;padding:20px 16px 16px;display:flex;flex-direction:column;align-items:center;gap:3px;transition:transform .25s,border-color .25s,box-shadow .25s}
.card:hover{transform:translateY(-4px);border-color:rgba(255,45,111,.55);box-shadow:0 18px 40px -20px rgba(255,45,111,.6)}
.av{position:relative;width:76px;height:76px;margin-bottom:10px}
.av img,.av .l{width:100%;height:100%;border-radius:50%;object-fit:cover;display:grid;place-items:center;background:rgba(255,45,111,.18);font-size:30px;font-weight:800;color:var(--a2);border:2px solid rgba(255,179,207,.18)}
.dot{position:absolute;right:2px;bottom:2px;width:18px;height:18px;border-radius:50%;border:3px solid #170a15;background:#747F8D;display:none}
.dot.online{background:#3BD671}.dot.idle{background:#F0B232}.dot.dnd{background:#F23F43}.dot.offline{background:#747F8D}
.nm{font-weight:700;font-size:16px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.un{font-size:13px;color:var(--muted);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.meta{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:var(--muted)}
.pill{padding:3px 9px;border-radius:999px;background:rgba(255,45,111,.14);color:var(--a2);font-weight:600;letter-spacing:.03em}
.vw{display:none;align-items:center;gap:4px;font-variant-numeric:tabular-nums}.vw svg{width:14px;height:14px;fill:currentColor}
.tier.top .card{width:250px;padding:26px 18px 18px}.tier.top .av{width:96px;height:96px}.tier.top .nm{font-size:19px}
.tier.top .card{border-color:rgba(255,45,111,.4);box-shadow:0 20px 60px -30px rgba(255,45,111,.8)}
.empty{color:var(--muted);text-align:center}
footer{margin-top:58px;text-align:center;color:var(--muted);font-size:13px;line-height:1.8}
footer a{color:var(--a2);border-bottom:1px solid rgba(255,179,207,.3)}
@media (max-width:560px){.wrap{padding:44px 14px 36px}.card,.tier.top .card{width:calc(50% - 7px);padding:16px 10px 14px}.av{width:62px;height:62px}.tier.top .card{width:min(260px,100%)}
  .stats{gap:8px}.stat b{font-size:21px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

const EYE = '<svg viewBox="0 0 24 24"><path d="M12 5C6.5 5 2.4 9.4 1.2 12c1.2 2.6 5.3 7 10.8 7s9.6-4.4 10.8-7C21.6 9.4 17.5 5 12 5Zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-2.3a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z"/></svg>';
const DISCORD = '<svg viewBox="0 0 24 24"><path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.6 19.6 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.8 19.8 0 0 0 6 3l1.3-2.1a12.8 12.8 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.7 19.7 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8 15.3c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.5 8 10.5s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/></svg>';

// runtime: fills in views (from the counter) and Discord status (from Lanyard). Reads only the JSON in #data.
const HOME_JS = String.raw`(function(){
var D=JSON.parse(document.getElementById('data').textContent);
function $(id){return document.getElementById(id)}
function fmt(n){return Number(n||0).toLocaleString('en-US')}
fetch('/site-config.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(s){
  var api=String(s.counterApi||'').replace(/\/$/,'');if(!/^https:\/\/[a-z0-9.-]+$/i.test(api))return;
  return fetch(api+'/stats').then(function(r){return r.json()}).then(function(j){var v=(j&&j.views)||{},tot=0;
    D.pages.forEach(function(p){var n=Number(v[p.slug])||0;tot+=n;var el=$('v-'+p.slug);if(el){el.querySelector('span').textContent=fmt(n);el.style.display='inline-flex'}});
    $('s-views').textContent=fmt(tot)})}).catch(function(){});
var on=0,left=0;
D.pages.forEach(function(p){if(!p.discordId)return;left++;
  fetch('https://api.lanyard.rest/v1/users/'+p.discordId).then(function(r){return r.json()}).then(function(j){
    var st=j&&j.success&&j.data&&j.data.discord_status;if(['online','idle','dnd','offline'].indexOf(st)<0)return;
    var d=$('d-'+p.slug);if(d){d.className='dot '+st;d.style.display='block';d.title=st==='dnd'?'do not disturb':st}
    if(st!=='offline')on++}).catch(function(){}).then(function(){if(--left===0)$('s-on').textContent=on})});
if(!left)$('s-on').textContent='0';
})();`;

function cardHtml(p) {
  const nm = String(p.name || p.slug).slice(0, 40), un = String(p.username || '').slice(0, 32);
  const av = p.avatar ? `<img src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span class="l">${esc((nm.trim()[0] || '?').toUpperCase())}</span>`;
  return `<a class="card" href="/${p.slug}"><div class="av">${av}<span class="dot" id="d-${p.slug}"></span></div>
<div class="nm">${esc(nm)}</div>${un ? `<div class="un">${esc(un)}</div>` : ''}
<div class="meta"><span class="pill">${esc(ROLES[ROLE_IDS.indexOf(p.role)][1])}</span><span class="vw" id="v-${p.slug}">${EYE}<span></span></span></div></a>`;
}

function buildHome(pagesIn) {
  const pages = pagesIn.filter(p => safeSlug(p.slug) === p.slug).map(p => Object.assign({}, p, { role: roleOf(p.role) }));
  const tiers = ROLES.map(([id, , plural], i) => {
    const list = pages.filter(p => p.role === id).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    if (!list.length) return '';
    return `<section class="tier${i === 0 ? ' top' : ''}"><h2>${esc(plural)}</h2><div class="row">${list.map(cardHtml).join('')}</div></section>`;
  }).filter(Boolean).join('\n');
  const data = { pages: pages.map(p => ({ slug: p.slug, discordId: /^\d{15,21}$/.test(p.discordId || '') ? p.discordId : '' })) };
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD('soft hearts · femboii.com', 'the staff of soft hearts, the discord server. discord.gg/femboii')}
<meta property="og:url" content="https://femboii.com/">
<link rel="canonical" href="https://femboii.com/">
<style>${CSS}</style>
</head>
<body>
<div class="wrap">
<header>
  <div class="kicker">femboii.com</div>
  <h1>soft <span>hearts</span></h1>
  <p class="sub">the people who keep the server running ♡</p>
  <a class="join" href="https://discord.gg/femboii" target="_blank" rel="noopener">${DISCORD}join the server</a>
</header>
<div class="stats">
  <div class="stat"><b>${pages.length}</b><span>profiles</span></div>
  <div class="stat"><b id="s-views">—</b><span>total views</span></div>
  <div class="stat on"><b id="s-on">—</b><span>online now</span></div>
</div>
${tiers || '<p class="empty">no profiles yet</p>'}
<footer>on the staff team? ask sour for an invite code, then build your page at <a href="/dashboard/">femboii.com/dashboard</a></footer>
</div>
<script type="application/json" id="data">${jsData(data)}${SCRIPT_END}
<script>${HOME_JS}${SCRIPT_END}
</body>
</html>
`;
}

// GitHub Pages serves this for any missing path. Old links like /sour/ or /sour/anything go to /sour.
function build404(pagesIn) {
  const slugs = pagesIn.map(p => safeSlug(p.slug)).filter(Boolean);
  const js = String.raw`(function(){var S=JSON.parse(document.getElementById('data').textContent);
var seg=(location.pathname.split('/')[1]||'').toLowerCase();
try{seg=decodeURIComponent(seg)}catch(e){}
if(S.indexOf(seg)>=0)location.replace('/'+seg+location.search+location.hash);
else document.getElementById('nf').hidden=false})();`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD('not found · femboii.com', 'this page does not exist')}
<meta name="robots" content="noindex">
<style>${CSS}.nf{min-height:100vh;display:grid;place-items:center;text-align:center;padding:24px}.nf h1{font-size:64px}</style>
</head>
<body>
<div class="nf" id="nf" hidden><div><h1>4<span>0</span>4</h1><p class="sub">nobody lives here (yet)</p><a class="join" href="/">see everyone</a></div></div>
<script type="application/json" id="data">${jsData(slugs)}${SCRIPT_END}
<script>${js}${SCRIPT_END}
</body>
</html>
`;
}

module.exports = { buildHome, build404, ROLES, ROLE_IDS, roleOf, RESERVED };
