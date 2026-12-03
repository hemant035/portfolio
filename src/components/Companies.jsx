export function Companies({ data }) {
  return (
    <section className="companies section" id="companies">
      <span className="section__subtitle">{data.subtitle}</span>
      <h2 className="section__title">{data.title}</h2>

      <div className="companies__container container grid">
        {data.items.map((company) => (
          <article className="companies__card reveal" key={company.id}>
            <div className="companies__logo-box">
              <img
                src={company.logoUrl}
                alt={`${company.name} branding`}
                className="companies__logo"
                loading="lazy"
              />
            </div>

            <div className="companies__body">
              <h3 className="companies__name">{company.name}</h3>
              <p className="companies__role">{company.role}</p>

              <a
                href={company.facebookUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="companies__link"
              >
                <i className="bx bxl-facebook-circle companies__social-icon" aria-hidden="true" />
                <span>Facebook Profile</span>
                <i className="bx bx-right-arrow-alt companies__arrow" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
