import { site } from '@/site.config';

export default function About({ main, second }: { main: string; second: string }) {
  return (
    <section id="about" className="about">
      <div className="about-copy">
        <div className="label" data-reveal><span>01</span><i /><span>ABOUT</span></div>
        <h2 className="h2 h2-about">
          We wait for the light, <em>then keep it.</em>
        </h2>
        <p>{site.about}</p>
      </div>
      <div className="about-stack">
        <div className="about-a" data-parallax="30">
          {main ? <img src={main} alt="Studio photograph" loading="lazy" decoding="async" /> : <span className="slot">Studio photo</span>}
        </div>
        <div className="about-b" data-parallax="-24">
          {second ? <img src={second} alt="Behind the scenes" loading="lazy" decoding="async" /> : <span className="slot">Behind the scenes</span>}
        </div>
      </div>
    </section>
  );
}
