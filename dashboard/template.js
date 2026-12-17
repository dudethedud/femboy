/* =====================================================================
   femboii.com profile template  (v2)
   buildPage(cfg, media, opts) -> a complete, self-contained profile page.

   >>> SITE OWNER: fill these in once your view counter is set up <<<
   ===================================================================== */
const SITE_SETTINGS = {
  siteUrl: 'https://femboii.com',
  counterApi: '',          // e.g. 'https://femboii-views.yourname.workers.dev'
  turnstileSiteKey: '',    // the Site Key from Cloudflare Turnstile
};

/* ---------------- options ---------------- */
const FONTS = {
  'Great Vibes':      { css:"'Great Vibes', cursive",        q:'Great+Vibes',              k:1.45 },
  'Dancing Script':   { css:"'Dancing Script', cursive",     q:'Dancing+Script:wght@700',  k:1.25 },
  'Pacifico':         { css:"'Pacifico', cursive",           q:'Pacifico',                 k:1.1  },
  'Caveat':           { css:"'Caveat', cursive",             q:'Caveat:wght@700',          k:1.35 },
  'Cinzel':           { css:"'Cinzel', serif",               q:'Cinzel:wght@700',          k:1.0  },
  'Playfair Display': { css:"'Playfair Display', serif",     q:'Playfair+Display:wght@700',k:1.0  },
  'UnifrakturCook':   { css:"'UnifrakturCook', serif",       q:'UnifrakturCook:wght@700',  k:1.15 },
  'Creepster':        { css:"'Creepster', cursive",          q:'Creepster',                k:1.2  },
  'Nosifer':          { css:"'Nosifer', cursive",            q:'Nosifer',                  k:0.8  },
  'Bebas Neue':       { css:"'Bebas Neue', sans-serif",      q:'Bebas+Neue',               k:1.3  },
  'Righteous':        { css:"'Righteous', cursive",          q:'Righteous',                k:1.0  },
  'Orbitron':         { css:"'Orbitron', sans-serif",        q:'Orbitron:wght@700',        k:0.85 },
  'Monoton':          { css:"'Monoton', cursive",            q:'Monoton',                  k:0.9  },
  'Press Start 2P':   { css:"'Press Start 2P', monospace",   q:'Press+Start+2P',           k:0.6  },
  'Space Mono':       { css:"'Space Mono', monospace",       q:'Space+Mono:wght@700',      k:0.9  },
  'Inter':            { css:"'Inter', sans-serif",           q:'Inter:wght@800',           k:0.95 },
};
const BODY_FONTS = {
  'Inter':     { css:"'Inter', sans-serif",       q:'Inter:wght@400;600' },
  'Poppins':   { css:"'Poppins', sans-serif",     q:'Poppins:wght@400;600' },
  'Nunito':    { css:"'Nunito', sans-serif",      q:'Nunito:wght@400;700' },
  'Quicksand': { css:"'Quicksand', sans-serif",   q:'Quicksand:wght@400;600' },
  'Comfortaa': { css:"'Comfortaa', cursive",      q:'Comfortaa:wght@400;700' },
  'Space Mono':{ css:"'Space Mono', monospace",   q:'Space+Mono:wght@400;700' },
};
const PRESETS = {
  'Death (teal)': { accent:'#3FE3E6', accent2:'#7A86A8', bg:'#0A0D16', text:'#E8E6E3', muted:'#7A86A8', card:'#0C0C0F', nameFont:'Great Vibes',    particles:'embers', fog:true,  nameEffect:'glow'     },
  'Blood':        { accent:'#C1121F', accent2:'#FF5A5F', bg:'#0B0B0D', text:'#E8E6E3', muted:'#6B6F76', card:'#0C0C0F', nameFont:'UnifrakturCook', particles:'ash',    fog:true,  nameEffect:'glow'     },
  'Soft pink':    { accent:'#FF8FC7', accent2:'#B79CFF', bg:'#140B12', text:'#FFF0F7', muted:'#B58AA3', card:'#1A0F18', nameFont:'Pacifico',       particles:'hearts', fog:false, nameEffect:'gradient' },
  'Lavender':     { accent:'#B79CFF', accent2:'#8FD3FF', bg:'#0E0B18', text:'#F1ECFF', muted:'#8C84A8', card:'#120E20', nameFont:'Dancing Script', particles:'stars',  fog:true,  nameEffect:'shimmer'  },
  'Toxic':        { accent:'#7CFF4F', accent2:'#E6FF3F', bg:'#070B07', text:'#E6F5E0', muted:'#6F8A68', card:'#0A0F0A', nameFont:'Creepster',      particles:'embers', fog:true,  nameEffect:'glitch'   },
  'Ice':          { accent:'#9AD8FF', accent2:'#FFFFFF', bg:'#0A0F16', text:'#EEF6FF', muted:'#7E93A8', card:'#0C121A', nameFont:'Cinzel',         particles:'snow',   fog:true,  nameEffect:'shimmer'  },
  'Retro':        { accent:'#FFD23F', accent2:'#FF5DA2', bg:'#0C0A06', text:'#FFF6DC', muted:'#A89A78', card:'#120F08', nameFont:'Press Start 2P', particles:'none',   fog:false, nameEffect:'glow'     },
  'Rainbow':      { accent:'#FF7AD9', accent2:'#7AF0FF', bg:'#0B0B12', text:'#FFFFFF', muted:'#9A9AB8', card:'#101018', nameFont:'Righteous',      particles:'stars',  fog:false, nameEffect:'rainbow'  },
  'Synthwave':    { accent:'#FF3CAC', accent2:'#2BD2FF', bg:'#0D0221', text:'#F5E9FF', muted:'#9D8AC7', card:'#14062E', nameFont:'Monoton',        particles:'stars',  fog:false, nameEffect:'gradient' },
};
const LINK_TYPES = {
  discord:   { label:'Discord',   icon:'<path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.3 18.3 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 0 13.6.3 18.1a19.9 19.9 0 0 0 6 3l1.3-2a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12 0l.5.4c-.6.4-1.3.7-2 1l1.3 2a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8.5 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm7 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/>' },
  tiktok:    { label:'TikTok',    icon:'<path d="M16 3c.4 2.3 1.9 3.9 4 4.2v3.2a7.6 7.6 0 0 1-4-1.2v6.3A5.6 5.6 0 1 1 10.4 10v3.3a2.4 2.4 0 1 0 2.4 2.4V3H16Z"/>' },
  youtube:   { label:'YouTube',   icon:'<path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1c.3-1.2.4-2.5.4-3.8s-.1-2.6-.4-3.8ZM10 15V9l5.2 3L10 15Z"/>' },
  instagram: { label:'Instagram', icon:'<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5-3.2a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"/>' },
  x:         { label:'X',         icon:'<path d="M3 3h5l4.2 5.8L17.4 3H21l-7 8 7.5 10h-5l-4.6-6.2L5.5 21H2l7.4-8.5L3 3Z"/>' },
  twitch:    { label:'Twitch',    icon:'<path d="M4 2 2.5 6v14h5v2.5h3L13 20h4l5-5V2H4Zm16 12-3 3h-4.5L10 19.5V17H6V4h14v10Zm-4-7h2v5h-2V7Zm-5 0h2v5h-2V7Z"/>' },
  roblox:    { label:'Roblox',    icon:'<path d="M6.2 1.5 22.5 6 18 22.5 1.5 18 6.2 1.5Zm4.3 8-1 3.8 3.9 1 1-3.8-3.9-1Z"/>' },
  spotify:   { label:'Spotify',   icon:'<path d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21Zm4.8 15.2a.7.7 0 0 1-1 .2c-2.6-1.6-6-2-9.9-1.1a.7.7 0 1 1-.3-1.4c4.3-1 8-.6 11 1.3.3.2.4.7.2 1Zm1.3-3a.9.9 0 0 1-1.2.3c-3-1.8-7.5-2.4-11-1.3a.9.9 0 1 1-.5-1.7c4-1.2 9-.6 12.4 1.5.4.3.5.8.3 1.2Zm.1-3.1C14.6 8.5 8.7 8.3 5.3 9.3a1 1 0 1 1-.6-2c3.9-1.2 10.4-1 14.5 1.5a1 1 0 0 1-1 1.8Z"/>' },
  steam:     { label:'Steam',     icon:'<path d="M12 1.5A10.5 10.5 0 0 0 1.6 10.6l5.6 2.3a3 3 0 0 1 1.9-.6l2.5-3.6v-.1a4 4 0 1 1 4 4h-.1l-3.6 2.6a3 3 0 0 1-6 .4L1.9 14A10.5 10.5 0 1 0 12 1.5Zm-4.4 15.6-1.3-.5a2.2 2.2 0 1 0 1.3-2.9l1.3.6a1.6 1.6 0 1 1-1.3 2.8Zm11-7.9a2.7 2.7 0 1 0-5.3 0 2.7 2.7 0 0 0 5.3 0Zm-4.6 0a1.9 1.9 0 1 1 3.8 0 1.9 1.9 0 0 1-3.8 0Z"/>' },
  github:    { label:'GitHub',    icon:'<path d="M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.8c-2.9.6-3.5-1.4-3.5-1.4-.5-1.2-1.2-1.5-1.2-1.5-1-.7 0-.6 0-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.1 3.1.9.1-.7.4-1.1.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.4.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.4.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5Z"/>' },
  kofi:      { label:'Ko-fi',     icon:'<path fill-rule="evenodd" d="M2.5 5h15v8a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6V5Zm15 1.5h1.25a3.75 3.75 0 0 1 0 7.5H17.3a7 7 0 0 0 .2-1.5v-.5h1.25a1.75 1.75 0 0 0 0-3.5H17.5v-2ZM10 9.1c-.9-1.1-2.9-.9-3.1.6-.3 1.5 1.4 2.8 3.1 4.1 1.7-1.3 3.4-2.6 3.1-4.1-.2-1.5-2.2-1.7-3.1-.6Z"/>' },
  link:      { label:'Link',      icon:'<path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0Zm-2.1 6.4a4.5 4.5 0 0 1-3.2-7.7l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a2.5 2.5 0 0 0 3.5 3.5l2.1-2.1a1 1 0 1 1 1.4 1.4l-2.1 2.1a4.5 4.5 0 0 1-3.1 1.4Zm7.1-6.5a1 1 0 0 1-.7-1.7l2.1-2.1a2.5 2.5 0 0 0-3.5-3.5l-2.1 2.1a1 1 0 1 1-1.4-1.4l2.1-2.1a4.5 4.5 0 0 1 6.4 6.4l-2.1 2.1a1 1 0 0 1-.8.2Z"/>' },
};
const CHOICES = {
  galleryStyle:['grid','albums'],
  cardPos:     ['center','top','bottom','left','right','top-left','top-right','bottom-left','bottom-right'],
  layout:      ['classic','horizontal','minimal'],
  textAlign:   ['center','left'],
  entrance:    ['rise','fade','zoom','none'],
  nameEffect:  ['none','glow','gradient','rainbow','shimmer','glitch','sparkle'],
  avatarShape: ['circle','rounded','square'],
  avatarRing:  ['spin','static','glow','rainbow','pulse','sparkle','none'],
  overlay:     ['none','scanlines','old-tv','grain'],
  particles:   ['none','embers','ash','snow','hearts','stars','rain'],
  cursor:      ['dot-ring','system','image'],
  trail:       ['none','sparkles','dots','hearts','stars','bubbles'],
  animBg:      ['none','aurora','gradient','lava','starfield','matrix','grid'],
  cardBorderStyle: ['subtle','none','gradient','neon','double','dashed','retro'],
  clickFx:     ['none','hearts','stars','sparkles','confetti','ripple'],
  badgeShape:  ['rounded','circle','square'],
  linkStyle:   ['buttons','icons'],
  player:      ['full','compact','hidden'],
  viewsPos:    ['card','corner','page'],
  enterStyle:  ['black','blur'],
  glass:       ['classic','liquid'],
  scrollStyle: ['pages','flow'],
};
const DEFAULTS = {
  preset:'Death (teal)', slug:'', displayName:'', username:'', pronouns:'', location:'', footer:'',
  nameSize:40, bodyFont:'Inter', textAlign:'center',
  cardPos:'center', layout:'classic', cardWidth:420, cardRadius:22, cardOpacity:0.38, cardBlur:14, cardBorder:true, glow:0.6, tilt:true, entrance:'rise',
  avatarSize:104, avatarShape:'circle', avatarRing:'spin', avatarFloat:false,
  bgBrightness:0.6, bgBlur:0, overlay:'none', particleAmount:1,
  cursor:'dot-ring', trail:'none',
  badgeShape:'rounded', badges:[], bio:[], typewriter:true, titles:[],
  links:[], linkStyle:'buttons',
  tracks:[], useVideoSound:false, player:'full', volume:0.4,
  discordId:'', presence:false, discordAvatar:false, fadeIn:0, crossfade:0,
  showViews:true, viewsPos:'card', glass:'classic', scrollStyle:'pages',
  enterOn:true, enterText:'click to enter', enterSub:'', enterStyle:'black',
  aboutOn:false, aboutTitle:'about me', aboutText:'', facts:[], gallery:[], galleryStyle:'grid', gallerySpeed:4, gamesTitle:'favourite games', games:[], showStaff:false, staffTitle:'staff',
  embedDesc:'', animBg:'none', cardBorderStyle:'subtle', clickFx:'none',
  favsTitle:'favourites', favs:[], customTitle:'', customText:'',
};

/* ---------------- safety helpers ---------------- */
function esc(s) { return String(s ?? '').replace(/[&<>"'`]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c])); }
function safeUrl(u) {
  u = String(u ?? '').trim(); if (!u) return null;
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try { const x = new URL(u); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : null; } catch { return null; }
}
function safeColor(c, f) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : f; }
function rgbOf(h) { const n = parseInt(h.slice(1), 16); return `${(n>>16)&255}, ${(n>>8)&255}, ${n&255}`; }
function jsData(v) { return JSON.stringify(v).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/\u2028|\u2029/g,''); }
function safeSlug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32); }
function txt(s, n) { return String(s ?? '').slice(0, n); }
function num(v, lo, hi, d) { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; }
function pick(v, key) { return CHOICES[key].includes(v) ? v : DEFAULTS[key]; }
function safeMediaPath(p) { p = String(p || ''); return /^(blob:|data:image\/|[a-z0-9_\-/.]+$)/i.test(p) && !p.includes('..') && !p.startsWith('//') ? p : ''; }

/* ---------------- the page ---------------- */
function buildPage(cfgIn, mediaIn = {}, opts = {}) {
  const cfg = Object.assign({}, DEFAULTS, cfgIn || {});
  const P = PRESETS[cfg.preset] || PRESETS['Death (teal)'];
  const m = {};
  for (const k of ['avatar','background','cursor','poster']) m[k] = safeMediaPath(mediaIn[k]);
  m.bgType = mediaIn.bgType === 'video' ? 'video' : 'image';
  m.badges = (mediaIn.badges || []).map(safeMediaPath);
  m.tracks = (mediaIn.tracks || []).map(safeMediaPath);
  m.gallery = (mediaIn.gallery || []).map(safeMediaPath);
  m.games = (mediaIn.games || []).map(safeMediaPath);
  m.favs = (mediaIn.favs || []).map(safeMediaPath);

  const accent = safeColor(cfg.accent, P.accent), accent2 = safeColor(cfg.accent2, P.accent2);
  const bg = safeColor(cfg.bg, P.bg), text = safeColor(cfg.text, P.text), muted = safeColor(cfg.muted, P.muted), card = safeColor(cfg.card, P.card);
  const NF = FONTS[cfg.nameFont] ? cfg.nameFont : P.nameFont, F = FONTS[NF];
  const BF = BODY_FONTS[cfg.bodyFont] || BODY_FONTS.Inter;
  const rgb = rgbOf(accent), rgb2 = rgbOf(accent2), crgb = rgbOf(card);

  const nameEffect = pick(cfg.nameEffect || P.nameEffect, 'nameEffect');
  const particles = pick(cfg.particles || P.particles, 'particles');
  const fog = typeof cfg.fog === 'boolean' ? cfg.fog : P.fog;
  const cardPos = pick(cfg.cardPos, 'cardPos'), layout = pick(cfg.layout, 'layout'), align = layout === 'horizontal' ? 'left' : pick(cfg.textAlign, 'textAlign');
  const entrance = pick(cfg.entrance, 'entrance'), avShape = pick(cfg.avatarShape, 'avatarShape');
  let avRing = pick(cfg.avatarRing, 'avatarRing'); if (avShape !== 'circle' && avRing === 'spin') avRing = 'static';
  const overlay = pick(cfg.overlay, 'overlay'), cursor = pick(cfg.cursor, 'cursor'), trail = pick(cfg.trail, 'trail');
  const badgeShape = pick(cfg.badgeShape, 'badgeShape'), linkStyle = pick(cfg.linkStyle, 'linkStyle');
  const player = pick(cfg.player, 'player'), viewsPos = pick(cfg.viewsPos, 'viewsPos'), enterStyle = pick(cfg.enterStyle, 'enterStyle');
  const animBg = m.background ? 'none' : pick(cfg.animBg, 'animBg'), clickFx = pick(cfg.clickFx, 'clickFx');
  const borderStyle = layout === 'minimal' ? 'none' : (cfg.cardBorder === false && (cfg.cardBorderStyle || 'subtle') === 'subtle') ? 'none' : pick(cfg.cardBorderStyle, 'cardBorderStyle');
  const glass = pick(cfg.glass, 'glass'), scrollStyle = pick(cfg.scrollStyle, 'scrollStyle'), LG = glass === 'liquid' ? ' lg' : '';

  const nameSize = num(cfg.nameSize, 18, 80, 40) * F.k;
  const cardWidth = num(cfg.cardWidth, 300, 640, 420), radius = num(cfg.cardRadius, 0, 40, 22);
  const cardOp = num(cfg.cardOpacity, 0, 1, 0.38), cardBlur = num(cfg.cardBlur, 0, 30, 14), glow = num(cfg.glow, 0, 1, 0.6);
  const avSize = num(cfg.avatarSize, 60, 180, 104), bgBright = num(cfg.bgBrightness, 0.15, 1, 0.6), bgBlur = num(cfg.bgBlur, 0, 20, 0);
  const pAmount = num(cfg.particleAmount, 0, 3, 1), volume = num(cfg.volume, 0, 1, 0.4);

  const displayName = txt(cfg.displayName || 'your name', 40), username = txt(cfg.username, 32), pronouns = txt(cfg.pronouns, 24), location = txt(cfg.location, 40);
  const slug = safeSlug(cfg.slug);

  // badges
  const badges = (cfg.badges || []).slice(0, 10).map((b, i) => {
    const img = m.badges[i]; if (!img && !(b && b.text)) return '';
    const inner = img ? `<img src="${esc(img)}" alt="">` : esc(txt(b.text, 3));
    return `<div class="badge${img ? ' img' : ''}">${inner}${b && b.tip ? `<span class="tip">${esc(txt(b.tip, 40))}</span>` : ''}</div>`;
  }).filter(Boolean).join('');

  // links
  const links = (cfg.links || []).slice(0, 10).map(l => {
    const href = safeUrl(l && l.url); if (!href) return '';
    const T = LINK_TYPES[l.type] || LINK_TYPES.link, label = esc(txt(l.label || T.label, 40));
    return linkStyle === 'icons'
      ? `<a class="ilink" href="${esc(href)}" target="_blank" rel="noopener noreferrer" title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24">${T.icon}</svg></a>`
      : `<a class="link" href="${esc(href)}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24">${T.icon}</svg><span class="label">${label}</span><span class="arrow">→</span></a>`;
  }).filter(Boolean).join('');

  // music
  const tracks = (cfg.tracks || []).slice(0, 5).map((t, i) => ({ name: txt((t && t.name) || ('track ' + (i + 1)), 50), src: m.tracks[i] })).filter(t => t.src);
  const hasVideo = !!m.background && m.bgType === 'video';
  const videoSound = hasVideo && cfg.useVideoSound && !tracks.length;
  const hasMusic = tracks.length > 0 || videoSound;
  const firstTrackName = tracks.length ? tracks[0].name : txt(cfg.videoTrackName || 'now playing', 50);

  // about section
  const paras = String(cfg.aboutText || '').slice(0, 3000).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
    .map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const facts = (cfg.facts || []).slice(0, 12).filter(f => f && (f.k || f.v))
    .map(f => `<div class="fact"><span class="fk">${esc(txt(f.k, 30))}</span><span class="fv">${esc(txt(f.v, 60))}</span></div>`).join('');
  // gallery: a grid, or albums by category; both open the story viewer (photos + gifs, swipe, auto-advance)
  const galleryStyle = pick(cfg.galleryStyle, 'galleryStyle');
  const galItems = (cfg.gallery || []).slice(0, galleryStyle === 'albums' ? 40 : 9).map((g, i) => m.gallery[i] ? { s: m.gallery[i], c: txt(g && g.caption, 60), cr: txt(g && g.credit, 90), cat: txt(g && g.cat, 24).trim() } : null).filter(Boolean);
  const albums = [];
  if (galleryStyle === 'albums') galItems.forEach(it => { const t = it.cat || 'photos'; let a = albums.find(x => x.t.toLowerCase() === t.toLowerCase()); if (!a) { a = { t, p: [] }; albums.push(a); } a.p.push({ s: it.s, c: it.c, cr: it.cr }); });
  else if (galItems.length) albums.push({ t: txt(cfg.galleryTitle || 'gallery', 40), p: galItems.map(it => ({ s: it.s, c: it.c, cr: it.cr })) });
  const gallery = galleryStyle === 'albums'
    ? albums.slice(0, 12).map((a, i) => `<button type="button" class="album" data-a="${i}"><span class="ab-stack">${a.p.slice(0, 3).reverse().map(x => `<img src="${esc(x.s)}" alt="" loading="lazy">`).join('')}</span><span class="ab-meta"><b>${esc(a.t)}</b><small>${a.p.length} ${a.p.length === 1 ? 'photo' : 'photos'}</small></span></button>`).join('')
    : galItems.map((it, i) => `<figure data-i="${i}"><img src="${esc(it.s)}" alt="" loading="lazy">${it.c ? `<figcaption>${esc(it.c)}</figcaption>` : ''}</figure>`).join('');
  const games = (cfg.games || []).slice(0, 8).map((g, i) => {
    const name = txt(g && g.name, 40); if (!name && !m.games[i]) return '';
    return `<div class="game">${m.games[i] ? `<img src="${esc(m.games[i])}" alt="" loading="lazy">` : `<span class="gl">${esc((name.trim()[0] || '?').toUpperCase())}</span>`}<span class="gn">${esc(name)}</span></div>`;
  }).filter(Boolean).join('');
  // favourites: picture cards grouped by their category
  const favGroups = [];
  (cfg.favs || []).slice(0, 12).forEach((f, i) => {
    const name = txt(f && f.name, 40), cat = txt(f && f.cat, 30).trim(); if (!name && !m.favs[i]) return;
    let g = favGroups.find(x => x.cat.toLowerCase() === cat.toLowerCase()); if (!g) favGroups.push(g = { cat, items: [] });
    g.items.push(`<div class="fav">${m.favs[i] ? `<img src="${esc(m.favs[i])}" alt="" loading="lazy">` : `<span class="gl">${esc((name.trim()[0] || '?').toUpperCase())}</span>`}<span class="gn">${esc(name)}</span></div>`);
  });
  const favs = favGroups.map(g => `${g.cat ? `<h3 class="sub">${esc(g.cat)}</h3>` : ''}<div class="favs">${g.items.join('')}</div>`).join('');
  const customParas = String(cfg.customText || '').slice(0, 3000).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
    .map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const custom = (customParas || cfg.customTitle) ? `<h2>${esc(txt(cfg.customTitle || 'more', 40))}</h2>${customParas}` : '';
  const staff = cfg.showStaff ? (opts.staff || []).slice(0, 30).map(p => {
    const sl = safeSlug(p && p.slug); if (!sl) return '';
    const av = safeMediaPath(p.avatar), nm = txt(p.name || sl, 40), un = txt(p.username, 32);
    return `<a class="mate" data-s="${sl}" href="/${sl}">${av ? `<img src="${esc(av)}" alt="" loading="lazy">` : `<span class="ml">${esc((nm.trim()[0] || '?').toUpperCase())}</span>`}<span class="mn">${esc(nm)}</span>${un ? `<span class="mu">${esc(un)}</span>` : ''}</a>`;
  }).filter(Boolean).join('') : '';
  const hasMore = cfg.aboutOn && (paras || facts || games || gallery || staff || favs || custom);

  const views = !!cfg.showViews;
  const viewsHtml = views ? `<div class="views v-${viewsPos}" id="vw"${opts.preview ? '' : ' style="display:none"'}><svg viewBox="0 0 24 24"><path d="M12 5C6.5 5 2.4 9.4 1.2 12c1.2 2.6 5.3 7 10.8 7s9.6-4.4 10.8-7C21.6 9.4 17.5 5 12 5Zm0 11.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Zm0-2.3a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z"/></svg><span id="vc">${opts.preview ? '1,234' : '—'}</span></div>` : '';

  const presence = !!(cfg.presence && /^\d{15,21}$/.test(String(cfg.discordId || '')));
  const ogPath = safeMediaPath(opts.ogImage), ogImage = ogPath && slug ? `${SITE_SETTINGS.siteUrl.replace(/\/$/, '')}/profiles/${slug}/${ogPath}` : '';
  const base = slug && opts.base ? `<base href="/profiles/${slug}/">` : '';
  const embedDesc = txt(cfg.embedDesc || (cfg.bio || [])[0] || '', 140);
  const titles = (cfg.titles || []).map(s => txt(s, 40)).filter(Boolean).slice(0, 6);
  const bio = (cfg.bio || []).map(s => txt(s, 100)).filter(Boolean).slice(0, 8);

  const posMap = { 'center':['center','center'], 'top':['center','flex-start'], 'bottom':['center','flex-end'], 'left':['flex-start','center'], 'right':['flex-end','center'],
    'top-left':['flex-start','flex-start'], 'top-right':['flex-end','flex-start'], 'bottom-left':['flex-start','flex-end'], 'bottom-right':['flex-end','flex-end'] };
  const [jx, jy] = posMap[cardPos];
  const avRadius = { circle:'50%', rounded:'24%', square:'8%' }[avShape];
  const bRadius = { rounded:'9px', circle:'50%', square:'3px' }[badgeShape];

  const runtime = {
    bio, titles, particles, pAmount, fog, cursor, trail, animBg, clickFx, tilt: !!cfg.tilt, typewriter: cfg.typewriter !== false, rgb, rgb2, nameEffect,
    tracks: tracks.map(t => ({ n: t.name, s: t.src })), videoSound, volume, fadeIn: num(cfg.fadeIn, 0, 10, 0), crossfade: num(cfg.crossfade, 0, 12, 0), enterOn: cfg.enterOn !== false,
    presence, discordId: presence ? String(cfg.discordId) : '', discordAvatar: presence && !!cfg.discordAvatar, slug, preview: !!opts.preview, skipEnter: !!(opts.preview && opts.autostart),
    counterApi: SITE_SETTINGS.counterApi, siteKey: SITE_SETTINGS.turnstileSiteKey, showViews: !!cfg.showViews, aura: !!opts.owner,
    albums: albums.slice(0, 12), galSpeed: num(cfg.gallerySpeed, 2, 12, 4),
  };

  // every page reps the Soft Hearts server tag (real tag + badge filled in at runtime from the worker's /server-tag)
  const OWNER_PILL = opts.owner ? '<span class="opill" title="owner of soft hearts">\u265b owner</span>' : '';
  const SERVER_TAG = '<a class="stag" id="stag" href="https://discord.gg/femboii" target="_blank" rel="noopener" title="Soft Hearts \u00b7 join the server"><img id="stagB" src="/icon-192.png" alt=""><b id="stagT">soft hearts</b></a>';
  const fontsQ = `family=${F.q}` + (BF.q !== F.q ? `&family=${BF.q}` : '');
  const nameAttr = nameEffect === 'glitch' ? ` data-text="${esc(displayName)}"` : '';
  const headerBlock = `<div class="avatar-wrap ring-${avRing}${cfg.avatarFloat ? ' float' : ''}"><div class="avatar-inner">${m.avatar ? `<img src="${esc(m.avatar)}" alt="">` : `<span class="avatar-letter">${esc((displayName.trim()[0] || '?').toUpperCase())}</span>`}</div>${presence ? '<span class="status" id="st"></span>' : ''}</div>
        <div class="who"><div class="name fx-${nameEffect}"${nameAttr}>${esc(displayName)}</div>
        <div class="tag">${[username ? `<span>${esc(username)}</span>` : '', SERVER_TAG + OWNER_PILL, pronouns ? `<span class="m">${esc(pronouns)}</span>` : '', location ? `<span class="m">📍 ${esc(location)}</span>` : ''].filter(Boolean).join('<span class="m dot">•</span>').replace('<span class="m dot">•</span>' + SERVER_TAG, SERVER_TAG)}</div>
        ${presence ? '<div class="cst" id="cst" hidden></div>' : ''}</div>`;

  const SCRIPT_END = '</' + 'script>';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${base}
<title>${esc(displayName)}</title>
<meta property="og:title" content="${esc(displayName)}${username ? ' — ' + esc(username) : ''}">
<meta property="og:description" content="${esc(embedDesc)}">
<meta name="theme-color" content="${accent}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="femboii.com">
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">\n<meta name="twitter:card" content="summary_large_image">` : ''}
${slug ? `<meta property="og:url" content="${esc(SITE_SETTINGS.siteUrl.replace(/\/$/, '') + '/' + slug)}">\n<link rel="canonical" href="${esc(SITE_SETTINGS.siteUrl.replace(/\/$/, '') + '/' + slug)}">` : ''}
${m.avatar ? `<link rel="icon" href="${esc(m.avatar)}">` : '<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">'}
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fontsQ}&display=swap" rel="stylesheet">
<style>
:root{--a:${accent};--a2:${accent2};--rgb:${rgb};--rgb2:${rgb2};--bg:${bg};--text:${text};--muted:${muted};--crgb:${crgb};--glow:${glow};--r:${radius}px;--w:${cardWidth}px;--av:${avSize}px}
*{margin:0;padding:0;box-sizing:border-box}
html{background:var(--bg)} body{color:var(--text);font-family:${BF.css};min-height:100vh;overflow-x:hidden;background:var(--bg)}
body.locked{overflow:hidden}
body.cur-dot-ring,body.cur-dot-ring *{cursor:none!important}
${cursor === 'image' && m.cursor ? `body,body *{cursor:url("${esc(m.cursor)}") 4 4,auto!important}` : ''}
#bgf{position:fixed;inset:0;z-index:0;background:radial-gradient(ellipse at 50% 110%,rgba(var(--rgb),.16),transparent 60%),var(--bg)}
#bgv,#bgi{position:fixed;inset:${bgBlur ? -bgBlur * 2 : 0}px;width:calc(100% + ${bgBlur * 4}px);height:calc(100% + ${bgBlur * 4}px);object-fit:cover;z-index:0;filter:brightness(${bgBright})${bgBlur ? ` blur(${bgBlur}px)` : ''};background-size:cover;background-position:center}
#vig{position:fixed;inset:0;z-index:1;pointer-events:none;background:radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.85) 100%)}
.fog{position:fixed;inset:-50%;z-index:2;pointer-events:none;animation:drift 60s linear infinite;background:radial-gradient(ellipse 30% 12% at 20% 60%,rgba(220,220,230,.07),transparent 70%),radial-gradient(ellipse 35% 14% at 70% 40%,rgba(220,220,230,.06),transparent 70%),radial-gradient(ellipse 25% 10% at 45% 80%,rgba(220,220,230,.05),transparent 70%)}
.fog.two{animation-duration:90s;animation-direction:reverse}
@keyframes drift{from{transform:translateX(-10%)}to{transform:translateX(10%)}}
#fx,#tr{position:fixed;inset:0;z-index:3;pointer-events:none} #tr{z-index:99}
.abg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.ab-aurora i{position:absolute;width:70vmax;height:70vmax;border-radius:50%;filter:blur(70px);opacity:.55;mix-blend-mode:screen;animation:aur 22s ease-in-out infinite alternate}
.ab-aurora i:nth-child(1){background:var(--a);left:-20vmax;top:-25vmax}.ab-aurora i:nth-child(2){background:var(--a2);right:-25vmax;top:10vmax;animation-duration:28s;animation-delay:-8s}
.ab-aurora i:nth-child(3){background:rgba(var(--rgb),.7);left:20vmax;bottom:-35vmax;animation-duration:34s;animation-delay:-15s}
@keyframes aur{0%{transform:translate(0,0) scale(1)}50%{transform:translate(12vmax,8vmax) scale(1.2)}100%{transform:translate(-8vmax,14vmax) scale(.9)}}
.ab-gradient{background:linear-gradient(125deg,var(--bg) 10%,rgba(var(--rgb),.45),var(--bg) 45%,rgba(var(--rgb2),.4),var(--bg) 85%);background-size:400% 400%;animation:agr 18s ease infinite}
@keyframes agr{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.ab-lava{filter:blur(28px) contrast(1.4)}.ab-lava i{position:absolute;border-radius:50%;opacity:.75;animation:lava 20s ease-in-out infinite alternate}
.ab-lava i:nth-child(odd){background:var(--a)}.ab-lava i:nth-child(even){background:var(--a2)}
.ab-lava i:nth-child(1){width:34vmin;height:34vmin;left:8%;top:60%}.ab-lava i:nth-child(2){width:26vmin;height:26vmin;left:60%;top:70%;animation-duration:26s}
.ab-lava i:nth-child(3){width:40vmin;height:40vmin;left:35%;top:10%;animation-duration:30s;animation-delay:-10s}.ab-lava i:nth-child(4){width:22vmin;height:22vmin;left:78%;top:20%;animation-duration:24s;animation-delay:-5s}
.ab-lava i:nth-child(5){width:30vmin;height:30vmin;left:15%;top:15%;animation-duration:34s;animation-delay:-18s}
@keyframes lava{0%{transform:translate(0,0) scale(1)}33%{transform:translate(8vw,-22vh) scale(1.15)}66%{transform:translate(-6vw,-8vh) scale(.85)}100%{transform:translate(4vw,-30vh) scale(1.1)}}
.ab-grid{background:linear-gradient(to bottom,var(--bg) 0%,rgba(var(--rgb),.18) 48%,var(--bg) 50%);perspective:300px}
.ab-grid::before{content:"";position:absolute;left:50%;top:22%;width:34vmin;height:34vmin;transform:translateX(-50%);border-radius:50%;background:linear-gradient(var(--a2),var(--a));box-shadow:0 0 60px rgba(var(--rgb),.6);-webkit-mask:repeating-linear-gradient(to bottom,#000 0 62%,transparent 62% 70%);mask:repeating-linear-gradient(to bottom,#000 0 62%,transparent 62% 70%)}
.ab-grid i{position:absolute;left:-50%;right:-50%;top:50%;height:100%;transform:rotateX(75deg);transform-origin:top;background-image:linear-gradient(rgba(var(--rgb),.7) 2px,transparent 2px),linear-gradient(90deg,rgba(var(--rgb),.7) 2px,transparent 2px);background-size:60px 60px;animation:grid 1.6s linear infinite;-webkit-mask:linear-gradient(transparent,#000 30%);mask:linear-gradient(transparent,#000 30%)}
@keyframes grid{to{background-position:0 60px}}
@media (prefers-reduced-motion:reduce){.abg,.abg i{animation:none!important}}
.ov{position:fixed;inset:0;z-index:4;pointer-events:none}
.ov.scan,.ov.tv{background:repeating-linear-gradient(0deg,rgba(0,0,0,.25) 0 1px,transparent 1px 3px)}
.ov.tv{animation:flick 3s infinite steps(1)}
.ov.noise{inset:-8%;opacity:.13;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");animation:grain .5s steps(4) infinite}
@keyframes grain{0%{transform:translate(0,0)}25%{transform:translate(-3%,2%)}50%{transform:translate(2%,-3%)}75%{transform:translate(-2%,-1%)}}
@keyframes flick{0%,100%{opacity:1}48%{opacity:.85}50%{opacity:.6}52%{opacity:.9}}
#enter{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;transition:opacity 1.2s,visibility 1.2s;user-select:none;cursor:pointer;${enterStyle === 'blur' ? 'background:rgba(0,0,0,.35);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)' : 'background:#000'}}
#enter.hidden{opacity:0;visibility:hidden}
#et{font-family:${F.css};font-size:clamp(18px,3vw,28px);letter-spacing:.15em;animation:breathe 3s ease-in-out infinite;text-align:center;padding:0 20px}
#es{font-size:11px;letter-spacing:.3em;color:var(--muted);text-transform:uppercase}
@keyframes breathe{0%,100%{opacity:.35}50%{opacity:1;text-shadow:0 0 18px rgba(var(--rgb),.7)}}
.hero{position:relative;z-index:10;min-height:100vh;min-height:100svh;display:flex;justify-content:${jx};align-items:${jy};padding:clamp(16px,5vw,64px);perspective:1000px}
.card{position:relative;width:100%;max-width:var(--w);padding:36px 28px 24px;border-radius:var(--r);text-align:${align};
 background:${layout === 'minimal' ? 'transparent' : `rgba(var(--crgb),${cardOp})`};${layout !== 'minimal' && cardBlur ? `backdrop-filter:blur(${cardBlur}px);-webkit-backdrop-filter:blur(${cardBlur}px);` : ''}
 border:${{ subtle:'1px solid rgba(var(--rgb),.25)', none:'1px solid transparent', gradient:'1px solid transparent', neon:'2px solid var(--a)', double:'4px double rgba(var(--rgb),.7)', dashed:'2px dashed rgba(var(--rgb),.6)', retro:'3px solid var(--a)' }[borderStyle]};
 box-shadow:${layout === 'minimal' ? 'none' : '0 0 calc(50px * var(--glow)) rgba(var(--rgb),calc(.3 * var(--glow))),inset 0 0 30px rgba(0,0,0,.35)'};
 ${entrance === 'none' ? '' : 'opacity:0;'}transform:${entrance === 'rise' ? 'translateY(24px)' : entrance === 'zoom' ? 'scale(.92)' : 'none'}}
.card.show{opacity:1;transform:none;transition:opacity 1.3s,transform 1.3s}
.avatar-wrap{position:relative;width:var(--av);height:var(--av);margin:${align === 'center' && layout !== 'horizontal' ? '0 auto 16px' : '0 0 16px'};border-radius:${avRadius};padding:3px;flex-shrink:0}
.ring-spin,.ring-static{background:conic-gradient(var(--a),transparent 40%,var(--a2) 70%,transparent)} .ring-spin{animation:spin 8s linear infinite}
.ring-static{background:linear-gradient(135deg,var(--a),var(--a2))} .ring-none{padding:0}
.ring-glow,.ring-pulse,.ring-sparkle{background:linear-gradient(135deg,var(--a),var(--a2))}
.ring-glow{box-shadow:0 0 18px rgba(var(--rgb),.75),0 0 46px rgba(var(--rgb),.35);animation:avglow 3s ease-in-out infinite}
@keyframes avglow{50%{box-shadow:0 0 26px rgba(var(--rgb),.95),0 0 70px rgba(var(--rgb),.5)}}
.ring-rainbow{padding:4px;background:linear-gradient(90deg,#ff4d6d,#ffb84d,#fff35c,#4dff91,#4dd2ff,#9b6bff,#ff4dd8,#ff4d6d);background-size:300% 100%;animation:avrb 4s linear infinite;box-shadow:0 0 22px rgba(255,255,255,.18)}
@keyframes avrb{to{background-position:300% 0}}
.ring-pulse::before{content:"";position:absolute;inset:0;border-radius:inherit;border:2px solid var(--a);animation:avpulse 2.2s ease-out infinite;pointer-events:none}
@keyframes avpulse{from{transform:scale(1);opacity:.9}to{transform:scale(1.35);opacity:0}}
.ring-sparkle::after{content:"";position:absolute;inset:-14%;border-radius:50%;pointer-events:none;animation:spin 9s linear infinite;
 background:radial-gradient(circle at 50% 3%,#fff 0 2px,transparent 3px),radial-gradient(circle at 93% 40%,var(--a2) 0 2px,transparent 3px),radial-gradient(circle at 70% 94%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 8% 70%,var(--a) 0 2px,transparent 3px),radial-gradient(circle at 20% 12%,#fff 0 1px,transparent 2px);filter:drop-shadow(0 0 4px #fff)}
.ring-sparkle{box-shadow:0 0 14px rgba(var(--rgb),.5)}
@media (prefers-reduced-motion:reduce){.ring-glow,.ring-rainbow,.ring-pulse::before,.ring-sparkle::after{animation:none}}
.avatar-inner{width:100%;height:100%;border-radius:${avRadius};overflow:hidden;background:#111;display:flex;align-items:center;justify-content:center}
.ring-spin .avatar-inner{animation:spin 8s linear infinite reverse}
.avatar-inner img{width:100%;height:100%;object-fit:cover}
.avatar-letter{font-family:${F.css};font-size:calc(var(--av)*.42);color:var(--a)}
.float{animation:float 4s ease-in-out infinite}.ring-spin.float{animation:spin 8s linear infinite}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes spin{to{transform:rotate(360deg)}}
.status{position:absolute;right:${avShape === 'circle' ? '8%' : '-2px'};bottom:${avShape === 'circle' ? '8%' : '-2px'};width:calc(var(--av)*.2);height:calc(var(--av)*.2);border-radius:50%;border:3px solid var(--bg);background:#747F8D}
.hdr{${layout === 'horizontal' ? 'display:flex;align-items:center;gap:18px;text-align:left' : ''}}
.hdr .avatar-wrap{${layout === 'horizontal' ? 'margin:0' : ''}}
.name{position:relative;font-family:${F.css};font-size:${nameSize.toFixed(0)}px;line-height:1.15;color:var(--text);word-break:break-word}
.fx-glow{text-shadow:0 0 8px rgba(255,255,255,.35),0 0 22px rgba(var(--rgb),.8)}
.fx-gradient,.fx-rainbow,.fx-shimmer{-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}
.fx-gradient{background-image:linear-gradient(90deg,var(--a),var(--a2));filter:drop-shadow(0 0 10px rgba(var(--rgb),.45))}
.fx-rainbow{background-image:linear-gradient(90deg,#ff6b6b,#ffd93d,#6bff95,#6bd5ff,#b76bff,#ff6bd5,#ff6b6b);background-size:200% 100%;animation:slide 4s linear infinite}
.fx-shimmer{background-image:linear-gradient(110deg,var(--text) 35%,var(--a2) 50%,var(--text) 65%);background-size:250% 100%;animation:slide 3s linear infinite}
@keyframes slide{to{background-position:-200% 0}}
.fx-glitch{text-shadow:0 0 14px rgba(var(--rgb),.5)}
.fx-glitch::before,.fx-glitch::after{content:attr(data-text);position:absolute;inset:0;overflow:hidden}
.fx-glitch::before{color:var(--a);transform:translate(2px,0);clip-path:inset(0 0 60% 0);animation:g1 2.5s infinite steps(2)}
.fx-glitch::after{color:var(--a2);transform:translate(-2px,0);clip-path:inset(55% 0 0 0);animation:g2 3s infinite steps(2)}
@keyframes g1{0%,90%{transform:translate(0,0);opacity:0}92%{transform:translate(3px,-1px);opacity:1}96%{transform:translate(-3px,1px);opacity:1}100%{opacity:0}}
@keyframes g2{0%,85%{transform:translate(0,0);opacity:0}88%{transform:translate(-3px,1px);opacity:1}93%{transform:translate(2px,0);opacity:1}100%{opacity:0}}
.fx-sparkle{text-shadow:0 0 12px rgba(var(--rgb),.7)}
.spk{position:absolute;width:10px;height:10px;pointer-events:none;background:radial-gradient(circle,#fff 0 20%,rgba(var(--rgb),.9) 30%,transparent 70%);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:spk 1.4s ease-in-out forwards}
@keyframes spk{0%{transform:scale(0) rotate(0)}50%{transform:scale(1) rotate(90deg)}100%{transform:scale(0) rotate(180deg)}}
.tag{margin-top:6px;font-size:14px;display:flex;gap:6px;flex-wrap:wrap;justify-content:${align === 'center' && layout !== 'horizontal' ? 'center' : 'flex-start'}}
.tag .m{color:var(--muted)}
.tag{align-items:center}.stag{display:inline-flex;align-items:center;gap:5px;padding:2px 8px 2px 4px;border-radius:7px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:var(--text);text-decoration:none;font-size:12px;line-height:18px;transition:background .2s,transform .2s;cursor:pointer}.stag:hover{background:rgba(var(--rgb),.22);transform:translateY(-1px)}.xtag{background:linear-gradient(135deg,rgba(255,215,120,.22),rgba(255,140,200,.18));border-color:rgba(255,215,120,.5);box-shadow:0 0 12px rgba(255,200,120,.25)}.stag+.stag{margin-left:2px}.stag img{width:16px;height:16px;border-radius:4px;object-fit:cover}.stag b{font-weight:700;letter-spacing:.02em}
.cst{margin-top:8px;font-size:13px;color:var(--muted);display:flex;gap:6px;align-items:center;justify-content:${align === 'center' && layout !== 'horizontal' ? 'center' : 'flex-start'}}.cst[hidden],.act[hidden]{display:none}.cst img{width:18px;height:18px}
.act{display:flex;gap:12px;align-items:center;text-align:left;margin:0 0 12px;padding:10px 12px;border-radius:calc(var(--r)*.55);background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.06);animation:actin .5s ease}
@keyframes actin{from{opacity:0;transform:translateY(6px)}}
.act .ai{position:relative;width:58px;height:58px;flex-shrink:0;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;color:var(--a)}
.act .ai img{width:100%;height:100%;object-fit:cover}
.act .ab{flex:1;min-width:0}.act .al{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--a);margin-bottom:2px}
.act .at{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act .as{font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.act .pb{margin-top:7px;height:3px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}.act .pf{height:100%;width:0;background:var(--a)}
.act .pt{display:flex;justify-content:space-between;font-size:10px;color:var(--muted);margin-top:3px;font-variant-numeric:tabular-nums}
.badges{display:flex;flex-wrap:wrap;justify-content:${align === 'center' ? 'center' : 'flex-start'};gap:7px;margin:16px 0 4px}
.badge{position:relative;min-width:32px;height:32px;padding:0 6px;border-radius:${bRadius};display:flex;align-items:center;justify-content:center;${F.k >= 1.2 ? `font-family:${BF.css};font-size:13px;font-weight:600;letter-spacing:.06em` : `font-family:${F.css};font-size:17px`};color:var(--a);background:rgba(0,0,0,.45);border:1px solid rgba(var(--rgb),.35);transition:transform .2s,box-shadow .2s,color .2s}
.badge.img{padding:4px}.badge img{width:22px;height:22px;object-fit:contain}
.badge:hover{transform:translateY(-3px);color:var(--text);box-shadow:0 0 14px rgba(var(--rgb),.6)}
.tip{position:absolute;bottom:125%;left:50%;transform:translateX(-50%);font:11px ${BF.css};white-space:nowrap;background:rgba(0,0,0,.88);color:var(--text);padding:4px 8px;border-radius:6px;border:1px solid rgba(var(--rgb),.4);opacity:0;pointer-events:none;transition:opacity .2s;z-index:5}
.badge:hover .tip{opacity:1}
.bio{min-height:22px;margin:14px 0 18px;font-size:14px;opacity:.88;line-height:1.5}
.bio .static{display:block}
.caret{display:inline-block;width:1px;height:15px;background:var(--a);margin-left:2px;vertical-align:-2px;animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.links{display:flex;flex-direction:column;gap:10px}
.link{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:calc(var(--r)*.55);background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.06);color:var(--text);text-decoration:none;font-size:14px;transition:border-color .25s,box-shadow .25s,transform .25s}
.link svg,.ilink svg{width:20px;height:20px;fill:var(--muted);flex-shrink:0;transition:fill .25s}
.link .label{flex:1;text-align:left}.link .arrow{color:var(--muted);transition:transform .25s,color .25s}
.link:hover{border-color:rgba(var(--rgb),.6);box-shadow:0 0 16px rgba(var(--rgb),.25);transform:translateY(-2px)}
.link:hover svg,.ilink:hover svg{fill:var(--a)}.link:hover .arrow{color:var(--a);transform:translateX(4px)}
.ilinks{display:flex;flex-wrap:wrap;gap:10px;justify-content:${align === 'center' ? 'center' : 'flex-start'}}
.ilink{width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.06);transition:transform .2s,box-shadow .2s}
.ilink:hover{transform:translateY(-3px);box-shadow:0 0 16px rgba(var(--rgb),.35)}
.player{margin-top:20px;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:calc(var(--r)*.55);background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.05)}
.player.compact{display:inline-flex;padding:8px 12px}
.player button{background:none;border:none;width:26px;height:26px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0}
.player svg{width:16px;height:16px;fill:var(--text)}.player button:hover svg{fill:var(--a)}
.trk{flex:1;text-align:left;overflow:hidden;min-width:0}.trk .t{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.player.compact .trk{max-width:180px}
.bar{margin-top:6px;height:3px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.fill{height:100%;width:0;background:var(--a)}
.vol{-webkit-appearance:none;appearance:none;width:64px;height:3px;border-radius:3px;background:rgba(255,255,255,.15)}
.vol::-webkit-slider-thumb{-webkit-appearance:none;width:11px;height:11px;border-radius:50%;background:var(--a)}
.vol::-moz-range-thumb{width:11px;height:11px;border:none;border-radius:50%;background:var(--a)}
.views{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted)}.views svg{width:15px;height:15px;fill:currentColor}
.v-card{margin-top:14px}.v-corner{position:absolute;top:14px;right:16px}
.v-page{position:fixed;top:16px;right:18px;z-index:20;background:rgba(0,0,0,.45);padding:6px 10px;border-radius:20px;border:1px solid rgba(var(--rgb),.25)}
footer.ft{margin-top:16px;font-size:10px;letter-spacing:.3em;color:var(--muted);text-transform:uppercase}
.hint{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);z-index:11;color:var(--muted);font-size:11px;letter-spacing:.25em;text-transform:uppercase;display:flex;flex-direction:column;align-items:center;gap:6px;opacity:.8;animation:bob 2s ease-in-out infinite}
.hint svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2}
@keyframes bob{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,6px)}}
.more{position:relative;z-index:10;max-width:760px;margin:0 auto;padding:10px 20px 80px;display:flex;flex-direction:column;gap:18px}
.sec{border-radius:var(--r);padding:26px 26px;background:rgba(var(--crgb),${Math.max(cardOp, 0.3)});${cardBlur ? `backdrop-filter:blur(${cardBlur}px);-webkit-backdrop-filter:blur(${cardBlur}px);` : ''}border:1px solid rgba(var(--rgb),.18);opacity:0;transform:translateY(30px);transition:opacity .8s,transform .8s}
.sec.in{opacity:1;transform:none}
.sec h2{font-family:${F.css};font-weight:normal;font-size:${Math.round(28 * F.k)}px;margin-bottom:14px;color:var(--text);text-shadow:0 0 16px rgba(var(--rgb),.5)}
.sec h2::after{content:"";display:block;width:42px;height:2px;margin-top:8px;border-radius:2px;background:linear-gradient(90deg,var(--a),transparent);box-shadow:0 0 10px rgba(var(--rgb),.6)}
.sec-about{max-width:640px!important}.sec-about p{font-size:16px}.sec-about h2+p{font-size:21px;font-weight:600;opacity:1;line-height:1.35;margin-bottom:14px}
.sec p{line-height:1.7;font-size:15px;opacity:.9;margin-bottom:12px}.sec p:last-child{margin-bottom:0}
.facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.fact{background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:10px 14px;display:flex;flex-direction:column;gap:3px}
.fk{font-size:11px;color:var(--a);text-transform:uppercase;letter-spacing:.12em}.fv{font-size:14px}
.sec h3.sub{font-size:11px;font-weight:600;color:var(--a);text-transform:uppercase;letter-spacing:.14em;margin:20px 0 10px}.sec h3.sub:first-of-type:nth-child(2){margin-top:0}
.games{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:14px}
.favs{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:14px;margin-bottom:8px}
.fav{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;min-width:0}
.fav img,.fav .gl{width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px;box-shadow:0 0 0 1px rgba(var(--rgb),.35),0 8px 24px rgba(0,0,0,.35);transition:transform .25s,box-shadow .25s}
.fav .gl{display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.06);font-size:30px;font-weight:700;color:var(--a)}
.fav:hover img,.fav:hover .gl{transform:translateY(-3px) scale(1.03);box-shadow:0 0 0 1px rgba(var(--rgb),.8),0 0 20px rgba(var(--rgb),.4)}
.fav .gn{font-size:12.5px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
.sec-custom p{margin:0 0 12px;line-height:1.7}
.card>.cbd,.lg>.cbd{position:absolute;inset:-1px;border-radius:inherit;padding:2px;pointer-events:none;z-index:2;background:linear-gradient(90deg,var(--a),var(--a2),var(--a),var(--a2),var(--a));background-size:300% 100%;animation:cbd 6s linear infinite;
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
@keyframes cbd{to{background-position:300% 0}}
.bs-neon{box-shadow:0 0 14px rgba(var(--rgb),.9),0 0 40px rgba(var(--rgb),.45),inset 0 0 18px rgba(var(--rgb),.35)!important;animation:neon 4s ease-in-out infinite}
@keyframes neon{0%,100%{border-color:var(--a)}50%{border-color:rgba(var(--rgb),.75)}}
.bs-retro{border-radius:4px!important;box-shadow:6px 6px 0 var(--a2)!important}
@media (prefers-reduced-motion:reduce){.cbd,.bs-neon{animation:none!important}}
.game{display:flex;flex-direction:column;align-items:center;gap:7px;text-align:center;min-width:0}
.game img,.game .gl{width:100%;max-width:96px;aspect-ratio:1;border-radius:22%;object-fit:cover;display:block;box-shadow:0 6px 18px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.12);transition:transform .25s,box-shadow .25s}
.game .gl{display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);font-size:30px;font-weight:700;color:var(--a)}
.game:hover img,.game:hover .gl{transform:translateY(-4px) scale(1.04);box-shadow:0 10px 26px rgba(0,0,0,.5),0 0 18px rgba(var(--rgb),.45)}
.gn{font-size:12px;line-height:1.3;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mates{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}
.mate{display:flex;flex-direction:column;align-items:center;gap:6px;padding:16px 10px;border-radius:14px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.06);color:var(--text);text-decoration:none;text-align:center;min-width:0;transition:transform .25s,border-color .25s,box-shadow .25s}
.mate:hover{transform:translateY(-3px);border-color:rgba(var(--rgb),.6);box-shadow:0 0 16px rgba(var(--rgb),.3)}
.mate img,.mate .ml{width:64px;height:64px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 2px rgba(var(--rgb),.6)}
.mrk{--rk:var(--a);font-size:9.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;padding:3px 8px;border-radius:999px;color:var(--rk);background:color-mix(in srgb,var(--rk) 16%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--rk) 45%,transparent);margin-top:2px}
.mrk.r-owner,.mrk.r-co-owner{--rk:#ffcf5a}.mrk.r-admin{--rk:#ff5a78}.mrk.r-mod{--rk:#b98bff}.mrk.r-helper{--rk:#5cc8ff}.mrk.r-staff{--rk:#a9b3c6}
.mate .ml{display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);font-size:24px;font-weight:700;color:var(--a)}
.mn{font-size:14px;font-weight:600;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mu{font-size:11px;color:var(--muted);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px}
.gal figure{border-radius:12px;overflow:hidden;background:#000;cursor:zoom-in;position:relative}
.gal img{width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;display:block;transition:transform .4s}.gal figure:hover img{transform:scale(1.05)}
.gal figcaption{position:absolute;left:0;right:0;bottom:0;padding:22px 12px 9px;font-size:12px;letter-spacing:.04em;background:linear-gradient(transparent,rgba(0,0,0,.8))}
/* albums: fanned photo stacks per category */
.albums{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:18px 14px}
.album{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:12px;align-items:center;-webkit-tap-highlight-color:transparent}
.ab-stack{position:relative;width:100%;aspect-ratio:4/5;display:block}
.ab-stack img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:14px;box-shadow:0 10px 28px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.12);transition:transform .45s cubic-bezier(.2,.8,.2,1),filter .45s,opacity .3s}
.ab-stack img:nth-last-child(3){transform:rotate(-7deg) translate(-6%,2%) scale(.9);filter:brightness(.55)}
.ab-stack img:nth-last-child(2){transform:rotate(6deg) translate(6%,1%) scale(.94);filter:brightness(.7)}
.ab-stack img:last-child{box-shadow:0 14px 34px rgba(0,0,0,.5),0 0 0 1px rgba(255,255,255,.18),0 0 26px rgba(var(--rgb),.25)}
.album:hover .ab-stack img:nth-last-child(3),.album:focus-visible .ab-stack img:nth-last-child(3){transform:rotate(-13deg) translate(-20%,3%) scale(.9);filter:brightness(.8)}
.album:hover .ab-stack img:nth-last-child(2),.album:focus-visible .ab-stack img:nth-last-child(2){transform:rotate(11deg) translate(20%,2%) scale(.94);filter:brightness(.85)}
.album:hover .ab-stack img:last-child{transform:translateY(-6px) scale(1.03)}
.ab-meta{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}.ab-meta b{font-size:15px;font-weight:600;text-transform:lowercase}.ab-meta small{font-size:11.5px;opacity:.6;letter-spacing:.05em}
.gal figure{cursor:pointer}
@media (max-width:520px){.albums{grid-template-columns:1fr 1fr;gap:16px 14px}.ab-meta b{font-size:14px}}
/* story viewer */
#sv{position:fixed;inset:0;z-index:300;background:#000;color:#fff;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}#sv[hidden]{display:none}
.sv-bg{position:absolute;inset:-60px;background-size:cover;background-position:center;filter:blur(40px) brightness(.45) saturate(1.3);transform:scale(1.1);transition:background-image .4s}
.sv-stage{position:absolute;inset:0;display:grid;place-items:center}
.sv-img{position:absolute;max-width:min(100vw,1200px);max-height:100vh;width:auto;height:auto;object-fit:contain;opacity:0;transition:opacity .45s;border-radius:6px;box-shadow:0 30px 90px rgba(0,0,0,.6)}
.sv-img.on{opacity:1;animation:svKen var(--svd,5s) ease-out both}
@keyframes svKen{from{transform:scale(1.06)}to{transform:scale(1)}}
.sv-tap{position:absolute;top:70px;bottom:90px;z-index:2}.sv-l{left:0;width:33%}.sv-r{right:0;width:67%}
.sv-top{position:absolute;left:0;right:0;top:0;z-index:4;padding:12px 14px 30px;background:linear-gradient(rgba(0,0,0,.55),transparent)}
.sv-bars{display:flex;gap:4px}.sv-bars i{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.3);overflow:hidden}.sv-bars i b{display:block;height:100%;width:0;background:#fff;box-shadow:0 0 8px rgba(var(--rgb),.9)}
.sv-head{display:flex;align-items:center;gap:10px;margin-top:10px}.sv-t{font-size:15px;font-weight:700;text-transform:lowercase}.sv-n{font-size:12px;opacity:.65;flex:1}
.sv-head button,.sv-arrow{all:unset;cursor:pointer;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.12);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-size:15px;transition:background .2s}
.sv-head button:hover,.sv-arrow:hover{background:rgba(255,255,255,.25)}.sv-p{font-size:10px!important;letter-spacing:-2px}#sv.paused .sv-p{letter-spacing:0}
.sv-arrow{position:absolute;top:50%;margin-top:-24px;width:48px;height:48px;font-size:30px;z-index:3}.sv-prev{left:18px}.sv-next{right:18px}
.sv-cap{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:40px 18px 18px;background:linear-gradient(transparent,rgba(0,0,0,.65));display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;pointer-events:none}
.sv-c{font-size:16px;font-weight:600;text-shadow:0 2px 12px rgba(0,0,0,.6)}.sv-c:empty{display:none}.sv-cr{font-size:10.5px;opacity:.5}.sv-cr:empty{display:none}
.sv-chips{position:absolute;left:0;right:0;bottom:62px;z-index:3;display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:0 14px}
.sv-chips button{all:unset;cursor:pointer;font-size:12px;font-weight:600;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.12);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);text-transform:lowercase}
.sv-chips button.on{background:var(--a);box-shadow:0 0 16px rgba(var(--rgb),.7)}
@media (hover:none){.sv-arrow{display:none}}
@media (prefers-reduced-motion:reduce){.sv-img.on{animation:none}}
#cd,#cr{position:fixed;top:0;left:0;z-index:100;pointer-events:none;border-radius:50%;transform:translate(-50%,-50%);display:none}
#cd{width:6px;height:6px;background:var(--a);box-shadow:0 0 10px var(--a)}#cr{width:30px;height:30px;border:1px solid rgba(var(--rgb),.6);transition:width .2s,height .2s}
body.cur-dot-ring #cd,body.cur-dot-ring #cr{display:block}#cr.hover{width:46px;height:46px}
#ts{position:fixed;bottom:0;left:0;width:0;height:0;overflow:hidden}
/* ---- full-screen pages + dots ---- */
${scrollStyle === 'pages' && hasMore ? `html{scroll-snap-type:y mandatory;scroll-behavior:smooth;scrollbar-width:none}html::-webkit-scrollbar{display:none}
.hero{scroll-snap-align:start;scroll-snap-stop:always}
.page{position:relative;z-index:10;min-height:100vh;min-height:100svh;display:flex;align-items:center;justify-content:center;padding:clamp(20px,6vw,80px) clamp(16px,8vw,96px);scroll-snap-align:start;scroll-snap-stop:always}
.page .sec{width:100%;max-width:760px}` : 'html{scroll-behavior:smooth}'}
.dots{position:fixed;right:clamp(10px,2vw,24px);top:50%;transform:translateY(-50%);z-index:30;display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px 9px;border-radius:999px;background:rgba(var(--crgb),.35);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.1);opacity:0;pointer-events:none;transition:opacity .8s}
body:not(.locked) .dots{opacity:1;pointer-events:auto}
.dots button{width:8px;height:8px;padding:0;border:none;border-radius:999px;background:rgba(255,255,255,.35);cursor:pointer;transition:height .35s cubic-bezier(.3,1.4,.5,1),background .3s,box-shadow .3s}
.dots button:hover{background:rgba(255,255,255,.7)}
.dots button.on{height:26px;background:var(--a);box-shadow:0 0 12px rgba(var(--rgb),.8)}
/* ---- liquid glass ---- */
.lg{background:linear-gradient(135deg,rgba(255,255,255,.13),rgba(255,255,255,.035) 38%,rgba(255,255,255,.015) 62%,rgba(255,255,255,.07)),rgba(var(--crgb),${cardOp})!important;
 backdrop-filter:blur(24px) saturate(150%)!important;-webkit-backdrop-filter:blur(24px) saturate(150%)!important;
 border:1px solid rgba(255,255,255,.2)!important;
 box-shadow:inset 0 1px 1px rgba(255,255,255,.5),inset 0 -1px 1px rgba(255,255,255,.08),inset 1px 0 1px rgba(255,255,255,.12),inset -1px 0 1px rgba(255,255,255,.06),inset 0 0 30px rgba(255,255,255,.05),0 20px 60px rgba(0,0,0,.45),0 0 50px rgba(var(--rgb),calc(.22*var(--glow)))!important}
.lg::before,.lg::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0}
.lg::before{background:radial-gradient(130% 55% at 15% -5%,rgba(255,255,255,.2),transparent 55%),radial-gradient(80% 40% at 100% 110%,rgba(var(--rgb),.12),transparent 60%)}
.lg::after{background:radial-gradient(260px circle at var(--mx,50%) var(--my,-20%),rgba(255,255,255,.14),transparent 65%);opacity:0;transition:opacity .4s}
.lg:hover::after{opacity:1}
.lg>*{position:relative;z-index:1}.lg>.v-corner{position:absolute}
.dots.lg{padding:14px 9px}
.lg .link,.lg .player,.lg .ilink,.lg .fact,.lg .badge,.lg .act,.lg .mate{background:rgba(255,255,255,.055);border-color:rgba(255,255,255,.13);box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.lg .link:hover,.lg .ilink:hover{background:rgba(255,255,255,.09)}
.lg .gal figure{box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 8px 24px rgba(0,0,0,.35)}
.lg .bar{background:rgba(255,255,255,.14)}
@media (max-width:520px){.page{padding:24px 46px 24px 14px}${scrollStyle === 'pages' && hasMore ? '.hero{padding-right:46px;padding-left:14px}' : ''}}

@media (max-width:520px){.games{grid-template-columns:repeat(4,1fr);gap:10px}.gn{font-size:10.5px;white-space:normal}.gal{grid-template-columns:1fr 1fr;gap:8px}.gal figcaption{font-size:11px;padding:16px 8px 6px}.facts{grid-template-columns:1fr 1fr;gap:8px}.fact:last-child:nth-child(odd){grid-column:1/-1}.fact{padding:9px 11px}.fv{font-size:13px}.sec h2{margin-bottom:12px}}
${opts.owner ? `/* ===== owner-only aura pack (opts.owner: only the page whose _role is owner) ===== */
@property --aa{syntax:'<angle>';inherits:false;initial-value:0deg}
.aurabox{position:relative;width:100%;max-width:var(--w);isolation:isolate}
.aurabox>.card{max-width:none}
#auraFx{position:absolute;left:-90px;top:-120px;width:calc(100% + 180px);height:calc(100% + 200px);pointer-events:none;z-index:-1}
.aura-glow{position:absolute;inset:-38px;border-radius:calc(var(--r) + 38px);z-index:-2;pointer-events:none;
 background:conic-gradient(from 200deg,rgba(var(--rgb),.35),rgb(var(--rgb)),rgba(var(--rgb2),.85),rgba(var(--rgb),.3) 40%,rgb(var(--rgb)) 62%,rgba(255,255,255,.7) 70%,rgba(var(--rgb),.35) 85%,rgba(var(--rgb),.35));
 filter:blur(26px) saturate(1.4);opacity:.9;will-change:transform,opacity;animation:auraBreath 3.2s ease-in-out infinite}
.aura-pulse{position:absolute;inset:-30px;border-radius:calc(var(--r) + 30px);z-index:-2;pointer-events:none;background:radial-gradient(closest-side,rgba(255,255,255,.55),rgba(var(--rgb),.6) 60%,transparent);filter:blur(30px);opacity:0;will-change:opacity}
@keyframes auraSpin{to{--aa:360deg}}
@keyframes auraBreath{0%,100%{opacity:.7;transform:scale(.985)}50%{opacity:1;transform:scale(1.035)}}
.aura-edge{position:absolute;inset:0;border-radius:inherit;padding:1.5px;pointer-events:none;z-index:3;
 background:conic-gradient(from var(--aa),transparent 0 62%,rgba(var(--rgb),.2) 70%,#fff 76%,rgb(var(--rgb)) 80%,transparent 88%);
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:auraSpin 4.5s linear infinite}
.aura-spot{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;opacity:0;transition:opacity .4s;
 background:radial-gradient(260px circle at var(--mx,50%) var(--my,30%),rgba(var(--rgb),.22),transparent 65%)}
.aurabox:hover .aura-spot{opacity:1}
body.aura .name{font-weight:800;letter-spacing:-.02em;background:linear-gradient(105deg,var(--text) 0 38%,#fff 46%,rgb(var(--rgb)) 50%,#fff 54%,var(--text) 62% 100%);background-size:300% 100%;
 -webkit-background-clip:text;background-clip:text;color:transparent;animation:auraShine 5s ease-in-out infinite,auraNameGlow 3.2s ease-in-out infinite}
@keyframes auraShine{0%,30%{background-position:100% 0}70%,100%{background-position:0 0}}
@keyframes auraNameGlow{0%,100%{filter:drop-shadow(0 0 6px rgba(var(--rgb),.45))}50%{filter:drop-shadow(0 0 18px rgba(var(--rgb),.95)) drop-shadow(0 0 2px #fff)}}
body.aura .avatar-wrap::before,body.aura .avatar-wrap::after{content:'';position:absolute;inset:-14px;border-radius:50%;pointer-events:none}
body.aura .avatar-wrap::before{border:1.5px solid transparent;border-top-color:rgb(var(--rgb));border-right-color:rgba(var(--rgb2),.6);filter:drop-shadow(0 0 6px rgb(var(--rgb)));animation:orbit 2.8s linear infinite}
body.aura .avatar-wrap::after{inset:-4px;border:2px solid rgba(var(--rgb),.8);animation:auraWave 2.6s ease-out infinite}
@keyframes orbit{to{transform:rotate(360deg)}}
@keyframes auraWave{0%{transform:scale(1);opacity:.85}100%{transform:scale(1.55);opacity:0}}
.opill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:7px;font-size:12px;line-height:18px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#1a1200;
 background:linear-gradient(110deg,#ffd76a,#fff3c4 45%,#ffbf3c 55%,#ffd76a);background-size:220% 100%;box-shadow:0 0 14px rgba(255,200,90,.55);animation:auraShine 3.5s ease-in-out infinite;margin-left:2px}
body.aura.boom .aurabox::after{content:'';position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;border:3px solid rgb(var(--rgb));pointer-events:none;animation:auraBoom 1s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes auraBoom{0%{transform:scale(.2);opacity:1;box-shadow:0 0 40px rgb(var(--rgb))}100%{transform:scale(30);opacity:0}}
/* owner sections: tinted glass (no muddy blur), running edge light, numbered headings, staggered items */
body.aura{counter-reset:asec}
body.aura .hero{overflow-x:clip}
body.aura .sec{position:relative;isolation:isolate}
body.aura .sec.lg,body.aura .sec{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:linear-gradient(155deg,rgba(var(--rgb),.2),rgba(var(--crgb),.78) 38%,rgba(var(--crgb),.86) 70%,rgba(var(--rgb),.12))!important;border-color:rgba(var(--rgb),.32)!important;
 box-shadow:0 40px 90px -40px rgba(var(--rgb),.7),0 0 0 1px rgba(255,255,255,.04),inset 0 1px 0 rgba(255,255,255,.14)}
body.aura .sec h2{font-family:Inter,system-ui,sans-serif;font-weight:800;letter-spacing:-.03em;font-size:34px;line-height:1.05;text-shadow:none;
 background:linear-gradient(100deg,#fff 20%,rgb(var(--rgb2)) 55%,rgb(var(--rgb)));-webkit-background-clip:text;background-clip:text;color:transparent;margin-bottom:18px}
body.aura .sec h2::before{counter-increment:asec;content:counter(asec,decimal-leading-zero) " — " attr(data-k);display:block;font-size:11px;font-weight:700;letter-spacing:.32em;text-transform:uppercase;color:rgb(var(--rgb));-webkit-text-fill-color:rgb(var(--rgb));margin-bottom:10px;text-shadow:0 0 14px rgba(var(--rgb),.7)}
body.aura .sec h2::after{width:64px;height:3px;margin-top:12px;background:linear-gradient(90deg,rgb(var(--rgb)),rgba(var(--rgb2),.6),transparent);animation:auraBar 3s ease-in-out infinite}
@keyframes auraBar{0%,100%{width:44px;opacity:.8}50%{width:90px;opacity:1}}
body.aura .sec-about h2+p{font-size:26px;font-weight:800;letter-spacing:-.02em;line-height:1.25}
body.aura .sec-about p:nth-of-type(n+3):last-child{display:inline-block;padding:8px 16px;border-radius:999px;background:rgba(var(--rgb),.16);box-shadow:inset 0 0 0 1px rgba(var(--rgb),.4);font-weight:600;opacity:1}
body.aura .fact,body.aura .mate,body.aura .game{transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s,border-color .3s}
body.aura .fact{background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(0,0,0,.25))!important;border-color:rgba(var(--rgb),.18)!important;border-left:3px solid rgba(var(--rgb),.8)!important}
body.aura .fact:hover,body.aura .mate:hover{transform:translateY(-4px);box-shadow:0 16px 36px -16px rgba(var(--rgb),.9),inset 0 0 0 1px rgba(var(--rgb),.5)}
body.aura .fv{font-size:15.5px;font-weight:600}
body.aura .mate:hover img{box-shadow:0 0 0 2px rgb(var(--rgb)),0 0 22px rgba(var(--rgb),.8)}
body.aura .game:hover{transform:translateY(-6px) rotate(-2deg)}
body.aura .sec.in .fact,body.aura .sec.in .mate,body.aura .sec.in .game,body.aura .sec.in .album,body.aura .sec.in .gal figure{animation:auraIn .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 70ms + .15s)}
@keyframes auraIn{from{opacity:0;transform:translateY(18px) scale(.96);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
/* aura pack v2: beat-reactive card + background, scythe-slash intro, glitch hits, cursor comet */
body.aura{--beat:0}
body.aura .aurabox{will-change:transform}
body.aura #bgv,body.aura #bgi{will-change:transform}
body.aura .aurabox.hit .name{text-shadow:-3px 0 rgba(0,240,255,.75),3px 0 rgba(255,0,90,.8);transform:translateX(1px) skewX(-4deg)}
body.aura .aurabox.hit .avatar{filter:brightness(1.25) saturate(1.3)}
#slash{position:fixed;inset:0;z-index:60;pointer-events:none;display:none}
body.slashing #slash{display:block}
#slash i{position:absolute;inset:0;background:#000}
#slash .s1{clip-path:polygon(0 0,100% 0,100% 38.6%,0 62.6%)}
#slash .s2{clip-path:polygon(0 61.4%,100% 37.4%,100% 100%,0 100%)}
#slash b{position:absolute;left:50%;top:50%;width:160vmax;height:3px;margin:-1.5px 0 0 -80vmax;border-radius:3px;background:linear-gradient(90deg,transparent,#fff 12%,#fff 88%,transparent);
 box-shadow:0 0 8px rgb(var(--rgb)),0 0 22px rgb(var(--rgb)),0 0 50px rgba(var(--rgb),.7);transform:rotate(var(--sa,-10deg));clip-path:inset(-40px 100% -40px 0)}
body.slashing #slash b{animation:slashDraw .22s cubic-bezier(.6,0,.2,1) forwards,slashFade .5s .45s forwards}
body.slashing #slash .s1{animation:slashUp .9s .3s cubic-bezier(.7,0,.2,1) forwards}
body.slashing #slash .s2{animation:slashDown .9s .3s cubic-bezier(.7,0,.2,1) forwards}
@keyframes slashDraw{to{clip-path:inset(-40px 0 -40px 0)}}
@keyframes slashFade{to{opacity:0}}
@keyframes slashUp{to{transform:translate(-4%,-105%)}}
@keyframes slashDown{to{transform:translate(4%,105%)}}
body.aura #enter.hidden{transition:none}
body.pgmode .page:not(.cur) .aura-edge,body.pgmode .page:not(.cur) .mate::before,body.pgmode .hero:not(.cur) .aura-edge,body.pgmode .hero:not(.cur) .aura-glow,body.pgmode .hero:not(.cur) .name,body.pgmode .hero:not(.cur) .avatar-wrap::before,body.pgmode .hero:not(.cur) .avatar-wrap::after,body.pgmode .hero:not(.cur) .opill{animation-play-state:paused!important}
body.aura .mates{display:flex;flex-wrap:wrap;justify-content:center;gap:14px}
body.aura .mate{position:relative;isolation:isolate;flex:0 1 158px;padding:20px 12px 16px;gap:5px;border-radius:18px;overflow:hidden;background:linear-gradient(170deg,rgba(var(--rgb),.16),rgba(0,0,0,.4) 60%)!important;border:1px solid rgba(var(--rgb),.22)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)!important}
body.aura .mate img,body.aura .mate .ml{width:76px;height:76px;box-shadow:0 0 0 3px rgba(0,0,0,.55);position:relative;z-index:1;margin-bottom:6px;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
body.aura .mate::before{content:'';position:absolute;top:13px;left:50%;width:90px;height:90px;margin-left:-45px;border-radius:50%;z-index:0;
 background:conic-gradient(rgb(var(--rgb)),rgba(var(--rgb),0) 28%,rgba(var(--rgb2),.95) 50%,rgba(var(--rgb),0) 78%,rgb(var(--rgb)));
 -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));animation:orbit 3.2s linear infinite}
body.aura .mate::after{content:'';position:absolute;left:18%;right:18%;top:0;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,rgb(var(--rgb)),transparent);opacity:.8}
body.aura .mate .mn{font-size:15px;font-weight:800;letter-spacing:-.01em}
body.aura .mate .mu{font-size:11.5px;opacity:.6}
body.aura .mate:hover{transform:translateY(-6px)}
body.aura .mate:hover img,body.aura .mate:hover .ml{transform:scale(1.07)}
@media (max-width:520px){body.aura .mate{flex-basis:128px;padding:18px 8px 14px}body.aura .mate img,body.aura .mate .ml{width:64px;height:64px}body.aura .mate::before{top:12px;width:76px;height:76px;margin-left:-38px}}
/* aura pack v3: embers, beat vignette, page-change slash wipe, magnetic glinting links, death's eyes when idle */
#auraAsh{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}
#auraVig{position:fixed;inset:0;pointer-events:none;z-index:7;box-shadow:inset 0 0 160px 24px rgba(var(--rgb),.6);opacity:0;will-change:opacity}
#auraWipe{position:fixed;inset:-20vmax;pointer-events:none;z-index:46;opacity:0}
#auraWipe::before{content:'';position:absolute;top:0;bottom:0;left:50%;width:22vmax;margin-left:-11vmax;transform:translateX(-85vmax) rotate(14deg);
 background:linear-gradient(90deg,transparent,rgba(var(--rgb),.0) 20%,rgba(var(--rgb),.55) 70%,#fff 78%,rgba(255,255,255,.9) 79%,transparent 82%);filter:blur(1px)}
body.wiping #auraWipe{opacity:1}
body.wiping #auraWipe::before{animation:auraWipe .8s cubic-bezier(.4,0,.3,1) forwards}
@keyframes auraWipe{to{transform:translateX(85vmax) rotate(14deg)}}
body.wiping .hero.cur .aurabox{animation:auraGlitch .45s steps(2) .18s}
@keyframes auraGlitch{0%{transform:translateX(-6px) skewX(4deg);filter:drop-shadow(-4px 0 rgba(0,240,255,.6)) drop-shadow(4px 0 rgba(255,0,90,.7))}50%{transform:translateX(5px) skewX(-3deg)}100%{transform:none;filter:none}}
body.aura .link{position:relative;overflow:hidden;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .3s,border-color .3s}
body.aura .link::after{content:'';position:absolute;top:-20%;bottom:-20%;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);pointer-events:none;opacity:0}
body.aura .link:hover::after{opacity:1;animation:auraGlint .7s ease-out}
@keyframes auraGlint{from{left:-60%}to{left:130%}}
body.aura .link:hover{box-shadow:0 0 0 1px rgba(var(--rgb),.7),0 12px 34px -10px rgba(var(--rgb),.9);border-color:rgba(var(--rgb),.7)}
body.aura .link:hover svg{filter:drop-shadow(0 0 6px rgb(var(--rgb)))}
/* boxes glitch apart into strips when you leave a page and fly back together on the next */
.shards{position:absolute;pointer-events:none;z-index:2}
body.aura .shards>.sec.lg,.shards>.sec{position:absolute!important;left:0;top:0;margin:0!important;max-width:none!important;opacity:1!important;transform:none;will-change:transform,opacity,filter;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:linear-gradient(155deg,rgba(var(--rgb),.42),rgba(var(--crgb),.88) 45%,rgba(var(--rgb),.3))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -1px 0 rgba(var(--rgb),.9),0 0 30px -6px rgba(var(--rgb),.8)!important}
.shards *{animation:none!important;transition:none!important}
.shards h2::before{counter-increment:none!important}
.shards.in .fact,.shards.in .mate,.shards.in .game,.shards.in .album,.shards.in .gal figure{opacity:0!important}
body.aura .sec.shd .fact,body.aura .sec.shd .mate,body.aura .sec.shd .game,body.aura .sec.shd .album,body.aura .sec.shd .gal figure{animation:none!important;opacity:0}
body.aura .sec.shd,body.aura .sec.gone{visibility:hidden}
#auraEyes{position:fixed;inset:0;z-index:58;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at 50% 30%,rgba(0,0,0,.72),rgba(0,0,0,.95) 65%)}
body.watch #auraEyes{opacity:1;transition:opacity 2.4s ease-in}
#auraEyes .ey{position:absolute;left:50%;top:30%;display:flex;gap:min(18vw,110px);transform:translate(-50%,-50%)}
#auraEyes .ey i{display:block;width:min(20vw,120px);height:min(5vw,30px);border-radius:50%;transform:scaleY(.05);
 background:radial-gradient(ellipse at var(--ex,50%) 50%,#fff 0 6%,#ff4040 14%,#d4001c 34%,rgba(140,0,10,.85) 55%,transparent 72%);
 box-shadow:0 0 30px 6px rgba(255,20,40,.55),0 0 90px 20px rgba(255,0,30,.25);filter:blur(.4px)}
#auraEyes .ey i:first-child{rotate:9deg}#auraEyes .ey i:last-child{rotate:-9deg}
body.watch #auraEyes .ey i{animation:eyeOpen 1.6s 1.4s cubic-bezier(.3,0,.2,1) forwards,eyeBlink 5s 4s infinite}
@keyframes eyeOpen{to{transform:scaleY(1)}}
@keyframes eyeBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.06)}}
#auraEyes p{position:absolute;left:0;right:0;top:calc(30% + min(9vw,60px));margin:0;text-align:center;font:700 11px/1 Inter,system-ui,sans-serif;letter-spacing:.5em;text-transform:uppercase;color:rgba(255,60,70,.85);text-shadow:0 0 14px rgba(255,0,30,.8);opacity:0}
body.watch #auraEyes p{animation:auraFadeIn 1.5s 3.2s forwards}
@keyframes auraFadeIn{to{opacity:1}}
#auraCur{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:45}
@media (prefers-reduced-motion:reduce){body.aura .sec.in *{animation:none!important}#slash,#auraCur,#auraAsh,#auraWipe,#auraEyes,#auraVig{display:none!important}body.aura .aurabox{transform:none}.aura-glow,.aura-edge,body.aura .name,body.aura .avatar-wrap::before,body.aura .avatar-wrap::after,.opill{animation:none!important}#auraFx{display:none}}` : ''}
@media (max-width:520px){.card{padding:30px 20px 22px}.hdr{${layout === 'horizontal' ? 'gap:12px' : ''}}.sec{padding:20px}.v-corner{top:10px;right:12px}}
</style>
</head>
<body class="locked${opts.owner ? ' aura' : ''}">
<div id="bgf"></div>
${m.background ? (m.bgType === 'video'
  ? `<video id="bgv" src="${esc(m.background)}"${m.poster ? ` poster="${esc(m.poster)}"` : ''} autoplay muted loop playsinline preload="auto"></video>`
  : `<div id="bgi" style="background-image:url('${esc(m.background)}')"></div>`) : ''}
${animBg === 'aurora' ? '<div class="abg ab-aurora"><i></i><i></i><i></i></div>' : animBg === 'gradient' ? '<div class="abg ab-gradient"></div>' : animBg === 'lava' ? '<div class="abg ab-lava"><i></i><i></i><i></i><i></i><i></i></div>' : animBg === 'grid' ? '<div class="abg ab-grid"><i></i></div>' : (animBg === 'starfield' || animBg === 'matrix') ? '<canvas class="abg" id="abg"></canvas>' : ''}
${fog ? '<div class="fog"></div><div class="fog two"></div>' : ''}
<canvas id="fx"></canvas>
<div id="vig"></div>
${overlay === 'scanlines' ? '<div class="ov scan"></div>' : overlay === 'old-tv' ? '<div class="ov tv"></div><div class="ov noise"></div>' : overlay === 'grain' ? '<div class="ov noise"></div>' : ''}
${cfg.enterOn !== false ? `<div id="enter"><div id="et">${esc(txt(cfg.enterText || 'click to enter', 40))}</div>${cfg.enterSub ? `<div id="es">${esc(txt(cfg.enterSub, 40))}</div>` : ''}</div>` : ''}
${opts.owner ? '<canvas id="auraAsh"></canvas><i id="auraVig"></i><div id="slash"><i class="s1"></i><i class="s2"></i><b></b></div><canvas id="auraCur"></canvas><i id="auraWipe"></i><div id="auraEyes"><div class="ey"><i></i><i></i></div><p>death is watching</p></div>' : ''}
${viewsPos === 'page' ? viewsHtml : ''}
<section class="hero">
  ${opts.owner ? '<div class="aurabox"><canvas id="auraFx"></canvas><i class="aura-glow"></i><i class="aura-pulse"></i>' : ''}<div class="card${LG} bs-${borderStyle}" id="card">${borderStyle === 'gradient' ? '<i class="cbd"></i>' : ''}${opts.owner ? '<i class="aura-edge"></i><i class="aura-spot"></i>' : ''}
    ${viewsPos === 'corner' ? viewsHtml : ''}
    <div class="hdr">${headerBlock}</div>
    ${badges ? `<div class="badges">${badges}</div>` : ''}
    ${bio.length ? `<div class="bio">${cfg.typewriter !== false ? '<span id="typed"></span><span class="caret"></span>' : bio.map(b => `<span class="static">${esc(b)}</span>`).join('')}</div>` : ''}
    ${presence ? '<div class="act" id="act" hidden></div>' : ''}
    ${links ? (linkStyle === 'icons' ? `<div class="ilinks">${links}</div>` : `<div class="links">${links}</div>`) : ''}
    ${hasMusic && player !== 'hidden' ? `<div class="player ${player}">
      ${player === 'full' && tracks.length > 1 ? '<button id="pv" aria-label="previous"><svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button>' : ''}
      <button id="pb" aria-label="play / pause"><svg id="ip1" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><svg id="ip2" viewBox="0 0 24 24" style="display:none"><path d="M7 4v16l13-8z"/></svg></button>
      ${player === 'full' && tracks.length > 1 ? '<button id="nx" aria-label="next"><svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button>' : ''}
      <div class="trk"><div class="t" id="tn">${esc(firstTrackName)}</div>${player === 'full' ? '<div class="bar"><div class="fill" id="pg"></div></div>' : ''}</div>
      ${player === 'full' ? `<input class="vol" id="vl" type="range" min="0" max="1" step="0.01" value="${volume}" aria-label="volume">` : ''}
    </div>` : ''}
    ${viewsPos === 'card' ? viewsHtml : ''}
    ${cfg.footer ? `<footer class="ft">${esc(txt(cfg.footer, 40))}</footer>` : ''}
  </div>${opts.owner ? '</div>' : ''}
  ${hasMore ? '<div class="hint">scroll<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></div>' : ''}
</section>
${hasMore ? (() => {
  const secs = [
    paras ? `<section class="sec sec-about${LG}"><h2>${esc(txt(cfg.aboutTitle || 'about me', 40))}</h2>${paras}</section>` : '',
    (facts || games) ? `<section class="sec sec-facts${LG}"><h2>${esc(txt(cfg.factsTitle || 'info', 40))}</h2>${facts ? `<div class="facts">${facts}</div>` : ''}${games ? `<h3 class="sub">${esc(txt(cfg.gamesTitle || 'favourite games', 40))}</h3><div class="games">${games}</div>` : ''}</section>` : '',
    favs ? `<section class="sec sec-favs${LG}"><h2>${esc(txt(cfg.favsTitle || 'favourites', 40))}</h2>${favs}</section>` : '',
    custom ? `<section class="sec sec-custom${LG}">${custom}</section>` : '',
    staff ? `<section class="sec sec-staff${LG}"><h2>${esc(txt(cfg.staffTitle || 'staff', 40))}</h2><div class="mates">${staff}</div></section>` : '',
    gallery ? `<section class="sec sec-gal${LG}"><h2>${esc(txt(cfg.galleryTitle || 'gallery', 40))}</h2><div class="${galleryStyle === 'albums' ? 'albums' : 'gal'}">${gallery}</div></section>` : '',
  ].filter(Boolean);
  const body = scrollStyle === 'pages' ? secs.map(x => `<div class="page">${x}</div>`).join('\n') : `<div class="more">${secs.join('\n')}</div>`;
  const dots = scrollStyle === 'pages' ? `<nav class="dots${LG}" id="dots" aria-label="pages">${['top'].concat(secs.map((_, i) => 'page ' + (i + 2))).map((l, i) => `<button type="button" data-i="${i}" aria-label="${l}"></button>`).join('')}</nav>` : '';
  const viewer = albums.length ? '<div id="sv" hidden role="dialog" aria-label="photos"><div class="sv-bg"></div><div class="sv-stage"><img class="sv-img" alt=""><img class="sv-img" alt=""></div><div class="sv-tap sv-l"></div><div class="sv-tap sv-r"></div><div class="sv-top"><div class="sv-bars"></div><div class="sv-head"><b class="sv-t"></b><span class="sv-n"></span><button type="button" class="sv-p" aria-label="pause">\u275a\u275a</button><button type="button" class="sv-x" aria-label="close">\u2715</button></div></div><button type="button" class="sv-arrow sv-prev" aria-label="previous">\u2039</button><button type="button" class="sv-arrow sv-next" aria-label="next">\u203a</button><div class="sv-cap"><span class="sv-c"></span><small class="sv-cr"></small></div><div class="sv-chips"></div></div>' : '';
  return body + dots + viewer;
})() : ''}
${tracks.length ? '<audio id="au" preload="auto"></audio>' : ''}
<canvas id="tr"></canvas><div id="cd"></div><div id="cr"></div><div id="ts"></div>
<script>var C=${jsData(runtime)};
${RUNTIME_JS}
${SCRIPT_END}
</body>
</html>`;
}

/* ---------------- page runtime (constant; reads settings from C) ---------------- */
const RUNTIME_JS = String.raw`(function(){
var $=function(i){return document.getElementById(i)},card=$('card'),enter=$('enter'),vid=$('bgv'),au=$('au'),started=false,ti=0;
var music=au||(C.videoSound?vid:null);
function icon(on){var a=$('ip1'),b=$('ip2');if(a){a.style.display=on?'':'none';b.style.display=on?'none':''}}
/* music: optional fade-in + Apple-Music-style crossfade (Web Audio gain, equal-power curves) */
var A=au?[au,new Audio()]:[],G=[],AC=null,MG=null,ci=0,xf=false,xfT=null;if(A[1])A[1].preload='auto';
function initAC(){if(AC||!A.length||!(C.crossfade>0||C.fadeIn>0||C.aura))return;var K=window.AudioContext||window.webkitAudioContext;if(!K)return;
 try{AC=new K();MG=AC.createGain();MG.gain.value=C.volume;MG.connect(AC.destination);A.forEach(function(e,i){var n=AC.createMediaElementSource(e);G[i]=AC.createGain();n.connect(G[i]);G[i].connect(MG);e.volume=1})}catch(e){AC=null;MG=null}}
function gset(i,v){if(!G[i])return;var p=G[i].gain,t=AC.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}
function fade(i,from,to,sec){if(!G[i])return;var p=G[i].gain,t=AC.currentTime,n=64,c=new Float32Array(n);
 for(var k=0;k<n;k++){var x=k/(n-1);c[k]=to>from?from+(to-from)*Math.sin(x*Math.PI/2):to+(from-to)*Math.cos(x*Math.PI/2)}
 p.cancelScheduledValues(t);p.setValueAtTime(from,t);try{p.setValueCurveAtTime(c,t+.005,Math.max(.05,sec))}catch(e){p.linearRampToValueAtTime(to,t+Math.max(.05,sec))}}
function stopXf(){clearTimeout(xfT);xf=false;A.forEach(function(e){if(e!==music)e.pause()});gset(ci,1)}
function xfCheck(){var X=C.crossfade;if(!X||xf||!AC||!music||music.paused||!music.duration)return;var left=music.duration-music.currentTime;if(left>X||left<.2)return;
 xf=true;var oi=ci,ni=1-ci,old=A[oi],nx=A[ni],nt=(ti+1)%C.tracks.length;nx.src=C.tracks[nt].s;try{nx.currentTime=0}catch(e){}
 gset(ni,0);var p=nx.play();if(p&&p.catch)p.catch(function(){});fade(oi,1,0,left);fade(ni,0,1,C.fadeIn>0?Math.min(C.fadeIn,X):X);
 ci=ni;music=nx;ti=nt;var t=$('tn');if(t)t.textContent=C.tracks[ti].n;xfT=setTimeout(function(){old.pause();xf=false},left*1000+200)}
function setVol(v){C.volume=v;if(MG)MG.gain.value=v;else if(music)music.volume=v}
function setTrack(i,play){if(!au||!C.tracks.length)return;ti=(i+C.tracks.length)%C.tracks.length;stopXf();music.src=C.tracks[ti].s;var t=$('tn');if(t)t.textContent=C.tracks[ti].n;if(play){var p=music.play();if(p&&p.catch)p.catch(function(){icon(false)});icon(true)}}
if(au){au.volume=C.volume;setTrack(0,false);A.forEach(function(e){e.addEventListener('ended',function(){if(e===music&&!xf)setTrack(ti+1,true)});e.addEventListener('timeupdate',function(){if(e===music)xfCheck()})})}
function playMusic(){if(!music)return;if(music===vid){vid.volume=C.volume;vid.currentTime=0;vid.muted=false}else{initAC();if(AC&&AC.resume)AC.resume();if(!AC)music.volume=C.volume;else if(C.fadeIn>0)fade(ci,0,1,C.fadeIn)}
 var p=music.play();if(p&&p.then)p.then(function(){icon(true)}).catch(function(){if(music===vid){vid.muted=true;vid.play()}icon(false)})}
function reveal(){document.body.classList.remove('locked');card.classList.add('show');observe();if(C.nameEffect==='sparkle')sparkles();typeBio();cycleTitles()}
var dots=$('dots');if(dots){var pages=[document.querySelector('.hero')].concat([].slice.call(document.querySelectorAll('.page'))),db=dots.querySelectorAll('button');
 function act(i){db.forEach(function(b,j){b.classList.toggle('on',j===i)})}act(0);
 db.forEach(function(b,i){b.addEventListener('click',function(){pages[i].scrollIntoView({behavior:'smooth'})})});
 if('IntersectionObserver' in window){var po=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)act(pages.indexOf(e.target))})},{threshold:.55});pages.forEach(function(p){po.observe(p)})}
 addEventListener('keydown',function(e){if(document.body.classList.contains('locked'))return;var cur=[].indexOf.call(db,dots.querySelector('.on'));
  if(e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();pages[Math.min(pages.length-1,cur+1)].scrollIntoView({behavior:'smooth'})}
  if(e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();pages[Math.max(0,cur-1)].scrollIntoView({behavior:'smooth'})}})}
document.querySelectorAll('.lg').forEach(function(el){el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')})});
function start(){if(started)return;started=true;if(enter)enter.classList.add('hidden');setTimeout(reveal,enter?350:0);if(enter)playMusic();countView()}
if(enter)enter.addEventListener('click',start);
if(!enter){start();icon(false)}
if(enter&&C.skipEnter){enter.style.transition='none';start()}
if(vid)vid.addEventListener('error',function(){vid.style.display='none'});
var pb=$('pb');if(pb&&music){pb.addEventListener('click',function(){
 if(music===vid){if(!started)return;vid.muted=!vid.muted;icon(!vid.muted);if(!vid.muted)vid.play()}
 else if(music.paused){if(AC&&AC.resume)AC.resume();music.play();icon(true)}else{A.forEach(function(e){e.pause()});if(!A.length)music.pause();icon(false)}})}
if($('nx'))$('nx').onclick=function(){setTrack(ti+1,true)};if($('pv'))$('pv').onclick=function(){setTrack(ti-1,true)};
var vl=$('vl');if(vl&&music)vl.addEventListener('input',function(){setVol(parseFloat(vl.value))});
if($('pg'))(A.length?A:music?[music]:[]).forEach(function(e){e.addEventListener('timeupdate',function(){if(e===music&&music.duration)$('pg').style.width=(music.currentTime/music.duration*100)+'%'})});
function typeBio(){var el=$('typed');if(!el||!C.bio.length)return;var li=0,ci=0,del=false;(function step(){var line=C.bio[li%C.bio.length];
 if(!del){el.textContent=line.slice(0,++ci);if(ci>=line.length){del=true;return setTimeout(step,2200)}setTimeout(step,65)}
 else{el.textContent=line.slice(0,--ci);if(ci<=0){del=false;li++;return setTimeout(step,400)}setTimeout(step,32)}})()}
function cycleTitles(){if(!C.titles.length||C.preview)return;var i=0;setInterval(function(){document.title=C.titles[i++%C.titles.length]},2500)}
function sparkles(){var n=document.querySelector('.name');if(!n)return;setInterval(function(){var s=document.createElement('span');s.className='spk';
 s.style.left=(Math.random()*100)+'%';s.style.top=(Math.random()*100-10)+'%';n.appendChild(s);setTimeout(function(){s.remove()},1400)},350)}
function observe(){var secs=document.querySelectorAll('.sec');if(!secs.length)return;if(!('IntersectionObserver' in window)){secs.forEach(function(s){s.classList.add('in')});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});secs.forEach(function(s){io.observe(s)})}
// story viewer for the gallery: tap/swipe/arrows/keys, progress bars, auto-advance, then the next album
(function(){var sv=$('sv'),AL=C.albums||[];if(!sv||!AL.length)return;
 var q=function(c){return sv.querySelector(c)},imgs=sv.querySelectorAll('.sv-img'),bars=q('.sv-bars'),chips=q('.sv-chips'),a=0,i=0,t=0,last=0,paused=false,hold=false,cur=0,raf=0,DUR=(C.galSpeed||4)*1000;
 function el(tag){return document.createElement(tag)}
 if(AL.length>1)AL.forEach(function(al,k){var b=el('button');b.type='button';b.textContent=al.t;b.onclick=function(e){e.stopPropagation();go(k,0)};chips.appendChild(b)});
 function show(){var al=AL[a],ph=al.p[i];bars.innerHTML='';al.p.forEach(function(_,k){var x=el('i'),f=el('b');if(k<i)f.style.width='100%';x.appendChild(f);bars.appendChild(x)});
  q('.sv-t').textContent=al.t;q('.sv-n').textContent=(i+1)+' / '+al.p.length;q('.sv-c').textContent=ph.c||'';q('.sv-cr').textContent=ph.cr||'';
  [].forEach.call(chips.children,function(b,k){b.classList.toggle('on',k===a)});
  var nx=imgs[cur^1];nx.classList.remove('on');nx.onload=null;nx.src=ph.s;sv.style.setProperty('--svd',(DUR/1000+1)+'s');
  function on(){imgs[cur].classList.remove('on');cur^=1;void nx.offsetWidth;nx.classList.add('on');q('.sv-bg').style.backgroundImage='url("'+nx.src.replace(/"/g,'%22')+'")'}
  if(nx.complete&&nx.naturalWidth)on();else nx.onload=on;
  // preload the next one
  var n=al.p[i+1]||(AL[a+1]&&AL[a+1].p[0]);if(n){var pre=new Image();pre.src=n.s}t=0}
 function go(na,ni){a=na;i=ni;show()}
 function next(){var al=AL[a];if(i<al.p.length-1)go(a,i+1);else if(a<AL.length-1)go(a+1,0);else close()}
 function prev(){if(i>0)go(a,i-1);else if(a>0)go(a-1,AL[a-1].p.length-1);else{t=0}}
 function tick(now){raf=requestAnimationFrame(tick);var dt=last?now-last:0;last=now;if(paused||hold||document.hidden)return;t+=dt;
  var f=bars.children[i]&&bars.children[i].firstChild;if(f)f.style.width=Math.min(100,t/DUR*100)+'%';if(t>=DUR)next()}
 function open(na,ni){sv.hidden=false;document.documentElement.style.overflow='hidden';paused=false;sv.classList.remove('paused');last=0;go(na,ni||0);cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
 function close(){sv.hidden=true;document.documentElement.style.overflow='';cancelAnimationFrame(raf)}
 function pause(v){paused=v;sv.classList.toggle('paused',v);q('.sv-p').textContent=v?'\u25b6':'\u275a\u275a'}
 document.querySelectorAll('.album').forEach(function(b){b.addEventListener('click',function(){open(+b.dataset.a,0)})});
 document.querySelectorAll('.gal figure').forEach(function(f){f.addEventListener('click',function(){open(0,+f.dataset.i)})});
 q('.sv-x').onclick=close;q('.sv-p').onclick=function(){pause(!paused)};q('.sv-prev').onclick=prev;q('.sv-next').onclick=next;
 // touch: tap left/right, hold to pause, swipe sideways to move, swipe down to close
 var sx=0,sy=0,st=0,ht=0,moved=false;
 sv.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;sx=e.clientX;sy=e.clientY;st=Date.now();moved=false;clearTimeout(ht);ht=setTimeout(function(){hold=true},220)});
 sv.addEventListener('pointermove',function(e){if(st&&(Math.abs(e.clientX-sx)>10||Math.abs(e.clientY-sy)>10))moved=true});
 sv.addEventListener('pointerup',function(e){if(!st||e.target.closest('button'))return;clearTimeout(ht);var dx=e.clientX-sx,dy=e.clientY-sy,quick=Date.now()-st<220;st=0;var wasHold=hold;hold=false;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)){dx<0?next():prev();return}if(dy>90&&Math.abs(dy)>Math.abs(dx)){close();return}
  if(!moved&&quick&&!wasHold){e.clientX<innerWidth/3?prev():next()}});
 sv.addEventListener('pointercancel',function(){st=0;hold=false;clearTimeout(ht)});
 document.addEventListener('keydown',function(e){if(sv.hidden)return;if(e.key==='Escape')close();else if(e.key==='ArrowRight')next();else if(e.key==='ArrowLeft')prev();else if(e.key===' '){e.preventDefault();pause(!paused)}});
 // album covers slowly flip through their photos
 var tiles=document.querySelectorAll('.album');if(tiles.length&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){var ck=0;setInterval(function(){if(document.hidden||!sv.hidden)return;ck++;
  tiles.forEach(function(b,k){var al=AL[+b.dataset.a],top=b.querySelector('.ab-stack img:last-child');if(!al||al.p.length<4||!top)return;if((ck+k)%2)return;var nx=al.p[(ck+k)%al.p.length];top.style.opacity='.0';setTimeout(function(){top.src=nx.s;top.style.opacity=''},300)})},2600)}
})();
/* cursor, tilt, trail */
var touch=matchMedia('(hover: none)').matches,mx=innerWidth/2,my=innerHeight/2;
if(!touch){if(C.cursor==='dot-ring'){document.body.classList.add('cur-dot-ring');var d=$('cd'),r=$('cr'),rx=mx,ry=my;
  (function f(){rx+=(mx-rx)*.18;ry+=(my-ry)*.18;r.style.left=rx+'px';r.style.top=ry+'px';requestAnimationFrame(f)})();
  document.querySelectorAll('a,button,.badge,input,figure').forEach(function(el){el.addEventListener('mouseenter',function(){r.classList.add('hover')});el.addEventListener('mouseleave',function(){r.classList.remove('hover')})})}
 addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY;if(C.cursor==='dot-ring'){$('cd').style.left=mx+'px';$('cd').style.top=my+'px'}
  if(C.tilt&&card.classList.contains('show')){var b=card.getBoundingClientRect(),x=(mx-(b.left+b.width/2))/b.width,y=(my-(b.top+b.height/2))/b.height;
   if(Math.abs(x)<1.2&&Math.abs(y)<1.2){card.style.transition='transform .15s ease-out';card.style.transform='perspective(1000px) rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg)'}else{card.style.transform='none'}}
  if(C.trail!=='none')tp.push({x:mx,y:my,l:1,s:Math.random()*2+1})})}
var tc=$('tr'),tx=tc.getContext('2d'),tp=[];
// little shapes for trails and click effects
function shape(g,k,x,y,s,a){g.save();g.translate(x,y);g.rotate(a||0);g.beginPath();
 if(k==='heart'){g.moveTo(0,s*.9);g.bezierCurveTo(-s*1.6,-s*.2,-s*.7,-s*1.5,0,-s*.55);g.bezierCurveTo(s*.7,-s*1.5,s*1.6,-s*.2,0,s*.9);g.fill()}
 else if(k==='star'){for(var i=0;i<10;i++){var r=i%2?s*.45:s,t=i*Math.PI/5-Math.PI/2;g.lineTo(Math.cos(t)*r,Math.sin(t)*r)}g.closePath();g.fill()}
 else if(k==='sparkle'){g.moveTo(0,-s*2);g.lineTo(s*.5,-s*.5);g.lineTo(s*2,0);g.lineTo(s*.5,s*.5);g.lineTo(0,s*2);g.lineTo(-s*.5,s*.5);g.lineTo(-s*2,0);g.lineTo(-s*.5,-s*.5);g.closePath();g.fill()}
 else if(k==='bubble'){g.lineWidth=1.2;g.strokeStyle=g.fillStyle;g.arc(0,0,s,0,6.283);g.stroke()}
 else if(k==='confetti'){g.fillRect(-s*.6,-s*.3,s*1.2,s*.6)}
 g.restore()}
/* click effects (works with touch too) */
var cps=[],crun=false;
var trailOn=C.trail!=='none'&&!touch;
function cloop(){tx.clearRect(0,0,tc.width,tc.height);stepClicks();if(cps.length){requestAnimationFrame(cloop)}else crun=false}
function stepClicks(){for(var i=cps.length-1;i>=0;i--){var p=cps[i];p.l-=p.k==='ripple'?.025:.018;if(p.l<=0){cps.splice(i,1);continue}tx.globalAlpha=Math.min(1,p.l*1.4);tx.fillStyle=p.c;
  if(p.k==='ripple'){tx.strokeStyle=p.c;tx.lineWidth=2;tx.beginPath();tx.arc(p.x,p.y,(1-p.l)*60+4,0,6.283);tx.stroke()}
  else{p.x+=p.vx;p.y+=p.vy;p.vy+=p.k==='confetti'?.12:.06;p.vx*=.98;p.a+=p.va;shape(tx,p.k,p.x,p.y,p.s,p.a)}}
 tx.globalAlpha=1}
if(C.clickFx!=='none')addEventListener('pointerdown',function(e){if(document.body.classList.contains('locked'))return;
 var k={hearts:'heart',stars:'star',sparkles:'sparkle',confetti:'confetti',ripple:'ripple'}[C.clickFx],n=k==='ripple'?2:k==='confetti'?16:9;
 for(var i=0;i<n;i++){var t=Math.random()*6.283,v=k==='ripple'?0:Math.random()*3+1.5;
  cps.push({k:k,x:e.clientX,y:e.clientY,vx:Math.cos(t)*v,vy:Math.sin(t)*v-(k==='confetti'?2.5:1),s:k==='confetti'?6:k==='heart'?Math.random()*4+6:Math.random()*4+4,a:(k==='confetti'||k==='sparkle')?Math.random()*6:(Math.random()-.5)*.5,va:(k==='confetti'||k==='sparkle')?(Math.random()-.5)*.2:(Math.random()-.5)*.02,l:k==='ripple'?1-i*.3:1,
   c:k==='confetti'?['rgb('+C.rgb+')','rgb('+C.rgb2+')','#fff','#ffd23f'][i%4]:(Math.random()<.5?'rgb('+C.rgb+')':'rgb('+C.rgb2+')')})}
 if(cps.length>220)cps.splice(0,cps.length-220);if(!trailOn&&!crun){crun=true;requestAnimationFrame(cloop)}});
/* animated backgrounds drawn on a canvas */
(function(){var c=$('abg');if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var g=c.getContext('2d'),W,H,st=[],cols=[],last=0;
 function rz(){W=c.width=innerWidth;H=c.height=innerHeight;st=[];for(var i=0;i<Math.min(700,W*H/1500);i++)st.push({x:(Math.random()-.5)*W,y:(Math.random()-.5)*H,z:Math.random()*W});cols=[];for(var j=0;j<Math.ceil(W/18);j++)cols.push(Math.random()*-H/18)}
 rz();addEventListener('resize',rz);
 (function f(t){requestAnimationFrame(f);if(C.animBg==='matrix'&&t-last<55)return;last=t;
  if(C.animBg==='starfield'){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,H);for(var i=0;i<st.length;i++){var s=st[i];s.z-=2.2;if(s.z<1){s.z=W;s.x=(Math.random()-.5)*W;s.y=(Math.random()-.5)*H}
   var k=160/s.z,x=s.x*k+W/2,y=s.y*k+H/2,r=Math.max(.5,(1-s.z/W)*3.2);if(x<0||x>W||y<0||y>H)continue;g.fillStyle=i%5?'rgba(255,255,255,.9)':'rgb('+C.rgb+')';g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}}
  else{g.fillStyle='rgba(0,0,0,.09)';g.fillRect(0,0,W,H);g.font='16px monospace';for(var j=0;j<cols.length;j++){var y2=cols[j]*18;
   g.fillStyle=Math.random()<.04?'#fff':'rgb('+C.rgb+')';g.fillText(String.fromCharCode(0x30A0+Math.floor(Math.random()*96)),j*18,y2);
   if(y2>H&&Math.random()>.975)cols[j]=0;else cols[j]++}}})(0)})();
function tsz(){tc.width=innerWidth;tc.height=innerHeight}tsz();addEventListener('resize',tsz);
if(C.trail!=='none'&&!touch)(function td(){tx.clearRect(0,0,tc.width,tc.height);for(var i=tp.length-1;i>=0;i--){var p=tp[i];p.l-=.04;if(p.l<=0){tp.splice(i,1);continue}
  tx.globalAlpha=p.l;tx.fillStyle=Math.random()<.5?'rgb('+C.rgb+')':'rgb('+C.rgb2+')';
  if(C.trail==='dots'){tx.beginPath();tx.arc(p.x,p.y,p.s*1.6*p.l,0,6.283);tx.fill()}
  else{shape(tx,C.trail==='sparkles'?'sparkle':C.trail==='hearts'?'heart':C.trail==='stars'?'star':'bubble',p.x,p.y,p.s*(C.trail==='sparkles'?2:2.6)*p.l,0);p.y+=C.trail==='bubbles'?-.7:.6}}tx.globalAlpha=1;stepClicks();if(tp.length>80)tp.splice(0,tp.length-80);requestAnimationFrame(td)})();
/* particles */
var cv=$('fx'),ctx=cv.getContext('2d'),W,H,ps=[];
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight;var c=C.particles==='none'?0:Math.floor(Math.min(110,W*H/16000)*C.pAmount);if(C.particles==='rain')c*=2;ps=[];
 for(var i=0;i<c;i++)ps.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.8+.4,s:Math.random()*.5+.2,d:Math.random()*.6-.3,c:Math.random()<(C.particles==='embers'?.55:.25),a:Math.random()*.5+.2,t:Math.random()*6.28})}
function heart(x,y,s){ctx.beginPath();ctx.moveTo(x,y+s*.3);ctx.bezierCurveTo(x,y,x-s*.5,y,x-s*.5,y+s*.3);ctx.bezierCurveTo(x-s*.5,y+s*.6,x,y+s*.8,x,y+s);ctx.bezierCurveTo(x,y+s*.8,x+s*.5,y+s*.6,x+s*.5,y+s*.3);ctx.bezierCurveTo(x+s*.5,y,x,y,x,y+s*.3);ctx.fill()}
function dr(){ctx.clearRect(0,0,W,H);for(var i=0;i<ps.length;i++){var p=ps[i],k=C.particles;
  if(k==='embers'||k==='hearts')p.y-=p.s;else if(k==='rain')p.y+=p.s*18;else if(k!=='stars')p.y+=p.s;
  if(k!=='rain'&&k!=='stars')p.x+=p.d+Math.sin(p.y/60)*.2;
  if(p.y>H+10){p.y=-10;p.x=Math.random()*W}if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
  var col=p.c?'rgba('+C.rgb+',':'rgba(232,230,227,';
  if(k==='rain'){ctx.strokeStyle=col+(p.a*.5)+')';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-1,p.y-12);ctx.stroke()}
  else if(k==='hearts'){ctx.fillStyle=(p.c?'rgba('+C.rgb+',':'rgba('+C.rgb2+',')+p.a+')';heart(p.x,p.y,p.r*5)}
  else if(k==='stars'){p.t+=.03;ctx.fillStyle=col+(p.a*(.5+.5*Math.sin(p.t)))+')';ctx.beginPath();ctx.arc(p.x,p.y,p.r*.9,0,6.283);ctx.fill()}
  else{ctx.fillStyle=col+(k==='embers'||p.c?p.a:p.a*.7)+')';ctx.beginPath();ctx.arc(p.x,p.y,k==='snow'?p.r*1.4:p.r,0,6.283);ctx.fill()}}
 requestAnimationFrame(dr)}
addEventListener('resize',rs);rs();dr();
/* discord presence (Lanyard): status dot, live avatar, custom status, activity card */
if(C.presence){var cols={online:'#3BA55C',idle:'#FAA61A',dnd:'#ED4245',offline:'#747F8D'},tick=null,av0=null;
 function dmk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=String(x);return e}
 function okPath(x){return typeof x==='string'&&/^[A-Za-z0-9_\-.\/%~=&?:+]+$/.test(x)&&x.indexOf('..')<0}
 function art(a){var i=a&&a.assets&&a.assets.large_image;if(!okPath(i))return'';
  if(i.indexOf('mp:external/')===0)return'https://media.discordapp.net/external/'+i.slice(12);
  if(i.indexOf('spotify:')===0)return'https://i.scdn.co/image/'+i.slice(8);
  if(/^\d+$/.test(i)&&/^\d+$/.test(String(a.application_id||'')))return'https://cdn.discordapp.com/app-assets/'+a.application_id+'/'+i+'.png';return''}
 function tm(ms){var t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;return(h?h+':'+(m<10?'0':''):'')+m+':'+(x<10?'0':'')+x}
 function setAvatar(u){if(!C.discordAvatar||!u||!/^\d+$/.test(String(u.id||''))||!/^(a_)?[0-9a-f]{32}$/.test(String(u.avatar||'')))return;
  var src='https://cdn.discordapp.com/avatars/'+u.id+'/'+u.avatar+'.'+(u.avatar.indexOf('a_')===0?'gif':'png')+'?size=256',box=document.querySelector('.avatar-inner');if(!box)return;
  var img=box.querySelector('img');if(img&&img.src===src)return;if(!img){img=dmk('img');img.alt='';box.textContent='';box.appendChild(img)}
  if(av0===null)av0=img.getAttribute('src')||'';img.onerror=function(){if(av0)img.src=av0};img.src=src;
  var fav=document.querySelector('link[rel=icon]')||dmk('link');fav.rel='icon';fav.href=src;if(!fav.parentNode)document.head.appendChild(fav)}
 function actCard(label,title,sub,sub2,image,fallback,ts,isSong){var c=dmk('div'),tk=null;var ai=dmk('div','ai');
  if(image){var im=dmk('img');im.alt='';im.onerror=function(){ai.textContent=fallback};im.src=image;ai.appendChild(im)}else ai.textContent=fallback;
  var ab=dmk('div','ab');ab.appendChild(dmk('div','al',label));ab.appendChild(dmk('div','at',title));if(sub)ab.appendChild(dmk('div','as',sub));if(sub2)ab.appendChild(dmk('div','as',sub2));
  var st=ts&&+ts.start,en=ts&&+ts.end;
  if(isSong&&st&&en>st){var pb=dmk('div','pb'),pf=dmk('div','pf'),pt=dmk('div','pt'),a1=dmk('span'),a2=dmk('span',null,tm(en-st));pb.appendChild(pf);pt.appendChild(a1);pt.appendChild(a2);ab.appendChild(pb);ab.appendChild(pt);
   tk=function(){var n=Math.min(Date.now()-st,en-st);pf.style.width=(100*n/(en-st))+'%';a1.textContent=tm(n)}}
  else if(st){var e2=dmk('div','as');ab.appendChild(e2);tk=function(){e2.textContent=tm(Date.now()-st)+' elapsed'}}
  c.appendChild(ai);c.appendChild(ab);c._tk=tk;return c}
 var lastKey='';
 function pr(){fetch('https://api.lanyard.rest/v1/users/'+C.discordId).then(function(r){return r.json()}).then(function(j){if(!j||!j.success||!j.data)return;var d=j.data,st=$('st'),ac=$('act'),cs=$('cst'),acts=d.activities||[];
  if(st){st.style.background=cols[d.discord_status]||cols.offline;st.title=d.discord_status||'offline'}
  setAvatar(d.discord_user);
  if(cs){var c4=acts.filter(function(x){return x&&x.type===4})[0];cs.textContent='';
   if(c4&&(c4.state||c4.emoji)){var e=c4.emoji;if(e&&/^\d+$/.test(String(e.id||''))){var ei=dmk('img');ei.alt='';ei.src='https://cdn.discordapp.com/emojis/'+e.id+'.'+(e.animated?'gif':'png')+'?size=32';cs.appendChild(ei)}else if(e&&e.name)cs.appendChild(dmk('span',null,String(e.name).slice(0,8)));
    if(c4.state)cs.appendChild(dmk('span',null,String(c4.state).slice(0,128)));cs.hidden=false}else cs.hidden=true}
  if(!ac)return;var node=null,key='';
  if(d.listening_to_spotify&&d.spotify){var s=d.spotify,img=/^https:\/\/i\.scdn\.co\/image\/[A-Za-z0-9]+$/.test(String(s.album_art_url||''))?s.album_art_url:'';
   key='sp'+s.track_id+(s.timestamps&&s.timestamps.start);if(key!==lastKey)node=actCard('listening on spotify',String(s.song||'').slice(0,100),'by '+String(s.artist||'').replace(/;/g,',').slice(0,100),s.album?String(s.album).slice(0,100):'',img,'♫',s.timestamps,true)}
  else{var a=acts.filter(function(x){return x&&x.type!==4&&x.name!=='Spotify'})[0];
   if(a){key='a'+a.name+a.details+a.state+(a.timestamps&&a.timestamps.start)+(a.assets&&a.assets.large_image);
    if(key!==lastKey){var lb={0:'playing',1:'streaming',2:'listening to',3:'watching',5:'competing in'}[a.type]||'doing';
     node=actCard(lb,String(a.name||'').slice(0,100),a.details?String(a.details).slice(0,100):'',a.state?String(a.state).slice(0,100):'',art(a),String(a.name||'?').charAt(0).toUpperCase(),a.timestamps,false)}}}
  if(key===lastKey)return;lastKey=key;tick=node?node._tk:null;ac.textContent='';
  if(node){while(node.firstChild)ac.appendChild(node.firstChild);ac.hidden=false;if(tick)tick()}else ac.hidden=true}).catch(function(){})}
 setInterval(function(){if(tick)tick()},1000);pr();setInterval(pr,15000)}
/* views */
var vc=$('vc'),wantCount=false;function fmt(n){return Number(n||0).toLocaleString()}
function countView(){wantCount=true;if(!C.counterApi||!vc)return;var tries=0;(function go(){if(!window._tsToken&&tries++<25)return setTimeout(go,300);if(!window._tsToken)return;
  fetch(C.counterApi+'/hit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:C.slug,token:window._tsToken})}).then(function(r){return r.json()}).then(function(j){if(j&&typeof j.views==='number')vc.textContent=fmt(j.views)}).catch(function(){})})()}
function initViews(){if(!C.counterApi||!vc||!C.slug)return;$('vw').style.display='';fetch(C.counterApi+'/views?slug='+encodeURIComponent(C.slug)).then(function(r){return r.json()}).then(function(j){if(j&&typeof j.views==='number')vc.textContent=fmt(j.views)}).catch(function(){});
 if(C.siteKey){window._tsLoad=function(){try{turnstile.render('#ts',{sitekey:C.siteKey,callback:function(t){window._tsToken=t}})}catch(e){}};
  var s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?onload=_tsLoad&render=explicit';s.async=true;document.head.appendChild(s)}
 if(wantCount)countView()}
if(C.showViews&&!C.preview&&vc){if(C.counterApi)initViews();else fetch('/site-config.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 if(j&&/^https:\/\//.test(j.counterApi||'')){C.counterApi=String(j.counterApi).replace(/\/$/,'');C.siteKey=String(j.turnstileSiteKey||'');initViews()}}).catch(function(){})}
// owner aura: sparks around the card that pulse with the music, lightning on beats, scythe-slash intro,
// decoding name, background parallax + bass zoom, glowing cursor comet
(function(){if(!C.aura)return;var box=document.querySelector('.aurabox'),cv=$('auraFx');if(!box||!cv)return;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var coarse=!(window.matchMedia&&matchMedia('(pointer:fine)').matches),x=cv.getContext('2d'),dpr=coarse?.5:Math.min(1,window.devicePixelRatio||1),W=0,H=0,P=[],Z=[],rgb=C.rgb||'255,45,111',rgb2=C.rgb2||'255,179,207',PMAX=coarse?130:220,heroVis=true;
 // glowing dots are drawn from small pre-rendered sprites (much cheaper than a gradient per dot per frame)
 var SPR={};function spr(c){if(SPR[c])return SPR[c];var o=document.createElement('canvas');o.width=o.height=64;var g2=o.getContext('2d'),gr=g2.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba('+c+',1)');gr.addColorStop(.25,'rgba('+c+',.6)');gr.addColorStop(1,'rgba('+c+',0)');g2.fillStyle=gr;g2.fillRect(0,0,64,64);return SPR[c]=o}
 var pulse=box.querySelector('.aura-pulse'),vig=$('auraVig');if('IntersectionObserver' in window)new IntersectionObserver(function(es){heroVis=es[0].isIntersecting;if(!heroVis)x.clearRect(0,0,W,H)}).observe(box);
 var bd=document.body,bgEl=$('bgv')||$('bgi'),beat=0,avg=.2,lastHit=0,AN=null,FB=null,px=0,py=0,tx=0,ty=0,lastBeat=-1;
 function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}size();window.addEventListener('resize',size);
 function spawn(f){var side=Math.random(),bx=90,by=120,cw=W-180,ch=H-200,ppx,ppy;
  if(side<.42){ppx=bx+Math.random()*cw;ppy=by+ch-4}else if(side<.71){ppx=bx+Math.random()*10;ppy=by+ch*(.25+Math.random()*.75)}else{ppx=bx+cw-Math.random()*10;ppy=by+ch*(.25+Math.random()*.75)}
  P.push({x:ppx,y:ppy,vx:(Math.random()-.5)*.35*f,vy:-(.7+Math.random()*1.6)*f,l:0,m:90+Math.random()*90,s:1.4+Math.random()*3.2,c:Math.random()<.75?rgb:(Math.random()<.5?rgb2:'255,255,255'),w:Math.random()*6.28})}
 // lightning: a jagged bolt that jumps off the card edge
 function bolt(){var bx=90,by=120,cw=W-180,ch=H-200,e=Math.random()*4|0,sx,sy,dx,dy;
  if(e===0){sx=bx+Math.random()*cw;sy=by;dx=0;dy=-1}else if(e===1){sx=bx+Math.random()*cw;sy=by+ch;dx=0;dy=1}else if(e===2){sx=bx;sy=by+Math.random()*ch;dx=-1;dy=0}else{sx=bx+cw;sy=by+Math.random()*ch;dx=1;dy=0}
  var pts=[[sx,sy]],len=40+Math.random()*80,n=7;for(var k=1;k<=n;k++){var t=k/n,j=(Math.random()-.5)*26;pts.push([sx+dx*len*t+dy*j,sy+dy*len*t+dx*j])}
  Z.push({p:pts,l:0,m:9})}
 function hookAudio(){if(AN||!AC||!MG)return;try{AN=AC.createAnalyser();AN.fftSize=512;AN.smoothingTimeConstant=.55;MG.connect(AN);FB=new Uint8Array(AN.frequencyBinCount)}catch(e){AN=null}}
 function playing(){return A.some(function(e){return e&&!e.paused})}
 var last=0,lastBg=-1;(function tick(t){requestAnimationFrame(tick);if(document.hidden||!W)return;if(t-last<(coarse?30:15))return;last=t;
  // music energy (bass bins), or a slow breath when nothing is playing
  var raw=-1;if(AN&&playing()){AN.getByteFrequencyData(FB);var sm=0;for(var b=1;b<6;b++)sm+=FB[b];raw=sm/(5*255)}
  if(raw>=0){avg=avg*.96+raw*.04;var lift=Math.max(0,raw-avg*.92)*3.2;beat=Math.max(Math.min(1,lift),beat*.86);
   if(raw>avg*1.18&&raw>.5&&t-lastHit>260){lastHit=t;hit()}}
  else beat=.12+.1*Math.sin(t/650);
  var bq=Math.round(beat*50)/50;if(bq!==lastBeat){lastBeat=bq;box.style.transform=bq>.02?'scale('+(1+bq*.022).toFixed(4)+')':'';if(pulse)pulse.style.opacity=(bq*.9).toFixed(2);if(vig)vig.style.opacity=(.2+bq*.8).toFixed(2)}
  // background parallax + bass zoom
  if(bgEl&&(Math.abs(tx-px)>.05||Math.abs(ty-py)>.05||bq!==lastBg)){lastBg=bq;px+=(tx-px)*.06;py+=(ty-py)*.06;bgEl.style.transform='translate3d('+px.toFixed(1)+'px,'+py.toFixed(1)+'px,0) scale('+(1.06+beat*.05).toFixed(3)+')'}
  if(!heroVis)return;var f=1+beat*1.6,want=(coarse?2:3)+Math.round(beat*(coarse?4:6));for(var k=0;k<want;k++)if(P.length<PMAX)spawn(f);
  if(Math.random()<.004)bolt();
  x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
  for(var i=P.length-1;i>=0;i--){var p=P[i];p.l++;p.w+=.08;p.x+=p.vx+Math.sin(p.w)*.35;p.y+=p.vy;p.vy*=.995;var a=1-p.l/p.m;if(a<=0){P.splice(i,1);continue}
   var r=p.s*(.6+a*.8)*(1+beat*.5)*4;x.globalAlpha=a*.9;x.drawImage(spr(p.c),p.x-r,p.y-r,r*2,r*2)}x.globalAlpha=1;
  for(var z=Z.length-1;z>=0;z--){var q=Z[z];q.l++;var al=1-q.l/q.m;if(al<=0){Z.splice(z,1);continue}
   x.lineJoin='round';x.shadowBlur=14;x.shadowColor='rgb('+rgb+')';
   [[5,'rgba('+rgb+','+(al*.55).toFixed(3)+')'],[1.6,'rgba(255,255,255,'+al.toFixed(3)+')']].forEach(function(st){x.lineWidth=st[0];x.strokeStyle=st[1];x.beginPath();q.p.forEach(function(pt,ix){ix?x.lineTo(pt[0],pt[1]):x.moveTo(pt[0],pt[1])});x.stroke()});
   x.shadowBlur=0}
  x.globalCompositeOperation='source-over'})(0);
 var hitT=0;function hit(){box.classList.add('hit');clearTimeout(hitT);hitT=setTimeout(function(){box.classList.remove('hit')},110);if(Math.random()<.55)bolt();for(var k=0;k<(coarse?6:12);k++)if(P.length<PMAX+40)spawn(2.4)}
 window.addEventListener('pointermove',function(e){tx=-(e.clientX/innerWidth-.5)*22;ty=-(e.clientY/innerHeight-.5)*16},{passive:true});
 var card=$('card');if(card)card.addEventListener('pointermove',function(e){var r=card.getBoundingClientRect();card.style.setProperty('--mx',(e.clientX-r.left)+'px');card.style.setProperty('--my',(e.clientY-r.top)+'px')});
 // name decodes out of random glyphs
 var nm=document.querySelector('.name'),orig=nm?nm.textContent:'',sT=0,sLast=0;
 function scramble(){if(!nm||!orig)return;var G='ABDEHKMNRSXZ01#$%&*+<>/ΣΨΩ',n=orig.length,fr=0,tot=n*2+12;clearInterval(sT);
  sT=setInterval(function(){fr++;var o='';for(var i=0;i<n;i++)o+=(fr>i*2+8||orig[i]===' ')?orig[i]:G[Math.random()*G.length|0];nm.textContent=o;if(fr>=tot){clearInterval(sT);nm.textContent=orig;nm.style.whiteSpace=''}},38);nm.style.whiteSpace='nowrap'}
 if(nm)nm.addEventListener('pointerenter',function(){var t=Date.now();if(t-sLast>1600){sLast=t;scramble()}});
 // overlay canvas: cursor comet (mouse only) + scythe slashes where you click/tap (any pointer)
 var cc=$('auraCur'),fine=!!(window.matchMedia&&matchMedia('(pointer:fine)').matches);if(cc){var cx=cc.getContext('2d'),T=[],SL=[],SP=[],cw2=0,ch2=0,ovOn=false;
  var od=Math.min(2,window.devicePixelRatio||1);function cs(){cw2=innerWidth;ch2=innerHeight;cc.width=cw2*od;cc.height=ch2*od;cx.setTransform(od,0,0,od,0,0)}cs();window.addEventListener('resize',cs);
  if(fine)window.addEventListener('pointermove',function(e){T.push({x:e.clientX,y:e.clientY,l:0});wake()},{passive:true});
  addEventListener('pointerdown',function(e){if(bd.classList.contains('locked')||e.target.closest('#sv,input,textarea,select'))return;
   var r=38+Math.random()*34,rot=Math.random()*6.283,ccx=e.clientX-Math.cos(rot)*r,ccy=e.clientY-Math.sin(rot)*r;SL.push({x:ccx,y:ccy,r:r,a:rot,l:0,dir:Math.random()<.5?1:-1});
   for(var k=0;k<12;k++){var an=rot+(Math.random()-.5)*2.4,sp=2+Math.random()*5;SP.push({x:e.clientX,y:e.clientY,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp-1,l:0,m:24+Math.random()*20})}
   wake()},{passive:true});
  function wake(){if(!ovOn){ovOn=true;requestAnimationFrame(ct)}}
  function ct(){if(!T.length&&!SL.length&&!SP.length){cx.clearRect(0,0,cw2,ch2);ovOn=false;return}requestAnimationFrame(ct);cx.clearRect(0,0,cw2,ch2);
   cx.globalCompositeOperation='lighter';cx.lineCap='round';cx.lineJoin='round';
   for(var i=T.length-1;i>=0;i--){T[i].l++;if(T[i].l>22)T.splice(i,1)}if(T.length>40)T.splice(0,T.length-40);
   if(T.length){for(var j=1;j<T.length;j++){var a=1-T[j].l/22,w=(j/T.length)*7*a+.5;cx.strokeStyle='rgba('+rgb+','+(a*.7).toFixed(3)+')';cx.lineWidth=w*2.2;cx.beginPath();cx.moveTo(T[j-1].x,T[j-1].y);cx.lineTo(T[j].x,T[j].y);cx.stroke();
     cx.strokeStyle='rgba(255,255,255,'+(a*.85).toFixed(3)+')';cx.lineWidth=w*.6;cx.stroke()}
    var hd=T[T.length-1],gg=cx.createRadialGradient(hd.x,hd.y,0,hd.x,hd.y,16+beat*14);gg.addColorStop(0,'rgba(255,255,255,.8)');gg.addColorStop(.3,'rgba('+rgb+',.5)');gg.addColorStop(1,'rgba('+rgb+',0)');
    cx.fillStyle=gg;cx.beginPath();cx.arc(hd.x,hd.y,16+beat*14,0,6.283);cx.fill()}
   // scythe slash: a crescent that is drawn in 6 frames, then fades
   for(var s2=SL.length-1;s2>=0;s2--){var q=SL[s2];q.l++;if(q.l>34){SL.splice(s2,1);continue}
    var pr=Math.min(1,q.l/6),al=q.l<8?1:1-(q.l-8)/26,span=2.5,st=q.a-q.dir*span/2,steps=18,n2=Math.max(2,Math.round(steps*pr));
    for(var pass=0;pass<2;pass++){cx.beginPath();for(var k2=0;k2<=n2;k2++){var t=k2/steps,ang=st+q.dir*span*t,rr=q.r*(1+.18*Math.sin(t*3.14)),px2=q.x+Math.cos(ang)*rr,py2=q.y+Math.sin(ang)*rr;k2?cx.lineTo(px2,py2):cx.moveTo(px2,py2)}
     cx.strokeStyle=pass?'rgba(255,255,255,'+al.toFixed(3)+')':'rgba('+rgb+','+(al*.7).toFixed(3)+')';cx.lineWidth=pass?2:9;cx.shadowBlur=pass?0:18;cx.shadowColor='rgb('+rgb+')';cx.stroke()}
    cx.shadowBlur=0}
   for(var s3=SP.length-1;s3>=0;s3--){var sp2=SP[s3];sp2.l++;var a3=1-sp2.l/sp2.m;if(a3<=0){SP.splice(s3,1);continue}sp2.x+=sp2.vx;sp2.y+=sp2.vy;sp2.vx*=.94;sp2.vy=sp2.vy*.94+.12;
    cx.strokeStyle='rgba(255,'+(140+(sp2.l*3|0))+',150,'+a3.toFixed(3)+')';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(sp2.x,sp2.y);cx.lineTo(sp2.x-sp2.vx*2.2,sp2.y-sp2.vy*2.2);cx.stroke()}
   cx.globalCompositeOperation='source-over'}}
 // embers + ash drifting up through the background, faster and brighter on the beat
 var ac=$('auraAsh');if(ac){var ax=ac.getContext('2d'),E=[],aw=0,ah=0,NE=fine?40:18;
  var ad=fine?1:.6;function as(){aw=innerWidth;ah=innerHeight;ac.width=aw*ad;ac.height=ah*ad;ax.setTransform(ad,0,0,ad,0,0)}as();window.addEventListener('resize',as);
  function ember(y){return{x:Math.random()*aw,y:y==null?ah+10:y,s:.6+Math.random()*2.2,v:.25+Math.random()*.7,w:Math.random()*6.28,ws:.01+Math.random()*.03,h:Math.random()<.7,f:Math.random()*6.28}}
  for(var e2=0;e2<NE;e2++)E.push(ember(Math.random()*ah));var al2=0;
  (function at(t){requestAnimationFrame(at);if(document.hidden||t-al2<30)return;al2=t;ax.clearRect(0,0,aw,ah);ax.globalCompositeOperation='lighter';
   for(var i=0;i<E.length;i++){var p=E[i];p.w+=p.ws;p.f+=.07;p.y-=p.v*(1+beat*3);p.x+=Math.sin(p.w)*.5;if(p.y<-12)E[i]=p=ember();
    var tw=.55+.45*Math.sin(p.f),r=p.s*(1+beat*.8)*3.5;ax.globalAlpha=tw*.85;ax.drawImage(spr(p.h?rgb:'255,200,170'),p.x-r,p.y-r,r*2,r*2)}ax.globalAlpha=1;ax.globalCompositeOperation='source-over'})(0)}
 // page change: a light slash wipes across, the new page glitches in and its heading decodes
 var pgs=[].slice.call(document.querySelectorAll('.hero,.page')),curPg=-1,wT=0;if(pgs.length>1&&'IntersectionObserver' in window)bd.classList.add('pgmode');
 function decode(h){if(!h||h.dataset.dc)return;var o=h.textContent,G='ABDEHKMNRSXZ01#$%&*+<>/ΣΨΩ',fr=0,n=o.length;h.dataset.dc=1;
  var iv=setInterval(function(){fr++;var out='';for(var i=0;i<n;i++)out+=(fr>i+4||o[i]===' ')?o[i]:G[Math.random()*G.length|0];h.textContent=out;if(fr>n+4){clearInterval(iv);h.textContent=o;delete h.dataset.dc}},34)}
 function shatter(sec,mode){if(!sec||!sec.offsetParent||!sec.animate)return;if(sec._sh){sec._sh.remove();sec._sh=null}
  var w=sec.offsetWidth,h=sec.offsetHeight,box=document.createElement('div'),n=w<500?5:7,cuts=[0],k;box.className='shards '+mode;box.setAttribute('aria-hidden','true');
  box.style.cssText='left:'+sec.offsetLeft+'px;top:'+sec.offsetTop+'px;width:'+w+'px;height:'+h+'px';
  for(k=1;k<n;k++)cuts.push(k/n+(Math.random()-.5)*.08);cuts.push(1);
  var dur=mode==='in'?720:440;
  for(k=0;k<n;k++){var c=sec.cloneNode(true);c.classList.remove('shd','gone');c.style.width=w+'px';c.style.clipPath='inset('+(cuts[k]*100).toFixed(2)+'% -40px '+((1-cuts[k+1])*100).toFixed(2)+'% -40px)';box.appendChild(c);
   var dx=(k%2?1:-1)*(40+Math.random()*120),dy=(Math.random()-.5)*30,sk=(Math.random()-.5)*16,rgbf='drop-shadow('+(-dx*.06).toFixed(1)+'px 0 rgba(0,240,255,.85)) drop-shadow('+(dx*.06).toFixed(1)+'px 0 rgba(255,0,90,.9))',
    far={transform:'translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px) skewX('+sk.toFixed(1)+'deg)',opacity:0,filter:rgbf},
    mid={transform:'translate('+(-dx*.12).toFixed(1)+'px,0) skewX('+(-sk*.3).toFixed(1)+'deg)',opacity:1,filter:rgbf},home={transform:'none',opacity:1,filter:'none'};
   c.animate(mode==='in'?[far,mid,home]:[home,mid,far],{duration:dur,delay:Math.random()*(mode==='in'?140:90),easing:mode==='in'?'cubic-bezier(.2,.8,.2,1)':'cubic-bezier(.6,0,.8,.4)',fill:'both'})}
  sec.parentNode.appendChild(box);sec._sh=box;sec.classList.add(mode==='in'?'shd':'gone');if(mode==='in')sec.classList.remove('gone');
  setTimeout(function(){if(sec._sh!==box)return;box.remove();sec._sh=null;
   if(mode==='in'){sec.classList.remove('shd');decode(sec.querySelector('h2'))}},dur+160)}
 if(pgs.length&&'IntersectionObserver' in window){var pio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var i=pgs.indexOf(e.target);if(i===curPg)return;
   var first=curPg<0,pv=curPg;curPg=i;pgs.forEach(function(p,j){p.classList.toggle('cur',j===i)});if(first||bd.classList.contains('locked'))return;
   bd.classList.remove('wiping');void bd.offsetWidth;bd.classList.add('wiping');clearTimeout(wT);wT=setTimeout(function(){bd.classList.remove('wiping')},850);var prev=pgs[pv];if(prev&&prev!==e.target)shatter(prev.querySelector('.sec'),'out');var ns=e.target.querySelector('.sec');if(ns)shatter(ns,'in');else decode(e.target.querySelector('h2'))})},{threshold:.55});
  pgs.forEach(function(p){pio.observe(p)})}
 // links lean toward the cursor
 if(fine)[].forEach.call(document.querySelectorAll('.link'),function(l){l.addEventListener('pointermove',function(e){var r=l.getBoundingClientRect();l.style.transform='translate('+((e.clientX-r.left-r.width/2)*.08).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.25).toFixed(1)+'px)'});
  l.addEventListener('pointerleave',function(){l.style.transform=''})});
 // go idle for a while and Death starts watching; any input sends him away
 var eyes=$('auraEyes'),idleT=0;function idle(){clearTimeout(idleT);if(bd.classList.contains('watch'))bd.classList.remove('watch');
  idleT=setTimeout(function(){var sv=$('sv');if(document.hidden||bd.classList.contains('locked')||(sv&&!sv.hidden)){idle();return}bd.classList.add('watch')},22000)}
 if(eyes){['pointermove','pointerdown','keydown','wheel','touchstart','scroll'].forEach(function(ev){addEventListener(ev,idle,{passive:true})});idle();
  if(fine)addEventListener('pointermove',function(e){if(!bd.classList.contains('watch'))return;eyes.style.setProperty('--ex',(40+e.clientX/innerWidth*20).toFixed(1)+'%')},{passive:true})}
 document.querySelectorAll('.sec').forEach(function(sec){var e=document.createElement('i');e.className='aura-edge';sec.insertBefore(e,sec.firstChild);
  var h=sec.querySelector('h2');if(h){var k=(sec.className.match(/sec-(\w+)/)||[])[1]||'';h.setAttribute('data-k',{about:'who',facts:'info',staff:'crew',gal:'photos',favs:'faves',custom:'more'}[k]||k)}
  [].forEach.call(sec.querySelectorAll('.fact,.mate,.game,.album,.gal figure'),function(x,n){x.style.setProperty('--i',n)})});
 var en=$('enter');function boom(){bd.classList.remove('boom');void bd.offsetWidth;bd.classList.add('boom');setTimeout(function(){bd.classList.remove('boom')},1100)}
 function go(){hookAudio();setTimeout(scramble,500)}
 if(en)en.addEventListener('click',function(){var sl=$('slash');if(sl)sl.style.setProperty('--sa',(Math.atan2(-.24*innerHeight,innerWidth)*180/Math.PI).toFixed(2)+'deg');bd.classList.add('slashing');setTimeout(function(){bd.classList.remove('slashing')},1400);setTimeout(boom,330);setTimeout(go,60)});
 else{setTimeout(boom,400);go()}})();
// server tag: show the server's real tag text + badge
(function(){var t=$('stagT'),b=$('stagB');if(!t)return;fetch('/site-config.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 var api=j&&/^https:\/\//.test(j.counterApi||'')?String(j.counterApi).replace(/\/$/,''):'';if(!api)return;
 return fetch(api+'/server-tag').then(function(r){return r.ok?r.json():null}).then(function(g){if(!g||!g.tag)return;
  t.textContent=String(g.tag).slice(0,8);if(/^https:\/\/cdn\.discordapp\.com\/[\w\/.-]+(\?[\w=&]*)?$/.test(g.badge||'')){b.src=g.badge;b.style.borderRadius='0'}
  var a=$('stag');if(a&&g.name)a.title=String(g.name).slice(0,60)+' \u00b7 join the server'}).then(function(){
  // exclusive tags (e.g. preem): shown only when this page's owner is wearing it on Discord
  if(!C.slug)return;return fetch(api+'/page-tags').then(function(r){return r.ok?r.json():null}).then(function(d){var x=d&&d.tags&&d.tags[C.slug],s0=$('stag');
   if(!x||!x.tag||!s0||!/^[a-z0-9-]{2,32}$/i.test(x.invite||''))return;var e=document.createElement('a');e.className='stag xtag';e.href='https://discord.gg/'+x.invite;e.target='_blank';e.rel='noopener';
   e.title=String(x.name||x.invite).slice(0,60)+' \u00b7 exclusive tag';
   if(/^https:\/\/cdn\.discordapp\.com\/[\w\/.-]+(\?[\w=&]*)?$/.test(x.badge||'')){var im=document.createElement('img');im.src=x.badge;im.alt='';im.style.borderRadius='0';e.appendChild(im)}
   var bb=document.createElement('b');bb.textContent=String(x.tag).slice(0,8);e.appendChild(bb);s0.parentNode.insertBefore(e,s0.nextSibling)})})}).catch(function(){})})();
// staff list: hide anyone whose live rank (from their Discord roles) is just "member"
var mates=document.querySelectorAll('.mate[data-s]');
if(mates.length&&!C.preview)fetch('/site-config.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 var api=j&&/^https:\/\//.test(j.counterApi||'')?String(j.counterApi).replace(/\/$/,''):'';if(!api)return;
 return fetch(api+'/stats').then(function(r){return r.json()}).then(function(s){var rk=(s&&s.ranks)||{},left=0;
  var RO=['owner','co-owner','admin','mod','helper','staff','member'],par=mates[0].parentNode,arr=[].slice.call(mates);
  arr.forEach(function(m){var r=rk[m.getAttribute('data-s')];if(r==='member'){m.style.display='none';return}left++;
   if(RO.indexOf(r)>=0&&!m.querySelector('.mrk')){var c=document.createElement('span');c.className='mrk r-'+r;c.textContent=r;m.appendChild(c)}});
  arr.map(function(m,i){var r=RO.indexOf(rk[m.getAttribute('data-s')]);return[r<0?5.5:r,i,m]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).forEach(function(e){par.appendChild(e[2])});
  if(left)return;var sec=document.querySelector('.sec-staff');if(!sec)return;var wrap=sec.closest('.page')||sec,pi=[].indexOf.call(document.querySelectorAll('.page'),wrap);
  wrap.style.display='none';var d=pi>=0&&document.querySelector('#dots button[data-i="'+(pi+1)+'"]');if(d)d.style.display='none'})}).catch(function(){})
})();`;

if (typeof module !== 'undefined') module.exports = { buildPage, PRESETS, FONTS, BODY_FONTS, LINK_TYPES, CHOICES, DEFAULTS, SITE_SETTINGS, esc, safeUrl, safeSlug, safeMediaPath };
