export type GalleryItem = {
  id: string;
  category: string;
  original?: string; // file name in up_im/originals
  w: number;
  h: number;
  thumb: string;     // file in public/images, e.g. "/images/thumbs/weddings-img-0412.webp"
  full: string;      // file in public/images, e.g. "/images/full/weddings-img-0412.webp"
  title?: string;
};

// Photos live in public/images, so a bare name like "logo.png" means /images/logo.png.
// Full web addresses and paths starting with "/" are used as they are.
export function imgUrl(path?: string): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('/')) return path;
  return `/images/${path}`;
}

// Accepts a photo id ("weddings-img-0412") or a file in public/images ("logo.png", "/images/logo.png")
export function resolveImage(value: string | undefined, items: GalleryItem[]): string {
  if (!value) return '';
  const hit = items.find((i) => i.id === value);
  if (hit) return fullSrc(hit);
  if (!/[./]/.test(value)) console.warn(`[site.config] No photo with id "${value}" in gallery.json`);
  return imgUrl(value);
}

// What the browser loads for a photo
export const thumbSrc = (i: GalleryItem) => imgUrl(i.thumb);
export const fullSrc = (i: GalleryItem) => imgUrl(i.full);

export function catLabel(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export const LOCK_EVENT = 'mk:lock';
