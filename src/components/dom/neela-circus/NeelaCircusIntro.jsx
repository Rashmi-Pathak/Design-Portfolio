import { COLLECTION_NOTE, INTRO_POLAROIDS } from './neelaCircusData';

/**
 * NeelaCircusIntro — Section 1
 * First page of an illustrated textile collection journal: concise left typography
 * paired with three organically overlapping Polaroid photographs on the right.
 */
const NeelaCircusIntro = ({ onOpenLightbox }) => {
  return (
    <section
      id="neela-overview"
      className="nc-section nc-intro"
      aria-labelledby="nc-intro-heading"
    >
      <div className="nc-intro__grid">
        <div className="nc-intro__copy">
          <p className="nc-eyebrow">NIFT Daman · Textile &amp; Surface Archive</p>
          <h1 id="nc-intro-heading" className="nc-intro__title">
            NEELA CIRCUS
          </h1>
          <p className="nc-intro__lead">
            A playful exploration of print, pattern and colour.
          </p>

          <p className="nc-intro__meta" aria-label="Collection disciplines">
            <span>Textile collection</span>
            <span className="nc-sep" aria-hidden="true">|</span>
            <span>Print exploration</span>
            <span className="nc-sep" aria-hidden="true">|</span>
            <span>Motifs</span>
            <span className="nc-sep" aria-hidden="true">|</span>
            <span>Repeat development</span>
            <span className="nc-sep" aria-hidden="true">|</span>
            <span>Colourways</span>
          </p>

          <blockquote className="nc-intro__note">
            {COLLECTION_NOTE}
          </blockquote>
        </div>

        <div className="nc-intro__polaroids" aria-label="Featured Polaroid previews">
          {INTRO_POLAROIDS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`nc-polaroid nc-intro__polaroid nc-intro__polaroid--${idx + 1}`}
              style={{ '--tilt': `${item.tilt}deg` }}
              onClick={() => onOpenLightbox?.(INTRO_POLAROIDS, idx)}
              aria-label={`Enlarge ${item.title}`}
            >
              <span className="nc-polaroid__frame">
                <img
                  src={item.src}
                  alt={item.alt}
                  className="nc-polaroid__img"
                  fetchPriority={item.isHeroLcp ? 'high' : undefined}
                />
              </span>
              <span className="nc-polaroid__caption">{item.note}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NeelaCircusIntro;
