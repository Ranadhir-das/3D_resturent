# Deploying KAZAN 3D Restaurant to Hostinger (`scholarshipdekho.com/kazan`)

This project is pre-configured with relative asset resolution (`base: './'` + `assetUrl()`) and an isolated Apache/LiteSpeed `.htaccess` so it runs cleanly inside **any** subdirectory (such as `https://scholarshipdekho.com/kazan/`) or root domain with zero broken images, videos, or 3D chunks.

---

## Option A — Fast Upload via Hostinger File Manager (Recommended, ~1 minute)

1. Log in to **Hostinger hPanel** → open **Websites** → click **Manage** on `scholarshipdekho.com` → open **Files → File Manager**.
2. Open `public_html`.
3. Click **New Folder** and create a folder named **`kazan`** (`public_html/kazan`).
4. Double-click into **`public_html/kazan`**.
5. Click **Upload → File** and upload:
   - `E:\demo\resturent\kazan-hostinger-deploy.zip`
6. Right-click `kazan-hostinger-deploy.zip` → click **Extract** → enter `.` (current folder) as the destination so the files sit directly inside `public_html/kazan/`:
   ```
   public_html/kazan/
   ├── .htaccess
   ├── index.html
   ├── favicon.svg
   └── assets/
       ├── index-*.js
       ├── index-*.css
       ├── react-vendor-*.js
       ├── three-vendor-*.js
       ├── Floorplan3DScene-*.js
       ├── cocktails/
       ├── dishes/
       ├── moods/
       ├── spaces/
       └── video/kitchen-hearth.webm
   ```
7. Delete `kazan-hostinger-deploy.zip` from the server once extracted.
8. Open **`https://scholarshipdekho.com/kazan/`** in your browser!

---

## Option B — Upload via FTP / SFTP (FileZilla)

Upload the **contents** of `E:\demo\resturent\dist\` (including the hidden `.htaccess` file!) directly into `/public_html/kazan/`.

---

## If `scholarshipdekho.com` Runs WordPress (Important Note)

WordPress has its own `.htaccess` in `public_html/`. Because `public_html/kazan/` is a real directory containing its own `index.html` and isolated `.htaccess`, LiteSpeed/Apache serves `/kazan/` directly without WordPress intercepting it.

If WordPress ever intercepts `/kazan` without a trailing slash, make sure your root `public_html/.htaccess` has the standard WordPress conditions (usually already present):
```apache
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
```

---

## Rebuilding After Future Edits

Run inside `E:\demo\resturent`:
```powershell
npm run build
```
Then upload the updated contents of `dist/` to `public_html/kazan/`.
