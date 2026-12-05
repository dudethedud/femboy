# View counter setup (about 15 minutes, free)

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
5. Copy the Worker's address. It looks like `https://femboii-views.YOURNAME.workers.dev`.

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
