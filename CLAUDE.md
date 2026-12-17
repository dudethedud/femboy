# femboii.com — bio-link site

Static guns.lol-style profile pages for the owner (sour) and the staff of the Discord server Soft Hearts (discord.gg/femboii).
Hosted free on **GitHub Pages** from the `main` branch, repo root. Every push to `main` deploys in 1–2 minutes.

## Layout
```
index.html          GENERATED front page: staff hierarchy by rank + live stats (views, online now) + make-your-page / templates links
templates.html      GENERATED femboii.com/templates: everyone's shared templates (loaded live from the API), preview + "use" (-> /dashboard/?template=<id>)
site-nav.js         the shared top bar (logo, Home / Templates / Make your page / Discord, who's logged in + link to their page) on the front page, /templates and the dashboard (`<nav id="sitenav">`, `data-compact` in the dashboard). It also takes a login that came back with #session=
tpl.js              shared template card + mini preview (`TPL.card`, `TPL.demoCfg`), used by /templates and the dashboard
404.html            GENERATED: sends old /slug/ links to /slug
<slug>.html         GENERATED page for femboii.com/<slug> (has <base href="/profiles/<slug>/"> so media paths resolve)
og.jpg              link-preview banner for femboii.com itself (1200×630, rendered with Playwright: "soft hearts", site icon, discord.gg/femboii)
CNAME               "femboii.com" for GitHub Pages — never delete or edit
site-config.json    API settings shared by every page (counterApi = the Worker URL, also used for submissions; turnstileSiteKey)
favicon.ico, apple-touch-icon.png, icon-192/512.png, site.webmanifest   site icon (manga girl with a straw, chosen by sour; small sizes are a face crop); pages with an avatar use it as their tab icon instead
dashboard/          the profile builder at femboii.com/dashboard
  template.js         THE page generator: buildPage(cfg, media, opts) + all options (PRESETS, FONTS, CHOICES, DEFAULTS)
  index.html          the builder UI (form is generated from the schema `S` inside it) + "Put it online" (Discord login, name request, upload)
  admin.html          owner-only (Discord login with an ADMIN_IDS id, or ADMIN_KEY): publish/reject held submissions, take pages down, ban, map Discord roles -> ranks, preview submissions
tools/build.js      build every <slug>.html, index.html and 404.html from profiles/
tools/site.js       front page + 404 generators, ROLES (rank order), RESERVED slugs
tools/intake.js     run by the submissions workflow: submission -> checked + ffmpeg-compressed files -> PR
.github/workflows/  submissions.yml (every 10 min: new submissions -> PRs), build.yml (rebuild pages on push to main)
counter/            Cloudflare Worker + D1: view counter AND submission API (worker.js, schema.sql, SETUP.md)
profiles/<slug>/    one folder per profile page (source; no html in here)
  profile.json        all settings for the page + "_media" map of its files + "_role" (rank at submission time; the live rank comes from the API)
  media files         background.mp4/.jpg, poster.jpg, avatar.*, gallery/, music/, badges/, games/
```
`profiles/sour/` is the owner's page (Death from *Puss in Boots: The Last Wish*, hot pink-red `#FF2D6F`, clean Inter type, liquid glass, full-screen pages with dot nav). Background = 30 s of the Puss vs Death fight (2:16–2:46 of the Movieclips upload), letterbox-cropped, video is muted; page music is `music/evil-j0rdan.mp3` (EVIL J0RDAN — Playboi Carti). Display name `sour_salty` (no separate username). No badges, trails, tilt or rotating text, but it has the **owner-only aura pack**: build.js passes `owner: cfg._role === 'owner'` to `buildPage`, which adds `body.aura`, a `.aurabox` around the card (spinning conic glow `.aura-glow`, rising sparks on `#auraFx`, light running round the edge `.aura-edge`, cursor spotlight `.aura-spot`), a shining/glowing name, orbit + shockwave rings on the avatar, a gold `♛ owner` pill (`.opill`) and a shockwave on enter. Aura v2 (also owner-only): a **scythe-slash intro** on the enter click (`#slash`: a glowing line along the cut, then the screen splits apart), **music-reactive** card/glow/sparks/background (`initAC` also runs for `C.aura`; an analyser on the master gain sets `--beat` on body; strong bass hits add `body.hit` = name RGB-split glitch + spark burst + lightning), **lightning bolts** off the card edge, the **name decoding** out of random glyphs after enter and on hover, **background parallax** + bass zoom, and a glowing **cursor comet** (`#auraCur`, mouse only). Aura v3 (owner-only too): **scythe slashes** where you click/tap (glowing crescent + sparks on `#auraCur`, which also draws the comet and only runs while something is moving), **embers** drifting up behind the pages (`#auraAsh`, faster on the beat), a **red vignette** that pulses with the bass (`#auraVig`), a **light-slash wipe** + RGB glitch + heading decode when the page changes (`#auraWipe`, `body.wiping`, `.hero`/`.page` get `.cur`), **boxes glitch apart into strips** when you leave a page and fly back together on the next (`shatter()`: temporary clipped clones in `.shards`, the real box is hidden with `.gone`/`.shd` meanwhile, tiles cascade in after), **magnetic glinting links**, and after 22 s idle **Death's eyes** open in the dark with "death is watching" (`#auraEyes`, `body.watch`; any input closes them; not while the photo viewer is open). Performance rules for the aura (it was laggy on iPad): never set per-frame CSS variables on `body` (the beat goes straight to the aurabox transform and the opacity of `.aura-pulse` / `#auraVig`), no animated blurs or `--aa` spins on big layers, glow dots are drawn from cached sprites (`spr()`), canvases run at reduced resolution on touch screens (sparks 0.5×, embers 0.6×), the sparks stop when the card is off-screen, looping animations pause on pages you aren't on (`body.pgmode` + `.cur`), and owner sections don't use live backdrop blur. The owner staff box has big cards with spinning avatar rings; every page's staff list gets live rank chips (`.mrk`) and is sorted by rank. The aura CSS is only emitted for owner pages; reduced-motion turns it all off. No dashboard option turns it on; only `_role` owner (ADMIN_IDS) gets it. Live Discord presence via Lanyard (`presence`, `discordId`, `discordAvatar`): status dot, Discord pfp, custom status, activity/Spotify card — data is fetched by visitors' browsers from api.lanyard.rest, nothing is stored in the repo. Link preview image is `profiles/sour/og.jpg` (1200×630 banner). sour shows his age (18) and country on his own page. sour decided ages are allowed on staff pages too; the text check only flags ages under 13 (Discord's minimum).

## How pages are made
- A page = `profiles/<slug>/profile.json` run through `dashboard/template.js`, written to `/<slug>.html`.
- **Never edit generated html (`/<slug>.html`, `/index.html`, `/404.html`) by hand.** Change `profile.json` (or the template / tools/site.js), then rebuild. The build workflow also rebuilds on every push to main:
  ```
  node tools/build.js sour        # one page (+ front page and 404)
  node tools/build.js --all       # every page (do this after any template.js change)
  node tools/build.js --all --check   # just verify media files exist
  ```
- `profile.json` keys are the template's `DEFAULTS` (see template.js) plus lists: `badges[{text,tip}]`, `links[{type,url,label}]`, `tracks[{name}]`, `facts[{k,v}]`, `games[{name}]` (shown with square icons under the info facts), `gallery[{caption}]`, `favs[{name,cat}]`, `bio[]`, `titles[]`.
- `_media` (paths relative to the page folder): `avatar, background, bgType ('video'|'image'), poster, cursor, ogImage, badges[], tracks[], gallery[], games[], favs[]` (games = square icons, e.g. `games/hitman.jpg`). List entries line up by index with the matching list in the config (badges[i] ↔ _media.badges[i], etc.).
- Dashboard exports (`<slug>.zip`) contain `<slug>/index.html`, `profile.json` (with `_media`) and media: put the folder at `profiles/<slug>/`, delete its index.html, add `"_role"`, then `node tools/build.js --all`.
- Ranks (highest first): owner, co-owner, admin, mod, helper, staff, member (`ROLES` in tools/site.js; `RANKS` in the worker is the same list). Nobody sets their own: it comes from their Discord roles, mapped in admin.html; ADMIN_IDS are always owner. The front page regroups cards live from `/stats` ranks; `_role` is only the fallback for the static html. Staff lists on profile pages (`showStaff`) leave out members: build.js skips `_role` member, and the page hides anyone whose live `/stats` rank is member (hiding the whole staff screen + its dot if nobody is left).

## Dashboard login + autosave
The dashboard opens behind a **login gate** (`#gate`): you log in with Discord before you can build. Work then **saves by itself**: settings (no files) go to the account via the worker's `GET/POST /me/draft` (D1 table `drafts`, max 200 KB, every ~2.5 s after a change and when the tab is hidden), and settings + files go to this browser's IndexedDB as the hidden `__current` record in `femboii-designs` (not listed in My designs, tagged with the Discord id so a shared computer doesn't show someone else's design). On login: this browser's autosave, or the account's copy if it's newer (e.g. another device; local files are matched by list position), or the live page (`loadLive`) if nothing else exists. The header shows a green "Saved" dot.

## Shared templates
Anyone logged in can share their page's **look** from the dashboard (🎨 Templates → Share my look): only colour/select/range/switch settings (`lookOf()`, same fields as "Use look only"), never text, links or pictures. The worker's `cleanLook()` keeps only plain values (short strings checked with `badName()`), the template name goes through `badName()` too, max 8 per account. "include the background from my live page" stores the path of the sharer's live background (`/profiles/<slug>/...`, looked up by the worker from their profile.json); using such a template downloads that file into the builder like a new upload. Routes: `GET /templates?sort=top|new`, `POST /templates/use` (once per visitor/day), `POST /me/templates`, `POST /me/templates/delete` (own, or any for ADMIN_IDS: sour removes bad ones from /templates). D1 table `templates`. The bot logs 🎨 shares and 🗑️ admin removals. Using one auto-saves the current design to My designs first.

## Adding a page (anyone in the Soft Hearts server)
1. They open femboii.com/dashboard, build their page, press **Put it online** and **log in with Discord** (via sour's bot's Discord app; the bot checks they're in the server).
2. They pick a page name and get it **straight away** (no approval). `badName()` in worker.js refuses slurs, sexual words and hate terms (leetspeak-aware, e.g. n1gg4); the bot logs every refused try (🚫, masked) and every taken name (🆕) in the alert channel. One page per Discord account; banned accounts can't log in.
3. They press **Send my page**. Files upload as base64 pieces into D1 (limits: 45 MB total, background 25 MB, songs 15 MB, pictures 4–5 MB; 6 sends a day).
4. Pressing Send makes the worker start the submissions workflow right away (workflow_dispatch via `GITHUB_TOKEN`; the 10-min cron is only a fallback). It opens a PR `submission/<slug>` containing only `profiles/<slug>/`: files checked by magic bytes, then compressed with ffmpeg (video -> 720p H.264 ≤45 s, songs -> 160k mp3, pictures resized per use; this also strips EXIF/GPS), settings limited to known options, rank from their roles. The PR body lists every bit of text on the page.
5. **Publishing is automatic**: if the text check finds nothing (or the send only changes looks — `notStyleOnly()` in intake.js), the intake builds the html into the PR and squash-merges it (`mergeWhenReady()` waits until GitHub has finished checking the PR after the push and retries a "not mergeable" answer for about 2 minutes, so it never needs a manual merge); the alert says 🆕 new / ✅ update / 🎨 restyle and the bot DMs them that it's live.
6. **Flagged sends are held**: `checkText()` in intake.js flags ages under 13, emails, phone numbers, sexual words, slurs (leetspeak-aware), name/school/address phrases and links outside `LINK_HOSTS`. The PR stays open, the alert says 🚩 with the flags, the person is DM'd that sour will check it. sour reviews in admin.html and presses **publish** (worker squash-merges; build.yml regenerates html) or **reject** (closes the PR, optional reason DM'd). A re-send updates the same PR.
   The check also runs on a "shape" spelling (`shape()` / `SHAPED` in intake.js: leetspeak, j/l/i look-alikes, repeated letters squeezed, spaced-out letters joined) so dodges like "IORKiN my peanits" or "p e n i s" are caught; `SHAPE_OK` lists innocent look-alikes (peanuts, peninsula, …). Run `node -e "…checkText…"` over `profiles/*/profile.json` after changing it to spot false positives.
7. **Pictures are not checked automatically.** If a bad page gets through, admin.html → **take down** (`/admin/takedown`): one commit on main deletes `profiles/<slug>/` and `<slug>.html`, closes open PRs for it, optionally bans the owner; the bot logs 🗑️.
Media stays in the repo (GitHub Pages ~1 GB): D1 can't serve big files within the free Worker CPU limit, which is why only pending uploads live there. The intake refuses new pages past 900 MB.
By hand: put `profile.json` + media in `profiles/<slug>/` (slug: lowercase `a-z 0-9 _ -`, max 32 chars, not in `RESERVED` in tools/site.js), set `_role`, run `node tools/build.js --all`, preview, PR.

Every page reps the server: a Discord-style **server tag pill** (`SERVER_TAG` in template.js, after the username, links to discord.gg/femboii). The worker's `GET /server-tag` finds the real tag text + badge from someone wearing it (ADMIN_IDS first, then page owners, then the member list; `primary_guild` on the Discord user) and caches it an hour; the page shows "soft hearts" + the site icon until/unless that loads.
Exclusive tags: `EXTRA_TAG_INVITES` in worker.js (now `['preem']`, discord.gg/preem). `GET /page-tags` looks up each page owner's `primary_guild` (approved accounts + the owner as `sour`), cached 10 min; a page whose owner wears one of those tags gets a second, gold-glowing pill (`.xtag`) after the Soft Hearts one, linking to that server's invite.
Dashboard extras: **automatic game icons** (typing a game name fills its icon: `gameIcons()` in dashboard/index.html searches Steam through the worker's `GET /game-search` (cached a day) and the App Store straight from the browser (iTunes search allows CORS), scores names with `gscore()` + `GAME_ALIAS` for short names like gta 5 / cs2, crops to a 256 px square JPG in a canvas and uses it like an uploaded file; an uploaded picture always wins; one lookup at a time), **My designs** (header button: saves the whole design, files included, in the visitor's browser via IndexedDB `femboii-designs`, max 12; Open / Use look only (colours, fonts, effects, background) / Save over it / Delete; the current design is auto-saved (`backupCurrent()`, newest 3 kept, never duplicates) before Load save file, Start over, Open or Use look only; list-row files are stored by list name + position), theme gallery (cards for every `PRESETS` entry), **Match my background** (samples the background picture/video frame in a canvas and sets the six colours), avatar frames (`avatarRing`: spin, static, glow, rainbow, pulse, sparkle, none).
**Gallery albums + story viewer**: `galleryStyle` grid (max 9) or albums (max 40; `gallery[i].cat` = album name, optional `credit` shown small in the viewer). Albums show as fanned photo stacks whose covers flip through their photos; tapping one opens the story viewer `#sv` (also used by the grid): progress bars, auto-advance every `gallerySpeed` s (2–12) then on to the next album, tap left/right thirds, swipe sideways, swipe down or Esc to close, hold or ⏸ to pause, arrow keys, album chips, blurred backdrop + slow zoom. GIFs work as pictures. The data reaches the runtime as `C.albums` (paths already through `safeMediaPath`, text through `txt`). Owner pages also get restyled sections (tinted glass, edge light, numbered kicker headings, staggered tile entrance).
More options: `animBg` (aurora, gradient, lava, starfield, matrix, grid; only used when there's no background file; starfield/matrix draw on `#abg` canvas), `cardBorderStyle` (subtle, none, gradient = `.cbd` element, neon, double, dashed, retro), `clickFx` (hearts, stars, sparkles, confetti, ripple; pointerdown so phones too; drawn on `#tr` together with the trail), trails hearts/stars/bubbles, **favourites** section (`favs[{name,cat}]` + `_media.favs[]` = `favs/fav-N.*`, grouped by category, title `favsTitle`) and a free **custom section** (`customTitle`, `customText`).

## Changing the template / dashboard
- Every new option needs: a value list in `CHOICES` (if it's a choice), a default in `DEFAULTS`, handling in `buildPage`, and a field in the dashboard schema `S` in `dashboard/index.html`.
- **Security rules (keep them):** all user text goes through `esc()`; links through `safeUrl()` (https/http only); media paths through `safeMediaPath()`; numbers through `num()`, choices through `pick()`. Runtime JS is the constant `RUNTIME_JS` string and reads settings only from the JSON object `C` (serialised with `jsData()`). Never interpolate user values into script or style text.
- After template changes: `node tools/build.js --all`, then check pages on desktop and phone sizes.

## Media guidelines
- Background video: H.264 MP4, ~1280×720, under ~20 MB, loops cleanly, `+faststart`:
  `ffmpeg -i in.mp4 -c:v libx264 -preset veryfast -crf 26 -movflags +faststart -vf scale=1280:-2 out.mp4` (add `-an` unless the page uses the video's sound via `useVideoSound`).
- Images: JPG/WebP, ≤ 1600 px wide, under ~3 MB. Music: MP3 under ~8 MB. Badge images: tiny PNGs.
- Keep the whole repo well under GitHub Pages' ~1 GB.

## API (view counter + submissions)
`counter/worker.js`, deployed as Worker `femboii-views` at https://femboii-views.femboii.workers.dev with D1 database `femboii-views` (binding `DB`). Counts once per visitor per page per day, only after the enter click and a passed human check; stores no IPs (salted daily hash). `/stats` feeds the front page. Pages read `/site-config.json` at runtime. Setup and redeploy: `counter/SETUP.md`.
Discord: vars `DISCORD_APP_ID`, `GUILD_ID`, `ALERT_CHANNEL_ID`, `ADMIN_IDS` (sour = 341125634682257409); OAuth redirect `https://femboii-views.femboii.workers.dev/auth/callback`. Sessions are random tokens kept in the visitor's localStorage (hashed in D1), not cookies, because the API is on another domain.
**Secrets (`TURNSTILE_SECRET`, `SALT`, `ADMIN_KEY`, `ACTION_KEY`, `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN`, `GITHUB_TOKEN` = fine-grained PAT for this repo only with Actions/Contents/Pull requests read+write) live only in Cloudflare (and `ACTION_KEY` also as a GitHub Actions repo secret) — never commit them.** The repo is public. When redeploying the worker through the API, pass `keep_bindings: ["secret_text","plain_text"]` so the secrets and Discord vars survive.

## Safety & content rules
- The repo and every page are public. No real names, schools, exact locations, face photos, phone numbers or emails on any page; no secrets/tokens anywhere in the repo.
- Review staff pages before they go live: nothing hateful, sexual, or against GitHub's rules — one bad page can get the whole site taken down.
- Movie/anime footage carries a small copyright-takedown risk; keep clips short and transformed.

## Testing locally
```
python3 -m http.server 8000      # from the repo root
# open http://localhost:8000/sour.html, http://localhost:8000/ and http://localhost:8000/dashboard/
# (python's server doesn't map /sour -> sour.html like GitHub Pages does)
```
Check the browser console for errors, click the enter screen, scroll through all pages, and try a phone-sized window.

## Git / deploy
- Work on a branch and open a PR to `main`; merging deploys automatically.
- DNS is at Porkbun (4 A records → 185.199.108–111.153, CNAME `www` → dudethedud.github.io). Don't touch DNS or `CNAME` unless asked.
