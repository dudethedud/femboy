/* ============================================================
   Site-level pages, built by tools/build.js:
     buildHome(pages)  -> /index.html  (the staff hierarchy + live stats)
     build404(pages)   -> /404.html    (sends old /slug/ links to /slug)
   Same security rules as template.js: all text through esc(), page data
   only as JSON (jsData), runtime JS is a constant string.
   ============================================================ */
const T = require('../dashboard/template.js');
const { esc, safeSlug } = T;

// highest first. A page's rank comes from the person's Discord roles (mapped in the admin page). The API's /stats
// gives the current rank of every page and the front page regroups itself live; "_role" in profile.json
// (written at submission time) is the fallback used for the static html.
const ROLES = [
  ['owner', 'owner', 'owner'],
  ['co-owner', 'co-owner', 'co-owners'],
  ['admin', 'admin', 'admins'],
  ['mod', 'mod', 'mods'],
  ['helper', 'helper', 'helpers'],
  ['staff', 'staff', 'staff'],
  ['member', 'member', 'members'],
];
const ROLE_IDS = ROLES.map(r => r[0]);
function roleOf(r) { return ROLE_IDS.includes(r) ? r : 'member'; }

// slugs that can never be a page (they are folders or files of the site itself)
const RESERVED = new Set(['dashboard', 'counter', 'tools', 'profiles', 'index', '404', 'favicon', 'icon-192', 'icon-512',
  'apple-touch-icon', 'site', 'site-config', 'cname', 'assets', 'api', 'admin', 'www', 'static', 'robots', 'sitemap', 'orientation', 'templates', 'tpl', 'site-nav', 'privacy', 'terms', 'tiktok', 'soft-pages']);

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
.wrap{max-width:1080px;margin:0 auto;padding:46px 22px 48px}
header{text-align:center;margin-bottom:34px}
.kicker{display:inline-block;font-size:12px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--a2);opacity:.8;margin-bottom:12px}
h1{font-size:clamp(40px,7vw,68px);font-weight:800;letter-spacing:-.035em;line-height:1}
h1 span{color:var(--a)}
.sub{color:var(--muted);margin-top:12px;font-size:16px}
.join{display:inline-flex;align-items:center;gap:9px;margin-top:22px;padding:12px 20px;border-radius:999px;background:var(--a);color:#fff;font-weight:700;font-size:14px;box-shadow:0 10px 34px -10px rgba(255,45,111,.7);transition:transform .2s,box-shadow .2s}
.join:hover{transform:translateY(-2px);box-shadow:0 14px 40px -10px rgba(255,45,111,.85)}
.join svg{width:18px;height:18px;fill:#fff}
.ctas{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:22px}.ctas .join{margin-top:0}
.join.ghost{background:rgba(255,179,207,.08);box-shadow:inset 0 0 0 1px rgba(255,179,207,.22);color:var(--text)}
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:820px;margin:60px auto 0}
.step{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.step i{font-style:normal;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(255,45,111,.18);color:var(--a2);font-weight:800;font-size:13px;margin-bottom:10px}
.step b{display:block;margin-bottom:4px}.step p{color:var(--muted);font-size:13.5px}.step a{color:var(--a2);border-bottom:1px solid rgba(255,179,207,.3)}
@media (max-width:700px){.steps{grid-template-columns:1fr}}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:620px;margin:0 auto 54px}
.stat,.card{background:var(--card);border:1px solid var(--line);backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%)}
.stat{border-radius:18px;padding:16px 10px;text-align:center}
.stat b{display:block;font-size:26px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.stat span{font-size:12px;color:var(--muted);letter-spacing:.04em}
.stat.on b{color:#3BD671}
.tier{position:relative;text-align:center;margin-bottom:38px}
.tier[hidden]{display:none}.tier~.tier:not([hidden]):before{content:"";position:absolute;left:50%;top:-38px;height:38px;border-left:1px dashed rgba(255,179,207,.25)}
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
  var api=String(s.counterApi||'').replace(/\/$/,'');if(!/^(https:\/\/[a-z0-9.-]+|http:\/\/localhost:\d+)$/i.test(api))return;
  return fetch(api+'/stats').then(function(r){return r.json()}).then(function(j){var v=(j&&j.views)||{},tot=0;
    D.pages.forEach(function(p){var n=Number(v[p.slug])||0;tot+=n;var el=$('v-'+p.slug);if(el){el.querySelector('span').textContent=fmt(n);el.style.display='inline-flex'}});
    $('s-views').textContent=fmt(tot);regroup((j&&j.ranks)||{})})}).catch(function(){});
// put each card under its current rank (ranks follow Discord roles, so they can change without a rebuild)
function regroup(R){var ids=D.ranks.map(function(r){return r[0]}),moved=false;
  D.pages.forEach(function(p){var r=R[p.slug];if(ids.indexOf(r)<0)return;var card=$('v-'+p.slug);card=card&&card.closest('.card');if(!card)return;
    var row=$('t-'+r).querySelector('.row');if(card.parentNode===row)return;
    var list=[].slice.call(row.children).concat(card).sort(function(a,b){return a.querySelector('.nm').textContent.localeCompare(b.querySelector('.nm').textContent)});
    list.forEach(function(c){row.appendChild(c)});card.querySelector('[data-r]').textContent=D.ranks[ids.indexOf(r)][1];moved=true});
  if(moved)ids.forEach(function(r){var t=$('t-'+r);t.hidden=!t.querySelector('.card')})}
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
<div class="meta"><span class="pill" data-r="1">${esc(ROLES[ROLE_IDS.indexOf(p.role)][1])}</span><span class="vw" id="v-${p.slug}">${EYE}<span></span></span></div></a>`;
}

function buildHome(pagesIn) {
  const pages = pagesIn.filter(p => safeSlug(p.slug) === p.slug).map(p => Object.assign({}, p, { role: roleOf(p.role) }));
  const tiers = ROLES.map(([id, , plural], i) => {
    const list = pages.filter(p => p.role === id).sort((a, b) => String(a.name).localeCompare(String(b.name)));
    return `<section class="tier${i === 0 ? ' top' : ''}" id="t-${id}"${list.length ? '' : ' hidden'}><h2>${esc(plural)}</h2><div class="row">${list.map(cardHtml).join('')}</div></section>`;
  }).join('\n');
  const data = { pages: pages.map(p => ({ slug: p.slug, name: String(p.name || p.slug), discordId: /^\d{15,21}$/.test(p.discordId || '') ? p.discordId : '' })),
    ranks: ROLES.map(r => [r[0], r[1]]) };
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD('soft hearts · femboii.com', 'the staff & members of soft hearts ♡ log in with discord and make your own page. discord.gg/femboii')}
<meta property="og:url" content="https://femboii.com/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="femboii.com">
<meta property="og:image" content="https://femboii.com/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="soft hearts · femboii.com">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://femboii.com/og.jpg">
<link rel="canonical" href="https://femboii.com/">
<style>${CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header>
  <div class="kicker">femboii.com</div>
  <h1>soft <span>hearts</span></h1>
  <p class="sub">the people who keep the server running ♡</p>
  <div class="ctas"><a class="join" href="/dashboard/">✨ make your page</a><a class="join ghost" href="/templates">🎨 browse templates</a><a class="join ghost" href="https://discord.gg/femboii" target="_blank" rel="noopener">${DISCORD}join the server</a></div>
</header>
<div class="stats">
  <div class="stat"><b>${pages.length}</b><span>profiles</span></div>
  <div class="stat"><b id="s-views">—</b><span>total views</span></div>
  <div class="stat on"><b id="s-on">—</b><span>online now</span></div>
</div>
${pages.length ? tiers : '<p class="empty">no profiles yet</p>'}
<section class="steps">
  <div class="step"><i>1</i><b>Log in with Discord</b><p>Anyone in <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> can make a page. Your work saves to your account as you go.</p></div>
  <div class="step"><i>2</i><b>Pick a look</b><p>Start from a <a href="/templates">community template</a> or build your own, then share it for others to use.</p></div>
  <div class="step"><i>3</i><b>Put it online</b><p>Choose your name and it goes live at femboii.com/yourname in a couple of minutes.</p></div>
</section>
<footer><a href="/">home</a> · <a href="/templates">templates</a> · <a href="/dashboard/">make your page</a> · <a href="https://discord.gg/femboii" target="_blank" rel="noopener">discord.gg/femboii</a><br>femboii.com ♡ soft hearts</footer>
</div>
<script type="application/json" id="data">${jsData(data)}${SCRIPT_END}
<script>${HOME_JS}${SCRIPT_END}
<script src="/site-nav.js" defer>${SCRIPT_END}
</body>
</html>
`;
}

// femboii.com/templates: everyone's shared looks (loaded live from the API)
const TPL_CSS = `
.bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:0 auto 18px;max-width:1080px}
.tabs{display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,179,207,.06);border:1px solid var(--line)}
.tabs button{font:600 13px Inter,sans-serif;color:var(--muted);background:none;border:0;padding:8px 14px;border-radius:999px;cursor:pointer}
.tabs button.on{background:var(--a);color:#fff}
.search{flex:1;max-width:320px;font:500 14px Inter,sans-serif;color:var(--text);background:rgba(255,179,207,.06);border:1px solid var(--line);border-radius:999px;padding:10px 16px;outline:none}
.search:focus{border-color:rgba(255,45,111,.6)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.msg{grid-column:1/-1;text-align:center;color:var(--muted);padding:40px 0}
.modal{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.7);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:grid;place-items:center;padding:16px}.modal[hidden]{display:none}
.mbox{width:min(1000px,100%);height:min(720px,92vh);display:flex;flex-direction:column;gap:10px}
.mbar{display:flex;align-items:center;gap:10px}.mbar b{font-size:17px;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mbar button,.mbar a{font:600 14px Inter,sans-serif;padding:10px 16px;border-radius:999px;border:1px solid var(--line);background:rgba(255,179,207,.08);color:var(--text);cursor:pointer}
.mbar .p{background:var(--a);border-color:var(--a);color:#fff}
.mbox iframe{flex:1;width:100%;border:1px solid var(--line);border-radius:16px;background:#000}
#toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:#1d0c1a;border:1px solid var(--a);padding:11px 16px;border-radius:12px;font-weight:600;opacity:0;transition:.3s;pointer-events:none;z-index:90}#toast.show{opacity:1}
`;
const TPL_JS = String.raw`(function(){
function $(i){return document.getElementById(i)}
var API='',ALL=[],sort='top',ME=null,S='';try{S=localStorage.getItem('femboii-session')||''}catch(e){}
function toast(t){var e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},2600)}
document.addEventListener('femboii-me',function(e){ME=e.detail;draw()});
function load(){$('grid').innerHTML='<p class="msg">loading templates…</p>';
  fetch('/site-config.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(c){API=String(c.counterApi||'').replace(/\/$/,'');
    return fetch(API+'/templates?sort='+sort)}).then(function(r){return r.json()}).then(function(j){ALL=j.templates||[];TPL.fonts(ALL);draw()})
  .catch(function(){$('grid').innerHTML='<p class="msg">couldn\'t load templates right now. try again in a bit.</p>'})}
function draw(){var q=$('q').value.trim().toLowerCase(),g=$('grid');g.innerHTML='';ME=ME||window.FEMBOII_ME||null;
  var list=ALL.filter(function(t){return !q||(t.name+' '+(t.owner_name||'')).toLowerCase().indexOf(q)>=0});
  if(!list.length){var m=document.createElement('p');m.className='msg';m.textContent=ALL.length?'nothing matches that.':'no templates yet. be the first to share one!';g.appendChild(m);return}
  list.forEach(function(t){g.appendChild(TPL.card(t,{view:view,use:use,del:del,me:ME}))})}
function use(t){location.href='/dashboard/?template='+encodeURIComponent(t.id)}
function del(t,btn){btn.disabled=true;fetch(API+'/me/templates/delete',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+S},body:JSON.stringify({id:t.id})})
  .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'failed');ALL=ALL.filter(function(x){return x.id!==t.id});draw();toast('Template deleted')})})
  .catch(function(e){btn.disabled=false;toast(e.message)})}
var tjs=null;function gen(){if(tjs)return tjs;tjs=new Promise(function(res,rej){var s=document.createElement('script');s.src='/dashboard/template.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});return tjs}
var cur=null;function view(t){cur=t;$('mname').textContent=t.name+' · by '+(t.owner_name||'someone');$('pv').hidden=false;
  gen().then(function(){var m={};if(t.bg&&TPL.PATH.test(t.bg)){m.background=t.bg;m.bgType=t.bg_type==='video'?'video':'image';if(t.poster&&TPL.PATH.test(t.poster))m.poster=t.poster}
    $('frame').srcdoc=buildPage(TPL.demoCfg(t),m,{preview:true,autostart:true})}).catch(function(){toast('Couldn\'t load the preview')})}
$('muse').onclick=function(){if(cur)use(cur)};
function close(){$('pv').hidden=true;$('frame').srcdoc=''}
$('mclose').onclick=close;$('pv').addEventListener('click',function(e){if(e.target===this)close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
[].forEach.call(document.querySelectorAll('.tabs button'),function(b){b.onclick=function(){sort=b.dataset.s;[].forEach.call(document.querySelectorAll('.tabs button'),function(x){x.classList.toggle('on',x===b)});load()}});
$('q').addEventListener('input',draw);load();
})();`;

function buildTemplates() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD('templates · femboii.com', 'page looks shared by the soft hearts server ♡ pick one and make your own femboii.com page.')}
<meta property="og:url" content="https://femboii.com/templates">
<meta property="og:image" content="https://femboii.com/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://femboii.com/templates">
<style>${CSS}${TPL_CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header>
  <div class="kicker">femboii.com</div>
  <h1>temp<span>lates</span></h1>
  <p class="sub">looks made by people in the server. pick one, make it yours ♡</p>
  <div class="ctas"><a class="join" href="/dashboard/?share=1">🎨 share your look</a><a class="join ghost" href="/dashboard/">✨ make your page</a></div>
</header>
<div class="bar"><div class="tabs"><button class="on" data-s="top">Popular</button><button data-s="new">New</button></div><input id="q" class="search" type="search" placeholder="search templates or people" autocomplete="off"></div>
<div class="grid" id="grid"></div>
<footer><a href="/">home</a> · <a href="/templates">templates</a> · <a href="/dashboard/">make your page</a> · <a href="https://discord.gg/femboii" target="_blank" rel="noopener">discord.gg/femboii</a><br>templates share colours, fonts, effects and sometimes a background. never anyone's text or pictures.</footer>
</div>
<div class="modal" id="pv" hidden><div class="mbox"><div class="mbar"><b id="mname"></b><button id="mclose">Close</button><button class="p" id="muse">Use this template</button></div>
<iframe id="frame" title="template preview" sandbox="allow-scripts allow-same-origin"></iframe></div></div>
<div id="toast"></div>
<script src="/tpl.js">${SCRIPT_END}
<script src="/site-nav.js">${SCRIPT_END}
<script>${TPL_JS}${SCRIPT_END}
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

module.exports = { buildHome, build404, buildTemplates, ROLES, ROLE_IDS, roleOf, RESERVED };
