# MoonKnight portfolio site

One-page static Next.js site (focus-pull hero, curved gallery strip, masonry grid + lightbox), hosted on Vercel.
Photos are part of the project (`public/images`), so there is no storage service to run.

## Layout
```
package.json
src/                  the website
src/site.config.ts    all editable content (text, contact, prices, which photo goes where)
src/data/             gallery.json (read by the site) + gallery.csv (same list as a table)
public/images/        photos the site serves: thumbs/ and full/ are generated, other files are yours
up_im/process.mjs     resizes photos and writes gallery.json + gallery.csv
up_im/originals/      your original photos (git-ignored)
qr/                   QR code for the site
```

## First time
```powershell
npm install
npm run dev        # http://localhost:3000
```

## Add or change photos
1. Put the originals in `up_im/originals/` (sub-folders become categories, e.g. `up_im/originals/weddings/`).
2. `npm run process`  makes `public/images/thumbs` (400 px) and `public/images/full` (1600 px) as WebP,
   and rewrites `src/data/gallery.json` and `src/data/gallery.csv`.
3. Commit and push. Vercel redeploys automatically:
```powershell
git add public/images src/data
git commit -m "Update photos"
git push
```
`npm run process` replaces only `thumbs/` and `full/`. Anything else you put in `public/images/` (logo, etc.) is kept.

Keep the repo light: the resized photos are what gets committed (the originals stay on your computer).
A few hundred photos is fine; thousands is not.

## Choosing which photo goes where
The gallery grid shows **every** photo. The designer picks special spots in `src/site.config.ts`:
- A photo's **ID** is its file name in `public/images/thumbs` without `.webp`, or the `id` column in `src/data/gallery.csv`.
  IDs come from the original file name (`weddings/IMG_0412.jpg` -> `weddings-img-0412`),
  so they stay the same when photos are added or removed. Rename an original and its ID changes.
- `images.hero`, `images.aboutMain`, `images.aboutSecond`, `images.logo`: one ID each (empty = auto-pick).
  A file you placed in `public/images` also works, e.g. `'/images/logo.png'`.
- `featured`: IDs for the curved strip, in order (empty = auto-pick).
- `hidden`: IDs that are processed but kept off the website.

A wrong ID shows a warning in the build output.

## The photo table
`src/data/gallery.csv` lists every photo (id, category, original file, size, paths and live links).
In Google Sheets or Excel 365 the `preview` column shows the thumbnail (it works once the site is deployed).
It is read-only: regenerated on every `npm run process`.

## Deploy (Vercel)
Push to Git. Vercel builds a static export and serves the pages and the photos. No environment variables are needed.
The domain is connected in Vercel (Settings -> Domains) with DNS records at Hostinger.

## QR code
`qr/moonknight-qr.png` (2000 px) and `qr/moonknight-qr.svg` (vector) are a fixed QR code for `https://moonknight.site`.
Print the SVG for large posters. Re-make it, or make one for another address:
```powershell
npm run qr
npm run qr -- https://other-address.com
```
Keep the white border around the code when printing, and test-scan the printed copy.

## Backup
`npm run build`, then `npm start` serves the built site locally from `out/`.
