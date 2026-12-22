/* femboii.com site navigation, shared by every page (front page, /servers, /pages, /templates, /terms, the dashboard and admin).
   Tabs: Home, Servers, Pages, Templates, Make your page, Terms, and Admin only for admins (`admin` in /me).
   Put <nav id="sitenav"></nav> (add data-compact for just the logo + links) and <script src="/site-nav.js"></script> on a page.
   Shows who is logged in (same session as the dashboard, kept in localStorage) and links to their own page. */
(function () {
  var nav = document.getElementById('sitenav'); if (!nav) return;
  var compact = nav.hasAttribute('data-compact'), path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  var here = /^\/dashboard\/admin/.test(path) ? 'admin' : /^\/terms\/?$/.test(path) ? 'terms' : path === '/' ? 'home' : /^\/templates\/?$/.test(path) ? 'templates' : /^\/pages\/?$/.test(path) ? 'pages' : /^\/(servers\/?|s\/.*)$/.test(path) ? 'servers' : /^\/dashboard/.test(path) ? 'build' : '';
  var css = '#sitenav{display:flex;align-items:center;gap:6px;font:600 14px/1 Inter,system-ui,sans-serif;color:#FBEFF5;position:relative;z-index:40}'
    + '#sitenav:not(.compact){position:sticky;top:0;padding:12px max(16px,calc(50% - 540px));background:rgba(14,6,16,.95);border-bottom:1px solid rgba(255,179,207,.1)}'
    + '#sitenav a{color:inherit;text-decoration:none}'
    + '#sitenav .sn-logo{display:flex;align-items:center;gap:9px;font-weight:800;letter-spacing:-.02em;font-size:16px;margin-right:10px;white-space:nowrap}'
    + '#sitenav .sn-logo img{width:30px;height:30px;border-radius:50%;box-shadow:0 0 0 2px rgba(255,45,111,.35),0 0 16px rgba(255,45,111,.35)}'
    + '#sitenav .sn-logo b{color:#FF2D6F}'
    + '#sitenav .sn-links{display:flex;gap:2px}'
    + '#sitenav .sn-links a{padding:8px 12px;border-radius:999px;color:#C9A3BC;transition:background .2s,color .2s;white-space:nowrap}'
    + '#sitenav .sn-links a:hover{color:#FBEFF5;background:rgba(255,179,207,.08)}'
    + '#sitenav .sn-links a.on{color:#fff;background:rgba(255,45,111,.18);box-shadow:inset 0 0 0 1px rgba(255,45,111,.35)}'
    + '#sitenav .sn-right{margin-left:auto;display:flex;align-items:center;gap:8px}'
    + '#sitenav .sn-btn{display:inline-flex;align-items:center;gap:8px;padding:9px 15px;border-radius:999px;background:#FF2D6F;color:#fff;box-shadow:0 8px 26px -10px rgba(255,45,111,.8);transition:transform .2s;white-space:nowrap}'
    + '#sitenav .sn-btn:hover{transform:translateY(-1px)}#sitenav .sn-btn.ghost{background:rgba(255,179,207,.08);box-shadow:inset 0 0 0 1px rgba(255,179,207,.18)}'
    + '#sitenav .sn-me{display:flex;align-items:center;gap:8px;padding:4px 12px 4px 4px;border-radius:999px;background:rgba(255,179,207,.08);max-width:190px}'
    + '#sitenav .sn-me img{width:28px;height:28px;border-radius:50%;flex:none}#sitenav .sn-me span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '#sitenav .sn-menu{display:none;margin-left:6px;background:none;border:0;color:inherit;font-size:22px;line-height:1;padding:6px 8px;cursor:pointer;border-radius:10px}'
    + '@media (max-width:1020px){#sitenav:not(.compact) .sn-links{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;padding:10px 14px 14px;background:#140812;border-bottom:1px solid rgba(255,179,207,.12);box-shadow:0 20px 40px rgba(0,0,0,.6)}'
    + '#sitenav.open .sn-links{display:flex!important}#sitenav .sn-menu{display:block}#sitenav .sn-me span{display:none}#sitenav .sn-me{padding:4px}#sitenav .sn-btn.hide-s{display:none}}'
    + '@media (max-width:560px){#sitenav.compact .sn-logo span{display:none}#sitenav.compact .sn-links a{padding:7px 9px}}';
  // the calm light look (paper/ink + one accent, Atkinson Hyperlegible), on every page
  css += '#sitenav.paper{font-family:"Atkinson Hyperlegible",system-ui,sans-serif;font-weight:700;color:#1F1A1D}'
    + '#sitenav.paper:not(.compact){background:#F6F1EC;border-bottom:1px solid #D8CDC3;padding:14px max(20px,calc(50% - 552px))}'
    + '#sitenav.paper .sn-logo{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:21px;letter-spacing:-.01em}'
    + '#sitenav.paper .sn-logo img{box-shadow:none;width:32px;height:32px}#sitenav.paper .sn-logo b{color:#C8325F}'
    + '#sitenav.paper .sn-links a{color:#5E5559;border-radius:0;padding:8px 11px}#sitenav.paper .sn-links a:hover{background:none;color:#1F1A1D;text-decoration:underline;text-underline-offset:5px}'
    + '#sitenav.paper .sn-links a.on{background:none;box-shadow:none;color:#1F1A1D;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px}'
    + '#sitenav.paper .sn-btn{background:#C8325F;border-radius:6px;box-shadow:none;transform:none}#sitenav.paper .sn-btn:hover{background:#1F1A1D}'
    + '#sitenav.paper .sn-btn.ghost{background:none;color:#1F1A1D;box-shadow:inset 0 0 0 1.5px #1F1A1D}#sitenav.paper .sn-btn.ghost:hover{background:#1F1A1D;color:#F6F1EC}'
    + '#sitenav.paper .sn-me{background:#ECE3DA}'
    + '@media (max-width:560px){#sitenav.paper.compact{max-width:100%;overflow-x:auto;scrollbar-width:none}#sitenav.paper.compact .sn-links a{padding:7px 6px;font-size:13px}#sitenav.paper.compact .sn-links a:first-child{display:none}}'
    + '@media (max-width:1020px){#sitenav.paper:not(.compact) .sn-links a{font-size:17px;padding:11px 4px}}'
    + '@media (max-width:1020px){#sitenav.paper .sn-links{background:#F6F1EC!important;border-bottom:1px solid #D8CDC3!important;box-shadow:0 18px 30px -20px rgba(31,26,29,.4)!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (compact) nav.className = 'compact';
  nav.classList.add('paper'); // the calm light look is used everywhere now
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function link(href, text, key) { var a = el('a', here === key ? 'on' : '', text); a.href = href; return a; }
  var logo = el('a', 'sn-logo'); logo.href = '/'; var li = el('img'); li.src = '/icon-192.png'; li.alt = ''; logo.appendChild(li);
  var lt = el('span'); lt.appendChild(document.createTextNode('femboii')); lt.appendChild(el('b', '', '.com')); logo.appendChild(lt); nav.appendChild(logo);
  var links = el('div', 'sn-links');
  links.appendChild(link('/', 'Home', 'home')); links.appendChild(link('/servers', 'Servers', 'servers')); links.appendChild(link('/pages', 'Pages', 'pages')); links.appendChild(link('/templates', 'Templates', 'templates')); links.appendChild(link('/dashboard/', 'Make your page', 'build')); links.appendChild(link('/terms', 'Terms', 'terms'));
  nav.appendChild(links);
  // the Admin tab only shows for admins (the API says so in /me); everyone else never sees it
  var adminShown = false;
  function addAdmin(me) { if (!me || !me.admin || adminShown) return; adminShown = true; links.appendChild(link('/dashboard/admin.html', 'Admin', 'admin')); }
  if (here === 'admin') addAdmin({ admin: true });
  if (compact) {
    var cs = ''; try { cs = localStorage.getItem('femboii-session') || ''; } catch (e) {}
    if (cs) fetch('/site-config.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (c) {
      var api = String(c.counterApi || '').replace(/\/$/, ''); if (!/^(https:\/\/[a-z0-9.-]+|http:\/\/localhost:\d+)$/i.test(api)) return;
      return fetch(api + '/me', { headers: { Authorization: 'Bearer ' + cs } }).then(function (r) { return r.ok ? r.json() : null; }).then(addAdmin);
    }).catch(function () {});
    return;
  }
  var right = el('div', 'sn-right'); nav.appendChild(right);
  var menu = el('button', 'sn-menu', '☰'); menu.type = 'button'; menu.setAttribute('aria-label', 'menu'); menu.onclick = function () { nav.classList.toggle('open'); };
  // a login that came back to this page (#session=...)
  var m = /^#session=([0-9a-f]{64})$/.exec(location.hash);
  if (m) { try { localStorage.setItem('femboii-session', m[1]); } catch (e) {} history.replaceState(null, '', location.pathname + location.search); }
  var S = ''; try { S = localStorage.getItem('femboii-session') || ''; } catch (e) {}
  function loggedOut(api) {
    right.innerHTML = '';
    var a = el('a', 'sn-btn ghost hide-s', 'Log in'); a.href = api ? api + '/auth/login?to=' + (here === 'templates' || here === 'servers' ? here : 'home') : '/dashboard/'; right.appendChild(a);
    var b = el('a', 'sn-btn', 'Make your page'); b.href = '/dashboard/'; right.appendChild(b); right.appendChild(menu);
  }
  fetch('/site-config.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (c) {
    var api = String(c.counterApi || '').replace(/\/$/, ''); if (!/^(https:\/\/[a-z0-9.-]+|http:\/\/localhost:\d+)$/i.test(api)) return loggedOut('');
    window.FEMBOII_API = api; loggedOut(api);
    if (!S) return;
    return fetch(api + '/me', { headers: { Authorization: 'Bearer ' + S } }).then(function (r) {
      if (r.status === 401) { try { localStorage.removeItem('femboii-session'); } catch (e) {} return null; } return r.ok ? r.json() : null;
    }).then(function (me) {
      if (!me) return; addAdmin(me); window.FEMBOII_ME = me; document.dispatchEvent(new CustomEvent('femboii-me', { detail: me }));
      right.innerHTML = '';
      var mine = el('a', 'sn-me'); mine.href = me.status === 'approved' && me.slug ? '/' + me.slug : '/dashboard/';
      mine.title = me.slug ? 'your page: femboii.com/' + me.slug : 'make your page';
      var im = el('img'); im.src = me.avatar || '/icon-192.png'; im.alt = ''; im.onerror = function () { im.src = '/icon-192.png'; }; mine.appendChild(im); mine.appendChild(el('span', '', me.name || 'you'));
      var b = el('a', 'sn-btn hide-s', me.slug ? 'Edit my page' : 'Make your page'); b.href = '/dashboard/';
      right.appendChild(mine); right.appendChild(b); right.appendChild(menu);
    });
  }).catch(function () { loggedOut(''); });
})();
