import { NAV_SECTIONS } from './beyondRedData';

/**
 * BeyondRedNavigation
 * Minimal editorial navigation bar with ivory/gold typography and smooth scroll.
 */
const BeyondRedNavigation = ({ activeSection, isScrolled, onNavigate, onExit }) => (
  <header
    className={`br-nav ${isScrolled ? 'is-scrolled' : ''}`}
    aria-label="Beyond Red Exhibition Navigation"
  >
    <div className="br-nav__inner">
      <div className="br-nav__left">
        <button
          type="button"
          className="br-nav__back"
          onClick={onExit}
          aria-label="Return to Hallway"
        >
          ← Hallway
        </button>
        <span className="br-nav__brand">
          BEYOND <span className="is-gold">RED</span>
        </span>
      </div>

      <nav className="br-nav__links" aria-label="Exhibition Sections">
        {NAV_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            className={`br-nav__link ${activeSection === sec.id ? 'is-active' : ''}`}
            onClick={() => onNavigate?.(sec.id)}
          >
            <span className="br-nav__num">{sec.num}</span>
            <span className="br-nav__dash" aria-hidden="true">
              —
            </span>
            <span>{sec.label}</span>
          </button>
        ))}
      </nav>
    </div>
  </header>
);

export default BeyondRedNavigation;
