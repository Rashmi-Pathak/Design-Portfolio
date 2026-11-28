import { NAV_SECTIONS } from './neelaCircusData';

/**
 * NeelaCircusFooter
 * Minimal typographic sign-off floating seamlessly over the continuous background.
 */
const NeelaCircusFooter = ({ onSelectSection, onExit }) => {
  return (
    <footer className="nc-footer">
      <div className="nc-footer__rule" aria-hidden="true" />
      <div className="nc-footer__content">
        <div className="nc-footer__brand">
          <span className="nc-footer__title">NEELA CIRCUS</span>
          <span className="nc-footer__subtitle">
            Textile Design Collection · Surabhi Chaudhary
          </span>
        </div>

        <nav className="nc-footer__links" aria-label="Footer section links">
          {NAV_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className="nc-footer__link"
              onClick={() => onSelectSection?.(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="nc-footer__back"
          onClick={onExit}
        >
          ← Back to the hallway
        </button>
      </div>
    </footer>
  );
};

export default NeelaCircusFooter;
