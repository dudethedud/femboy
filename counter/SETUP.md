# View counter setup (done: live at femboii-views.femboii.workers.dev)

You only do this once. After that, every page on femboii.com, including new ones, shows views automatically.
Do it once femboii.com is live, because Cloudflare needs the real domain.

## 1. Make a free Cloudflare account
Go to dash.cloudflare.com and sign up.

## 2. Create the human check (Turnstile)
1. In the left menu, open **Turnstile** and click **Add widget**.
2. Name: `femboii views`. Hostname: `femboii.com`.
3. Widget mode: **Invisible**. Click **Create**.
4. Copy the **Site Key** and the **Secret Key** somewhere for a minute.

## 3. Create the database (D1)
1. Left menu: **Storage & Databases → D1 SQL Database → Create**. Name it `femboii-views`.
2. Open it, go to the **Console** tab, paste everything from `schema.sql` and click **Execute**.

## 4. Create the Worker
1. Left menu: **Compute (Workers) → Create → Create Worker**. Name it `femboii-views` and click **Deploy**.
2. Click **Edit code**, delete what's there, paste all of `worker.js`, then click **Deploy**.
3. Go to the Worker's **Settings → Bindings → Add → D1 database**. Variable name: `DB`. Database: `femboii-views`. Save.
4. **Settings → Variables and Secrets → Add**:
   - `SITE` (Text) = `https://femboii.com`
   - `TURNSTILE_SECRET` (Secret) = the Turnstile **Secret Key**
   - `SALT` (Secret) = any long random text you make up, e.g. 40 random letters. Never share it.
5. Copy the Worker's address. Ours is `https://femboii-views.femboii.workers.dev`.

## 5. Switch it on for the whole site
Edit `site-config.json` in the root of your GitHub repo:
```json
{
  "counterApi": "https://femboii-views.YOURNAME.workers.dev",
  "turnstileSiteKey": "YOUR-TURNSTILE-SITE-KEY"
}
```
Commit it. Within a minute or two, every page with "Show view count" on starts counting.

## What it does
- A view counts only after someone clicks the enter screen **and** passes the invisible human check.
- One view per visitor, per page, per day. Refreshing does nothing.
- Each visitor can add views to at most 40 pages a day.
- It only counts pages that really exist on femboii.com.
- It never stores IP addresses: only a scrambled code that changes every day.
- The free plan allows 100,000 requests a day, far more than you'll need.

## Checking or resetting counts
In D1 → Console:
- See all counts: `SELECT * FROM views ORDER BY n DESC;`
- Reset one page: `UPDATE views SET n = 0 WHERE slug = 'sour';`

---

# Accounts and page submissions (one-time setup)

Anyone in the Soft Hearts server can log in with Discord at femboii.com/dashboard, ask for a page name,
and send their page. You approve the name, then every version of the page (each one becomes a pull request).

## 1. Discord (your bot's application, at discord.com/developers/applications)
- **OAuth2 → Redirects → Add:** `https://femboii-views.femboii.workers.dev/auth/callback`. Save.
- Note the **Application ID** (General Information) and the **Client Secret** (OAuth2 → Reset Secret if you don't have it).
- The **Bot Token** (Bot → Reset Token if you don't have it saved). The bot must be in Soft Hearts.
  It only needs to look up members and roles and to post in the alert channel (no extra intents needed).
- In Discord (Settings → Advanced → Developer Mode on): right-click the server → **Copy Server ID**;
  right-click the private channel for alerts → **Copy Channel ID**. Make sure the bot can send messages there.

## 2. Cloudflare: Workers & Pages → femboii-views → Settings → Variables and Secrets
Text variables (not secret, Claude can set these):
- `DISCORD_APP_ID` = the Application ID
- `GUILD_ID` = the server ID
- `ALERT_CHANNEL_ID` = the channel ID
- `ADMIN_IDS` = `341125634682257409` (your Discord user ID; comma-separate more owners)
Secrets (type **Secret**, only you):
- `DISCORD_CLIENT_SECRET`, `DISCORD_BOT_TOKEN`
- `ACTION_KEY` (a long random password you make up), `ADMIN_KEY` (optional backup login for admin.html)

## 3. GitHub
- Settings → Secrets and variables → Actions → New repository secret: `ACTION_KEY`, same value as in Cloudflare.
- Settings → Actions → General → tick "Allow GitHub Actions to create and approve pull requests".
- Cloudflare secret `GITHUB_TOKEN`: a fine-grained personal access token, only for this repository, with Actions, Contents and Pull requests set to Read and write. The worker uses it to start the submissions workflow as soon as someone sends a page, and for the publish/reject buttons in admin.html.
- Settings → Actions → General → Workflow permissions: **Read and write permissions** and tick
  **Allow GitHub Actions to create and approve pull requests**. Save.

## 4. Use it
- femboii.com/dashboard/admin.html → Log in with Discord → map your server roles to ranks → Save.
- To edit your own page from the dashboard: log in there, ask for `sour` (owners are approved instantly).

The database tables are in `schema.sql` (safe to run again; it only adds what's missing).

## Redeploying the Worker by API
Upload `worker.js` as a module with metadata `{"main_module":"worker.js","compatibility_date":"2026-11-01",
"bindings":[{"type":"d1","name":"DB","id":"<database id>"},{"type":"plain_text","name":"SITE","text":"https://femboii.com"}, ...the Discord text vars...],
"keep_bindings":["secret_text","plain_text"]}` so the secrets and the Discord vars stay.
