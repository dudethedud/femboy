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
  'apple-touch-icon', 'site', 'site-config', 'cname', 'assets', 'api', 'admin', 'www', 'static', 'robots', 'sitemap', 'orientation', 'templates', 'tpl', 'site-nav', 'servers', 's', 'listed', 'pages', 'terms', 'privacy', 'tiktok']);

// first letter or digit of a name, for picture-less icons (an emoji or a symbol at the start must not become a broken half character)
function initial(t) { const m = String(t || '').match(/[A-Za-z0-9]/) || String(t || '').match(/[\p{L}\p{N}]/u); return m ? m[0].toUpperCase() : '?'; }
function jsData(v) { return JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/\u2028|\u2029/g, ''); }
const SCRIPT_END = '</' + 'script>';

const HEAD = (title, desc) => `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta name="theme-color" content="#FAF9F6">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${HOME_FONTS}" rel="stylesheet">`;

const CSS = `
:root{--paper:#FAF9F6;--paper-deep:#F3F2EE;--ink:#141413;--ink-soft:#575550;--rule:#E5E3DC;--accent:#0F766E;--accent-on:#FFFFFF;--accent-hover:#0B5F58;
  --a:var(--accent);--a2:var(--accent);--bg:var(--paper);--card:var(--paper);--line:var(--rule);--text:var(--ink);--muted:var(--ink-soft)}
*{box-sizing:border-box;margin:0;padding:0}
html{background:var(--paper)}
body{min-height:100vh;color:var(--ink);background:var(--paper);font:16px/1.6 "Plus Jakarta Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
a{color:inherit;text-decoration:none}
::selection{background:var(--accent);color:var(--accent-on)}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px}
.wrap{max-width:1160px;margin:0 auto;padding:72px 32px 0}
header{margin-bottom:48px;padding-bottom:40px;border-bottom:1px solid var(--rule)}
.kicker{display:none}
h1{font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:500;font-size:clamp(50px,7.6vw,100px);letter-spacing:-.025em;line-height:1.1;margin-left:-.03em}
h1 span{font-style:normal;font-weight:400}
.sub{color:var(--ink-soft);margin-top:24px;font-size:18px;max-width:34em}
.sub a,.sub a.inl{color:var(--ink);text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--rule);text-decoration-thickness:2px}
.ctas{display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px;margin-top:32px}
.join{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;border-radius:6px;border:0;font:500 15px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;transition:background .15s;white-space:nowrap;background:var(--accent);color:var(--accent-on)}
.join:hover{background:var(--accent-hover)}
.join svg{width:18px;height:18px;fill:currentColor}
.join.ghost{background:none;color:var(--ink);height:auto;padding:0;border-radius:0;text-decoration:underline;text-decoration-color:var(--rule);text-decoration-thickness:2px;text-underline-offset:5px}
.join.ghost:hover{background:none;text-decoration-color:var(--ink)}
.stats{display:flex;flex-wrap:wrap;margin:0 0 64px;padding-bottom:32px;border-bottom:1px solid var(--rule)}
.stat[hidden]{display:none}.stat+.stat{padding-left:40px;margin-left:40px;border-left:1px solid var(--rule)}
.stat b{display:block;font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:500;font-size:42px;line-height:1.05;font-variant-numeric:tabular-nums;font-family:"JetBrains Mono",ui-monospace,monospace}
.stat span{font-size:15px;color:var(--ink-soft)}
.tier{margin-bottom:64px}.tier[hidden]{display:none}
.tier h2{font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:500;font-size:32px;letter-spacing:-.025em;line-height:1.1;margin-bottom:24px}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:32px 24px}
.tier.top .row{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.card{display:block;min-width:0}
.av{position:relative;aspect-ratio:1/1;margin-bottom:8px}
.av img,.av .l{width:100%;height:100%;border-radius:8px;object-fit:cover;display:grid;place-items:center;background:var(--paper-deep);font:500 52px Plus Jakarta Sans,system-ui,sans-serif;color:var(--ink-soft);transition:transform .2s}
.card:hover .av img,.card:hover .av .l{transform:translateY(-3px)}
.dot{position:absolute;right:8px;bottom:8px;width:18px;height:18px;border-radius:50%;border:3px solid var(--paper);background:#8A8187;display:none}
.dot.online{background:#2E9E5B}.dot.idle{background:#C98A16}.dot.dnd{background:#D23B3F}.dot.offline{background:#8A8187}
.nm{font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.card:hover .nm{text-decoration:underline;text-underline-offset:3px}
.un{font-size:14px;color:var(--ink-soft);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.meta{display:flex;align-items:center;gap:16px;margin-top:4px;font-size:14px;color:var(--ink-soft)}
.pill{font-weight:600}
.vw{display:none;align-items:center;gap:4px;font-variant-numeric:tabular-nums;font-family:"JetBrains Mono",ui-monospace,monospace}.vw svg{width:15px;height:15px;fill:currentColor}
.empty{color:var(--ink-soft)}
.how{display:grid;grid-template-columns:minmax(0,4fr) minmax(0,6fr);gap:56px;padding:64px 0;margin-top:24px;border-top:1px solid var(--rule);border-radius:0}
.how h2{font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:500;font-size:clamp(34px,4.4vw,52px);letter-spacing:-.025em;line-height:1.1}
.how p+p{margin-top:16px}.how a:not(.join){color:var(--ink);text-decoration:underline;text-underline-offset:3px}
footer{margin-top:80px;border-top:1px solid var(--rule);padding:24px 0 48px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px 40px;font-size:15px;color:var(--ink-soft)}
footer nav{display:flex;flex-wrap:wrap;gap:8px 24px}
footer a{color:var(--ink)}footer a:hover{text-decoration:underline;text-underline-offset:3px}
footer .cr a,footer p a{text-decoration:underline;text-underline-offset:3px}
footer .cr{max-width:36em}
@media (max-width:860px){.wrap{padding:48px 24px 0}.how{grid-template-columns:minmax(0,1fr);gap:24px;padding:48px 0;margin:24px 0 0}}
@media (max-width:560px){.row{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 16px}.tier.top .row{grid-template-columns:repeat(2,minmax(0,1fr))}
  .stat+.stat{padding-left:16px;margin-left:16px}.stat b{font-size:30px}.stat span{font-size:13px}}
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


function cardHtml(p) {
  const nm = String(p.name || p.slug).slice(0, 40), un = String(p.username || '').slice(0, 32);
  const av = p.avatar ? `<img src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span class="l">${esc(initial(nm))}</span>`;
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
<meta property="og:image" content="https://femboii.com/og-v2.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="femboii.com">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://femboii.com/og-v2.jpg">
<link rel="canonical" href="https://femboii.com/pages">
<style>${CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header>
  <h1>profile <span>pages</span></h1>
  <p class="sub">Made by people in the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> community, grouped by rank.</p>
  <div class="ctas"><a class="join" href="/dashboard/">Make your page</a><a class="join ghost" href="/templates">or browse templates</a></div>
</header>
<div class="stats">
  <div class="stat"><b>${pages.length}</b><span>profiles</span></div>
  <div class="stat"><b id="s-views">—</b><span>total views</span></div>
  <div class="stat on"><b id="s-on">—</b><span>online now</span></div>
</div>
${pages.length ? tiers : '<p class="empty">no profiles yet</p>'}
<section class="how">
  <h2>Make your own</h2>
  <div>
    <p>Anyone in <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> can make a page. Log in with Discord and build it in the browser; it saves to your account as you go.</p>
    <p>Start from a <a href="/templates">template someone shared</a> or from nothing, pick your name, and it goes live at femboii.com/yourname in a couple of minutes.</p>
    <p style="margin-top:26px"><a class="join" href="/dashboard/">Make your page</a></p>
  </div>
</section>
${HOME_FOOTER}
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
.bar{display:flex;flex-wrap:wrap;gap:16px 24px;align-items:center;justify-content:space-between;margin:0 0 24px}
.tabs{display:flex;flex-wrap:wrap;gap:4px 24px}
.tabs button{font:600 16px "Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink-soft);background:none;border:0;border-bottom:2px solid transparent;padding:8px 0;cursor:pointer}
.tabs button:hover{color:var(--ink)}.tabs button.on{color:var(--ink);border-bottom-color:var(--accent)}
.search{flex:1;max-width:340px;font:16px "Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink);background:var(--paper);border:1.5px solid var(--rule);border-radius:6px;padding:8px 16px;outline:none}
.search:focus{border-color:var(--ink)}.search::placeholder{color:var(--ink-soft)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:24px 24px}
.msg{grid-column:1/-1;color:var(--ink-soft);padding:40px 0}
.modal{position:fixed;inset:0;z-index:80;background:rgba(20,20,19,.6);display:grid;place-items:center;padding:16px}.modal[hidden]{display:none}
.mbox{width:min(1000px,100%);height:min(740px,92vh);display:flex;flex-direction:column;gap:16px;background:var(--paper);border-radius:8px;padding:16px}
.mbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mbar b{font:500 22px Plus Jakarta Sans,system-ui,sans-serif;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mbar button,.mbar a{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;border-radius:6px;border:0;font:500 15px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;transition:background .15s;white-space:nowrap;background:var(--paper-deep);color:var(--ink)}.mbar button:hover,.mbar a:hover{background:var(--rule)}
.mbar .p{background:var(--accent);box-shadow:none;color:var(--accent-on)}.mbar .p:hover{background:var(--accent-hover)}
.mbox iframe{flex:1;width:100%;border:0;border-radius:6px;background:#000}
#toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);background:var(--ink);color:var(--paper);padding:16px 16px;border-radius:6px;font-weight:600;opacity:0;transition:.3s;pointer-events:none;z-index:90}#toast.show{opacity:1}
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
${HEAD('templates · femboii.com', 'page looks shared by the femboii.com community. pick one and make your own page.')}
<meta property="og:url" content="https://femboii.com/templates">
<meta property="og:image" content="https://femboii.com/og-v2.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://femboii.com/templates">
<style>${CSS}${TPL_CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header>
  <h1>page <span>templates</span></h1>
  <p class="sub">Looks made by people in the server. Pick one and make it yours.</p>
  <div class="ctas"><a class="join" href="/dashboard/?share=1">Share your look</a><a class="join ghost" href="/dashboard/">or make your page</a></div>
</header>
<div class="bar"><div class="tabs"><button class="on" data-s="top">Popular</button><button data-s="new">New</button></div><input id="q" class="search" type="search" placeholder="search templates or people" autocomplete="off"></div>
<div class="grid" id="grid"></div>
<footer><nav aria-label="site"><a href="/">Home</a><a href="/servers">Servers</a><a href="/pages">Pages</a><a href="/dashboard/">Make your page</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></nav>
<p class="cr">Templates share colours, fonts, effects and sometimes a background, never anyone's text or pictures.</p></footer>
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
   Follows DESIGN.md (off-white, ink, one spruce accent, Plus Jakarta Sans +
   JetBrains Mono for numbers). Server rows come from the
   s/servers.json snapshot (so search engines see them) and are refreshed live from /dir;
   the profile strip is re-sorted by live views from /stats.
   ============================================================ */
// "Designed by" section at the bottom of the front page. email / url stay empty until there's a real inbox / site to link.
const DESIGN_CREDIT = {
  name: 'PixyDidIt',
  about:"hey!! pixy here :) i redesigned this whole site, and honestly it turned into my little passion project. the old one was all dark and glowy and i wanted something calmer, like a nice notebook you'd actually want to flip through. so i redid basically everything: the front page, the server list, the page maker, even the tiny menu at the top. i also built the bit that picks the top servers each month from your votes, the strip that puts the most viewed pages first, and the art row up top that shows backgrounds from people's own pages (it changes every time you reload, go try it lol). i fixed a looot of bugs along the way (rip the featured server that kept showing up twice). i redid the colours way too many times before landing on this off-white and green, but i'm really proud of how it came out. looking for more work, feel free to email me",
  email: 'PixyMade@gmail.com',
  url: '',
};

const HOME_FONTS = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:ital,wght@0,400..700;1,400..700&display=swap';

const HOME2_CSS = `
:root{--paper:#FAF9F6;--paper-deep:#F3F2EE;--ink:#141413;--ink-soft:#575550;--rule:#E5E3DC;--accent:#0F766E;--accent-on:#FFFFFF;--accent-hover:#0B5F58}
*{box-sizing:border-box;margin:0;padding:0}
html{background:var(--paper)}body{overflow-x:clip}
body{color:var(--ink);background:var(--paper);font:17px/1.6 "Plus Jakarta Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a{color:inherit}
img{display:block}
.disp,h1,h2.big{font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:500;letter-spacing:-.025em;line-height:1.1}
.pg{max-width:1160px;margin:0 auto;padding:0 32px}
::selection{background:var(--accent);color:var(--accent-on)}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;border-radius:6px;border:0;font:500 15px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;transition:background .15s;white-space:nowrap;background:var(--accent);color:var(--accent-on);text-decoration:none}
.btn:hover{background:var(--accent-hover)}
.btn.line{background:var(--paper-deep);color:var(--ink);box-shadow:none}.btn.line:hover{background:var(--rule);color:var(--ink)}
.tl{color:var(--ink);text-decoration:underline;text-decoration-color:var(--rule);text-decoration-thickness:2px;text-underline-offset:4px;font-weight:600}
.tl:hover{text-decoration-thickness:2px}

/* hero: headline left, live top-servers list right */
.hero{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:64px;align-items:end;padding:88px 0 72px;border-bottom:1px solid var(--rule)}
h1{font-size:clamp(58px,9.4vw,128px);line-height:1.1;margin-left:-.04em;letter-spacing:-.025em}
h1 em{font-style:normal;font-weight:400}
.lede{max-width:30em;margin-top:32px;font-size:19px;color:var(--ink-soft)}
.go{display:flex;flex-wrap:wrap;align-items:center;gap:16px 24px;margin-top:32px}
.top h2{font-size:15px;font-weight:600;padding-bottom:16px;border-bottom:1px solid var(--rule);letter-spacing:-.025em;line-height:1.1}
.top ol{list-style:none}
.top li{border-bottom:1px solid var(--rule)}
.srow{display:flex;align-items:center;gap:16px;padding:16px 0;text-decoration:none;min-width:0}
.srow .ic{flex:none;width:46px;height:46px;border-radius:8px;object-fit:cover;background:var(--paper-deep);display:grid;place-items:center;font:600 20px Plus Jakarta Sans,system-ui,sans-serif;color:var(--ink-soft)}
.srow .bd{min-width:0}
.srow b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.srow span{display:block;font-size:14px;color:var(--ink-soft)}
.srow:hover b{text-decoration:underline;text-underline-offset:3px}
.srow.add b{font-weight:400;color:var(--ink-soft)}.srow.add .ic{background:none;border:1.5px dashed var(--rule)}
.top .tl{display:inline-block;margin-top:16px;font-size:15px}

/* tags as one sentence */
.tags{padding:32px 0;border-bottom:1px solid var(--rule);font-size:19px;color:var(--ink-soft)}
.tags a{color:var(--ink);text-decoration:underline;text-decoration-color:var(--rule);text-decoration-thickness:2px;text-underline-offset:5px;white-space:nowrap}
.tags a:hover{text-decoration-color:var(--ink)}

/* people: sideways strip */
.ppl{padding:72px 0 48px}
.ph .tl{white-space:nowrap}.ph{display:flex;align-items:baseline;justify-content:space-between;gap:24px;margin-bottom:24px}
h2.big{font-size:clamp(34px,4.4vw,52px);line-height:1.1;letter-spacing:-.025em}
.strip{display:flex;gap:24px;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-inline:32px;padding:4px 32px 16px;margin:0 -32px;scrollbar-width:thin;scrollbar-color:var(--rule) transparent}
.pp{flex:none;width:150px;scroll-snap-align:start;text-decoration:none}
.pp .av{width:150px;height:150px;border-radius:8px;object-fit:cover;background:var(--paper-deep);display:grid;place-items:center;font:500 56px Plus Jakarta Sans,system-ui,sans-serif;color:var(--ink-soft);transition:transform .2s}
.pp:hover .av{transform:translateY(-3px)}
.pp b{display:block;margin-top:8px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pp span{display:block;font-size:14px;color:var(--ink-soft);min-height:1.4em}

/* two bands, different shapes */
.band{display:grid;gap:56px;padding:72px 56px;border-radius:4px}
.b1{padding-left:0;padding-right:0;border-top:1px solid var(--rule);grid-template-columns:minmax(0,4fr) minmax(0,6fr);align-items:start}
.b1 p+p,.b2 p+p{margin-top:16px}
.b2{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:center;padding-left:0;padding-right:0;margin-top:24px}
.b2 h2{margin-bottom:24px}
.small{font-size:15px;color:var(--ink-soft)}
.art{margin:32px 0 64px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.art > a{display:block;height:360px;border-radius:8px;overflow:hidden;background:var(--paper-deep)}
.art img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
.art > a:hover img{transform:scale(1.02)}
.art figcaption{grid-column:1/-1;margin-top:8px;font-size:14px;color:var(--ink-soft)}
.art figcaption a{color:var(--ink);text-decoration:underline;text-decoration-color:var(--rule);text-underline-offset:3px}
@media (max-width:860px){.art{grid-template-columns:repeat(2,minmax(0,1fr))}.art > a{height:240px}.art > a:nth-of-type(3){grid-column:1/-1;height:200px}}
.shot{margin:0}
.shot a{display:block;border-radius:6px;overflow:hidden;background:var(--ink);aspect-ratio:1200/630}
.shot img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.shot a:hover img{transform:scale(1.02)}
.shot figcaption{margin-top:8px;font-size:14px;color:var(--ink-soft)}
.shot figcaption a{display:inline;background:none;aspect-ratio:auto;color:var(--ink);text-decoration:underline;text-underline-offset:3px}

.count{padding:56px 0 64px;border-top:1px solid var(--rule);margin-top:72px;font-size:clamp(24px,3vw,34px);line-height:1.3}.count span.w{display:block;max-width:24em}
.count b{font-weight:600;font-variant-numeric:tabular-nums;font-family:"JetBrains Mono",ui-monospace,monospace}

.maker{display:grid;grid-template-columns:auto minmax(0,1fr);gap:32px;align-items:start;padding:48px 0 56px;border-top:1px solid var(--rule)}
.maker .mono{width:72px;height:72px;border-radius:50%;background:var(--paper-deep);display:grid;place-items:center;font:600 28px "Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink-soft)}
.maker .by{font-size:15px;color:var(--ink-soft)}
.maker h2{font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:500;font-size:34px;letter-spacing:-.025em;line-height:1.1;margin:2px 0 16px}
.maker .ab{max-width:36em}.maker .ct{margin-top:16px}.maker .dv{margin:0 8px;color:var(--rule)}
footer{border-top:1px solid var(--rule);padding:24px 0 48px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px 40px;font-size:15px;color:var(--ink-soft)}
footer nav{display:flex;flex-wrap:wrap;gap:8px 24px}
footer a{color:var(--ink);text-decoration:none}footer a:hover{text-decoration:underline;text-underline-offset:3px}
footer .cr a{text-decoration:underline;text-underline-offset:3px}

@media (max-width:860px){
  .pg{padding:0 24px}
  .maker{grid-template-columns:minmax(0,1fr);gap:16px}
  .hero{grid-template-columns:minmax(0,1fr);gap:56px;padding:56px 0 48px}
  .band,.b1,.b2{grid-template-columns:minmax(0,1fr);gap:32px}
  .band{padding:48px 24px;margin:0 -24px;border-radius:0}.b2{padding:56px 0 0;margin:0}
  .strip{padding:4px 24px 16px;margin:0 -24px;scroll-padding-inline:24px}
  .pp,.pp .av{width:128px}.pp .av{height:128px}
  .count{margin-top:56px}
}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

function homeRow(s) {
  const ic = s.icon ? `<img class="ic" src="${esc(s.icon)}" alt="" loading="lazy">` : `<span class="ic">${esc(initial(s.name))}</span>`;
  return `<li><a class="srow" href="/s/${s.slug}">${ic}<span class="bd"><b>${esc(s.name)}</b><span>${fmtN(s.members)} members · ${fmtN(s.online)} online</span></span></a></li>`;
}
const HOME_ADD_ROW = '<li><a class="srow add" href="/servers#add"><span class="ic"></span><span class="bd"><b>your server could be here</b><span class="tl">list it for free</span></span></a></li>';

function homePerson(p) {
  const nm = String(p.name || p.slug).slice(0, 40);
  const av = p.avatar ? `<img class="av" src="${esc(p.avatar)}" alt="" loading="lazy">` : `<span class="av">${esc(initial(nm))}</span>`;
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
[].forEach.call(document.querySelectorAll('.srow img.ic'),function(i){i.onerror=function(){var s=el('span','ic',((i.parentNode.querySelector('b').textContent.match(/[A-Za-z0-9]/)||i.parentNode.querySelector('b').textContent.match(/[\p{L}\p{N}]/u)||['?'])[0]).toUpperCase());i.replaceWith(s)}});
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
  <nav aria-label="site"><a href="/servers">Servers</a><a href="/pages">Pages</a><a href="/templates">Templates</a><a href="/dashboard/">Make your page</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></nav>
  <div class="cr">femboii.com is run by the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> community</div>
</footer>`;
function homeMaker(d) {
  const email = /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(d.email || '') ? d.email : '';
  const url = /^https:\/\/[^\s<>"]+$/.test(d.url || '') ? d.url : '';
  const contact = [email ? `<a class="tl" href="mailto:${esc(email)}">${esc(email)}</a>` : '', url ? `<a class="tl" href="${esc(url)}" target="_blank" rel="noopener">${esc(url.replace(/^https:\/\//, '').replace(/\/$/, ''))}</a>` : ''].filter(Boolean).join('<span class="dv">·</span>');
  return `<section class="maker" aria-label="about the designer"><span class="mono" aria-hidden="true">${esc(initial(d.name))}</span>
  <div><p class="by">The designer behind this site</p><h2>${esc(d.name)}</h2><p class="ab">${esc(d.about || '')}</p>${contact ? `<p class="ct">${contact}</p>` : ''}</div></section>`;
}

function buildHome(pagesIn, dirIn) {
  const pages = pagesIn.filter(p => safeSlug(p.slug) === p.slug).map(p => Object.assign({}, p, { role: roleOf(p.role) }))
    .sort((a, b) => ROLE_IDS.indexOf(a.role) - ROLE_IDS.indexOf(b.role) || String(a.name).localeCompare(String(b.name)));
  const dir = (dirIn || []).map(cleanServer).filter(Boolean).sort((a, b) => (a.top || 9) - (b.top || 9) || b.votes - a.votes || b.members - a.members);
  // wide preview pictures of real pages (their link-preview image, when it isn't just the avatar)
  const shots = pages.filter(p => p.shot).map(p => ({ slug: p.slug, img: p.shot }));
  // backgrounds people picked for their own pages; three random ones fill the art band under the hero on every load
  const arts = pages.filter(p => p.art).map(p => ({ slug: p.slug, name: String(p.name || p.slug).trim(), img: p.art }));
  const data = { pages: pages.map(p => ({ slug: p.slug })), shots };
  const desc = 'find SFW femboy, LGBTQ+ and furry Discord servers, checked by hand. vote for your favourites, add your own, or make a profile page.';
  const tagLinks = Object.keys(DIR_TAG_NAMES).slice(0, 9).map(k => `<a href="/servers?tag=${k}">${esc(DIR_TAG_NAMES[k])}</a>`);
  const shot = shots[0];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>femboii.com · femboy discord servers &amp; profile pages</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#FAF9F6">
<meta property="og:title" content="femboii.com · femboy discord servers &amp; profile pages">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://femboii.com/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="femboii.com">
<meta property="og:image" content="https://femboii.com/og-v2.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="femboii.com · femboy discord servers">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://femboii.com/og-v2.jpg">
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
${arts.length >= 3 ? `<figure class="art" id="art">${arts.slice(0, 3).map(a => `<a href="/${esc(a.slug)}"><img src="${esc(a.img)}" alt="" decoding="async"></a>`).join('')}<figcaption>Backgrounds from ${arts.slice(0, 3).map(a => `<a href="/${esc(a.slug)}">${esc(a.name)}</a>`).join(', ')}. A new mix every visit.</figcaption></figure>
<script>(function(){var A=${jsData(arts)},f=document.getElementById('art');if(!f)return;for(var i=A.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=A[i];A[i]=A[j];A[j]=t}
var ls=f.querySelectorAll(':scope > a'),c=f.querySelector('figcaption');c.textContent='Backgrounds from ';
for(var k=0;k<ls.length;k++){ls[k].href='/'+A[k].slug;ls[k].firstChild.src=A[k].img;var l=document.createElement('a');l.href='/'+A[k].slug;l.textContent=A[k].name;c.appendChild(l);c.appendChild(document.createTextNode(k<ls.length-2?', ':k===ls.length-2?' and ':'. A new mix every visit.'))}})();</script>` : ''}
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
<style>${CSS}.nf{min-height:100vh;display:grid;align-items:center;max-width:1160px;margin:0 auto;padding:48px 28px}.nf[hidden]{display:none}</style>
</head>
<body>
<div class="nf" id="nf" hidden><div><h1>nobody lives <span>here</span> (yet).</h1><p class="sub">This page doesn't exist. Maybe the name changed, or it was never made.</p><p class="ctas"><a class="join" href="/">Go to the front page</a><a class="join ghost" href="/pages">or see every page</a></p></div></div>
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
.trust{margin-top:16px;font-size:15px;color:var(--ink-soft)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 32px}
.chip{font:600 14px "Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink-soft);background:none;border:1.5px solid var(--rule);padding:8px 16px;border-radius:8px;cursor:pointer}
.chip:hover{color:var(--ink);border-color:var(--ink-soft)}.chip.on{color:var(--accent);background:var(--paper);border-color:var(--accent);font-weight:600}
h2.sec{font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:500;font-size:32px;letter-spacing:-.025em;line-height:1.1;margin:0 0 8px}
p.secsub{color:var(--ink-soft);margin:0 0 24px}
#fsec{padding-bottom:16px;margin-bottom:48px;border-bottom:1px solid var(--rule)}#fsec[hidden]{display:none}
.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:24px;margin-bottom:32px}
.sv{position:relative;display:flex;flex-direction:column;border-radius:8px;overflow:hidden;background:var(--paper);border:1px solid var(--rule);transition:border-color .2s;content-visibility:auto;contain-intrinsic-size:auto 330px}
.sv:hover{border-color:var(--ink-soft)}
.sv.ft{border-color:var(--rule)}
.sv .bn{height:88px;overflow:hidden;background:var(--paper-deep)}
.sv .bn img{width:100%;height:100%;object-fit:cover;display:block}
.sv .bd{padding:0 16px 16px;display:flex;flex-direction:column;gap:8px;flex:1}
.sv .top{display:flex;align-items:flex-end;gap:16px;margin-top:-32px}
.sv .ic{width:64px;height:64px;border-radius:8px;flex:none;object-fit:cover;background:var(--paper-deep);border:4px solid var(--paper);display:grid;place-items:center;font:500 26px Plus Jakarta Sans,system-ui,sans-serif;color:var(--ink-soft)}
.sv .nm{font-weight:600;font-size:18px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-bottom:4px}
.sv .nm a:hover{text-decoration:underline;text-underline-offset:3px}
.cnt{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14px;color:var(--ink-soft);font-variant-numeric:tabular-nums;font-family:"JetBrains Mono",ui-monospace,monospace}
.cnt i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:8px;background:#2E9E5B}.cnt i.m{background:#A39A9E}
.tg{display:flex;flex-wrap:wrap;gap:8px}.tg span{font-size:13px;padding:2px 8px;border-radius:4px;background:var(--paper-deep);color:var(--ink-soft)}
.ds{color:var(--ink-soft);font-size:15px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line}
.act{display:flex;gap:8px;margin-top:auto;padding-top:8px}
.act a,.act button{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;border-radius:6px;border:0;font:500 15px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;transition:background .15s;white-space:nowrap;color:var(--ink);background:var(--paper-deep)}
.act a:hover,.act button:hover{background:var(--rule)}
.act .vote{flex:0 0 auto;background:none;box-shadow:inset 0 0 0 1px var(--rule);min-width:80px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:14px}.act .vote:hover{background:var(--paper-deep)}
.act .vote.done{color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.sp .act a{background:var(--accent);color:var(--accent-on)}.sp .act a:hover{background:var(--accent-hover)}
.badge-ft{position:absolute;top:10px;left:10px;font:600 13px/1 "Plus Jakarta Sans",system-ui,sans-serif;padding:8px 8px;border-radius:4px;background:var(--paper);color:var(--ink)}
.badge-ft.home{left:auto;right:10px;color:var(--ink-soft)}
.mine{margin:0 0 48px}.mine[hidden]{display:none}
.mrow{display:flex;align-items:center;gap:16px;padding:16px 0;border-bottom:1px solid var(--rule);flex-wrap:wrap}
.mrow img,.mrow .m-ic{width:38px;height:38px;border-radius:8px}.mrow b{flex:1;min-width:120px}.mrow small{color:var(--ink-soft)}
.mrow button{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;border-radius:6px;border:0;font:500 15px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;transition:background .15s;white-space:nowrap;font-size:14px;background:var(--paper-deep);color:var(--ink)}.mrow button:hover{background:var(--rule)}
.st{font-size:13px;font-weight:600;padding:3px 8px;border-radius:4px}.st.pending{background:#F3E3C2;color:#7A5410}.st.approved{background:#D9EBDD;color:#1F6B3B}.st.rejected,.st.removed{background:#F2D7D9;color:#97262C}
.form{width:min(560px,100%);max-height:92vh;overflow:auto;background:var(--paper);border-radius:8px;padding:32px}
.form h3{font:500 32px/1.1 Plus Jakarta Sans,system-ui,sans-serif;letter-spacing:-.025em;margin-bottom:8px}.form p{color:var(--ink-soft);font-size:15px}
.form label{display:block;font-weight:600;font-size:15px;margin:16px 0 8px}
.form input[type=text],.form textarea{width:100%;font:16px "Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink);background:var(--paper);border:1.5px solid var(--rule);border-radius:6px;padding:8px 16px;outline:none}
.form textarea{min-height:120px;resize:vertical}.form input:focus,.form textarea:focus{border-color:var(--ink)}
.form .row2{display:flex;gap:8px;justify-content:flex-end;margin-top:24px}
.form .row2 button{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;border-radius:6px;border:0;font:500 15px/1 "Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;transition:background .15s;white-space:nowrap;background:var(--paper-deep);color:var(--ink)}.form .row2 button:hover{background:var(--rule)}
.form .row2 .p{background:var(--accent);color:var(--accent-on)}.form .row2 .p:hover{background:var(--accent-hover)}.form .err{color:#97262C;font-size:14px;min-height:1.2em;margin-top:8px}
.form .ok{display:flex;gap:8px;align-items:flex-start;font-size:15px;color:var(--ink-soft);margin-top:16px}.form .ok input{margin-top:5px;accent-color:var(--accent)}
.form .n{float:right;color:var(--ink-soft);font-weight:400}
.static{columns:2;gap:32px;color:var(--ink-soft);font-size:15px;list-style:none}.static li{break-inside:avoid;padding:8px 0;border-bottom:1px solid var(--rule)}.static a{color:var(--ink);font-weight:600}
@media (max-width:560px){.sgrid{grid-template-columns:minmax(0,1fr)}.static{columns:1}}
/* one server's page */
.sp{max-width:780px}
.sp .hero{border-radius:8px;overflow:hidden;background:var(--paper);border:1px solid var(--rule)}
.sp .bn{height:190px;background:var(--paper-deep);background-size:cover;background-position:center}
.sp .in{padding:0 24px 24px}.sp .top{display:flex;align-items:flex-end;gap:16px;margin-top:-48px;flex-wrap:wrap}
.sp img.ic,.sv img.ic{font-size:11px;overflow:hidden}.sp .ic{width:108px;height:108px;border-radius:8px;border:5px solid var(--paper);background:var(--paper-deep);object-fit:cover;display:grid;place-items:center;font:500 44px Plus Jakarta Sans,system-ui,sans-serif;color:var(--ink-soft)}
.sp h1{font-size:clamp(32px,5.4vw,48px);line-height:1.1;padding-bottom:8px;min-width:0;overflow-wrap:anywhere;letter-spacing:-.025em}
.sp .cnt{font-size:15px;margin:16px 0 8px}.sp .desc{white-space:pre-line;color:var(--ink);font-size:17px;margin:16px 0 24px}
.sp .act a,.sp .act button{padding:16px 16px;font-size:16px}
.box{margin-top:48px;padding:32px 0 0;border-top:1px solid var(--rule)}
.box h2{font:500 24px/1.1 Plus Jakarta Sans,system-ui,sans-serif;margin-bottom:8px;letter-spacing:-.025em}.box p{color:var(--ink-soft);font-size:15px}
.box code{display:block;margin-top:8px;padding:8px 16px;border-radius:4px;background:var(--paper);border:1px solid var(--rule);font:13px/1.5 ui-monospace,monospace;color:var(--ink);word-break:break-all;user-select:all}
.rep{font:600 14px "Plus Jakarta Sans",system-ui,sans-serif;color:var(--ink-soft);background:none;border:0;cursor:pointer;padding:8px 0;text-decoration:underline;text-underline-offset:3px}.rep:hover{color:#97262C}
.back{display:inline-block;color:var(--ink-soft);font-size:15px;margin-bottom:24px;text-decoration:underline;text-underline-offset:3px}.back:hover{color:var(--ink)}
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
  call('/dir/vote',{slug:s.slug}).then(function(j){s.votes=j.votes;b.lastChild.textContent=' '+fmt(j.votes);b.classList.add('done');try{localStorage.setItem('fv|'+s.slug+'|'+new Date().toISOString().slice(0,10),'1')}catch(e){}toast('Voted for '+s.name+'')})
  .catch(function(e){if(e.status===401){S='';return login()}b.classList.toggle('done',e.status===429);toast(e.message)}).then(function(){b.disabled=false})}
function icon(s,cls){if(CDN.test(s.icon||'')){var i=el('img',cls);i.src=s.icon;i.alt='';i.loading='lazy';i.onerror=function(){i.replaceWith(el('div',cls,((s.name.match(/[A-Za-z0-9]/)||s.name.match(/[\p{L}\p{N}]/u)||['?'])[0]).toUpperCase()))};return i}return el('div',cls,((s.name.match(/[A-Za-z0-9]/)||s.name.match(/[\p{L}\p{N}]/u)||['?'])[0]).toUpperCase())}
function counts(s){var c=el('div','cnt'),o=el('span'),m=el('span');o.appendChild(el('i'));o.appendChild(document.createTextNode(fmt(s.online)+' online'));m.appendChild(el('i','m'));m.appendChild(document.createTextNode(fmt(s.members)+' members'));c.appendChild(o);c.appendChild(m);return c}
function tags(s){var t=el('div','tg');(s.tags||[]).forEach(function(x){t.appendChild(el('span','',D.names[x]||x))});return t}
function actions(s){var a=el('div','act'),j=el('a','','Join');j.href='https://discord.gg/'+encodeURIComponent(s.invite);j.target='_blank';j.rel='noopener nofollow';
  var v=el('button','vote'+(voted(s.slug)?' done':''));v.type='button';v.title='vote (once a day)';v.appendChild(document.createTextNode('▲'));v.appendChild(document.createTextNode(' '+fmt(s.votes)));v.onclick=function(){vote(s,v)};
  a.appendChild(j);a.appendChild(v);return a}
function card(s){var c=el('article','sv'+(s.top||s.featured?' ft':'')),bn=el('div','bn');if(CDN.test(s.banner||'')){var bi=el('img');bi.src=s.banner.replace(/\.(png|gif)\?size=\d+$/,'.webp?size=480');bi.alt='';bi.loading='lazy';bi.decoding='async';bi.onerror=function(){bi.remove()};bn.appendChild(bi)}c.appendChild(bn);
  if(s.top)c.appendChild(el('span','badge-ft','#'+s.top+' this month'));else if(s.featured)c.appendChild(el('span','badge-ft','Featured'));
  if(s.home)c.appendChild(el('span','badge-ft home','runs femboii.com'));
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
    if(s.status==='approved'){var bu=el('button','','Bump');bu.onclick=function(){bu.disabled=true;call('/me/servers/bump',{slug:s.slug}).then(function(){toast('Bumped! Your server is at the top of "bumped"')}).catch(function(e){toast(e.message)}).then(function(){bu.disabled=false})};r.appendChild(bu);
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
  call('/me/servers',{invite:$('finv').value,tags:PICK,description:$('fdesc').value}).then(function(){$('form').hidden=true;toast('Sent! The femboii.com team checks every server by hand. You\'ll get a DM when it\'s listed');mine()})
  .catch(function(x){if(x.status===401){S='';return login()}e.textContent=x.message}).then(function(){b.disabled=false;b.textContent='Send for review'})}
fetch('/site-config.json',{cache:'no-store'}).then(function(r){return r.json()}).then(function(c){API=String(c.counterApi||'').replace(/\/$/,'');
  if(!/^(https:\/\/[a-z0-9.-]+|http:\/\/localhost:\d+)$/i.test(API))return;
  if(D.one){call('/dir/server?slug='+encodeURIComponent(D.one.slug)).then(function(j){var s=j.server;$('on').textContent=fmt(s.online);$('mem').textContent=fmt(s.members);$('vn').textContent=' '+fmt(s.votes);D.one.votes=s.votes}).catch(function(){});return}
  load();mine()});
if(D.one){var vb=$('vote');if(voted(D.one.slug))vb.classList.add('done');vb.onclick=function(){vote(D.one,vb)};
  var rp=$('report');if(rp)rp.onclick=function(){var r=prompt('What\'s wrong with '+D.one.name+'? (NSFW, hateful, scam, dead invite…)','');if(r===null)return;
    if(r.trim().length<3){toast('Say what\'s wrong in a few words.');return}rp.disabled=true;call('/dir/report',{slug:D.one.slug,reason:r}).then(function(){toast('Thanks, the team will check it.')}).catch(function(e){toast(e.message)}).then(function(){rp.disabled=false})};
  var cp=$('copy');if(cp)cp.onclick=function(){var u=location.origin+'/s/'+D.one.slug;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){toast('Link copied')}).catch(function(){prompt('Copy this link:',u)})}}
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
<meta property="og:image" content="https://femboii.com/og-v2.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://femboii.com/servers">
<style>${CSS}${TPL_CSS}${DIR_CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap">
<header class="dhead">
  <h1>femboy <span>servers</span></h1>
  <p class="sub">Find a comfy Discord to call home. Vote for your favourites, or add your own.</p>
  <div class="ctas"><button class="join" id="add" type="button">Add your server</button><a class="join ghost" href="#grid">or browse the list</a></div>
  <p class="trust">Every server is checked by hand, SFW only, with live member counts from Discord.</p>
</header>
<section class="mine" id="mine" hidden><h2 class="sec">Your servers</h2><div id="mlist"></div></section>
<section id="fsec" hidden><h2 class="sec">Top this month</h2><p class="secsub">The three most voted servers of the month. You can vote once a day.</p><div class="sgrid" id="fgrid"></div></section>
<div class="bar"><div class="tabs"><button class="on" data-s="top">Top voted</button><button data-s="members">Biggest</button><button data-s="bumped">Bumped</button><button data-s="new">New</button></div>
<input id="q" class="search" type="search" placeholder="search servers" autocomplete="off"></div>
<div class="chips" id="chips"></div>
<div class="sgrid" id="grid"></div>
<noscript><ul class="static">${list.map(serverCardStatic).join('')}</ul></noscript>
<footer><nav aria-label="site"><a href="/">Home</a><a href="/pages">Pages</a><a href="/templates">Templates</a><a href="/dashboard/">Make your page</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></nav>
<p class="cr">Only SFW servers that follow Discord's rules are listed. See something wrong? Press report on the server's page. Made by <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a>.</p></footer>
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
  const ic = s.icon ? `<img class="ic" src="${esc(s.icon)}" alt="${esc(s.name)} icon">` : `<div class="ic">${esc(initial(s.name))}</div>`;
  const bn = s.banner ? ` style="background-image:url(&quot;${esc(s.banner)}&quot;)"` : '';
  const ld = { '@context': 'https://schema.org', '@type': 'WebPage', name: `${s.name} Discord server`, url, description: desc,
    breadcrumb: { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Servers', item: 'https://femboii.com/servers' }, { '@type': 'ListItem', position: 2, name: s.name, item: url }] } };
  return `<!DOCTYPE html>
<html lang="en">
<head>
${HEAD(`${s.name} · Discord server · femboii.com`, desc)}
<meta property="og:url" content="${url}">
${s.icon ? `<meta property="og:image" content="${esc(s.icon.replace(/size=\d+$/, 'size=512'))}">` : '<meta property="og:image" content="https://femboii.com/og-v2.jpg">'}
<meta name="twitter:card" content="summary">
<link rel="canonical" href="${url}">
<script type="application/ld+json">${jsData(ld)}${SCRIPT_END}
<style>${CSS}${TPL_CSS}${DIR_CSS}</style>
</head>
<body>
<nav id="sitenav"></nav>
<div class="wrap"><div class="sp">
<a class="back" href="/servers">All servers</a>
<article class="hero"><div class="bn"${bn}></div><div class="in">
  <div class="top">${ic}<h1>${esc(s.name)}</h1></div>
  <div class="cnt"><span><i></i><b id="on">${fmtN(s.online)}</b> online</span><span><i class="m"></i><b id="mem">${fmtN(s.members)}</b> members</span></div>
  <div class="tg">${s.tags.map(t => `<span>${esc(DIR_TAG_NAMES[t])}</span>`).join('')}</div>
  <p class="desc">${esc(s.description)}</p>
  <div class="act"><a href="https://discord.gg/${esc(s.invite)}" target="_blank" rel="noopener nofollow">Join ${esc(s.name)}</a><button class="vote" id="vote" type="button" title="vote (once a day)">▲<span id="vn"> ${fmtN(s.votes)}</span></button></div>
</div></article>
<div class="box"><h2>Own this server? Get more votes</h2><p>Share this page in your announcements so members vote every day. More votes put you higher on femboii.com/servers.</p>
  <code>vote for us every day: ${url}</code>
  <p style="margin-top:12px">For a website, add the badge:</p>
  <code>&lt;a href="${url}"&gt;&lt;img src="https://femboii.com/listed.svg" alt="Listed on femboii.com" height="32"&gt;&lt;/a&gt;</code>
  <div class="act" style="margin-top:12px;max-width:260px"><button id="copy" type="button" class="vote" style="flex:1">copy link</button></div></div>
<p style="margin-top:14px;text-align:right"><button id="report" type="button" class="rep">Report this server</button></p>
${others.length ? `<h2 class="sec" style="margin-top:48px">More servers</h2><ul class="static" style="margin-top:14px">${others.map(serverCardStatic).join('')}</ul>` : ''}
</div>
<footer><nav aria-label="site"><a href="/">Home</a><a href="/servers">All servers</a><a href="/servers?add=1">Add your server</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></nav>
<p class="cr">Listings are checked by hand. Member counts come from Discord. Made by <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a>.</p></footer>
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
const TERMS_UPDATED = '23 December 2026';
const TERMS_CSS = `
.terms{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,8fr);gap:64px;padding:80px 0 72px}
.terms aside{position:sticky;top:96px;align-self:start;font-size:15px}
.terms aside b{display:block;padding-bottom:8px;border-bottom:1px solid var(--rule);margin-bottom:8px}
.terms aside a{display:block;padding:8px 0;color:var(--ink-soft);text-decoration:none}.terms aside a:hover{color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.terms h1{font-size:clamp(48px,7vw,88px);margin-bottom:16px;letter-spacing:-.025em;line-height:1.1}
.terms .upd{color:var(--ink-soft);font-size:15px;margin-bottom:32px}
.terms .intro{font-size:20px;max-width:34em}
.terms h2{font-family:Plus Jakarta Sans,system-ui,sans-serif;font-weight:600;font-size:28px;letter-spacing:-.025em;margin:56px 0 16px;padding-top:32px;border-top:1px solid var(--rule);scroll-margin-top:80px;line-height:1.1}
.terms p,.terms li{max-width:38em}
.terms p+p{margin-top:16px}
.terms ul{margin:16px 0 16px 1.1em}.terms li+li{margin-top:8px}
.terms a{color:var(--ink);text-decoration-color:var(--rule);text-underline-offset:3px}
@media (max-width:860px){.terms{grid-template-columns:minmax(0,1fr);gap:32px;padding:48px 0 56px}.terms aside{position:static}}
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
  ['app', 'The soft hearts posting app', `<p>The soft hearts staff also run a posting app: a tool that publishes memes, art and short clips to the soft hearts accounts on X, YouTube, Instagram, Facebook and TikTok. These terms cover it and anything you submit for it. It's free, offered as it is, and we may change or stop it at any time.</p>
<ul><li><b>Only submit what you made</b>, or what the creator has allowed you to share. You keep ownership; by submitting, you let us post it on the soft hearts accounts with credit, and resize, crop or trim it to fit each platform.</li>
<li>The same rules as the rest of the site apply: nothing sexual or explicit, no gore, harassment, hate or personal information, no photos or videos of anyone who hasn't agreed to be posted, and nothing involving minors in any suggestive way, ever.</li>
<li>Everything we post also has to follow the rules of the platform it goes on (TikTok's Community Guidelines, YouTube's Terms of Service, Meta's Community Standards and the X Rules). Using the app doesn't change your relationship with those platforms.</li>
<li>You must be at least 13, and old enough for the platform in question, to submit content or connect an account.</li>
<li>We decide what gets posted and may decline or remove anything. We always credit creators: if you made something we posted and want it removed or credited differently, message a staff member in the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> server with a link to the post and we'll fix it, normally within 7 days.</li></ul>
<p>How the app handles data is in the <a href="/privacy">privacy policy</a>.</p>`],
  ['data', 'What we keep about you', `<p>We keep as little as we can:</p>
<ul><li><b>When you log in with Discord:</b> your Discord id, name and avatar, and (for profile pages) your roles in the soft hearts server, which decide your rank. Your login is a random token kept in your browser, not a cookie.</li>
<li><b>Your work in the page builder:</b> your settings are saved to your account so you can pick up on another device; your files are kept in your own browser until you send them, then held in our database only until your page is published or rejected.</li>
<li><b>Page views:</b> counted once per visitor per page per day. We don't store IP addresses, only a scrambled code that changes every day, and a Cloudflare Turnstile check to filter out bots.</li>
<li><b>Votes and reports:</b> counted once per account or visitor per day in the same way.</li></ul>
<p>Some pages load things straight from other services: Discord (pictures and server details), Lanyard (live Discord status on pages that turn it on), Google Fonts, and Steam and the App Store when you look up game icons in the builder. Those services have their own privacy policies. We don't run ads or sell anything. The full details, including the posting app, are in the <a href="/privacy">privacy policy</a>.</p>`],
  ['warranty', 'No guarantees', `<p>femboii.com and the posting app are hobby projects, offered as they are. We try to keep them running and safe, but we can't promise they will always be up or error-free, that your page will be kept forever, or that a platform won't remove a post. As far as the law allows, soft hearts and its staff aren't responsible for losses caused by using them. Keep your own copy of anything important.</p>`],
  ['changes', 'Changes to these terms', `<p>We may update these terms as the site changes. The date at the top shows the latest version; if you keep using the site after a change, the new terms apply.</p>`],
];

/* femboii.com/privacy: how the site and the soft hearts posting app handle data. The posting app's developer accounts
   (Meta, Google, X, TikTok) link here and to /privacy#data-deletion, so keep both working and keep it true. */
const PRIVACY_SECTIONS = [
  ['scope', 'What this covers', `<p>This policy covers femboii.com (profile pages, the server directory, the page builder and Discord login) and the <b>soft hearts posting app</b>, the tool our staff use to publish posts to the soft hearts accounts on X, YouTube, Instagram, Facebook and TikTok. It doesn't cover Discord or those platforms themselves, which have their own policies.</p>
<p>Both are run by volunteers from the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> Discord community. You can reach us by messaging the staff there.</p>`],
  ['site', 'On femboii.com', `<ul><li><b>When you log in with Discord:</b> your Discord id, name and avatar, and (for profile pages) your roles in the soft hearts server, which decide your rank. Your login is a random token kept in your browser, not a cookie.</li>
<li><b>Your work in the page builder:</b> your settings are saved to your account; your files stay in your own browser until you send them, then sit in our database only until your page is published or rejected. Published pages and their files are public.</li>
<li><b>Page views, votes and reports:</b> counted once per visitor per day. We don't store IP addresses, only a scrambled code that changes every day, plus a Cloudflare Turnstile check to filter out bots.</li></ul>
<p>Some pages load things straight from Discord, Lanyard (live Discord status), Google Fonts, Steam and the App Store. Those services see your request and have their own policies.</p>`],
  ['app', 'The posting app: what it does', `<p>The app takes memes, art and short clips that we chose or that community members submitted, and publishes them to the soft hearts accounts with credit to the creator. It only posts to accounts we own. It never posts to anyone else's account and never reads anyone else's private data.</p>`],
  ['app-data', 'The posting app: data it uses', `<ul><li><b>Access tokens for our own accounts.</b> When we connect a soft hearts account (for example through TikTok or Google sign-in), the platform gives the app a token that lets it upload posts. Tokens are kept only on the server that runs the app and are used only to publish posts and check that they went live.</li>
<li><b>Basic account info</b> from the platforms, such as the connected account's display name and id, so the app knows which account it is posting to.</li>
<li><b>The posts themselves:</b> the media file, the caption, the creator's username for the credit line, and the link to the published post, kept in a log so we don't post the same thing twice.</li>
<li><b>Submissions:</b> made by posting in the #submit channel of our Discord server. The app's bot only reads that channel, and only to find posts our staff approved. We keep the file, your username for credit and the caption until it is posted or declined.</li></ul>
<p>The app doesn't collect followers' data, messages, contacts, location or payment details, and doesn't use cookies or trackers.</p>`],
  ['ai', 'Captions written with AI', `<p>We may use an AI service (Anthropic's Claude) to suggest captions and to screen out content that shouldn't be posted. For that, the post's image or a frame from the video, and its title, are sent to that service. Account tokens are never sent to it.</p>`],
  ['sharing', 'Sharing', `<p>We don't sell or rent data and don't share it with advertisers. Data only goes to the platform a post is being published to, to the AI caption service above, and to the services that host the site (GitHub Pages, Cloudflare).</p>`],
  ['keep', 'How long we keep it', `<p>The posting app deletes downloaded media files automatically a few days after posting. The post log is kept so we can avoid duplicates and handle removal requests. Tokens are kept until we disconnect the account. On femboii.com, your account and page stay until you ask us to remove them.</p>`],
  ['data-deletion', 'Removal and data deletion', `<p>If you made something we posted and want it taken down, or want your username or page removed from our records, message a staff member in the <a href="https://discord.gg/femboii" target="_blank" rel="noopener">soft hearts</a> server with a link to it. We'll remove it and delete the related records, normally within 7 days.</p>
<p>If you connected an account to the posting app, you can revoke its access at any time in that platform's settings (TikTok: Settings → Security → Manage app permissions; Google: myaccount.google.com/permissions; Facebook and Instagram: Settings → Apps and websites). Revoking access makes the stored token useless, and we delete it when we notice it has stopped working, or sooner if you ask.</p>`],
  ['children', 'Children', `<p>Neither the site nor the app is meant for children. We don't knowingly process data about anyone under 13, or under the minimum age of the platform a post goes to.</p>`],
  ['changes', 'Changes', `<p>If this policy changes, we'll update this page and the date at the top. The rules for using the site and the app are in the <a href="/terms">terms</a>.</p>`],
];
function legalPage(o) {
  const desc = o.desc;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${o.title} · femboii.com</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#FAF9F6">
<meta property="og:title" content="${o.title} · femboii.com">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="https://femboii.com${o.path}">
<meta property="og:site_name" content="femboii.com">
<meta property="og:image" content="https://femboii.com/og-v2.jpg">
<link rel="canonical" href="https://femboii.com${o.path}">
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
  <aside aria-label="sections"><b>On this page</b>${o.sections.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</aside>
  <article>
    <h1>${o.h1}</h1>
    <p class="upd">Last updated ${TERMS_UPDATED}</p>
    <p class="intro">${o.intro}</p>
    ${o.sections.map(([id, t, body]) => `<h2 id="${id}">${t}</h2>\n${body}`).join('\n')}
  </article>
</div>
${HOME_FOOTER}
</main>
<script src="/site-nav.js" defer>${SCRIPT_END}
</body>
</html>
`;
}

function buildTerms() {
  return legalPage({ title: 'Terms', h1: 'Terms', path: '/terms/', sections: TERMS_SECTIONS,
    desc: 'The rules for using femboii.com and the soft hearts posting app: keep it SFW, what happens to your page and files, and what data is kept.',
    intro: "The short version: be kind, keep everything safe for work, only share what's yours to share, and don't post anything that could identify a real person." });
}
function buildPrivacy() {
  return legalPage({ title: 'Privacy', h1: 'Privacy', path: '/privacy/', sections: PRIVACY_SECTIONS,
    desc: 'What femboii.com and the soft hearts posting app keep about you, who it goes to, and how to get it deleted.',
    intro: "The short version: we keep as little as we can, we never sell it, and you can ask us to delete it any time." });
}

module.exports = { buildTerms, buildPrivacy, buildHome, buildPages, build404, buildTemplates, buildServers, buildServerPage, buildSitemap, cleanServer, ROLES, ROLE_IDS, roleOf, RESERVED };
