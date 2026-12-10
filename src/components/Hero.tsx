'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/site.config';
import Moon from './Moon';

function Spec() {
  return <span>{site.spec}</span>;
}
function Locked() {
  return (
    <span className="lk">
      <span className="lk-dot" />
      FOCUS LOCKED
    </span>
  );
}
function Cue({ text }: { text: string }) {
  return (
    <div className="scroll">
      <b>
        <span className="cue" />
      </b>
      {text}
    </div>
  );
}

export default function Hero({ photo, logo }: { photo: string; logo: string }) {
  const [run, setRun] = useState(0);
  const ref = useRef<HTMLElement>(null);

  // Desktop pointer parallax: photo and bokeh move on separate layers
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;

    let raf = 0, mx = 0, my = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty('--mx', mx.toFixed(3));
      el.style.setProperty('--my', my.toFixed(3));
    };
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      mx = 0; my = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const refocus = (
    <button type="button" className="refocus" onClick={() => setRun((r) => r + 1)}>
      REFOCUS
    </button>
  );

  return (
    <section ref={ref} className={`hero ${run % 2 ? 'rb' : 'ra'}`} aria-label="Introduction">
      <div className="hero-par">
        <div className="hero-ph">
          {photo ? <img className="hero-img" src={photo} alt="" fetchPriority="high" decoding="async" /> : <div className="hero-img hero-slot" />}
        </div>
      </div>
      <div className="hero-bokeh" aria-hidden="true">
        <div className="bk">
          <i className="d1" />
          <i className="d2" />
          <i className="d3" />
        </div>
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <svg className="grain" aria-hidden="true">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>

      <header className="hdr">
        <a href="#top" className="brand" aria-label="MoonKnight Photography, back to top">
          <span className="brand-mark">{logo ? <img src={logo} alt="" /> : <Moon />}</span>
          <span className="brand-txt">
            <span>MOONKNIGHT</span>
            <span>PHOTOGRAPHY</span>
          </span>
        </a>
        <nav aria-label="Sections">
          <a href="#about" className="nav-d">ABOUT</a>
          <a href="#work">GALLERY</a>
          <a href="#packages" className="nav-d">PACKAGES</a>
          <a href="#contact" className="nav-gold">CONTACT</a>
        </nav>
      </header>

      <div className="est" aria-hidden="true">{site.est}</div>

      <div className="focus" aria-hidden="true">
        <div className="fr" />
        <i />
      </div>
      <div className="crop" aria-hidden="true">
        <i className="c1" /><i className="c2" /><i className="c3" /><i className="c4" />
      </div>

      <div className="hero-copy">
        <div className="hero-meta"><Spec /><Locked /></div>
        <h1>
          <span className="ln l1">Every frame,</span>
          <span className="ln l2">in focus.</span>
        </h1>
        <p className="ln l3">
          Portraits, weddings and events — photographed with a cinematographer’s patience.
        </p>
        <div className="hero-bar-m"><Cue text="SCROLL" />{refocus}</div>
      </div>

      <div className="hero-bar">
        <Cue text="SCROLL TO EXPLORE" />
        <div className="hero-bar-r"><Spec /><Locked />{refocus}</div>
      </div>
    </section>
  );
}
