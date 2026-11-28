import { NAV_SECTIONS } from './neelaCircusData';

/**
 * NeelaCircusNavigation
 * Restraint-first floating editorial navigation: small typography, deep indigo ink,
 * transparent ground (subtle veil on scroll), fine active underline, plus hallway return.
 */

const NeelaCircusNavigation = ({
  activeSection = 'neela-overview',
  isScrolled = false,
  onSelectSection,
  onExit,
}) => {
  return (
    <header
      className={`nc-nav ${isScrolled ? 'is-scrolled' : ''}`}
      aria-label="Neela Circus Section Navigation"
    >
      <div className="nc-nav__inner">
        <div className="nc-nav__brand-group">
          <button
            type="button"
            className="nc-nav__hallway"
            onClick={onExit}
            title="Return to the Hallway"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true" className="nc-nav__home-icon">
              <path
                d="M12.5 15L7.5 10L12.5 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Hallway</span>
          </button>

          <span className="nc-nav__divider" aria-hidden="true" />

          <button
            type="button"
            className="nc-nav__title-btn"
            onClick={() => onSelectSection?.('neela-overview')}
          >
            <span className="nc-nav__brand">NEELA CIRCUS</span>
            <span className="nc-nav__sub">Textile Collection</span>
          </button>
        </div>

        <nav className="nc-nav__links" aria-label="Collection sections">
          {NAV_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`nc-nav__link ${activeSection === sec.id ? 'is-active' : ''}`}
              onClick={() => onSelectSection?.(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default NeelaCircusNavigation;
