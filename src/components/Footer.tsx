import { site } from '@/site.config';

export default function Footer() {
  return (
    <footer id="contact" className="ft">
      <div className="wrap ft-in">
        <div className="ft-top">
          <h2 className="h2 h2-ft" data-reveal>
            Let’s make it <em>unforgettable.</em>
          </h2>
          <div className="ft-list">
            {site.contact.map((c) => {
              const inner = (
                <>
                  <span>{c.label}</span>
                  <span>{c.value}</span>
                </>
              );
              return c.href ? (
                <a key={c.label} href={c.href} className="ft-row" {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {inner}
                </a>
              ) : (
                <div key={c.label} className="ft-row">{inner}</div>
              );
            })}
          </div>
        </div>
        <div className="ft-word" aria-hidden="true">MoonKnight</div>
        <div className="ft-base">
          <span>© {new Date().getFullYear()} {site.studio}</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
