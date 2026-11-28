export function Header({ brand, navLinks, activeSection, isScrolled, onToggleTheme }) {
  return (
    <header className={`header${isScrolled ? ' scroll-header' : ''}`} id="header">
      <nav className="nav container" aria-label="Primary navigation">
        <a href="#home" className="nav__logo">
          {brand.logo}
        </a>

        <div className="nav__menu">
          <ul className="nav__list">
            {navLinks.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li className="nav__item" key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`nav__link${isActive ? ' active-link' : ''}`}
                    aria-label={item.label}
                    aria-current={isActive ? 'location' : undefined}
                    title={item.label}
                  >
                    <i className={item.icon} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <button
          type="button"
          className="change__theme"
          id="theme-button"
          onClick={onToggleTheme}
        >
          <span className="theme-option theme-option--to-light">
            <i className="bx bx-sun" aria-hidden="true" />
            <span className="visually-hidden">Switch to light theme</span>
          </span>
          <span className="theme-option theme-option--to-dark">
            <i className="bx bx-moon" aria-hidden="true" />
            <span className="visually-hidden">Switch to dark theme</span>
          </span>
        </button>
      </nav>
    </header>
  );
}
