export function Contact({ data }) {
  return (
    <section className="contact section" id="contact">
      <span className="section__subtitle">{data.subtitle}</span>
      <h2 className="section__title">{data.title}</h2>

      <div className="contact__container container">
        <div className="contact__content reveal">
          <h3 className="contact__title contact__title-info">{data.infoTitle}</h3>

          <div className="contact__info">
            {data.cards.map((card) => (
              <div className="contact__card" key={card.id}>
                <i className={`${card.icon} contact__card-icon`} aria-hidden="true" />
                <h4 className="contact__card-title">{card.title}</h4>
                <span className="contact__card-data">{card.value}</span>

                <a
                  href={card.href}
                  target={card.href.startsWith('http') ? '_blank' : undefined}
                  rel={card.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                  className="contact__button"
                >
                  {card.cta}{' '}
                  <i className="bx bx-right-arrow contact__button-icon" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
