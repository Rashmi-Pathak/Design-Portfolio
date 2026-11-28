import { ENDING_HIGHLIGHT } from './neelaCircusData';

/**
 * NeelaCircusEnding — Section 8
 * Restrained visual cadence closing the archive with a single framed porcelain highlight.
 */
const NeelaCircusEnding = ({ onOpenLightbox }) => {
  return (
    <section className="nc-section nc-ending" aria-labelledby="nc-ending-heading">
      <div className="nc-ending__wrap">
        <p className="nc-eyebrow">Section 08 · Closing Plate</p>
        <h2 id="nc-ending-heading" className="nc-section__title">
          A LITTLE WORLD OF NEELA
        </h2>

        <button
          type="button"
          className="nc-polaroid nc-ending__polaroid"
          style={{ '--tilt': '-1.2deg' }}
          onClick={() => onOpenLightbox?.([ENDING_HIGHLIGHT], 0)}
          aria-label={`Enlarge ${ENDING_HIGHLIGHT.title}`}
        >
          <span className="nc-polaroid__frame">
            <img
              src={ENDING_HIGHLIGHT.src}
              alt={ENDING_HIGHLIGHT.alt}
              loading="lazy"
              width="1254"
              height="1254"
              className="nc-polaroid__img"
            />
          </span>
          <span className="nc-polaroid__caption">{ENDING_HIGHLIGHT.title}</span>
        </button>

        <p className="nc-ending__line">{ENDING_HIGHLIGHT.closingLine}</p>
      </div>
    </section>
  );
};

export default NeelaCircusEnding;
