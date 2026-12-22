# Deploying to Vercel

Nothing is deployed yet. Secrets and database commands are yours; never paste them into a chat.

1. **Import** the GitHub repository: preset Express, all build settings at their defaults.
2. **Node.js Version** 22.x.
3. **Two Prisma Postgres databases**, one connected to Production only and one to Preview only, empty
   prefix, Frankfurt. Set the function region to `fra1`.
4. **Two Blob stores**, public, for the photos: one for Preview, one for Production. The site only
   reads photos by their address, so neither store needs connecting to the project. Each import needs
   that store's read-write token on your PC, so a Preview import cannot touch Production photos.
5. **`SITE_URL`** per environment: `https://…`, no trailing slash.
6. **Migrate and fill the Preview database** from your PC, in a new PowerShell window. Set
   `BLOB_READ_WRITE_TOKEN` in that window too, read from a hidden prompt like the database URL:

   ```powershell
   $s = Read-Host "Preview DATABASE_URL" -AsSecureString; $env:DATABASE_URL = [Net.NetworkCredential]::new('', $s).Password; $env:DIRECT_URL = $env:DATABASE_URL; $env:DATABASE_URL_POOLED = $env:DATABASE_URL
   npx prisma migrate status   # must show the Vercel host, not localhost
   npx prisma migrate deploy
   npm run import -- "C:\Claude Code\Velvendo" --blob
   ```

   Close the window afterwards.
7. **Check the Preview**: the four languages, a section page, a photo page with arrows, `/sitemap.xml`.
8. **Production**: merge the pull request. The build runs `prisma migrate deploy` there only. Then
   repeat step 6 with the Production database and Production Blob token (skip `migrate deploy`), and redeploy.

A later schema change needs `npx prisma migrate deploy` against the Preview database by hand.
