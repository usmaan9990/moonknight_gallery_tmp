// Makes a fixed (static) QR code for the website: qr/moonknight-qr.png + qr/moonknight-qr.svg
// Usage:  npm run qr                      -> https://moonknight.site
//         npm run qr -- https://other.com -> any other address
import fs from 'node:fs/promises';
import path from 'node:path';
import QRCode from 'qrcode';

const URL_TO_ENCODE = process.argv[2] || 'https://moonknight.site';
const OUT_DIR = import.meta.dirname;

const opts = {
  errorCorrectionLevel: 'H', // survives scuffs, folds and glare on a printed poster
  margin: 4,                 // quiet zone (modules). Keep it: scanners need the white border
  color: { dark: '#000000', light: '#FFFFFF' }, // plain black on white scans most reliably
};

await QRCode.toFile(path.join(OUT_DIR, 'moonknight-qr.png'), URL_TO_ENCODE, { ...opts, width: 2000 });
await fs.writeFile(path.join(OUT_DIR, 'moonknight-qr.svg'), await QRCode.toString(URL_TO_ENCODE, { ...opts, type: 'svg' }));

console.log(`QR code for ${URL_TO_ENCODE}`);
console.log(`  ${path.join(OUT_DIR, 'moonknight-qr.png')}  (2000 px, for screens and print)`);
console.log(`  ${path.join(OUT_DIR, 'moonknight-qr.svg')}  (vector, for large posters and banners)`);
