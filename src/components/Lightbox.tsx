'use client';

import { useCallback, useEffect, useRef } from 'react';
import { GalleryItem, LOCK_EVENT, catLabel, fullSrc, thumbSrc } from '@/lib/gallery';

type Props = {
  items: GalleryItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
};

export default function Lightbox({ items, index, onIndex, onClose }: Props) {
  const item = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const prev = useCallback(() => onIndex((index - 1 + items.length) % items.length), [index, items.length, onIndex]);
  const next = useCallback(() => onIndex((index + 1) % items.length), [index, items.length, onIndex]);

  // freeze page scroll + restore focus on close
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    window.dispatchEvent(new CustomEvent(LOCK_EVENT, { detail: true }));
    return () => {
      window.dispatchEvent(new CustomEvent(LOCK_EVENT, { detail: false }));
      before?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prev, next, onClose]);

  // preload neighbours so next/prev feel instant
  useEffect(() => {
    [items[(index + 1) % items.length], items[(index - 1 + items.length) % items.length]].forEach((n) => {
      if (n) new Image().src = fullSrc(n);
    });
  }, [index, items]);

  if (!item) return null;

  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current == null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) (dx < 0 ? next() : prev());
      }}
    >
      <button ref={closeRef} type="button" className="lb-x" aria-label="Close" onClick={onClose}>×</button>
      {items.length > 1 && (
        <>
          <button type="button" className="lb-nav lb-prev" aria-label="Previous photo" onClick={prev}>‹</button>
          <button type="button" className="lb-nav lb-next" aria-label="Next photo" onClick={next}>›</button>
        </>
      )}
      <figure className="lb-fig" style={{ ['--ar' as string]: `${item.w} / ${item.h}`, ['--arn' as string]: item.w / item.h }}>
        <div key={item.id} className="lb-box">
          <img className="lb-thumb" src={thumbSrc(item)} alt="" />
          <img className="lb-img" src={fullSrc(item)} alt={`${catLabel(item.category)} photograph`} />
        </div>
        <figcaption>
          <span>{catLabel(item.category)}</span>
          <span>{index + 1} / {items.length}</span>
        </figcaption>
      </figure>
    </div>
  );
}
