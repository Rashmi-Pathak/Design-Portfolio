import { ENDING_ARTWORK } from './beyondRedData';

/**
 * BeyondRedFooter — Final Exhibition Section
 * Minimal closing statement paired with The Embrace illustration
 * and a return-to-hallway control.
 */
const BeyondRedFooter = ({ onExit, onOpenLightbox }) => (
  <footer className="br-footer" aria-labelledby="br-ending-heading">
    <div className="br-container br-footer__inner">
      <div className="br-footer__visual">
        <button
          type="button"
          className="br-footer__art-btn"
          onClick={() => onOpenLightbox?.([ENDING_ARTWORK], 0)}
          aria-label={`Inspect ${ENDING_ARTWORK.title}`}
        >
          <img src={ENDING_ARTWORK.src} alt={ENDING_ARTWORK.alt} loading="lazy" />
        </button>
      </div>

      <h2 id="br-ending-heading" className="br-footer__heading">
        LOVE LIVES IN THE <span className="is-gold">LITTLE THINGS.</span>
      </h2>

      <div className="br-footer__divider" aria-hidden="true" />

      <p className="br-footer__title">
        BEYOND <span className="is-gold">RED</span>
      </p>
      <p className="br-footer__credit">A textile design exploration by Surabhi Chaudhary.</p>

      <button type="button" className="br-footer__back" onClick={onExit}>
        ← Return to Hallway
      </button>
    </div>
  </footer>
);

export default BeyondRedFooter;
