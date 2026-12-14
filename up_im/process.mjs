// Reads photos from up_im/originals (sub-folders = categories) and writes:
//   public/images/thumbs, public/images/full   WebP copies, served by the website itself
//   src/data/gallery.json                      the list the website reads
//   src/data/gallery.csv                       the same list as a table (open in Excel / Google Sheets)
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const HERE = import.meta.dirname;
const SRC = path.join(HERE, 'originals');
const IMAGES = path.join(HERE, '..', 'public', 'images');
const THUMBS = path.join(IMAGES, 'thumbs');
const FULL = path.join(IMAGES, 'full');
const DATA_DIR = path.join(HERE, '..', 'src', 'data');
// Only used to make absolute links in gallery.csv (so previews work in Google Sheets)
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://moonknight.site').replace(/\/$/, '');
const THUMB_W = 400;   // grid thumbnail width
const FULL_W = 1600;   // lightbox image width
const EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff']);
const CONCURRENCY = 4;

const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'general';

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(p)));
    else if (EXTS.has(path.extname(e.name).toLowerCase())) files.push(p);
  }
  return files;
}

async function pool(items, worker, size) {
  let i = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) {
        const idx = i++;
        await worker(items[idx], idx);
      }
    })
  );
}

// Table for humans. thumbUrl/fullUrl are the live addresses; "preview" shows the thumbnail
// in Google Sheets / Excel 365 (=IMAGE) once the site is deployed.
function toCsv(rows) {
  const cols = ['id', 'category', 'original', 'w', 'h', 'thumb', 'full', 'thumbUrl', 'fullUrl', 'title'];
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [[...cols, 'preview'].map(q).join(',')];
  for (const r of rows) {
    const row = { ...r, thumbUrl: SITE_URL + r.thumb, fullUrl: SITE_URL + r.full };
    lines.push([...cols.map((c) => q(row[c])), `=IMAGE("${row.thumbUrl}")`].join(','));
  }
  return '\uFEFF' + lines.join('\r\n') + '\r\n'; // BOM so Excel reads UTF-8
}

async function main() {
  try {
    await fs.access(SRC);
  } catch {
    console.error(`Folder not found: ${SRC}\nCreate it and put photos inside (sub-folders become categories).`);
    process.exit(1);
  }

  const files = (await walk(SRC)).sort();
  if (!files.length) {
    console.error(`No images found in ${SRC}`);
    process.exit(1);
  }

  // Start clean, but only touch our two folders: other files in public/images (logo, etc.) are left alone
  await fs.rm(THUMBS, { recursive: true, force: true });
  await fs.rm(FULL, { recursive: true, force: true });
  await fs.mkdir(THUMBS, { recursive: true });
  await fs.mkdir(FULL, { recursive: true });

  // ids come from the file name (stable even if photos are added or removed later):
  // originals/weddings/IMG_0412.jpg  ->  weddings-img-0412
  const used = new Set();
  const jobs = files.map((file) => {
    const rel = path.relative(SRC, file).split(path.sep);
    const category = rel.length > 1 ? slug(rel[0]) : 'general';
    const base = slug(path.basename(file, path.extname(file)));
    let id = `${category}-${base}`;
    for (let n = 2; used.has(id); n++) id = `${category}-${base}-${n}`;
    used.add(id);
    return { file, category, id };
  });

  const manifest = new Array(jobs.length);
  let done = 0;
  let failed = 0;

  await pool(
    jobs,
    async (job, idx) => {
      try {
        const base = sharp(job.file, { failOn: 'none' }).rotate(); // respect EXIF orientation
        await base
          .clone()
          .resize({ width: THUMB_W, withoutEnlargement: true })
          .webp({ quality: 72 })
          .toFile(path.join(THUMBS, `${job.id}.webp`));
        const info = await base
          .clone()
          .resize({ width: FULL_W, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(path.join(FULL, `${job.id}.webp`));
        manifest[idx] = {
          id: job.id,
          category: job.category,
          original: path.relative(SRC, job.file).split(path.sep).join('/'),
          w: info.width,
          h: info.height,
          thumb: `/images/thumbs/${job.id}.webp`,
          full: `/images/full/${job.id}.webp`,
          title: '',
        };
      } catch (err) {
        failed++;
        console.error(`\nFailed: ${job.file} -> ${err.message}`);
      }
      done++;
      process.stdout.write(`\rProcessed ${done}/${jobs.length}`);
    },
    CONCURRENCY
  );

  const clean = manifest.filter(Boolean);
  const json = JSON.stringify(clean, null, 2);
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, 'gallery.json'), json);
  await fs.writeFile(path.join(DATA_DIR, 'gallery.csv'), toCsv(clean));
  console.log(`\nDone. ${clean.length} images, ${failed} failed.`);
  console.log(`Photos: ${IMAGES}`);
  console.log(`Updated ${path.join(DATA_DIR, 'gallery.json')} and gallery.csv`);
  console.log('Commit public/images and src/data, then push to deploy.');
}

main();
