# femboii.com — bio-link site

Static guns.lol-style profile pages for the owner (sour) and the staff of the Discord server Soft Hearts (discord.gg/femboii).
Hosted free on **GitHub Pages** from the `main` branch, repo root. Every push to `main` deploys in 1–2 minutes.

## Layout
```
index.html          redirect: femboii.com -> /sour/   (hand-written, not generated)
CNAME               "femboii.com" for GitHub Pages — never delete or edit
site-config.json    view-counter settings shared by every page (counterApi, turnstileSiteKey)
favicon.ico, apple-touch-icon.png, icon-192/512.png, site.webmanifest   site icon (manga girl with a straw, chosen by sour; small sizes are a face crop); pages with an avatar use it as their tab icon instead
dashboard/          the profile builder at femboii.com/dashboard
  template.js         THE page generator: buildPage(cfg, media, opts) + all options (PRESETS, FONTS, CHOICES, DEFAULTS)
  index.html          the builder UI (form is generated from the schema `S` inside it)
tools/build.js      rebuild pages from profile.json
counter/            Cloudflare Worker + D1 view counter (worker.js, schema.sql, SETUP.md)
<slug>/             one folder per profile page -> femboii.com/<slug>/
  profile.json        all settings for the page + "_media" map of its files
  index.html          GENERATED — do not hand-edit
  media files         background.mp4/.jpg, poster.jpg, avatar.*, gallery/, music/, badges/
```
`sour/` is the owner's page (Death from *Puss in Boots: The Last Wish*, hot pink-red `#FF2D6F`, clean Inter type, liquid glass, full-screen pages with dot nav). Background = 30 s of the Puss vs Death fight (2:16–2:46 of the Movieclips upload), letterbox-cropped, video is muted; page music is `music/evil-j0rdan.mp3` (EVIL J0RDAN — Playboi Carti). Kept deliberately plain: no badges, trails, tilt or rotating text. Live Discord presence via Lanyard (`presence`, `discordId`, `discordAvatar`): status dot, Discord pfp, custom status, activity/Spotify card — data is fetched by visitors' browsers from api.lanyard.rest, nothing is stored in the repo. Link preview image is `sour/og.jpg` (1200×630 banner). sour chose to show his age (18) and country on his own page; that is his call and does not relax the rule for staff pages.

## How pages are made
- A page = `<slug>/profile.json` run through `dashboard/template.js`.
- **Never edit a generated `<slug>/index.html` by hand.** Change `profile.json` (or the template), then rebuild:
  ```
  node tools/build.js sour        # one page
  node tools/build.js --all       # every page (do this after any template.js change)
  node tools/build.js --all --check   # just verify media files exist
  ```
- `profile.json` keys are the template's `DEFAULTS` (see template.js) plus lists: `badges[{text,tip}]`, `links[{type,url,label}]`, `tracks[{name}]`, `facts[{k,v}]`, `games[{name}]` (shown with square icons under the info facts), `gallery[{caption}]`, `bio[]`, `titles[]`.
- `_media` (paths relative to the page folder): `avatar, background, bgType ('video'|'image'), poster, cursor, ogImage, badges[], tracks[], gallery[], games[]` (games = square icons, e.g. `games/hitman.jpg`). List entries line up by index with the matching list in the config (badges[i] ↔ _media.badges[i], etc.).
- Dashboard exports (`<slug>.zip`) already contain `index.html`, `profile.json` (with `_media`) and media — unzip into the repo root as `<slug>/`, then run `node tools/build.js <slug>` to be safe.

## Adding a staff page
1. Folder name = their slug: lowercase `a-z 0-9 _ -`, max 32 chars, not `dashboard`, `counter`, `tools`, or an existing folder.
2. Put `profile.json` + media in it (from their dashboard zip, or write profile.json from their form answers; start from `sour/profile.json` as an example and change `preset`/colours/fonts to fit their vibe).
3. `node tools/build.js --all` (not just the new slug: sour's page lists every staff page via `showStaff`, filled in by build.js from each folder's profile.json — name, username, avatar), then preview locally (below).
4. **Review before publishing** (see Safety). Commit on a branch, open a PR to `main`.

## Changing the template / dashboard
- Every new option needs: a value list in `CHOICES` (if it's a choice), a default in `DEFAULTS`, handling in `buildPage`, and a field in the dashboard schema `S` in `dashboard/index.html`.
- **Security rules (keep them):** all user text goes through `esc()`; links through `safeUrl()` (https/http only); media paths through `safeMediaPath()`; numbers through `num()`, choices through `pick()`. Runtime JS is the constant `RUNTIME_JS` string and reads settings only from the JSON object `C` (serialised with `jsData()`). Never interpolate user values into script or style text.
- After template changes: `node tools/build.js --all`, then check pages on desktop and phone sizes.

## Media guidelines
- Background video: H.264 MP4, ~1280×720, under ~20 MB, loops cleanly, `+faststart`:
  `ffmpeg -i in.mp4 -c:v libx264 -preset veryfast -crf 26 -movflags +faststart -vf scale=1280:-2 out.mp4` (add `-an` unless the page uses the video's sound via `useVideoSound`).
- Images: JPG/WebP, ≤ 1600 px wide, under ~3 MB. Music: MP3 under ~8 MB. Badge images: tiny PNGs.
- Keep the whole repo well under GitHub Pages' ~1 GB.

## View counter
`counter/worker.js` (Cloudflare Worker + D1 + Turnstile). Counts once per visitor per page per day, only after the enter click and a passed human check; stores no IPs (salted daily hash). Pages read `/site-config.json` at runtime, so turning it on needs no rebuild. Setup steps: `counter/SETUP.md`.
**Secrets (`TURNSTILE_SECRET`, `SALT`) live only in Cloudflare — never commit them.** The repo is public.

## Safety & content rules
- The repo and every page are public. No real names, ages, schools, exact locations, face photos, phone numbers or emails on any page; no secrets/tokens anywhere in the repo.
- Review staff pages before they go live: nothing hateful, sexual, or against GitHub's rules — one bad page can get the whole site taken down.
- Movie/anime footage carries a small copyright-takedown risk; keep clips short and transformed.

## Testing locally
```
python3 -m http.server 8000      # from the repo root
# open http://localhost:8000/sour/  and  http://localhost:8000/dashboard/
```
Check the browser console for errors, click the enter screen, scroll through all pages, and try a phone-sized window.

## Git / deploy
- Work on a branch and open a PR to `main`; merging deploys automatically.
- DNS is at Porkbun (4 A records → 185.199.108–111.153, CNAME `www` → dudethedud.github.io). Don't touch DNS or `CNAME` unless asked.
