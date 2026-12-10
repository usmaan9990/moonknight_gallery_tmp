'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LOCK_EVENT } from '@/lib/gallery';

// Smooth scroll (Lenis) + scroll reveals (GSAP ScrollTrigger). Skipped for reduced motion.
export default function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let lenis: Lenis | null = null;

    // The lightbox asks us to freeze page scroll while it is open
    const onLock = (e: Event) => {
      const on = (e as CustomEvent<boolean>).detail;
      root.style.overflow = on ? 'hidden' : '';
      if (lenis) (on ? lenis.stop() : lenis.start());
    };
    window.addEventListener(LOCK_EVENT, onLock);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ctx: gsap.Context | undefined;
    let tick: ((t: number) => void) | undefined;
    let refresh: (() => void) | undefined;
    let ro: ResizeObserver | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (!reduce) {
      gsap.registerPlugin(ScrollTrigger);
      lenis = new Lenis({ anchors: true });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (t: number) => lenis?.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      ctx = gsap.context(() => {
        // section labels slide in
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            x: -28, opacity: 0, duration: 0.9, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          });
        });
        // about images drift at different speeds
        gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
          const amt = Number(el.dataset.parallax) || 30;
          gsap.fromTo(el, { y: -amt }, {
            y: amt, ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          });
        });
        // package cards stagger up, 60ms apart
        gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((box) => {
          gsap.from(box.children, {
            y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.06,
            scrollTrigger: { trigger: box, start: 'top 88%', once: true },
          });
        });
      });

      // Page height changes after load (grid goes 2 -> 4 columns, filters, fonts):
      // re-measure so reveal triggers never go stale.
      refresh = () => ScrollTrigger.refresh();
      window.addEventListener('load', refresh);
      document.fonts?.ready.then(refresh);
      ro = new ResizeObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(refresh as () => void, 120);
      });
      ro.observe(document.body);
    }

    return () => {
      window.removeEventListener(LOCK_EVENT, onLock);
      if (refresh) window.removeEventListener('load', refresh);
      ro?.disconnect();
      clearTimeout(timer);
      if (tick) gsap.ticker.remove(tick);
      ctx?.revert();
      lenis?.destroy();
      root.style.overflow = '';
    };
  }, []);

  return null;
}
