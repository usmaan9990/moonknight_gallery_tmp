import gallery from '@/data/gallery.json';
import { site } from '@/site.config';
import { GalleryItem, fullSrc, resolveImage } from '@/lib/gallery';
import SmoothScroll from '@/components/SmoothScroll';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Gallery from '@/components/Gallery';
import Packages from '@/components/Packages';
import Footer from '@/components/Footer';

const all = gallery as GalleryItem[];
const hidden = new Set(site.hidden);
const items = all.filter((i) => !hidden.has(i.id)); // everything else shows in the gallery

export default function Page() {
  // Auto-pick images unless the client set specific ones in site.config.ts
  const landscape = items.find((i) => i.w >= i.h * 1.3) ?? items[0];
  const at = (f: number) => items[Math.floor(items.length * f)];

  const hero = resolveImage(site.images.hero, all) || (landscape ? fullSrc(landscape) : '');
  const aboutMain = resolveImage(site.images.aboutMain, all) || (items.length ? fullSrc(at(0.33)) : '');
  const aboutSecond = resolveImage(site.images.aboutSecond, all) || (items.length ? fullSrc(at(0.66)) : '');

  return (
    <main id="top" className="page">
      <SmoothScroll />
      <Hero photo={hero} logo={resolveImage(site.images.logo, all)} />
      <About main={aboutMain} second={aboutSecond} />
      <Gallery items={items} featuredIds={site.featured} />
      <Packages />
      <Footer />
    </main>
  );
}
