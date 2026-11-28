export function Home({ data, onOpenPdf }) {
  return (
    <section className="home section" id="home">
      <div className="home__container container grid">
        <div className="home__data">
          <span className="home__greeting">{data.greeting}</span>
          <h1 className="home__name">{data.name}</h1>
          <p className="home__education">{data.role}</p>

          <div className="home__button">
            <button
              type="button"
              onClick={onOpenPdf}
              className="button button--ghost"
            >
              {data.cvLabel || 'View Case Study PDF'}
            </button>
            <a href="#about" className="button">
              About
            </a>
          </div>
        </div>

        <div className="home__handle">
          <img
            src={data.profileImage}
            alt={data.profileImageAlt}
            width={800}
            height={800}
            fetchPriority="high"
            className="home__img"
          />
        </div>

        <div className="home__social" aria-label="Social links">
          {data.socials.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target={social.url.startsWith('http') ? '_blank' : undefined}
              rel={social.url.startsWith('http') ? 'noreferrer noopener' : undefined}
              className="home__social-link"
              aria-label={social.name}
              title={social.name}
            >
              <i className={social.icon} aria-hidden="true" />
            </a>
          ))}
        </div>

        <a href="#about" className="home__scroll">
          <i className="bx bx-mouse home__scroll-icon" aria-hidden="true" />
          <span className="home__scroll-name">Scroll Down</span>
        </a>
      </div>
    </section>
  );
}
