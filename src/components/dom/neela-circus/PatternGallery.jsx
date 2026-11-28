import { PATTERN_STORIES } from './neelaCircusData';

/**
 * PatternGallery — Section 4
 * Asymmetric editorial magazine spread mixing the master print plate sheet,
 * large surface repeat studies, and smaller overlapping coordinate Polaroids.
 */
const PatternGallery = ({ onOpenLightbox }) => {
  return (
    <section
      id="neela-patterns"
      className="nc-section nc-patterns"
      aria-labelledby="nc-patterns-heading"
    >
      <header className="nc-section__header">
        <p className="nc-eyebrow">Section 04 · Surface Architecture</p>
        <h2 id="nc-patterns-heading" className="nc-section__title">
          PATTERN STORIES
        </h2>
        <p className="nc-section__subtitle">
          From individual motifs to complete surfaces.
        </p>
      </header>

      <div className="nc-patterns__spread">
        {PATTERN_STORIES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`nc-pattern-item nc-pattern-item--${item.role}`}
            style={{ '--tilt': `${item.tilt}deg` }}
            onClick={() => onOpenLightbox?.(PATTERN_STORIES, idx)}
            aria-label={`Enlarge ${item.title}`}
          >
            <span className="nc-pattern-item__paper">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                className="nc-pattern-item__img"
              />
            </span>
            <span className="nc-pattern-item__caption">
              <strong>{item.title}</strong>
              <span>{item.subtitle}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default PatternGallery;
