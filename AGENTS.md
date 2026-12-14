# MoonKnight portfolio: agent guide

One-page photo portfolio for the studio MoonKnight. Short-lived: keep it simple.
Stack: Next.js 16 static export (`output: 'export'`) on Vercel. Photos are static files in `public/images`.
Next.js 16 differs from older versions: read `node_modules/next/dist/docs/` before using Next APIs.

## Rules
- Static site only. No API routes, server actions, database, middleware or external storage.
- Use plain `<img>`, not `next/image`.
- Never hand-write photo paths and never edit `src/data/gallery.json` or `src/data/gallery.csv`. They are generated and overwritten.
- Never commit original photos (`up_im/originals/` is git-ignored). Commit only the resized files in `public/images`.
- `npm run process` owns `public/images/thumbs` and `public/images/full` and deletes and recreates them.
  Put any other image (logo, etc.) elsewhere in `public/images/` (not in those two folders).
- No secrets are needed anywhere in this project. Never commit `.env*` files.
- `artifact/` (if present) is the original design, read only: `Main.dc.html` mobile, `Desktop.dc.html` desktop, motion spec in `canvas.json`.
  The website may diverge from it. Keep reduced-motion support.

## How photos reach the website
1. Originals go in `up_im/originals/<category>/` (sub-folder = category).
2. `npm run process` writes WebP copies to `public/images/thumbs` (400 px) and `public/images/full` (1600 px),
   then writes `src/data/gallery.json` (what the site imports) and `src/data/gallery.csv` (same list as a table for people).
3. Commit `public/images` and `src/data`, push, and Vercel redeploys.
4. The site imports `gallery.json` at build time. Each entry has `thumb` and `full`, which are site paths such as `/images/full/weddings-img-0412.webp`.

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
| `src/lib/gallery.ts` | Photo types and path helpers |
| `up_im/process.mjs` | Photo pipeline |
| `qr/make-qr.mjs` | Makes the QR code for the site |

## Commands
`npm run dev` · `npm run build` (writes `out/`) · `npm start` (serve `out/`) · `npm run process` · `npm run qr`

## Conventions
- TypeScript strict. `'use client'` only in components that need it.
- Add new styles to `globals.css`, following the existing class naming.
- Check changes at 390px and 1440px wide before finishing.
