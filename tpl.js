/* femboii.com shared templates: card + mini preview, used by /templates and the dashboard.
   Everything from the API is shown with textContent or checked before use (colours, paths, font names). */
(function () {
  var HEX = /^#[0-9a-f]{6}$/i, PATH = /^\/profiles\/[a-z0-9_-]{1,32}\/[a-z0-9_\-\/.]{1,80}$/i;
  function col(v, d) { return HEX.test(v || '') ? v : d; }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function font(f) { return /^[A-Za-z0-9 ]{2,40}$/.test(f || '') ? f : 'Inter'; }
  var loaded = {};
  function loadFonts(list) {
    var want = list.map(font).filter(function (f) { return f !== 'Inter' && !loaded[f]; });
    want = want.filter(function (f, i) { return want.indexOf(f) === i; });
    for (var i = 0; i < want.length; i += 15) {
      var part = want.slice(i, i + 15); part.forEach(function (f) { loaded[f] = 1; });
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?' + part.map(function (f) { return 'family=' + f.replace(/ /g, '+'); }).join('&') + '&display=swap&text=' + encodeURIComponent('your name ♡');
      document.head.appendChild(l);
    }
  }
  var css = '.tpl{position:relative;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:rgba(24,10,22,.62);border:1px solid rgba(255,179,207,.13);transition:transform .25s,border-color .25s,box-shadow .25s}'
    + '.tpl:hover{transform:translateY(-3px);border-color:rgba(255,45,111,.5);box-shadow:0 18px 40px -20px rgba(255,45,111,.6)}'
    + '.tpl .tp-view{position:relative;aspect-ratio:16/10;display:grid;place-items:center;overflow:hidden;cursor:pointer}'
    + '.tpl .tp-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '.tpl .tp-card{position:relative;width:56%;padding:10px 10px 9px;border-radius:12px;display:flex;flex-direction:column;align-items:center;gap:4px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}'
    + '.tpl .tp-av{width:26px;height:26px;border-radius:50%}'
    + '.tpl .tp-nm{font-size:17px;line-height:1.15;white-space:nowrap;max-width:100%;overflow:hidden}'
    + '.tpl .tp-ln{width:100%;height:9px;border-radius:5px}'
    + '.tpl .tp-tag{position:absolute;top:8px;left:8px;font:700 10px/1 Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:4px 7px;border-radius:6px;background:rgba(0,0,0,.55);color:#fff}'
    + '.tpl .tp-info{display:flex;flex-direction:column;gap:6px;padding:11px 12px 12px}'
    + '.tpl .tp-top{display:flex;align-items:center;gap:8px}.tpl .tp-top b{font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}'
    + '.tpl .tp-dots{display:flex;gap:3px;flex:none}.tpl .tp-dots u{width:11px;height:11px;border-radius:50%;box-shadow:0 0 0 1px rgba(255,255,255,.2)}'
    + '.tpl .tp-by{display:flex;align-items:center;gap:6px;font-size:12px;color:#C9A3BC}.tpl .tp-by img{width:18px;height:18px;border-radius:50%}.tpl .tp-by span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tpl .tp-by em{margin-left:auto;font-style:normal;white-space:nowrap}'
    + '.tpl .tp-btns{display:flex;gap:6px;margin-top:2px}.tpl .tp-btns button{flex:1;font:600 13px Inter,sans-serif;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,179,207,.18);background:rgba(255,179,207,.06);color:#FBEFF5;cursor:pointer}'
    + '.tpl .tp-btns button.p{background:#FF2D6F;border-color:#FF2D6F;color:#fff}.tpl .tp-btns button.x{flex:none;color:#ff8a98}.tpl .tp-btns button:disabled{opacity:.6;cursor:default}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function preview(t) {
    var L = t.look || {}, bg = col(L.bg, '#0E0610'), ac = col(L.accent, '#FF2D6F'), ac2 = col(L.accent2, '#FFB3CF'), tx = col(L.text, '#FBEFF5'), cd = col(L.card, '#120812');
    var v = el('div', 'tp-view');
    v.style.background = 'radial-gradient(120% 90% at 30% 0%,' + rgba(ac, .35) + ',transparent 60%),radial-gradient(90% 80% at 100% 100%,' + rgba(ac2, .22) + ',transparent 60%),' + bg;
    var pic = t.poster && PATH.test(t.poster) ? t.poster : (t.bg_type === 'image' && t.bg && PATH.test(t.bg) ? t.bg : '');
    if (pic) { var im = el('img', 'tp-bg'); im.src = pic; im.alt = ''; im.loading = 'lazy'; var b = Number(L.bgBrightness); im.style.filter = 'brightness(' + (b > 0 && b <= 1.5 ? b : .6) + ')'; v.appendChild(im); }
    var c = el('div', 'tp-card'), op = Number(L.cardOpacity); op = op >= 0 && op <= 1 ? op : .5;
    c.style.background = rgba(cd, Math.max(.25, op)); c.style.border = '1px solid ' + rgba(ac, .45); c.style.boxShadow = '0 0 22px ' + rgba(ac, .35);
    var r = Number(L.cardRadius); if (r >= 0 && r <= 40) c.style.borderRadius = Math.round(r / 2) + 'px';
    var av = el('div', 'tp-av'); av.style.background = 'linear-gradient(135deg,' + ac + ',' + ac2 + ')'; av.style.boxShadow = '0 0 0 2px ' + rgba(ac, .5); c.appendChild(av);
    var nm = el('div', 'tp-nm', 'your name'); nm.style.fontFamily = "'" + font(L.nameFont) + "',Inter,sans-serif"; nm.style.color = tx; nm.style.textShadow = '0 0 12px ' + rgba(ac, .6); c.appendChild(nm);
    for (var i = 0; i < 2; i++) { var ln = el('div', 'tp-ln'); ln.style.background = rgba(ac, i ? .14 : .22); ln.style.border = '1px solid ' + rgba(ac, .3); c.appendChild(ln); }
    v.appendChild(c);
    if (t.bg) v.appendChild(el('span', 'tp-tag', t.bg_type === 'video' ? '▶ video bg' : 'picture bg'));
    return v;
  }
  // t: template from the API.  o: {use(t, btn), view(t), del(t, btn), me}
  function card(t, o) {
    o = o || {}; var L = t.look || {}, wrap = el('div', 'tpl');
    var v = preview(t); if (o.view) v.onclick = function () { o.view(t); }; wrap.appendChild(v);
    var info = el('div', 'tp-info'), top = el('div', 'tp-top'), dots = el('i', 'tp-dots');
    ['bg', 'accent', 'accent2', 'text'].forEach(function (k) { var u = el('u'); u.style.background = col(L[k], '#888'); dots.appendChild(u); });
    top.appendChild(el('b', '', t.name)); top.appendChild(dots); info.appendChild(top);
    var by = el('div', 'tp-by'), ai = el('img'); ai.alt = ''; ai.src = /^https:\/\/cdn\.discordapp\.com\//.test(t.owner_avatar || '') ? t.owner_avatar : '/icon-192.png';
    ai.onerror = function () { ai.src = '/icon-192.png'; }; by.appendChild(ai); by.appendChild(el('span', '', 'by ' + (t.owner_name || 'someone')));
    var n = Number(t.uses) || 0; by.appendChild(el('em', '', n === 1 ? '1 use' : n.toLocaleString('en-US') + ' uses')); info.appendChild(by);
    var btns = el('div', 'tp-btns');
    if (o.view) { var pv = el('button', '', 'Preview'); pv.type = 'button'; pv.onclick = function () { o.view(t); }; btns.appendChild(pv); }
    if (o.use) { var us = el('button', 'p', 'Use'); us.type = 'button'; us.onclick = function () { o.use(t, us); }; btns.appendChild(us); }
    if (o.del && o.me && (o.me.id === t.owner || o.me.admin)) { var dl = el('button', 'x', '🗑'); dl.type = 'button'; dl.title = o.me.id === t.owner ? 'Delete your template' : 'Remove (admin)'; var armed = false;
      dl.onclick = function () { if (!armed) { armed = true; dl.textContent = 'sure?'; setTimeout(function () { armed = false; dl.textContent = '🗑'; }, 3000); return; } o.del(t, dl); }; btns.appendChild(dl); }
    info.appendChild(btns); wrap.appendChild(info); return wrap;
  }
  // a full config for previews: sensible defaults + the template's look + sample text
  function demoCfg(t, base) {
    var c = Object.assign({}, base || {}, t.look || {});
    c.displayName = 'your name'; c.username = 'yourname'; c.bio = ['this could be your page ♡']; c.enterOn = false; c.aboutOn = false; c.showStaff = false; c.presence = false;
    c.links = [{ type: 'discord', url: 'https://discord.gg/femboii', label: 'join the server' }, { type: 'tiktok', url: 'https://www.tiktok.com/', label: 'tiktok' }];
    c.badges = []; c.tracks = []; c.facts = []; c.games = []; c.favs = []; c.gallery = []; c.titles = [];
    return c;
  }
  window.TPL = { card: card, preview: preview, loadFonts: loadFonts, demoCfg: demoCfg, PATH: PATH,
    fonts: function (list) { loadFonts(list.map(function (t) { return (t.look || {}).nameFont; })); } };
})();
