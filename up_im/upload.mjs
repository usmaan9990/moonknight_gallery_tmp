// Uploads up_im/out/t and up_im/out/f to the R2 bucket (gallery.json stays in the website)
import fs from 'node:fs/promises';
import path from 'node:path';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
for (const [k, v] of Object.entries({ R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET })) {
  if (!v) {
    console.error(`Missing ${k}. Copy .env.example to .env.local (project root) and fill it in.`);
    process.exit(1);
  }
}

const OUT = path.join(import.meta.dirname, 'out');
const CONCURRENCY = 8;

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  maxAttempts: 5,
});

async function listFiles() {
  const files = [];
  for (const sub of ['t', 'f']) {
    const dir = path.join(OUT, sub);
    for (const name of await fs.readdir(dir)) files.push(`${sub}/${name}`);
  }
  return files;
}

async function main() {
  let keys;
  try {
    keys = await listFiles();
  } catch {
    console.error('Nothing to upload. Run "npm run process" first.');
    process.exit(1);
  }

  let i = 0, done = 0, failed = [];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (i < keys.length) {
        const key = keys[i++];
        try {
          await s3.send(
            new PutObjectCommand({
              Bucket: R2_BUCKET,
              Key: key,
              Body: await fs.readFile(path.join(OUT, key)),
              ContentType: 'image/webp',
              CacheControl: 'public, max-age=31536000, immutable',
            })
          );
        } catch (err) {
          failed.push(key);
          console.error(`\nFailed: ${key} -> ${err.message}`);
        }
        done++;
        process.stdout.write(`\rUploaded ${done}/${keys.length}`);
      }
    })
  );

  console.log(`\nDone. ${keys.length - failed.length} uploaded, ${failed.length} failed.`);
  if (failed.length) console.log('Run "npm run upload" again to retry (uploads are safe to repeat).');
}

main();
