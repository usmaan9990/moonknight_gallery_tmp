# MoonKnight gallery: agent guide

One-page photo gallery for the studio MoonKnight, shown at a 3-day university event. Short-lived: keep it simple.
Stack: Next.js 16 static export (`output: 'export'`) on Vercel, photos in Cloudflare R2.
Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before using Next APIs.

## Rules
- Static site only. No API routes, server actions, database or middleware.
- Use plain `<img>`, not `next/image`. Photos load straight from R2; Vercel never serves them.
- Never hand-write photo URLs and never commit photos. Photos come from `npm run process`.
- Never edit `src/data/gallery.json` or `src/data/gallery.csv`. They are generated and overwritten.
- Secrets live only in `.env.local` (R2 keys). Never commit it.
- `artifact/` is the original design (read only): `Main.dc.html` mobile, `Desktop.dc.html` desktop, motion spec in `canvas.json`.
  The website is allowed to diverge from it. Keep reduced-motion support.

## How photos reach the website
1. Originals go in `up_im/originals/<category>/` (sub-folder = category).
2. `npm run process` makes thumbnails (`up_im/out/t`, 400px) and display copies (`up_im/out/f`, 1600px) as WebP,
   then writes `src/data/gallery.json` and `src/data/gallery.csv`.
3. `npm run upload` sends `t/` and `f/` to the R2 bucket, public at `https://img.moonknight.site`.
4. The site imports `gallery.json` at build time. Each entry has the public URLs (`thumbUrl`, `fullUrl`);
   the browser loads photos directly from those URLs.
5. `gallery.csv` is the same list as a table for people (open in Excel or Google Sheets; the `preview` column shows thumbnails).

Changing photos or the image domain: re-run `process` and `upload`, then rebuild.

## Choosing photos for the page
- The gallery grid shows every photo in `gallery.json` except the ones in `hidden`.
- Special spots are set in `src/site.config.ts` by photo ID: `images.hero`, `images.aboutMain`, `images.aboutSecond`,
  `images.logo`, `featured` (curved strip, in order), `hidden`. Empty means auto-pick.
- ID = original file name, so it is stable: `weddings/IMG_0412.jpg` becomes `weddings-img-0412`.

## Where things are
| Path | What |
|---|---|
| `src/site.config.ts` | All editable content: photo IDs, text, contact, packages. `[BRACKETS]` = placeholder from the client |
| `src/app/page.tsx` | Page layout and auto-picking of hero and About photos |
| `src/app/globals.css` | All styling, mobile first, desktop from 900px |
| `src/components/` | `Hero`, `About`, `Gallery` (strip, grid, filter), `Lightbox`, `Packages`, `Footer`, `SmoothScroll` (Lenis + GSAP) |
| `src/lib/gallery.ts` | Photo types and URL helpers |
| `up_im/process.mjs`, `up_im/upload.mjs` | Photo pipeline |

## Commands
`npm run dev` · `npm run build` (writes `out/`) · `npm start` (serve `out/`) · `npm run process` · `npm run upload`

## Conventions
- TypeScript strict. `'use client'` only in components that need it.
- Add new styles to `globals.css`, following the existing class naming.
- Check changes at 390px and 1440px wide before finishing.
