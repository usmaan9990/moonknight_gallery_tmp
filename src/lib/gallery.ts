export type GalleryItem = {
  id: string;
  category: string;
  original?: string; // file name in up_im/originals
  w: number;
  h: number;
  thumb: string;     // path in the bucket, e.g. "t/weddings-img-0412.webp"
  full: string;      // path in the bucket, e.g. "f/weddings-img-0412.webp"
  thumbUrl?: string; // public URL (what the browser loads), written by `npm run process`
  fullUrl?: string;
  title?: string;
};

// Fallback only: gallery.json already carries full public URLs (thumbUrl / fullUrl).
// This base is used for paths without a URL (e.g. a logo given as 'f/logo.webp').
export const IMG_BASE = (process.env.NEXT_PUBLIC_IMG_BASE || 'https://img.moonknight.site').replace(/\/$/, '');

export function imgUrl(path?: string): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('/')) return path;
  return `${IMG_BASE}/${path}`;
}

// Accepts a photo id ("weddings-img-0412"), an R2 path ("f/x.webp") or a local path ("/logo.png")
export function resolveImage(value: string | undefined, items: GalleryItem[]): string {
  if (!value) return '';
  const hit = items.find((i) => i.id === value);
  if (hit) return fullSrc(hit);
  if (!/[./]/.test(value)) console.warn(`[site.config] No photo with id "${value}" in gallery.json`);
  return imgUrl(value);
}

// Public URL the browser loads for a photo
export const thumbSrc = (i: GalleryItem) => i.thumbUrl || imgUrl(i.thumb);
export const fullSrc = (i: GalleryItem) => i.fullUrl || imgUrl(i.full);

export function catLabel(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export const LOCK_EVENT = 'mk:lock';
