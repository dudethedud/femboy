CREATE TABLE IF NOT EXISTS views (slug TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS seen  (k TEXT PRIMARY KEY, day TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS caps  (k TEXT PRIMARY KEY, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS seen_day ON seen(day);
CREATE INDEX IF NOT EXISTS caps_day ON caps(day);

-- page submissions (invites is from the old invite-code system, unused now)
CREATE TABLE IF NOT EXISTS invites (slug TEXT PRIMARY KEY, code_hash TEXT NOT NULL UNIQUE, role TEXT NOT NULL, note TEXT, created INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0, day TEXT, starts INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS subs (id TEXT PRIMARY KEY, slug TEXT NOT NULL, role TEXT NOT NULL, status TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL, profile TEXT NOT NULL, files TEXT NOT NULL, bytes INTEGER NOT NULL, pr TEXT, msg TEXT);
CREATE INDEX IF NOT EXISTS subs_status ON subs(status);
CREATE INDEX IF NOT EXISTS subs_slug ON subs(slug);
CREATE TABLE IF NOT EXISTS chunks (sub TEXT NOT NULL, name TEXT NOT NULL, i INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY (sub, name, i));

-- Discord accounts (one page per account)
CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, name TEXT, avatar TEXT, rank TEXT NOT NULL DEFAULT 'member', status TEXT NOT NULL DEFAULT 'none', slug TEXT UNIQUE, requested TEXT, reason TEXT, created INTEGER, updated INTEGER, day TEXT, starts INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS accounts_status ON accounts(status);
CREATE TABLE IF NOT EXISTS sessions (h TEXT PRIMARY KEY, uid TEXT NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(uid);
CREATE TABLE IF NOT EXISTS oauth_states (s TEXT PRIMARY KEY, dest TEXT, created INTEGER);
CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT);

-- the dashboard's autosaved settings per account (text only; files stay in the visitor's browser)
CREATE TABLE IF NOT EXISTS drafts (id TEXT PRIMARY KEY, data TEXT NOT NULL, updated INTEGER NOT NULL);

-- shared templates: looks only (colours, fonts, effects) + optionally the sharer's live background path
CREATE TABLE IF NOT EXISTS templates (id TEXT PRIMARY KEY, owner TEXT NOT NULL, owner_name TEXT, owner_avatar TEXT, name TEXT NOT NULL, look TEXT NOT NULL, bg TEXT, poster TEXT, bg_type TEXT, uses INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS templates_owner ON templates(owner);

-- server directory (femboii.com/servers): one row per Discord server; status pending | approved | rejected | removed
CREATE TABLE IF NOT EXISTS dir (slug TEXT PRIMARY KEY, guild TEXT NOT NULL UNIQUE, owner TEXT NOT NULL, invite TEXT NOT NULL, name TEXT, icon TEXT, banner TEXT, descr TEXT, tags TEXT,
  members INTEGER NOT NULL DEFAULT 0, online INTEGER NOT NULL DEFAULT 0, votes INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'pending', reason TEXT,
  featured INTEGER NOT NULL DEFAULT 0, created INTEGER, approved INTEGER, bumped INTEGER NOT NULL DEFAULT 0, counts_at INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS dir_status ON dir(status);
CREATE INDEX IF NOT EXISTS dir_owner ON dir(owner);
CREATE TABLE IF NOT EXISTS dir_votes (k TEXT PRIMARY KEY, day TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS dir_votes_day ON dir_votes(day);
