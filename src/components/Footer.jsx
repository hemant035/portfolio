export function Footer({ brand, data }) {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__container container">
        <h2 className="footer__title">{brand.logo}</h2>

        <ul className="footer__list">
          {data.links.map((link) => (
            <li className="footer__item" key={link.href}>
              <a href={link.href} className="footer__link">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <ul className="footer__social">
          {data.socials.map((social) => (
            <li className="footer__social-item" key={social.name}>
              <a
                href={social.href}
                target={social.href.startsWith('http') ? '_blank' : undefined}
                rel={social.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                className="footer__social-link"
                aria-label={social.name}
                title={social.name}
              >
                <i className={`${social.icon} footer__social-icon`} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        <span className="footer__copy">
          &#169; {year} {brand.copyrightName}. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
