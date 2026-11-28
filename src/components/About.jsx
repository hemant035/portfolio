export function About({ data }) {
  return (
    <section className="about section" id="about">
      <span className="section__subtitle">{data.subtitle}</span>
      <h2 className="section__title">{data.title}</h2>

      <div className="about__container container grid">
        <img
          src={data.image}
          alt={data.imageAlt}
          width={800}
          height={800}
          className="about__img reveal reveal--left"
          loading="lazy"
        />

        <div className="about__data reveal reveal--right">
          <div className="about__info">
            {data.stats.map((stat) => (
              <div className="about__box" key={stat.title}>
                <i className={`${stat.icon} about__icon`} aria-hidden="true" />
                <h3 className="about__title">{stat.title}</h3>
                <span className="about__subtitle">{stat.subtitle}</span>
              </div>
            ))}
          </div>

          <p className="about__description">{data.description}</p>

          <a href="#contact" className="button about__button-contact">
            {data.ctaLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
