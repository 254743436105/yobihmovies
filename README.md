# Yobih Movies — Full-Stack Edition (GitHub + Vercel + Supabase)

**Stream • Download • Enjoy** · Yobih Developer

This package is the complete Yobih Movies website **with a real backend**:
Premium login/register, an admin panel only the owner can open, M-Pesa till
settings, payment-code approval, premium users list, Local Creators with
approval, 500 Free Classics that play in full, Movies/TV trailers, Music,
Sports, AI, Downloads/Offline Library, and all 26 tool categories
(943 endpoints). English UI, Yobih Developer branding everywhere.

> Premium promise (honest): Premium members watch **full movies** in
> **Classics (500 films)** and **Local Creators**. Movies/TV from the API are
> posters, details and trailers only — there are no latest copyrighted full
> movies, because that needs a licence from each studio.

---

## What is in this folder

| File / folder | What it does |
|---|---|
| `index.html`, `app.js`, `styles.css` | The website (Movies, Classics 500, Creators, TV, Music, Sports, AI, Downloads, Tools) |
| `premium.js`, `premium.css` | Premium login/register, till payment, M-Pesa code submission, server-backed Local Creators |
| `admin.html`, `admin.js` | **Admin panel — owner only.** No link to it anywhere on the site; open `/admin` yourself |
| `api/` | Vercel serverless backend (auth, settings, claims, creators, admin) |
| `lib/` | Database + password/session security helpers |
| `schema.sql` | Database tables — run once in Supabase |
| `package.json`, `vercel.json` | Vercel config (installs the `pg` database driver automatically) |
| `manifest.webmanifest`, `sw.js`, `icon-*.png` | Install-as-app (PWA) files |
| `.env.example` | Example of the three secret settings (no real secrets inside) |

## How security works

- **Admin panel:** opens only with your `ADMIN_PASSWORD`, which lives **only**
  in Vercel Environment Variables — never in GitHub, never in the database.
  Every admin API call re-checks the admin session on the server, so ordinary
  users cannot see users, payments, or approvals even if they guess `/admin`.
- **User passwords:** stored hashed (scrypt), never in plain text.
- **Sessions:** random token in an HttpOnly cookie; only its SHA-256 hash is
  stored in the database.
- **Login protection:** repeated wrong passwords are rate-limited.
- **No secrets in this ZIP.** Never commit a real `.env` file to GitHub
  (`.gitignore` already blocks it).

---

## Setup — do these steps in order (about 10 minutes)

### 1) Upload to GitHub
1. Create a new GitHub repository, e.g. `yobih-movies`.
2. Upload **everything inside this folder** (not the ZIP itself) to the repo:
   `index.html`, `app.js`, `styles.css`, `premium.js`, `premium.css`,
   `admin.html`, `admin.js`, the `api` and `lib` folders, `schema.sql`,
   `package.json`, `vercel.json`, `manifest.webmanifest`, `sw.js`,
   `icon-192.png`, `icon-512.png`, `.env.example`, `.gitignore`, `README.md`.
   - On GitHub: **Add file → Upload files**, drag everything in, **Commit**.
   - Keep the folder structure: `api/auth/login.js` must stay inside
     `api/auth/`, and so on.

### 2) Create the free database (Supabase)
1. Go to **supabase.com** → sign up → **New project** (free plan is fine).
   Choose a strong database password and save it somewhere safe.
2. In the project, open **SQL Editor → New query**.
3. Open `schema.sql` from this package, copy **all** of it, paste, click **Run**.
   You should see “Success. No rows returned”.
4. Get the connection string: **Project Settings → Database → Connection
   string → URI**, and choose the **Transaction pooler** option (port `6543`).
   It looks like:
   `postgresql://postgres.abcdefgh:YOUR_DB_PASSWORD@aws-0-eu-west-1.pooler.supabase.com:6543/postgres`
   Replace `YOUR_DB_PASSWORD` with the database password from step 1.

### 3) Host on Vercel + add the two secrets
1. Go to **vercel.com** → **Add New → Project** → Import your `yobih-movies`
   GitHub repo.
2. Framework preset: **Other**. No build command, no output directory.
3. Before deploying (or right after, in **Settings → Environment Variables**),
   add these three variables for **Production** (and Preview if you want):
   - `DATABASE_URL` = the Supabase pooler connection string from step 2.4
   - `ADMIN_PASSWORD` = a long password only you know (this opens `/admin`)
   - `YOBIH_API_KEY` = your API key (server-side only — users never enter a key)
4. Click **Deploy**. Vercel installs dependencies and publishes your site at
   `https://your-project.vercel.app`.
5. If you added the variables **after** the first deploy, go to
   **Deployments → ⋯ → Redeploy** so the backend picks them up.

### 4) Set your payment till (in the admin panel)
1. Open `https://your-project.vercel.app/admin` on your phone.
2. Enter your `ADMIN_PASSWORD`.
3. In **Payment till settings**, fill in:
   - **Till number** (your M-Pesa Buy Goods till)
   - **Till name** (the name customers see on M-Pesa)
   - **Premium price (KES)** and **Premium days per payment** (e.g. 30)
4. Click **Save till settings**. The Premium page now shows your till to
   everyone — no code change needed ever again.

### 5) Test the full flow
1. Open your site → **👑 Premium** → **Create account** (phone + password).
2. Pay the till a small test amount, then paste the M-Pesa confirmation code
   on the Premium page → **Send payment code for approval**.
3. Open `/admin` → **Payment claims** → **Approve**. Your test account becomes
   Premium instantly (check the Premium page again).
4. Creators: submit a film in **Creators**, then approve it in `/admin` →
   **Local Creators submissions**. Only approved films appear publicly.
5. Install as an app: Android Chrome → **Install app** banner or menu →
   **Add to Home screen**; iPhone Safari → Share → **Add to Home Screen**.

## Day-to-day admin use

- **See premium users:** `/admin` → Premium users (name, phone, Premium
  status and expiry, joined date). **+ Premium** grants more days manually;
  **Revoke** removes Premium.
- **Approve payments:** check the M-Pesa code against your till messages,
  then Approve. Premium days are added from today (or added on top if the
  member still has days left).
- **Creator films:** watch the submitted link first, then Approve/Reject.
  Only approve films the creator owns or has permission to share.

## API key — only you, server-side

Movies/Music/Sports/AI/Tools use **your** API key, stored only in Vercel as
the `YOBIH_API_KEY` environment variable. The backend proxy (`/api/proxy`)
adds it to every call. **Users never see or enter a key** — there is no key
button on the site. Check it any time in `/admin` → **API key (owner only)**.

**When the key expires:** get the new key, go to Vercel → your project →
Settings → Environment Variables → edit `YOBIH_API_KEY` → Save, then
Deployments → ⋯ → Redeploy. The site is live again for everyone. Never put
the key in GitHub or in the code.

## If something does not work

| Message | Fix |
|---|---|
| “Backend is not set up yet… DATABASE_URL” | Add `DATABASE_URL` in Vercel → Settings → Environment Variables, then Redeploy |
| “Database tables are missing… schema.sql” | Run `schema.sql` in Supabase SQL Editor |
| “Admin is not set up yet… ADMIN_PASSWORD” | Add `ADMIN_PASSWORD` in Vercel, then Redeploy |
| Movies/Music say service is being renewed | Your key expired: update `YOBIH_API_KEY` in Vercel, then Redeploy (check `/admin` → API key) |
| Premium page says till is being added | Open `/admin` and save your till settings |
| Login/register fails for everyone | Check the Supabase project is not paused (free projects pause after inactivity — open supabase.com and restore it) |

## Notes

- Free tiers: Supabase free + Vercel Hobby are enough to start. If many
  users join, upgrade Supabase first.
- Changing `ADMIN_PASSWORD`: edit it in Vercel and Redeploy; old admin
  sessions stop working after they expire (7 days) — log out in `/admin`
  to end yours immediately.
- Backups: Supabase → Database → Backups (free plan keeps daily backups
  for a limited time).

© 2026 Yobih · Yobih Developer · Developer: Mungai Brian · Powered by Mungai Yobih
