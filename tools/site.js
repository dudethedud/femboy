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
  'apple-touch-icon', 'site', 'site-config', 'cname', 'assets', 'api', 'admin', 'www', 'static', 'robots', 'sitemap', 'orientation', 'templates', 'tpl', 'site-nav', 'servers', 's', 'listed', 'pages']);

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

const FOOTER = `<footer><a href="/">home</a> · <a href="/servers">servers</a> · <a href="/pages">pages</a> · <a href="/templates">templates</a> · <a href="/dashboard/">make your page</a><br>femboii.com is run by the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> community ♡</footer>`;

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
   Server cards are rendered from the s/servers.json snapshot (so search engines see them)
   and refreshed live from /dir; profile cards are sorted by live views.
   ============================================================ */
const HOMEX_CSS = `
.hero{text-align:center;margin:18px 0 30px}
.hero h1{font-size:clamp(44px,8vw,84px)}
.hero h1 span{background:linear-gradient(90deg,var(--a),#FF8FB8);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero .sub{max-width:620px;margin:16px auto 0;font-size:17px}
.hsec{margin:46px 0 0}
.hsec .hh{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:14px}
.hsec h2{font-size:22px;font-weight:800;letter-spacing:-.02em}
.hsec h2 small{display:block;font-size:13px;font-weight:500;color:var(--muted);letter-spacing:0;margin-top:3px}
.more{font-size:13.5px;font-weight:600;color:var(--a2);white-space:nowrap}.more:hover{color:#fff}
.hs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.hc{display:flex;gap:14px;align-items:flex-start;padding:16px;border-radius:18px;background:var(--card);border:1px solid var(--line);transition:transform .25s,border-color .25s,box-shadow .25s;min-width:0}
.hc:hover{transform:translateY(-3px);border-color:rgba(255,45,111,.5);box-shadow:0 18px 44px -22px rgba(255,45,111,.6)}
.hc .ic{flex:none;width:54px;height:54px;border-radius:16px;object-fit:cover;display:grid;place-items:center;background:rgba(255,45,111,.18);color:var(--a2);font-weight:800;font-size:22px;overflow:hidden}
.hc .bd{min-width:0;flex:1}
.hc .t{font-weight:700;font-size:15.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hc .c{font-size:12.5px;color:var(--muted);margin-top:3px;display:flex;gap:10px;flex-wrap:wrap}
.hc .c i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#3BD671;margin-right:5px;vertical-align:1px}.hc .c i.m{background:#8b7b88}
.hc .d{font-size:13px;color:var(--muted);margin-top:7px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.hc .g{display:flex;gap:5px;flex-wrap:wrap;margin-top:8px}.hc .g span{font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px;background:rgba(255,45,111,.14);color:var(--a2)}
.hc.add{align-items:center;border-style:dashed;border-color:rgba(255,179,207,.28);background:rgba(255,179,207,.03)}
.hc.add .ic{background:rgba(255,179,207,.08);font-size:26px}
.hp{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
.hp .card{width:auto}.hp .card[hidden]{display:none}
.duo ol b{display:inline;margin:0}
.duo{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:54px}
.duo .step{padding:22px}.duo h3{font-size:18px;font-weight:800;letter-spacing:-.01em;margin-bottom:10px}
.duo ol{margin:0 0 16px 18px;color:var(--muted);font-size:14px;line-height:1.7}.duo ol b{color:var(--text);font-weight:600}
.duo .join{margin-top:0}.duo .note{font-size:12.5px;color:var(--muted);margin-top:12px}
@media (max-width:700px){.duo{grid-template-columns:1fr}.hs{grid-template-columns:1fr}.hp{grid-template-columns:1fr 1fr}}
`;

function homeServerCard(s) {
  const ic = s.icon ? `<img class="ic" src="${esc(s.icon)}" alt="" loading="lazy">` : `<span class="ic">${esc((s.name.trim()[0] || '?').toUpperCase())}</span>`;
  return `<a class="hc" href="/s/${s.slug}">${ic}<div class="bd"><div class="t">${esc(s.name)}</div>
<div class="c"><span><i></i>${fmtN(s.online)} online</span><span><i class="m"></i>${fmtN(s.members)} members</span></div>
${s.description ? `<div class="d">${esc(s.description)}</div>` : ''}<div class="g">${s.tags.slice(0, 3).map(t => `<span>${esc(DIR_TAG_NAMES[t])}</span>`).join('')}</div></div></a>`;
}
const ADD_CARD = '<a class="hc add" href="/servers#add"><span class="ic">+</span><div class="bd"><div class="t">add your server</div><div class="d">SFW femboy, LGBTQ+ or furry community? list it for free.</div></div></a>';

const HOMEX_JS = String.raw`(function(){
var D=JSON.parse(document.getElementById('data').textContent);
function $(i){return document.getElementById(i)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function fmt(n){return Number(n||0).toLocaleString('en-US')}
var CDN=/^https:\/\/cdn\.discordapp\.com\/icons\/\d{15,21}\/(a_)?[0-9a-f]{32}\.(png|gif)\?size=\d{2,4}$/;
function scard(s){var a=el('a','hc');a.href='/s/'+encodeURIComponent(s.slug);var ic;
  if(CDN.test(s.icon||'')){ic=el('img','ic');ic.src=s.icon;ic.alt='';ic.loading='lazy'}else ic=el('span','ic',(String(s.name||'?').trim()[0]||'?').toUpperCase());
  a.appendChild(ic);var bd=el('div','bd');bd.appendChild(el('div','t',String(s.name||'').slice(0,60)));
  var c=el('div','c'),o=el('span'),m=el('span');o.appendChild(el('i'));o.appendChild(document.createTextNode(fmt(s.online)+' online'));m.appendChild(el('i','m'));m.appendChild(document.createTextNode(fmt(s.members)+' members'));c.appendChild(o);c.appendChild(m);bd.appendChild(c);
  if(s.description)bd.appendChild(el('div','d',String(s.description).slice(0,400)));
  var g=el('div','g');(s.tags||[]).slice(0,3).forEach(function(t){if(D.names[t])g.appendChild(el('span','',D.names[t]))});bd.appendChild(g);a.appendChild(bd);return a}
fetch('/site-config.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(cf){
  var api=String(cf.counterApi||'').replace(/\/$/,'');if(!/^(https:\/\/[a-z0-9.-]+|http:\/\/localhost:\d+)$/i.test(api))return;
  fetch(api+'/dir?sort=top').then(function(r){return r.json()}).then(function(j){var L=(j&&j.servers)||[];if(!L.length)return;
    $('s-srv').textContent=fmt(L.length);var g=$('hsrv'),add=g.querySelector('.add');g.innerHTML='';
    L.filter(function(s){return /^[a-z0-9-]{1,48}$/.test(s.slug||'')}).slice(0,6).forEach(function(s){g.appendChild(scard(s))});if(L.length<6&&add)g.appendChild(add)}).catch(function(){});
  fetch(api+'/stats').then(function(r){return r.json()}).then(function(j){var v=(j&&j.views)||{},R=(j&&j.ranks)||{},tot=0,row=$('hpro');
    D.pages.forEach(function(p){var n=Number(v[p.slug])||0;tot+=n;var e=$('v-'+p.slug);if(e){e.querySelector('span').textContent=fmt(n);e.style.display='inline-flex'}});
    $('s-views').textContent=fmt(tot);
    var cards=[].slice.call(row.querySelectorAll('.card'));cards.sort(function(a,b){return (Number(v[b.dataset.s])||0)-(Number(v[a.dataset.s])||0)});
    cards.forEach(function(c,i){c.hidden=i>=8;row.appendChild(c)})}).catch(function(){})}).catch(function(){});
})();`;

function homeProfileCard(p) {
  const nm = String(p.name || p.slug).slice(0, 40), un = String(p.username || '').slice(0, 32);
  const av = p.avatar ? `<img src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span class="l">${esc((nm.trim()[0] || '?').toUpperCase())}</span>`;
  return `<a class="card" data-s="${p.slug}" href="/${p.slug}"><div class="av">${av}</div><div class="nm">${esc(nm)}</div>${un ? `<div class="un">${esc(un)}</div>` : ''}
<div class="meta"><span class="vw" id="v-${p.slug}">${EYE}<span></span></span></div></a>`;
}

function buildHome(pagesIn, dirIn) {
  const pages = pagesIn.filter(p => safeSlug(p.slug) === p.slug).map(p => Object.assign({}, p, { role: roleOf(p.role) }))
    .sort((a, b) => ROLE_IDS.indexOf(a.role) - ROLE_IDS.indexOf(b.role) || String(a.name).localeCompare(String(b.name)));
  const dir = (dirIn || []).map(cleanServer).filter(Boolean).sort((a, b) => b.votes - a.votes || b.members - a.members);
  const data = { pages: pages.map(p => ({ slug: p.slug })), names: DIR_TAG_NAMES };
  const desc = 'find SFW femboy, LGBTQ+ and furry Discord servers, checked by hand ♡ vote for your favourites, add your own, or make a profile page.';
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD('femboii.com · femboy discord servers & profile pages', desc)}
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
<script type="application/ld+json">${jsData({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'femboii.com', url: 'https://femboii.com/', description: desc })}${SCRIPT_END}
<style>${CSS}${HOMEX_CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header class="hero">
  <div class="kicker">femboii.com</div>
  <h1>find your <span>people</span></h1>
  <p class="sub">SFW femboy, LGBTQ+ and furry Discord servers, every one checked by hand ♡ plus profile pages you can make yourself.</p>
  <div class="ctas"><a class="join" href="/servers">browse servers</a><a class="join ghost" href="/servers#add">+ add your server</a><a class="join ghost" href="/dashboard/">✨ make your page</a></div>
</header>
<div class="stats">
  <div class="stat"><b id="s-srv">${dir.length}</b><span>servers listed</span></div>
  <div class="stat"><b>${pages.length}</b><span>profile pages</span></div>
  <div class="stat"><b id="s-views">—</b><span>page views</span></div>
</div>
<section class="hsec">
  <div class="hh"><h2>top servers<small>voted by the community this month</small></h2><a class="more" href="/servers">all servers →</a></div>
  <div class="hs" id="hsrv">${dir.slice(0, 6).map(homeServerCard).join('')}${dir.length < 6 ? ADD_CARD : ''}</div>
</section>
<section class="hsec">
  <div class="hh"><h2>profile pages<small>the most viewed pages right now</small></h2><a class="more" href="/pages">all pages →</a></div>
  <div class="hp row" id="hpro">${pages.map((p, i) => homeProfileCard(p).replace('<a class="card"', `<a class="card"${i >= 8 ? ' hidden' : ''}`)).join('')}</div>
</section>
<section class="duo">
  <div class="step"><h3>run a server?</h3><ol><li><b>Log in with Discord</b>, anyone can.</li><li><b>Paste your invite</b>, pick tags and write a short description.</li><li><b>We check it by hand</b>, then members can vote it up the list.</li></ol>
    <a class="join" href="/servers#add">+ add your server</a><p class="note">SFW servers only. Free, no bots to add.</p></div>
  <div class="step"><h3>want your own page?</h3><ol><li><b>Log in with Discord</b>, your work saves as you go.</li><li><b>Pick a look</b> from <a href="/templates" style="color:var(--a2)">community templates</a> or build your own.</li><li><b>Put it online</b> at femboii.com/yourname.</li></ol>
    <a class="join ghost" href="/dashboard/">✨ make your page</a><p class="note">Profile pages are open to members of <a href="https://discord.gg/femboii" target="_blank" rel="noopener" style="color:var(--a2)">soft hearts</a> for now.</p></div>
</section>
${FOOTER}
</div>
<script type="application/json" id="data">${jsData(data)}${SCRIPT_END}
<script>${HOMEX_JS}${SCRIPT_END}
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
var D=JSON.parse($('data').textContent),API='',S='',ME=null,SORT='top',TAG='',ALL=D.servers||[];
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

module.exports = { buildHome, buildPages, build404, buildTemplates, buildServers, buildServerPage, buildSitemap, cleanServer, ROLES, ROLE_IDS, roleOf, RESERVED };
