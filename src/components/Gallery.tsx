'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GalleryItem, catLabel, fullSrc, thumbSrc } from '@/lib/gallery';
import Lightbox from './Lightbox';

const STRIP_MAX = 10;   // photos in the curved strip
const FIRST_BATCH = 12; // photos in the grid before "view all"

const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function spread<T>(arr: T[], max: number): T[] {
  if (arr.length <= max) return arr;
  const step = arr.length / max;
  return Array.from({ length: max }, (_, i) => arr[Math.floor(i * step)]);
}

export default function Gallery({ items, featuredIds = [] }: { items: GalleryItem[]; featuredIds?: string[] }) {
  const cats = useMemo(() => ['all', ...Array.from(new Set(items.map((i) => i.category)))], [items]);
  const [cat, setCat] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [lb, setLb] = useState<number | null>(null);
  const [cols, setCols] = useState(2);
  const [cur, setCur] = useState(0);
  const stripRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => (cat === 'all' ? items : items.filter((i) => i.category === cat)), [items, cat]);
  const featured = useMemo(() => {
    // the client's hand-picked photos (in the order given), else an even spread
    const picked = featuredIds.map((id) => filtered.find((i) => i.id === id)).filter((i): i is GalleryItem => !!i);
    return picked.length ? picked : spread(filtered, STRIP_MAX);
  }, [filtered, featuredIds]);

  const pickCat = (c: string) => {
    setCat(c);
    setShowAll(false);
  };

  // 2 columns on phones, 4 on desktop
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const f = () => setCols(mq.matches ? 4 : 2);
    f();
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, []);

  // Curved strip: distance from centre drives rotateY, depth, tilt AND blur (centre card is "in focus")
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const cards = Array.from(strip.querySelectorAll<HTMLElement>('[data-card]'));
    if (!cards.length) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const desk = window.innerWidth >= 900;
      const P = desk
        ? { z: 110, ry: 22, rz: 2, b: 2, br: 0.18, cl: 3, mc: 2.5 }
        : { z: 80, ry: 24, rz: 2.5, b: 1.8, br: 0.2, cl: 2.5, mc: 2 };
      const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
      const step = cards[0].offsetWidth + gap;
      const center = strip.scrollLeft + strip.clientWidth / 2;
      cards.forEach((c) => {
        const d = (c.offsetLeft + c.offsetWidth / 2 - center) / step;
        const a = clamp(d, -P.cl, P.cl);
        const m = Math.min(Math.abs(a), P.mc);
        c.style.transform = `translateZ(${(-Math.abs(a) * P.z).toFixed(1)}px) rotateY(${(-a * P.ry).toFixed(1)}deg) rotateZ(${(a * P.rz).toFixed(2)}deg)`;
        c.style.filter = `blur(${(m * P.b).toFixed(2)}px) brightness(${(1 - m * P.br).toFixed(2)})`;
      });
      setCur(clamp(Math.round(strip.scrollLeft / step), 0, cards.length - 1));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

    strip.scrollLeft = 0;
    update();
    strip.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      strip.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [featured]);

  // Mouse drag to scroll the strip (touch and trackpad already scroll natively)
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    let down = false, moved = false, sx = 0, sl = 0;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft;
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 5) { moved = true; strip.classList.add('dragging'); }
      if (moved) strip.scrollLeft = sl - dx;
    };
    const onUp = () => {
      down = false;
      strip.classList.remove('dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    const onClickCapture = (e: Event) => {
      if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
    };

    strip.addEventListener('pointerdown', onDown);
    strip.addEventListener('click', onClickCapture, true);
    return () => {
      strip.removeEventListener('pointerdown', onDown);
      strip.removeEventListener('click', onClickCapture, true);
      onUp();
    };
  }, [featured]);

  // Masonry: put each photo in the currently shortest column; staggered start like the design
  const visible = showAll ? filtered : filtered.slice(0, FIRST_BATCH);
  const columns = useMemo(() => {
    const offs = cols === 4 ? [0, 0.2, 0, 0.1] : [0, 0.2];
    const out: { item: GalleryItem; i: number }[][] = Array.from({ length: cols }, () => []);
    const heights = offs.slice(0, cols);
    visible.forEach((item, i) => {
      let c = 0;
      for (let k = 1; k < cols; k++) if (heights[k] < heights[c]) c = k;
      out[c].push({ item, i });
      heights[c] += item.h / item.w;
    });
    return out;
  }, [visible, cols]);

  const close = useCallback(() => setLb(null), []);
  const open = (item: GalleryItem) => setLb(filtered.indexOf(item));

  return (
    <section id="work" className="gal">
      <div className="wrap gal-head">
        <div className="gal-title">
          <div className="label" data-reveal><span>02</span><i /><span>GALLERY</span></div>
          <h2 className="h2 h2-xl">
            Selected <em>work</em>
          </h2>
        </div>
        {cats.length > 2 && (
          <div role="group" aria-label="Filter by category" className="chips">
            {cats.map((c) => (
              <button key={c} type="button" className={`chip${c === cat ? ' on' : ''}`} aria-pressed={c === cat} onClick={() => pickCat(c)}>
                {c === 'all' ? 'All' : catLabel(c)}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="empty wrap">Photos are on their way. Check back soon.</p>
      ) : (
        <>
          <div className="strip" ref={stripRef}>
            {featured.map((item, n) => (
              <figure key={item.id} className="card" data-card>
                <button type="button" className="card-btn" aria-label={`Open ${catLabel(item.category)} photo ${n + 1}`} onClick={() => open(item)}>
                  <img src={fullSrc(item)} alt="" draggable={false} loading={n < 3 ? 'eager' : 'lazy'} decoding="async" />
                </button>
                <span className="card-n">N°{pad(n + 1)}</span>
                <figcaption className="card-cap">{catLabel(item.category)}</figcaption>
              </figure>
            ))}
          </div>
          <div className="wrap strip-foot">
            <span className="hint-m">SWIPE TO PULL FOCUS</span>
            <span className="hint-d">SCROLL OR DRAG — THE CENTRE FRAME PULLS INTO FOCUS</span>
            <span className="count">{pad(cur + 1)} / {pad(featured.length)}</span>
          </div>

          <div className="wrap coll">
            <h3>The full collection</h3>
            <div className="cols" style={{ ['--cols' as string]: cols }}>
              {columns.map((col, ci) => (
                <div key={ci} className="col">
                  {col.map(({ item, i }) => (
                    <button
                      key={item.id}
                      type="button"
                      className="tile"
                      style={{ aspectRatio: `${item.w} / ${item.h}` }}
                      aria-label={`Open ${catLabel(item.category)} photo ${i + 1}`}
                      onClick={() => open(item)}
                    >
                      <img src={thumbSrc(item)} alt="" width={item.w} height={item.h} loading="lazy" decoding="async" draggable={false} />
                    </button>
                  ))}
                </div>
              ))}
            </div>
            {!showAll && filtered.length > FIRST_BATCH && (
              <button type="button" className="btn-outline coll-btn" onClick={() => setShowAll(true)}>
                VIEW ALL {filtered.length} PHOTOS
              </button>
            )}
          </div>
        </>
      )}

      {lb !== null && <Lightbox items={filtered} index={lb} onIndex={setLb} onClose={close} />}
    </section>
  );
}
