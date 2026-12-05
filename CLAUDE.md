# femboii.com — bio-link site

Static guns.lol-style profile pages for the owner (sour) and the staff of the Discord server Soft Hearts (discord.gg/femboii).
Hosted free on **GitHub Pages** from the `main` branch, repo root. Every push to `main` deploys in 1–2 minutes.

## Layout
```
index.html          GENERATED front page: staff hierarchy by rank + live stats (views, online now)
404.html            GENERATED: sends old /slug/ links to /slug
<slug>.html         GENERATED page for femboii.com/<slug> (has <base href="/profiles/<slug>/"> so media paths resolve)
CNAME               "femboii.com" for GitHub Pages — never delete or edit
site-config.json    API settings shared by every page (counterApi = the Worker URL, also used for submissions; turnstileSiteKey)
favicon.ico, apple-touch-icon.png, icon-192/512.png, site.webmanifest   site icon (manga girl with a straw, chosen by sour; small sizes are a face crop); pages with an avatar use it as their tab icon instead
dashboard/          the profile builder at femboii.com/dashboard
  template.js         THE page generator: buildPage(cfg, media, opts) + all options (PRESETS, FONTS, CHOICES, DEFAULTS)
  index.html          the builder UI (form is generated from the schema `S` inside it) + "Send for review"
  admin.html          owner-only (needs ADMIN_KEY): make/revoke invite codes, see + preview submissions
tools/build.js      build every <slug>.html, index.html and 404.html from profiles/
tools/site.js       front page + 404 generators, ROLES (rank order), RESERVED slugs
tools/intake.js     run by the submissions workflow: submission -> checked files -> PR
.github/workflows/  submissions.yml (every 10 min: new submissions -> PRs), build.yml (rebuild pages on push to main)
counter/            Cloudflare Worker + D1: view counter AND submission API (worker.js, schema.sql, SETUP.md)
profiles/<slug>/    one folder per profile page (source; no html in here)
  profile.json        all settings for the page + "_media" map of its files + "_role" (rank, set by the owner only)
  media files         background.mp4/.jpg, poster.jpg, avatar.*, gallery/, music/, badges/, games/
```
`profiles/sour/` is the owner's page (Death from *Puss in Boots: The Last Wish*, hot pink-red `#FF2D6F`, clean Inter type, liquid glass, full-screen pages with dot nav). Background = 30 s of the Puss vs Death fight (2:16–2:46 of the Movieclips upload), letterbox-cropped, video is muted; page music is `music/evil-j0rdan.mp3` (EVIL J0RDAN — Playboi Carti). Kept deliberately plain: no badges, trails, tilt or rotating text. Live Discord presence via Lanyard (`presence`, `discordId`, `discordAvatar`): status dot, Discord pfp, custom status, activity/Spotify card — data is fetched by visitors' browsers from api.lanyard.rest, nothing is stored in the repo. Link preview image is `profiles/sour/og.jpg` (1200×630 banner). sour chose to show his age (18) and country on his own page; that is his call and does not relax the rule for staff pages.

## How pages are made
- A page = `profiles/<slug>/profile.json` run through `dashboard/template.js`, written to `/<slug>.html`.
- **Never edit generated html (`/<slug>.html`, `/index.html`, `/404.html`) by hand.** Change `profile.json` (or the template / tools/site.js), then rebuild. The build workflow also rebuilds on every push to main:
  ```
  node tools/build.js sour        # one page (+ front page and 404)
  node tools/build.js --all       # every page (do this after any template.js change)
  node tools/build.js --all --check   # just verify media files exist
  ```
- `profile.json` keys are the template's `DEFAULTS` (see template.js) plus lists: `badges[{text,tip}]`, `links[{type,url,label}]`, `tracks[{name}]`, `facts[{k,v}]`, `games[{name}]` (shown with square icons under the info facts), `gallery[{caption}]`, `bio[]`, `titles[]`.
- `_media` (paths relative to the page folder): `avatar, background, bgType ('video'|'image'), poster, cursor, ogImage, badges[], tracks[], gallery[], games[]` (games = square icons, e.g. `games/hitman.jpg`). List entries line up by index with the matching list in the config (badges[i] ↔ _media.badges[i], etc.).
- Dashboard exports (`<slug>.zip`) contain `<slug>/index.html`, `profile.json` (with `_media`) and media: put the folder at `profiles/<slug>/`, delete its index.html, add `"_role"`, then `node tools/build.js --all`.
- Ranks (`_role`, highest first): owner, co-owner, admin, mod, helper, staff (`ROLES` in tools/site.js; the worker has the same list). Staff can't set their own: it comes from their invite code.

## Adding a staff page
Normal way (self-serve, the owner approves):
1. sour makes an invite code at femboii.com/dashboard/admin.html (page name + rank) and DMs it to them. One code = one page; making a new code for the same page replaces the old one; revoke stops updates.
2. They build their page at femboii.com/dashboard and hit **Send for review** with the code. Files upload in pieces to D1 (limits: 45 MB total, background 22 MB, songs 12 MB, pictures 4 MB; 6 sends a day per code).
3. Within ~10 min the submissions workflow opens a PR `submission/<slug>` containing only `profiles/<slug>/` (files checked by magic bytes, JPEG EXIF/GPS stripped, settings limited to known options, rank from the code). The PR body lists every bit of text on the page.
4. **Review before merging** (see Safety); preview it in admin.html. Merge = live (build.yml regenerates the html); close = rejected. A re-send updates the same PR.
By hand: put `profile.json` + media in `profiles/<slug>/` (slug: lowercase `a-z 0-9 _ -`, max 32 chars, not in `RESERVED` in tools/site.js), set `_role`, run `node tools/build.js --all`, preview, PR.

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
**Secrets (`TURNSTILE_SECRET`, `SALT`, `ADMIN_KEY`, `ACTION_KEY`) live only in Cloudflare (and `ACTION_KEY` also as a GitHub Actions repo secret) — never commit them.** The repo is public. When redeploying the worker through the API, pass `keep_bindings: ["secret_text"]` so the secrets survive.

## Safety & content rules
- The repo and every page are public. No real names, ages, schools, exact locations, face photos, phone numbers or emails on any page; no secrets/tokens anywhere in the repo.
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
