import { site } from '@/site.config';

export default function Packages() {
  return (
    <section id="packages" className="pk">
      <div className="wrap pk-in">
        <div className="pk-head">
          <div className="pk-title">
            <div className="label" data-reveal><span>03</span><i /><span>PACKAGES</span></div>
            <h2 className="h2 h2-xl">
              Choose your <em>story</em>
            </h2>
          </div>
          <p className="pk-intro">{site.packagesIntro}</p>
        </div>
        <div className="pk-grid" data-stagger>
          {site.packages.map((p) => (
            <article key={p.name} className={`pk-card${p.featured ? ' feat' : ''}`}>
              {p.featured && <span className="pk-badge">MOST CHOSEN</span>}
              <div className="pk-top">
                <h3>{p.featured ? <em>{p.name}</em> : p.name}</h3>
                <span>{p.tag}</span>
              </div>
              <p className="pk-blurb">{p.blurb}</p>
              <div className="pk-price">{p.price}</div>
              <ul>
                {p.features.map((f) => (
                  <li key={f}>
                    <span>—</span>
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
