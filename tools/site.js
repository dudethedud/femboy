/* ============================================================
   Site-level pages, built by tools/build.js:
     buildHome(pages, dir) -> /index.html (about the whole site: top servers + profile pages)
     buildPages(pages) -> /pages.html (every profile page by rank + live stats)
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
  'apple-touch-icon', 'site', 'site-config', 'cname', 'assets', 'api', 'admin', 'www', 'static', 'robots', 'sitemap', 'orientation', 'templates', 'tpl', 'site-nav', 'servers', 's', 'listed', 'pages', 'terms']);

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
.step{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px}
.step i{font-style:normal;display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:rgba(255,45,111,.18);color:var(--a2);font-weight:800;font-size:13px;margin-bottom:10px}
.sub a.inl{color:var(--a2);border-bottom:1px solid rgba(255,179,207,.3)}
.step b{display:block;margin-bottom:4px}.step p{color:var(--muted);font-size:13.5px}.step a{color:var(--a2);border-bottom:1px solid rgba(255,179,207,.3)}
@media (max-width:700px){.steps{grid-template-columns:1fr}}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:12px;max-width:620px;margin:0 auto 54px}
.stat,.card{background:var(--card);border:1px solid var(--line)}
.stat{border-radius:18px;padding:16px 10px;text-align:center}.stat[hidden]{display:none}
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
    if(st!=='offline')on++}).catch(function(){}).then(function(){if(--left===0)setOn(on)})});
function setOn(n){$('s-on').textContent=n;if(!n)$('s-on').parentNode.hidden=true}
if(!left)setOn(0);
})();`;

const FOOTER = `<footer><a href="/">home</a> · <a href="/servers">servers</a> · <a href="/pages">pages</a> · <a href="/templates">templates</a> · <a href="/dashboard/">make your page</a> · <a href="/terms">terms</a><br>femboii.com is run by the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> community ♡</footer>`;

function cardHtml(p) {
  const nm = String(p.name || p.slug).slice(0, 40), un = String(p.username || '').slice(0, 32);
  const av = p.avatar ? `<img src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span class="l">${esc((nm.trim()[0] || '?').toUpperCase())}</span>`;
  return `<a class="card" href="/${p.slug}"><div class="av">${av}<span class="dot" id="d-${p.slug}"></span></div>
<div class="nm">${esc(nm)}</div>${un ? `<div class="un">${esc(un)}</div>` : ''}
<div class="meta"><span class="pill" data-r="1">${esc(ROLES[ROLE_IDS.indexOf(p.role)][1])}</span><span class="vw" id="v-${p.slug}">${EYE}<span></span></span></div></a>`;
}

function buildPages(pagesIn) {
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
${HEAD('profile pages · femboii.com', 'profile pages made by the soft hearts community, grouped by rank. see who is online and make your own page.')}
<meta property="og:url" content="https://femboii.com/pages">
<meta property="og:type" content="website">
<meta property="og:site_name" content="femboii.com">
<meta property="og:image" content="https://femboii.com/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="femboii.com">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://femboii.com/og.jpg">
<link rel="canonical" href="https://femboii.com/pages">
<style>${CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header>
  <div class="kicker">femboii.com</div>
  <h1>profile <span>pages</span></h1>
  <p class="sub">made by the <a class="inl" href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> community, grouped by rank ♡</p>
  <div class="ctas"><a class="join" href="/dashboard/">✨ make your page</a><a class="join ghost" href="/templates">🎨 browse templates</a></div>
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
${FOOTER}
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
${HEAD('templates · femboii.com', 'page looks shared by the femboii.com community ♡ pick one and make your own page.')}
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
/* ============================================================
   Front page: about femboii.com as a whole (the server directory + profile pages).
   Soft Hearts runs the site but is one community among the listed servers.
   Calm paper/ink look (its own fonts + colours, not the dark CSS above): Fraunces for
   headlines, Atkinson Hyperlegible for text, one accent. Server rows come from the
   s/servers.json snapshot (so search engines see them) and are refreshed live from /dir;
   the profile strip is re-sorted by live views from /stats.
   ============================================================ */
// "Designed by" section at the bottom of the front page. email / url stay empty until there's a real inbox / site to link.
const DESIGN_CREDIT = {
  name: 'PixyDesignedIt',
  about: "hey!! pixy here :) i designed this page and did a lot of the stuff behind it too, like the ranking that picks the top servers each month from your votes and the sorting that puts the most viewed pages first. also fixed a looot of bugs (rip the featured server that kept showing up twice lol). i redid the colours way too many times before landing on this cream and pink, but i'm really happy with how it came out. anyway go find a server and say hi to someone ♡",
  email: 'PixyMade@gmail.com',
  url: '',
};

const HOME_FONTS = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Fraunces:ital,opsz,wght,SOFT@0,9..144,400..700,0..100;1,9..144,400..700,0..100&display=swap';

const HOME2_CSS = `
:root{--paper:#F6F1EC;--paper-deep:#ECE3DA;--ink:#1F1A1D;--ink-soft:#5E5559;--rule:#D8CDC3;--accent:#C8325F;--accent-on:#FFFFFF}
*{box-sizing:border-box;margin:0;padding:0}
html{background:var(--paper)}body{overflow-x:clip}
body{color:var(--ink);background:var(--paper);font:17px/1.6 "Atkinson Hyperlegible",system-ui,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a{color:inherit}
img{display:block}
.disp,h1,h2.big{font-family:Fraunces,Georgia,serif;font-variation-settings:"SOFT" 100,"opsz" 144;font-weight:500;letter-spacing:-.02em}
.pg{max-width:1160px;margin:0 auto;padding:0 28px}
::selection{background:var(--accent);color:var(--accent-on)}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px}
.btn{display:inline-block;background:var(--accent);color:var(--accent-on);text-decoration:none;font-weight:700;padding:13px 22px;border-radius:6px;transition:background .15s}
.btn:hover{background:var(--ink)}
.btn.line{background:none;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}.btn.line:hover{background:var(--ink);color:var(--paper)}
.tl{color:var(--accent);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;font-weight:700}
.tl:hover{text-decoration-thickness:2px}

/* hero: headline left, live top-servers list right */
.hero{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:64px;align-items:end;padding:88px 0 72px;border-bottom:1px solid var(--rule)}
h1{font-size:clamp(58px,9.4vw,128px);line-height:.9;margin-left:-.04em}
h1 em{font-style:italic;font-weight:400}
.lede{max-width:30em;margin-top:30px;font-size:19px;color:var(--ink-soft)}
.go{display:flex;flex-wrap:wrap;align-items:center;gap:14px 26px;margin-top:30px}
.top h2{font-size:15px;font-weight:700;padding-bottom:12px;border-bottom:1.5px solid var(--ink)}
.top ol{list-style:none}
.top li{border-bottom:1px solid var(--rule)}
.srow{display:flex;align-items:center;gap:14px;padding:14px 0;text-decoration:none;min-width:0}
.srow .ic{flex:none;width:46px;height:46px;border-radius:12px;object-fit:cover;background:var(--paper-deep);display:grid;place-items:center;font:600 20px Fraunces,serif;color:var(--ink-soft)}
.srow .bd{min-width:0}
.srow b{display:block;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.srow span{display:block;font-size:14px;color:var(--ink-soft)}
.srow:hover b{text-decoration:underline;text-underline-offset:3px}
.srow.add b{font-weight:400;color:var(--ink-soft)}.srow.add .ic{background:none;border:1.5px dashed var(--rule)}
.top .tl{display:inline-block;margin-top:16px;font-size:15px}

/* tags as one sentence */
.tags{padding:34px 0;border-bottom:1px solid var(--rule);font-size:19px;color:var(--ink-soft)}
.tags a{color:var(--ink);text-decoration:underline;text-decoration-color:var(--rule);text-decoration-thickness:2px;text-underline-offset:5px;white-space:nowrap}
.tags a:hover{text-decoration-color:var(--accent)}

/* people: sideways strip */
.ppl{padding:72px 0 48px}
.ph .tl{white-space:nowrap}.ph{display:flex;align-items:baseline;justify-content:space-between;gap:20px;margin-bottom:26px}
h2.big{font-size:clamp(34px,4.4vw,52px);line-height:1}
.strip{display:flex;gap:22px;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-inline:28px;padding:4px 28px 18px;margin:0 -28px;scrollbar-width:thin;scrollbar-color:var(--rule) transparent}
.pp{flex:none;width:150px;scroll-snap-align:start;text-decoration:none}
.pp .av{width:150px;height:150px;border-radius:14px;object-fit:cover;background:var(--paper-deep);display:grid;place-items:center;font:500 56px Fraunces,serif;color:var(--ink-soft);transition:transform .2s}
.pp:hover .av{transform:translateY(-3px)}
.pp b{display:block;margin-top:10px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pp span{display:block;font-size:14px;color:var(--ink-soft);min-height:1.4em}

/* two bands, different shapes */
.band{display:grid;gap:56px;padding:72px 56px;border-radius:4px}
.b1{background:var(--paper-deep);grid-template-columns:minmax(0,4fr) minmax(0,6fr);align-items:start}
.b1 p+p,.b2 p+p{margin-top:16px}
.b2{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:center;padding-left:0;padding-right:0;margin-top:24px}
.b2 h2{margin-bottom:22px}
.small{font-size:15px;color:var(--ink-soft)}
.shot{margin:0}
.shot a{display:block;border-radius:6px;overflow:hidden;background:var(--ink);aspect-ratio:1200/630}
.shot img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.shot a:hover img{transform:scale(1.02)}
.shot figcaption{margin-top:10px;font-size:14px;color:var(--ink-soft)}
.shot figcaption a{display:inline;background:none;aspect-ratio:auto;color:var(--ink);text-decoration:underline;text-underline-offset:3px}

.count{padding:56px 0 64px;border-top:1px solid var(--rule);margin-top:72px;font-size:clamp(24px,3vw,34px);line-height:1.3}.count span.w{display:block;max-width:24em}
.count b{font-weight:600;font-variant-numeric:lining-nums tabular-nums}

.maker{display:grid;grid-template-columns:auto minmax(0,1fr);gap:28px;align-items:start;padding:44px 0 52px;border-top:1px solid var(--rule)}
.maker .mono{width:72px;height:72px;border-radius:50%;background:var(--paper-deep);display:grid;place-items:center;font:italic 500 36px Fraunces,Georgia,serif;color:var(--accent)}
.maker .by{font-size:15px;color:var(--ink-soft)}
.maker h2{font-family:Fraunces,Georgia,serif;font-variation-settings:"SOFT" 100,"opsz" 72;font-weight:500;font-size:34px;letter-spacing:-.01em;line-height:1.1;margin:2px 0 12px}
.maker .ab{max-width:36em}.maker .ct{margin-top:14px}.maker .dv{margin:0 10px;color:var(--rule)}
footer{border-top:1.5px solid var(--ink);padding:26px 0 48px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:14px 40px;font-size:15px;color:var(--ink-soft)}
footer nav{display:flex;flex-wrap:wrap;gap:8px 22px}
footer a{color:var(--ink);text-decoration:none}footer a:hover{text-decoration:underline;text-underline-offset:3px}
footer .cr a{text-decoration:underline;text-underline-offset:3px}

@media (max-width:860px){
  .pg{padding:0 20px}
  .maker{grid-template-columns:minmax(0,1fr);gap:18px}
  .hero{grid-template-columns:minmax(0,1fr);gap:52px;padding:56px 0 48px}
  .band,.b1,.b2{grid-template-columns:minmax(0,1fr);gap:28px}
  .band{padding:44px 24px;margin:0 -20px;border-radius:0}.b2{padding:56px 0 0;margin:0}
  .strip{padding:4px 20px 18px;margin:0 -20px;scroll-padding-inline:20px}
  .pp,.pp .av{width:128px}.pp .av{height:128px}
  .count{margin-top:56px}
}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

function homeRow(s) {
  const ic = s.icon ? `<img class="ic" src="${esc(s.icon)}" alt="" loading="lazy">` : `<span class="ic">${esc((s.name.trim()[0] || '?').toUpperCase())}</span>`;
  return `<li><a class="srow" href="/s/${s.slug}">${ic}<span class="bd"><b>${esc(s.name)}</b><span>${fmtN(s.members)} members · ${fmtN(s.online)} online</span></span></a></li>`;
}
const HOME_ADD_ROW = '<li><a class="srow add" href="/servers#add"><span class="ic"></span><span class="bd"><b>your server could be here</b><span class="tl">list it for free</span></span></a></li>';

function homePerson(p) {
  const nm = String(p.name || p.slug).slice(0, 40);
  const av = p.avatar ? `<img class="av" src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span class="av">${esc((nm.trim()[0] || '?').toUpperCase())}</span>`;
  return `<a class="pp" data-s="${p.slug}" href="/${p.slug}">${av}<b>${esc(nm)}</b><span></span></a>`;
}

const HOME2_JS = String.raw`(function(){
var D=JSON.parse(document.getElementById('data').textContent);
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function fmt(n){return Number(n||0).toLocaleString('en-US')}
var CDN=/^https:\/\/cdn\.discordapp\.com\/icons\/\d{15,21}\/(a_)?[0-9a-f]{32}\.(png|gif)\?size=\d{2,4}$/;
function letter(s){return el('span','ic',(String(s.name||'?').trim()[0]||'?').toUpperCase())}
function row(s){var li=el('li'),a=el('a','srow');a.href='/s/'+encodeURIComponent(s.slug);var ic;
  if(CDN.test(s.icon||'')){ic=el('img','ic');ic.src=s.icon;ic.alt='';ic.loading='lazy';ic.onerror=function(){ic.replaceWith(letter(s))}}else ic=letter(s);
  var bd=el('span','bd');bd.appendChild(el('b','',String(s.name||'').slice(0,80)));bd.appendChild(el('span','',fmt(s.members)+' members · '+fmt(s.online)+' online'));
  a.appendChild(ic);a.appendChild(bd);li.appendChild(a);return li}
[].forEach.call(document.querySelectorAll('.srow img.ic'),function(i){i.onerror=function(){var s=el('span','ic',(i.parentNode.querySelector('b').textContent.trim()[0]||'?').toUpperCase());i.replaceWith(s)}});
fetch('/site-config.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(cf){
  var api=String(cf.counterApi||'').replace(/\/$/,'');if(!/^(https:\/\/[a-z0-9.-]+|http:\/\/localhost:\d+)$/i.test(api))return;
  fetch(api+'/dir?sort=top').then(function(r){return r.json()}).then(function(j){
    var L=((j&&j.servers)||[]).filter(function(s){return /^[a-z0-9-]{1,48}$/.test(s.slug||'')});if(!L.length)return;
    $('n-srv').textContent=fmt(L.length);$('n-srvw').textContent=L.length===1?'server':'servers';var ol=$('tops'),add=ol.querySelector('.add');add=add&&add.parentNode;ol.innerHTML='';
    L.slice(0,3).forEach(function(s){ol.appendChild(row(s))});if(L.length<3&&add)ol.appendChild(add)}).catch(function(){});
  fetch(api+'/stats').then(function(r){return r.json()}).then(function(j){var v=(j&&j.views)||{},tot=0,strip=$('strip');
    D.pages.forEach(function(p){tot+=Number(v[p.slug])||0});$('n-views').textContent=fmt(tot);
    var ps=[].slice.call(strip.querySelectorAll('.pp'));ps.sort(function(a,b){return (Number(v[b.dataset.s])||0)-(Number(v[a.dataset.s])||0)});
    ps.forEach(function(p){var n=Number(v[p.dataset.s])||0;p.querySelector('span').textContent=n?fmt(n)+(n===1?' view':' views'):'';strip.appendChild(p)});strip.scrollLeft=0;
    var sh=D.shots.slice().sort(function(a,b){return (Number(v[b.slug])||0)-(Number(v[a.slug])||0)})[0];
    if(sh&&sh.slug!==D.shots[0].slug){var f=$('shot');f.querySelector('img').src=sh.img;f.querySelectorAll('a').forEach(function(a){a.href='/'+sh.slug});f.querySelector('figcaption a').textContent='femboii.com/'+sh.slug}
  }).catch(function(){})}).catch(function(){});
})();`;


const HOME_FOOTER = `<footer>
  <nav aria-label="site"><a href="/servers">Servers</a><a href="/pages">Pages</a><a href="/templates">Templates</a><a href="/dashboard/">Make your page</a><a href="/terms">Terms</a></nav>
  <div class="cr">femboii.com is run by the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> community ♡</div>
</footer>`;
function homeMaker(d) {
  const email = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(d.email || '') ? d.email : '';
  const url = /^https:\/\/[^\s<>"]+$/.test(d.url || '') ? d.url : '';
  const contact = [email ? `<a class="tl" href="mailto:${esc(email)}">${esc(email)}</a>` : '', url ? `<a class="tl" href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https:\/\//, '').replace(/\/$/, ''))}</a>` : ''].filter(Boolean).join('<span class="dv">·</span>');
  return `<section class="maker" aria-label="about the designer"><span class="mono" aria-hidden="true">${esc((d.name.trim()[0] || '?').toUpperCase())}</span>
  <div><p class="by">The designer behind this page</p><h2>${esc(d.name)}</h2><p class="ab">${esc(d.about || '')}</p>${contact ? `<p class="ct">${contact}</p>` : ''}</div></section>`;
}

function buildHome(pagesIn, dirIn) {
  const pages = pagesIn.filter(p => safeSlug(p.slug) === p.slug).map(p => Object.assign({}, p, { role: roleOf(p.role) }))
    .sort((a, b) => ROLE_IDS.indexOf(a.role) - ROLE_IDS.indexOf(b.role) || String(a.name).localeCompare(String(b.name)));
  const dir = (dirIn || []).map(cleanServer).filter(Boolean).sort((a, b) => (a.top || 9) - (b.top || 9) || b.votes - a.votes || b.members - a.members);
  // wide preview pictures of real pages (their link-preview image, when it isn't just the avatar)
  const shots = pages.filter(p => p.shot).map(p => ({ slug: p.slug, img: p.shot }));
  const data = { pages: pages.map(p => ({ slug: p.slug })), shots };
  const desc = 'find SFW femboy, LGBTQ+ and furry Discord servers, checked by hand ♡ vote for your favourites, add your own, or make a profile page.';
  const tagLinks = Object.keys(DIR_TAG_NAMES).slice(0, 9).map(k => `<a href="/servers?tag=${k}">${esc(DIR_TAG_NAMES[k])}</a>`);
  const shot = shots[0];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>femboii.com · femboy discord servers &amp; profile pages</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#F6F1EC">
<meta property="og:title" content="femboii.com · femboy discord servers &amp; profile pages">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://femboii.com/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="femboii.com">
<meta property="og:image" content="https://femboii.com/og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="femboii.com · femboy discord servers">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://femboii.com/og.jpg">
<link rel="canonical" href="https://femboii.com/">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${HOME_FONTS}" rel="stylesheet">
<script type="application/ld+json">${jsData({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'femboii.com', url: 'https://femboii.com/', description: desc })}${SCRIPT_END}
<style>${HOME2_CSS}</style>
</head>
<body>
<nav id="sitenav" data-paper></nav>
<main class="pg">
<section class="hero">
  <div>
    <h1>find your<br><em>people</em>.</h1>
    <p class="lede">A hand-checked list of SFW femboy, LGBTQ+ and furry Discord servers, and profile pages you can make yourself.</p>
    <p class="go"><a class="btn" href="/servers">Browse servers</a><a class="tl" href="/servers#add">or list your own</a></p>
  </div>
  <aside class="top" aria-labelledby="top-h">
    <h2 id="top-h">Top servers this month</h2>
    <ol id="tops">${dir.slice(0, 3).map(homeRow).join('')}${dir.length < 3 ? HOME_ADD_ROW : ''}</ol>
    <a class="tl" href="/servers">See every server</a>
  </aside>
</section>
<p class="tags">Looking for something in particular? Try ${tagLinks.slice(0, -1).join(', ')} or ${tagLinks[tagLinks.length - 1]}.</p>
<section class="ppl">
  <div class="ph"><h2 class="big">Pages people made</h2><a class="tl" href="/pages">All ${pages.length} pages</a></div>
  <div class="strip" id="strip">${pages.map(homePerson).join('')}</div>
</section>
<section class="band b1">
  <h2 class="big">Run a server?</h2>
  <div>
    <p>Log in with Discord (anyone can), paste your invite, pick a few tags and write a short description. Every listing is checked by hand before it goes up, and members can vote their favourites to the top each month.</p>
    <p>SFW servers only. It's free, and there's no bot to add.</p>
    <p style="margin-top:26px"><a class="btn line" href="/servers#add">List your server</a></p>
  </div>
</section>
<section class="band b2">
  <div>
    <h2 class="big">Want your own page?</h2>
    <p>Build it in the browser and it saves as you go. Start from a <a class="tl" href="/templates">template someone shared</a> or from nothing, then put it online at femboii.com/yourname.</p>
    <p style="margin-top:26px"><a class="btn line" href="/dashboard/">Make your page</a></p>
    <p class="small" style="margin-top:18px">Pages are open to members of <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> for now.</p>
  </div>
  ${shot ? `<figure class="shot" id="shot"><a href="/${shot.slug}" aria-label="open femboii.com/${shot.slug}"><img src="${esc(shot.img)}" alt="" loading="lazy"></a><figcaption>One of them: <a href="/${shot.slug}">femboii.com/${shot.slug}</a></figcaption></figure>` : ''}
</section>
<p class="count disp"><span class="w">Right now there are <b id="n-srv">${fmtN(dir.length)}</b> <span id="n-srvw">${dir.length === 1 ? 'server' : 'servers'}</span> listed, <b>${pages.length}</b> profile pages, and <b id="n-views">…</b> page views between them.</span></p>
${DESIGN_CREDIT ? homeMaker(DESIGN_CREDIT) : ''}
${HOME_FOOTER}
</main>
<script type="application/json" id="data">${jsData(data)}${SCRIPT_END}
<script>${HOME2_JS}${SCRIPT_END}
<script src="/site-nav.js" defer>${SCRIPT_END}
</body>
</html>
`;
}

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


/* ============================================================
   Server directory: femboii.com/servers (list, add your server, vote, bump) and
   femboii.com/s/<slug> (one Google-friendly page per listed server).
   The list comes live from the API (/dir); s/servers.json is a snapshot written by tools/directory.js
   so the static html already contains every server (search engines read it without running JS).
   ============================================================ */
const DIR_TAG_NAMES = { femboy: 'femboy', lgbtq: 'LGBTQ+', furry: 'furry', chill: 'chill', friends: 'friends', gaming: 'gaming', art: 'art', anime: 'anime',
  music: 'music', vc: 'voice chat', events: 'events', roleplay: 'roleplay', support: 'support', memes: 'memes' };
const CDN = /^https:\/\/cdn\.discordapp\.com\/(icons|banners)\/\d{15,21}\/(a_)?[0-9a-f]{32}\.(png|gif)\?size=\d{2,4}$/;
const dirSlug = s => /^[a-z0-9-]{1,48}$/.test(String(s || '')) ? s : '';
const invCode = s => /^[a-zA-Z0-9-]{2,40}$/.test(String(s || '')) ? s : '';
const cdn = u => CDN.test(String(u || '')) ? u : '';
const fmtN = n => Number(n || 0).toLocaleString('en-US');
function cleanServer(s) {
  if (!s || !dirSlug(s.slug) || !invCode(s.invite)) return null;
  return { slug: s.slug, name: String(s.name || s.slug).slice(0, 60), invite: s.invite, description: String(s.description || '').slice(0, 400),
    tags: (Array.isArray(s.tags) ? s.tags : []).filter(t => DIR_TAG_NAMES[t]).slice(0, 5), members: Number(s.members) || 0, online: Number(s.online) || 0,
    votes: Number(s.votes) || 0, featured: !!s.featured, top: [1, 2, 3].includes(s.top) ? s.top : 0, home: !!s.home, icon: cdn(s.icon), banner: cdn(s.banner) };
}
const DIR_CSS = `
.dhead h1 span{background:linear-gradient(90deg,var(--a),#FF8FB8);-webkit-background-clip:text;background-clip:text;color:transparent}
.trust{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:16px;font-size:12.5px;color:var(--muted)}
.trust span{padding:5px 11px;border-radius:999px;border:1px solid var(--line);background:rgba(255,179,207,.05)}
.chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 auto 22px;max-width:900px}
.chip{font:600 12.5px Inter,sans-serif;color:var(--muted);background:rgba(255,179,207,.05);border:1px solid var(--line);padding:7px 12px;border-radius:999px;cursor:pointer}
.chip.on{color:#fff;background:rgba(255,45,111,.22);border-color:rgba(255,45,111,.6)}
h2.sec{font-size:12px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--a2);margin:6px 0 12px}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;margin-bottom:34px}
.sv{position:relative;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;background:var(--card);border:1px solid var(--line);
  transition:transform .25s,border-color .25s,box-shadow .25s}
.sv:hover{transform:translateY(-3px);border-color:rgba(255,45,111,.5);box-shadow:0 18px 44px -22px rgba(255,45,111,.6)}
.sv.ft{border-color:rgba(255,45,111,.55);box-shadow:0 20px 60px -30px rgba(255,45,111,.9)}
.sv .bn img{width:100%;height:100%;object-fit:cover;display:block}
.sv{content-visibility:auto;contain-intrinsic-size:auto 320px}
.sv .bn{height:84px;overflow:hidden;background:linear-gradient(120deg,rgba(255,45,111,.45),rgba(120,60,200,.35));background-size:cover;background-position:center}
.sv .bd{padding:0 16px 16px;display:flex;flex-direction:column;gap:8px;flex:1}
.sv .top{display:flex;align-items:flex-end;gap:12px;margin-top:-30px}
.sv .ic{width:64px;height:64px;border-radius:18px;flex:none;object-fit:cover;background:#2a1226;border:3px solid #170a15;display:grid;place-items:center;font-weight:800;font-size:24px;color:var(--a2)}
.sv .nm{font-weight:800;font-size:17px;letter-spacing:-.01em;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-bottom:4px}
.sv .nm a:hover{text-decoration:underline}
.cnt{display:flex;gap:12px;font-size:12.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.cnt i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:#3BD671}.cnt i.m{background:#9a8a96}
.tg{display:flex;flex-wrap:wrap;gap:5px}.tg span{font-size:11.5px;font-weight:600;padding:3px 8px;border-radius:999px;background:rgba(255,45,111,.12);color:var(--a2)}
.ds{color:var(--muted);font-size:13.5px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line}
.act{display:flex;gap:8px;margin-top:auto;padding-top:6px}
.act a,.act button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:700 13.5px Inter,sans-serif;padding:10px 12px;border-radius:12px;border:0;cursor:pointer;color:#fff;background:var(--a)}
.act .vote{flex:0 0 auto;background:rgba(255,179,207,.08);box-shadow:inset 0 0 0 1px rgba(255,179,207,.2);color:var(--text);min-width:78px}
.act .vote.done{color:var(--a2);box-shadow:inset 0 0 0 1px rgba(255,45,111,.6)}
.badge-ft{position:absolute;top:10px;left:10px;font:800 10.5px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:5px 9px;border-radius:999px;background:rgba(14,6,16,.75);color:var(--a2);border:1px solid rgba(255,45,111,.5)}
.mine{max-width:760px;margin:0 auto 34px}.mine[hidden]{display:none}
.mrow{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:var(--card);border:1px solid var(--line);margin-bottom:8px;flex-wrap:wrap}
.mrow img{width:36px;height:36px;border-radius:10px}.mrow b{flex:1;min-width:120px}.mrow small{color:var(--muted)}
.mrow button{font:600 12.5px Inter,sans-serif;padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:rgba(255,179,207,.08);color:var(--text);cursor:pointer}
.st{font-size:12px;font-weight:700;padding:3px 9px;border-radius:999px}.st.pending{background:rgba(240,178,50,.15);color:#F0B232}.st.approved{background:rgba(59,214,113,.14);color:#3BD671}.st.rejected,.st.removed{background:rgba(255,107,122,.14);color:#FF6B7A}
.form{width:min(560px,100%);max-height:92vh;overflow:auto;background:#170a15;border:1px solid var(--line);border-radius:20px;padding:22px}
.form h3{font-size:20px;margin-bottom:4px}.form p{color:var(--muted);font-size:13.5px}
.form label{display:block;font-weight:600;font-size:13px;margin:16px 0 6px}
.form input[type=text],.form textarea{width:100%;font:500 14px Inter,sans-serif;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:11px 13px;outline:none}
.form textarea{min-height:110px;resize:vertical}.form input:focus,.form textarea:focus{border-color:rgba(255,45,111,.6)}
.form .row2{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}
.form .row2 button{font:700 14px Inter,sans-serif;padding:11px 18px;border-radius:999px;border:1px solid var(--line);background:rgba(255,179,207,.08);color:var(--text);cursor:pointer}
.form .row2 .p{background:var(--a);border-color:var(--a);color:#fff}.form .err{color:#FF6B7A;font-size:13px;min-height:1.2em;margin-top:10px}
.form .ok{display:flex;gap:9px;align-items:flex-start;font-size:13px;color:var(--muted);margin-top:14px}.form .ok input{margin-top:3px}
.form .n{float:right;color:var(--muted);font-weight:500}
.static{columns:2;gap:24px;color:var(--muted);font-size:13px;max-width:760px;margin:0 auto}.static a{color:var(--a2)}
@media (max-width:560px){.sgrid{grid-template-columns:1fr}.static{columns:1}}
/* one server's page */
.sp{max-width:760px;margin:0 auto}
.sp .hero{border-radius:24px;overflow:hidden;background:var(--card);border:1px solid var(--line)}
.sp .bn{height:180px;background:linear-gradient(120deg,rgba(255,45,111,.5),rgba(120,60,200,.4));background-size:cover;background-position:center}
.sp .in{padding:0 22px 22px}.sp .top{display:flex;align-items:flex-end;gap:16px;margin-top:-46px;flex-wrap:wrap}
.sp .ic{width:104px;height:104px;border-radius:28px;border:4px solid #170a15;background:#2a1226;object-fit:cover;display:grid;place-items:center;font-size:40px;font-weight:800;color:var(--a2)}
.sp h1{font-size:clamp(28px,5vw,40px);text-align:left;padding-bottom:6px}
.sp .cnt{font-size:14px;margin:10px 0}.sp .desc{white-space:pre-line;color:var(--text);font-size:15.5px;margin:14px 0 18px}
.sp .act a,.sp .act button{padding:13px 16px;font-size:15px}
.box{margin-top:18px;padding:16px 18px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
.box h2{font-size:14px;margin-bottom:6px}.box p{color:var(--muted);font-size:13px}.box code{display:block;margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);font:12px/1.5 ui-monospace,monospace;color:var(--a2);word-break:break-all;user-select:all}
.rep{font:600 12.5px Inter,sans-serif;color:var(--muted);background:none;border:0;cursor:pointer;padding:6px 4px}.rep:hover{color:#FF6B7A}
.badge-ft.home{left:auto;right:10px;color:#fff;border-color:rgba(255,179,207,.4)}
.back{display:inline-block;color:var(--muted);font-size:13.5px;margin-bottom:16px}.back:hover{color:var(--text)}
`;
// shared runtime for both pages: reads #data, talks to the API, never puts text in as HTML
const DIR_JS = String.raw`(function(){
function $(i){return document.getElementById(i)}
var D=JSON.parse($('data').textContent),API='',S='',ME=null,SORT='top',TAG=(function(){var t=new URLSearchParams(location.search).get('tag')||'';return D.names[t]?t:''})(),ALL=D.servers||[];
try{S=localStorage.getItem('femboii-session')||''}catch(e){}
var CDN=/^https:\/\/cdn\.discordapp\.com\/(icons|banners)\/\d{15,21}\/(a_)?[0-9a-f]{32}\.(png|gif)\?size=\d{2,4}$/;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function fmt(n){return Number(n||0).toLocaleString('en-US')}
function toast(t){var e=$('toast');if(!e)return;e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},3200)}
function call(path,data){return fetch(API+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+S},body:data?JSON.stringify(data):undefined})
  .then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok){var e=new Error(j.error||('error '+r.status));e.status=r.status;throw e}return j})})}
function login(){location.href=API+'/auth/login?to=servers'}
function voted(slug){try{return localStorage.getItem('fv|'+slug+'|'+new Date().toISOString().slice(0,10))==='1'}catch(e){return false}}
function vote(s,b){if(!S)return login();b.disabled=true;
  call('/dir/vote',{slug:s.slug}).then(function(j){s.votes=j.votes;b.lastChild.textContent=' '+fmt(j.votes);b.classList.add('done');try{localStorage.setItem('fv|'+s.slug+'|'+new Date().toISOString().slice(0,10),'1')}catch(e){}toast('Voted for '+s.name+' ♡')})
  .catch(function(e){if(e.status===401){S='';return login()}b.classList.toggle('done',e.status===429);toast(e.message)}).then(function(){b.disabled=false})}
function icon(s,cls){if(CDN.test(s.icon||'')){var i=el('img',cls);i.src=s.icon;i.alt='';i.loading='lazy';i.onerror=function(){i.replaceWith(el('div',cls,(s.name.trim()[0]||'?').toUpperCase()))};return i}return el('div',cls,(s.name.trim()[0]||'?').toUpperCase())}
function counts(s){var c=el('div','cnt'),o=el('span'),m=el('span');o.appendChild(el('i'));o.appendChild(document.createTextNode(fmt(s.online)+' online'));m.appendChild(el('i','m'));m.appendChild(document.createTextNode(fmt(s.members)+' members'));c.appendChild(o);c.appendChild(m);return c}
function tags(s){var t=el('div','tg');(s.tags||[]).forEach(function(x){t.appendChild(el('span','',D.names[x]||x))});return t}
function actions(s){var a=el('div','act'),j=el('a','','Join');j.href='https://discord.gg/'+encodeURIComponent(s.invite);j.target='_blank';j.rel='noopener nofollow';
  var v=el('button','vote'+(voted(s.slug)?' done':''));v.type='button';v.title='vote (once a day)';v.appendChild(document.createTextNode('▲'));v.appendChild(document.createTextNode(' '+fmt(s.votes)));v.onclick=function(){vote(s,v)};
  a.appendChild(j);a.appendChild(v);return a}
function card(s){var c=el('article','sv'+(s.top||s.featured?' ft':'')),bn=el('div','bn');if(CDN.test(s.banner||'')){var bi=el('img');bi.src=s.banner.replace(/\.(png|gif)\?size=\d+$/,'.webp?size=480');bi.alt='';bi.loading='lazy';bi.decoding='async';bi.onerror=function(){bi.remove()};bn.appendChild(bi)}c.appendChild(bn);
  if(s.top)c.appendChild(el('span','badge-ft',['','🥇','🥈','🥉'][s.top]+' #'+s.top+' this month'));else if(s.featured)c.appendChild(el('span','badge-ft','★ featured'));
  if(s.home)c.appendChild(el('span','badge-ft home','♡ runs femboii.com'));
  var bd=el('div','bd'),top=el('div','top'),nm=el('div','nm'),a=el('a','',s.name);a.href='/s/'+s.slug;nm.appendChild(a);top.appendChild(icon(s,'ic'));top.appendChild(nm);bd.appendChild(top);
  bd.appendChild(counts(s));bd.appendChild(tags(s));bd.appendChild(el('p','ds',s.description));bd.appendChild(actions(s));c.appendChild(bd);return c}
function draw(){var g=$('grid');if(!g)return;var q=($('q').value||'').trim().toLowerCase();g.innerHTML='';
  var list=ALL.filter(function(s){return (!TAG||(s.tags||[]).indexOf(TAG)>=0)&&(!q||(s.name+' '+s.description+' '+(s.tags||[]).join(' ')).toLowerCase().indexOf(q)>=0)});
  var ft=ALL.filter(function(s){return s.top||s.featured}).sort(function(a,b){return (a.top||9)-(b.top||9)}),fg=$('fgrid');fg.innerHTML='';$('fsec').hidden=!ft.length||!!q||!!TAG;ft.forEach(function(s){fg.appendChild(card(s))});
  if(!$('fsec').hidden)list=list.filter(function(s){return !(s.top||s.featured)});
  if(!list.length){g.appendChild(el('p','msg',ALL.length?'no servers match that.':'no servers listed yet. add yours!'));return}
  list.forEach(function(s){g.appendChild(card(s))})}
function load(){call('/dir?sort='+SORT).then(function(j){ALL=j.servers||[];draw()}).catch(function(){draw()})}
// my listings
function mine(){if(!S||!$('mine'))return;call('/me/servers').then(function(j){var m=$('mlist');m.innerHTML='';$('mine').hidden=!j.servers.length;
  j.servers.forEach(function(s){var r=el('div','mrow');r.appendChild(icon(s,''));var b=el('b','',s.name);r.appendChild(b);
    var st=el('span','st '+s.status,{pending:'waiting for review',approved:'listed',rejected:'not approved',removed:'removed'}[s.status]||s.status);r.appendChild(st);
    if(s.reason)r.appendChild(el('small','',s.reason));
    if(s.status==='approved'){var bu=el('button','','⬆ bump');bu.onclick=function(){bu.disabled=true;call('/me/servers/bump',{slug:s.slug}).then(function(){toast('Bumped! Your server is at the top of "bumped" ♡')}).catch(function(e){toast(e.message)}).then(function(){bu.disabled=false})};r.appendChild(bu);
      var pg=el('a','','page');pg.href='/s/'+s.slug;pg.style.cssText='font-size:13px;color:var(--a2)';r.appendChild(pg)}
    if(s.status!=='removed'){var ed=el('button','','edit');ed.onclick=function(){openForm(s)};r.appendChild(ed);
      var dl=el('button','','delete');dl.onclick=function(){if(!confirm('Take '+s.name+' off femboii.com/servers?'))return;call('/me/servers/delete',{slug:s.slug}).then(function(){toast('Deleted');mine();load()}).catch(function(e){toast(e.message)})};r.appendChild(dl)}
    m.appendChild(r)})}).catch(function(e){if(e.status===401){S='';try{localStorage.removeItem('femboii-session')}catch(x){}}})}
// add / edit form
var PICK=[];
function openForm(s){if(!S)return login();var f=$('form');f.hidden=false;$('ferr').textContent='';$('finv').value=s?'discord.gg/'+s.invite:'';$('fdesc').value=s?s.description:'';$('fok').checked=!!s;
  PICK=s?(s.tags||[]).slice():[];drawTags();count()}
function drawTags(){var t=$('ftags');t.innerHTML='';Object.keys(D.names).forEach(function(k){var b=el('button','chip'+(PICK.indexOf(k)>=0?' on':''),D.names[k]);b.type='button';
  b.onclick=function(){var i=PICK.indexOf(k);if(i>=0)PICK.splice(i,1);else if(PICK.length<5)PICK.push(k);else toast('Up to 5 tags');drawTags()};t.appendChild(b)})}
function count(){$('fn').textContent=$('fdesc').value.trim().length+'/400'}
function send(){var e=$('ferr');e.textContent='';if(!$('fok').checked){e.textContent='Please confirm your server is SFW and follows Discord\'s rules.';return}
  var b=$('fsend');b.disabled=true;b.textContent='checking…';
  call('/me/servers',{invite:$('finv').value,tags:PICK,description:$('fdesc').value}).then(function(){$('form').hidden=true;toast('Sent! The femboii.com team checks every server by hand. You\'ll get a DM when it\'s listed ♡');mine()})
  .catch(function(x){if(x.status===401){S='';return login()}e.textContent=x.message}).then(function(){b.disabled=false;b.textContent='Send for review'})}
fetch('/site-config.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(c){API=String(c.counterApi||'').replace(/\/$/,'');
  if(!/^(https:\/\/[a-z0-9.-]+|http:\/\/localhost:\d+)$/i.test(API))return;
  if(D.one){call('/dir/server?slug='+encodeURIComponent(D.one.slug)).then(function(j){var s=j.server;$('on').textContent=fmt(s.online);$('mem').textContent=fmt(s.members);$('vn').textContent=' '+fmt(s.votes);D.one.votes=s.votes}).catch(function(){});return}
  load();mine()});
if(D.one){var vb=$('vote');if(voted(D.one.slug))vb.classList.add('done');vb.onclick=function(){vote(D.one,vb)};
  var rp=$('report');if(rp)rp.onclick=function(){var r=prompt('What\'s wrong with '+D.one.name+'? (NSFW, hateful, scam, dead invite…)','');if(r===null)return;
    if(r.trim().length<3){toast('Say what\'s wrong in a few words.');return}rp.disabled=true;call('/dir/report',{slug:D.one.slug,reason:r}).then(function(){toast('Thanks, the team will check it.')}).catch(function(e){toast(e.message)}).then(function(){rp.disabled=false})};
  var cp=$('copy');if(cp)cp.onclick=function(){var u=location.origin+'/s/'+D.one.slug;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast('Link copied ♡')}).catch(function(){prompt('Copy this link:',u)})}}
else{
  [].forEach.call(document.querySelectorAll('.tabs button'),function(b){b.onclick=function(){SORT=b.dataset.s;[].forEach.call(document.querySelectorAll('.tabs button'),function(x){x.classList.toggle('on',x===b)});load()}});
  var chips=$('chips');[''].concat(Object.keys(D.names)).forEach(function(k){var b=el('button','chip'+(k===TAG?' on':''),k?D.names[k]:'all');b.type='button';b.onclick=function(){TAG=k;[].forEach.call(chips.children,function(x){x.classList.toggle('on',x===b)});draw()};chips.appendChild(b)});
  $('q').addEventListener('input',draw);$('add').onclick=function(){openForm(null)};if(location.hash==='#add'&&S)setTimeout(function(){openForm(null)},300);$('fclose').onclick=function(){$('form').hidden=true};$('fsend').onclick=send;$('fdesc').addEventListener('input',count);
  $('form').addEventListener('click',function(e){if(e.target===this)this.hidden=true});
  if(/[?&]add=1/.test(location.search)&&S)openForm(null);
  draw()}
})();`;

function serverCardStatic(s) {
  return `<li><a href="/s/${s.slug}">${esc(s.name)}</a> · ${fmtN(s.members)} members</li>`;
}
function buildServers(listIn) {
  const list = (listIn || []).map(cleanServer).filter(Boolean);
  const data = { servers: list, names: DIR_TAG_NAMES };
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD('femboy discord servers · femboii.com', 'find SFW femboy, LGBTQ+ and furry Discord servers. every server is checked by hand. vote for your favourites or add your own.')}
<meta property="og:url" content="https://femboii.com/servers">
<meta property="og:image" content="https://femboii.com/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://femboii.com/servers">
<style>${CSS}${TPL_CSS}${DIR_CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header class="dhead">
  <div class="kicker">femboii.com</div>
  <h1>femboy <span>servers</span></h1>
  <p class="sub">find a comfy discord to call home ♡ vote for your favourites, or add your own.</p>
  <div class="ctas"><button class="join" id="add" type="button">＋ add your server</button><a class="join ghost" href="#grid">browse servers</a></div>
  <div class="trust"><span>✓ every server checked by hand</span><span>✓ SFW only</span><span>✓ live member counts</span></div>
</header>
<section class="mine" id="mine" hidden><h2 class="sec">your servers</h2><div id="mlist"></div></section>
<section id="fsec" hidden><h2 class="sec">★ top this month</h2><p class="sub" style="margin:-6px 0 14px;font-size:13.5px">the 3 most voted servers of the month get featured here. vote once a day for your favourites ♡</p><div class="sgrid" id="fgrid"></div></section>
<div class="bar"><div class="tabs"><button class="on" data-s="top">Top voted</button><button data-s="members">Biggest</button><button data-s="bumped">Bumped</button><button data-s="new">New</button></div>
<input id="q" class="search" type="search" placeholder="search servers" autocomplete="off"></div>
<div class="chips" id="chips"></div>
<div class="sgrid" id="grid"></div>
<noscript><ul class="static">${list.map(serverCardStatic).join('')}</ul></noscript>
<footer><a href="/">home</a> · <a href="/servers">servers</a> · <a href="/templates">templates</a> · <a href="/dashboard/">make your page</a> · <a href="https://discord.gg/femboii" target="_blank" rel="noopener">discord.gg/femboii</a><br>
only SFW servers that follow Discord's rules are listed. see something wrong? press <b>report</b> on the server's page.<br>made with ♡ by <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a></footer>
</div>
<div class="modal" id="form" hidden><div class="form" role="dialog" aria-labelledby="ft">
  <h3 id="ft">Add your server</h3><p>the femboii.com team checks every server by hand before it's listed. you'll get a DM from our bot when it's up. listing is free, always.</p>
  <label for="finv">Invite link <span class="n">must never expire</span></label><input id="finv" type="text" placeholder="discord.gg/yourserver" autocomplete="off" maxlength="80">
  <label>Tags <span class="n">up to 5</span></label><div class="chips" id="ftags" style="justify-content:flex-start;margin:0"></div>
  <label for="fdesc">Description <span class="n" id="fn">0/400</span></label><textarea id="fdesc" maxlength="400" placeholder="what makes your server special? events, vibe, who it's for…"></textarea>
  <div class="ok"><input type="checkbox" id="fok"><label for="fok" style="margin:0;font-weight:500">My server is SFW (no NSFW channels), welcomes everyone 13+ safely, and follows Discord's rules.</label></div>
  <p class="err" id="ferr"></p>
  <div class="row2"><button id="fclose" type="button">Cancel</button><button class="p" id="fsend" type="button">Send for review</button></div>
</div></div>
<div id="toast"></div>
<script type="application/json" id="data">${jsData(data)}${SCRIPT_END}
<script>${DIR_JS}${SCRIPT_END}
<script src="/site-nav.js" defer>${SCRIPT_END}
</body>
</html>
`;
}

function buildServerPage(sIn, othersIn) {
  const s = cleanServer(sIn); if (!s) return '';
  const others = (othersIn || []).map(cleanServer).filter(x => x && x.slug !== s.slug).slice(0, 6);
  const url = `https://femboii.com/s/${s.slug}`;
  const tagTxt = s.tags.map(t => DIR_TAG_NAMES[t]).join(', ');
  const desc = `${s.name}: ${tagTxt ? tagTxt + ' ' : ''}Discord server with ${fmtN(s.members)} members. ${s.description}`.replace(/\s+/g, ' ').slice(0, 155);
  const ic = s.icon ? `<img class="ic" src="${esc(s.icon)}" alt="${esc(s.name)} icon">` : `<div class="ic">${esc((s.name.trim()[0] || '?').toUpperCase())}</div>`;
  const bn = s.banner ? ` style="background-image:url(&quot;${esc(s.banner)}&quot;)"` : '';
  const ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: `${s.name} Discord server`, url, description: desc,
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Servers', item: 'https://femboii.com/servers' }, { '@type': 'ListItem', position: 2, name: s.name, item: url }] } };
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD(`${s.name} · Discord server · femboii.com`, desc)}
<meta property="og:url" content="${url}">
${s.icon ? `<meta property="og:image" content="${esc(s.icon.replace(/size=\d+$/, 'size=512'))}">` : '<meta property="og:image" content="https://femboii.com/og.jpg">'}
<meta name="twitter:card" content="summary">
<link rel="canonical" href="${url}">
<script type="application/ld+json">${jsData(ld)}${SCRIPT_END}
<style>${CSS}${TPL_CSS}${DIR_CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap"><div class="sp">
<a class="back" href="/servers">← all servers</a>
<article class="hero"><div class="bn"${bn}></div><div class="in">
  <div class="top">${ic}<h1>${esc(s.name)}</h1></div>
  <div class="cnt"><span><i></i><b id="on">${fmtN(s.online)}</b> online</span><span><i class="m"></i><b id="mem">${fmtN(s.members)}</b> members</span></div>
  <div class="tg">${s.tags.map(t => `<span>${esc(DIR_TAG_NAMES[t])}</span>`).join('')}</div>
  <p class="desc">${esc(s.description)}</p>
  <div class="act"><a href="https://discord.gg/${esc(s.invite)}" target="_blank" rel="noopener nofollow">Join ${esc(s.name)}</a><button class="vote" id="vote" type="button" title="vote (once a day)">▲<span id="vn"> ${fmtN(s.votes)}</span></button></div>
</div></article>
<div class="box"><h2>Own this server? Get more votes ♡</h2><p>Share this page in your announcements so members vote every day. Higher votes = higher on femboii.com/servers.</p>
  <code>vote for us every day ♡ ${url}</code>
  <p style="margin-top:12px">For a website, add the badge:</p>
  <code>&lt;a href="${url}"&gt;&lt;img src="https://femboii.com/listed.svg" alt="Listed on femboii.com" height="32"&gt;&lt;/a&gt;</code>
  <div class="act" style="margin-top:12px;max-width:260px"><button id="copy" type="button" class="vote" style="flex:1">copy link</button></div></div>
<p style="margin-top:14px;text-align:right"><button id="report" type="button" class="rep">⚑ report this server</button></p>
${others.length ? `<h2 class="sec" style="margin-top:34px">more servers</h2><ul class="static" style="max-width:none">${others.map(serverCardStatic).join('')}</ul>` : ''}
</div>
<footer><a href="/servers">all servers</a> · <a href="/servers?add=1">add your server</a> · <a href="/">femboii.com</a><br>listings are checked by hand. member counts come from Discord.<br>made with ♡ by <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a></footer>
</div>
<div id="toast"></div>
<script type="application/json" id="data">${jsData({ one: { slug: s.slug, name: s.name, votes: s.votes }, names: DIR_TAG_NAMES })}${SCRIPT_END}
<script>${DIR_JS}${SCRIPT_END}
<script src="/site-nav.js" defer>${SCRIPT_END}
</body>
</html>
`;
}

function buildSitemap(paths) {
  const day = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...new Set(paths)].map(p => `  <url><loc>https://femboii.com${esc(p)}</loc><lastmod>${day}</lastmod></url>`).join('\n')}
</urlset>
`;
}

/* ============================================================
   femboii.com/terms: terms of use + what data the site keeps. Same paper/ink look as the front page.
   Keep it true: when the worker, intake or rules change, change this too (and TERMS_UPDATED).
   ============================================================ */
const TERMS_UPDATED = '22 December 2026';
const TERMS_CSS = `
.terms{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,8fr);gap:64px;padding:80px 0 72px}
.terms aside{position:sticky;top:96px;align-self:start;font-size:15px}
.terms aside b{display:block;padding-bottom:10px;border-bottom:1.5px solid var(--ink);margin-bottom:6px}
.terms aside a{display:block;padding:6px 0;color:var(--ink-soft);text-decoration:none}.terms aside a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.terms h1{font-size:clamp(48px,7vw,88px);margin-bottom:14px}
.terms .upd{color:var(--ink-soft);font-size:15px;margin-bottom:34px}
.terms .intro{font-size:20px;max-width:34em}
.terms h2{font-family:Fraunces,Georgia,serif;font-variation-settings:"SOFT" 100,"opsz" 48;font-weight:600;font-size:28px;letter-spacing:-.01em;margin:52px 0 14px;padding-top:28px;border-top:1px solid var(--rule);scroll-margin-top:80px}
.terms p,.terms li{max-width:38em}
.terms p+p{margin-top:14px}
.terms ul{margin:12px 0 0 1.1em}.terms li+li{margin-top:8px}
.terms a{color:var(--accent);text-underline-offset:3px}
@media (max-width:860px){.terms{grid-template-columns:minmax(0,1fr);gap:28px;padding:48px 0 56px}.terms aside{position:static}}
`;
const TERMS_SECTIONS = [
  ['who', 'Who runs this site', `<p>femboii.com is a free, non-commercial site run by volunteers from the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> Discord community. It isn't made by, endorsed by or affiliated with Discord.</p>
<p>The easiest way to reach us is to ask the staff in that server.</p>`],
  ['age', 'Who can use it', `<p>Anyone can read the site. To log in, list a server or make a page you need a Discord account, so you must meet Discord's minimum age (13, or older where your country requires it). Profile pages are open to members of soft hearts; the server directory is open to anyone.</p>`],
  ['sfw', 'Keep it safe for work', `<p>Everything on femboii.com must be safe for work, on profile pages, in server listings and in shared templates. That means none of the following:</p>
<ul><li>sexual or suggestive content, or anything involving minors in that way;</li>
<li>hate, slurs, harassment, threats or content that targets someone;</li>
<li>personal details that could identify a real person: real names, schools, exact locations, face photos, phone numbers or email addresses (yours or anyone else's);</li>
<li>anything illegal, or anything that breaks Discord's or GitHub's rules;</li>
<li>pictures, music or video you don't have the right to share.</li></ul>
<p>Text is checked automatically before a page goes live; pictures are not, so please be careful with them. Servers in the directory must be SFW, use a permanent invite and are checked by hand before they're listed.</p>`],
  ['pages', 'Your page and your files', `<p>You keep ownership of what you put on your page. By sending it, you let femboii.com store it, resize and compress it (which also strips hidden photo data such as location), and show it publicly for as long as your page is up.</p>
<p>Pages are public. Their files are stored in a public GitHub repository and served by GitHub Pages, so anyone can see and copy them. Don't put anything on a page that you wouldn't want public.</p>
<p>Shared templates only contain a page's look (colours, fonts, effects and, if you choose, your background). Once shared, anyone can use that look for their own page.</p>`],
  ['removal', 'Removal and bans', `<p>We can hold, edit out, reject or take down any page, listing or template that breaks these terms, and ban accounts that keep doing it. We'll usually tell you why through Discord.</p>
<p>Want your own page or listing removed? Ask the staff in the soft hearts server and we'll delete it. Copies already made by others (for example in search engine caches) may take a while to disappear.</p>`],
  ['report', 'Reporting a problem', `<p>Every server page has a report button. For a profile page, or if you think something uses your work without permission, tell the staff in the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> server with a link to it and we'll look at it as soon as we can.</p>`],
  ['data', 'What we keep about you', `<p>We keep as little as we can:</p>
<ul><li><b>When you log in with Discord:</b> your Discord id, name and avatar, and (for profile pages) your roles in the soft hearts server, which decide your rank. Your login is a random token kept in your browser, not a cookie.</li>
<li><b>Your work in the page builder:</b> your settings are saved to your account so you can pick up on another device; your files are kept in your own browser until you send them, then held in our database only until your page is published or rejected.</li>
<li><b>Page views:</b> counted once per visitor per page per day. We don't store IP addresses, only a scrambled code that changes every day, and a Cloudflare Turnstile check to filter out bots.</li>
<li><b>Votes and reports:</b> counted once per account or visitor per day in the same way.</li></ul>
<p>Some pages load things straight from other services: Discord (pictures and server details), Lanyard (live Discord status on pages that turn it on), Google Fonts, and Steam and the App Store when you look up game icons in the builder. Those services have their own privacy policies. We don't run ads or sell anything.</p>`],
  ['warranty', 'No guarantees', `<p>femboii.com is a hobby project, offered as it is. We try to keep it running and safe, but we can't promise it will always be up, error-free or that your page will be kept forever. Keep your own copy of anything important.</p>`],
  ['changes', 'Changes to these terms', `<p>We may update these terms as the site changes. The date at the top shows the latest version; if you keep using the site after a change, the new terms apply.</p>`],
];
function buildTerms() {
  const desc = 'The rules for using femboii.com: keep it SFW, what happens to your page and files, and what data the site keeps.';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Terms · femboii.com</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#F6F1EC">
<meta property="og:title" content="Terms · femboii.com">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://femboii.com/terms">
<meta property="og:site_name" content="femboii.com">
<meta property="og:image" content="https://femboii.com/og.jpg">
<link rel="canonical" href="https://femboii.com/terms">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${HOME_FONTS}" rel="stylesheet">
<style>${HOME2_CSS}${TERMS_CSS}</style>
</head>
<body>
<nav id="sitenav" data-paper></nav>
<main class="pg">
<div class="terms">
  <aside aria-label="sections"><b>On this page</b>${TERMS_SECTIONS.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</aside>
  <article>
    <h1>Terms</h1>
    <p class="upd">Last updated ${TERMS_UPDATED}</p>
    <p class="intro">The short version: be kind, keep everything safe for work, only share what's yours to share, and don't post anything that could identify a real person.</p>
    ${TERMS_SECTIONS.map(([id, t, body]) => `<h2 id="${id}">${t}</h2>\n${body}`).join('\n')}
  </article>
</div>
${HOME_FOOTER}
</main>
<script src="/site-nav.js" defer>${SCRIPT_END}
</body>
</html>
`;
}

module.exports = { buildTerms, buildHome, buildPages, build404, buildTemplates, buildServers, buildServerPage, buildSitemap, cleanServer, ROLES, ROLE_IDS, roleOf, RESERVED };
