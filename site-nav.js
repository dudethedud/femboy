/* femboii.com site navigation, shared by every page (front page, /servers, /pages, /templates, /terms, the dashboard and admin).
   Tabs: Home, Servers, Pages, Templates, Make your page, Terms, and Admin only for admins (`admin` in /me).
   Put <nav id="sitenav"></nav> (add data-compact for just the logo + links) and <script src="/site-nav.js"></script> on a page.
   Shows who is logged in (same session as the dashboard, kept in localStorage) and links to their own page. */
(function () {
  var nav = document.getElementById('sitenav'); if (!nav) return;
  var compact = nav.hasAttribute('data-compact'), path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
  var here = /^\/dashboard\/admin/.test(path) ? 'admin' : /^\/terms\/?$/.test(path) ? 'terms' : path === '/' ? 'home' : /^\/templates\/?$/.test(path) ? 'templates' : /^\/pages\/?$/.test(path) ? 'pages' : /^\/(servers\/?|s\/.*)$/.test(path) ? 'servers' : /^\/dashboard/.test(path) ? 'build' : '';
  // one look on every page (see DESIGN.md): warm off-white, charcoal ink, hairline rules, one spruce accent
  var css = '#sitenav{display:flex;align-items:center;gap:8px;font:500 14px/1 "Plus Jakarta Sans",system-ui,sans-serif;color:#141413;position:relative;z-index:40}'
    + '#sitenav:not(.compact){position:sticky;top:0;padding:16px max(24px,calc(50% - 552px));background:#FAF9F6;border-bottom:1px solid #E5E3DC}'
    + '#sitenav a{color:inherit;text-decoration:none}'
    + '#sitenav .sn-logo{display:flex;align-items:center;gap:8px;font-weight:600;font-size:18px;letter-spacing:-.025em;margin-right:16px;white-space:nowrap}'
    + '#sitenav .sn-logo img{width:32px;height:32px;border-radius:50%}#sitenav .sn-logo b{font-weight:600;color:#575550}'
    + '#sitenav .sn-links{display:flex;gap:0}'
    + '#sitenav .sn-links a{padding:8px;color:#575550;white-space:nowrap;transition:color .15s}'
    + '#sitenav .sn-links a:hover{color:#141413}'
    + '#sitenav .sn-links a.on{color:#141413;font-weight:600;box-shadow:inset 0 -2px 0 #0F766E}'
    + '#sitenav .sn-right{margin-left:auto;display:flex;align-items:center;gap:8px}'
    + '#sitenav .sn-btn{display:inline-flex;align-items:center;height:38px;padding:0 16px;border-radius:6px;background:#F3F2EE;color:#141413;font-weight:500;white-space:nowrap;transition:background .15s}'
    + '#sitenav .sn-btn:hover{background:#E5E3DC}#sitenav .sn-btn.ghost{background:none}#sitenav .sn-btn.ghost:hover{background:#F3F2EE}'
    + '#sitenav .sn-me{display:flex;align-items:center;gap:8px;height:38px;padding:0 16px 0 4px;border-radius:6px;max-width:192px}#sitenav .sn-me:hover{background:#F3F2EE}'
    + '#sitenav .sn-me img{width:30px;height:30px;border-radius:50%;flex:none}#sitenav .sn-me span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '#sitenav .sn-menu{display:none;margin-left:8px;width:38px;height:38px;background:none;border:0;color:inherit;font-size:20px;line-height:1;cursor:pointer;border-radius:6px}#sitenav .sn-menu:hover{background:#F3F2EE}'
    + '@media (max-width:1020px){#sitenav:not(.compact) .sn-links{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;padding:8px 24px 16px;background:#FAF9F6;border-bottom:1px solid #E5E3DC}'
    + '#sitenav:not(.compact) .sn-links a{font-size:16px;padding:16px 0;border-bottom:1px solid #E5E3DC}#sitenav:not(.compact) .sn-links a:last-child{border-bottom:0}#sitenav:not(.compact) .sn-links a.on{box-shadow:inset 3px 0 0 #0F766E;padding-left:16px}'
    + '#sitenav.open .sn-links{display:flex!important}#sitenav .sn-menu{display:block}#sitenav .sn-me span{display:none}#sitenav .sn-me{padding:0 4px}#sitenav .sn-btn.hide-s{display:none}}'
    + '@media (max-width:560px){#sitenav.compact{max-width:100%;overflow-x:auto;scrollbar-width:none}#sitenav.compact .sn-logo span{display:none}#sitenav.compact .sn-logo{margin-right:8px}#sitenav.compact .sn-links a{padding:8px 8px;font-size:13px}#sitenav.compact .sn-links a:first-child{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (compact) nav.className = 'compact';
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
