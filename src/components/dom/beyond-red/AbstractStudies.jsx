import HorizontalDragCarousel from './HorizontalDragCarousel';
import { ABSTRACT_CLOSEUPS, ABSTRACT_TRILOGY } from './beyondRedData';

/**
 * AbstractStudies — Section 02 ("Abstract Studies")
 * Three-part asymmetric-height editorial gallery for the three essential
 * paintings, paired with a horizontal drag carousel of close-up studies.
 */
const AbstractStudies = ({ onOpenLightbox }) => (
  <section
    id="br-abstracts"
    className="br-section br-abstracts"
    aria-labelledby="br-abstracts-heading"
  >
    <div className="br-container">
      <header className="br-section__header br-section__header--centered">
        <p className="br-eyebrow">02 — Abstract Studies</p>
        <h2 id="br-abstracts-heading" className="br-section__title">
          THE LANGUAGE OF <span className="is-gold">COLOUR</span>
        </h2>
        <p className="br-section__subtitle">Three expressions. One emotional journey.</p>
      </header>

      <div className="br-trilogy">
        {ABSTRACT_TRILOGY.map((study, idx) => (
          <article key={study.id} className={`br-trilogy__item is-${study.heightClass}`}>
            <button
              type="button"
              className="br-trilogy__frame"
              onClick={() => onOpenLightbox?.(ABSTRACT_TRILOGY, idx)}
              aria-label={`Inspect ${study.title}`}
            >
              <img src={study.src} alt={study.title} loading="lazy" />
              <span className="br-trilogy__zoom" aria-hidden="true">
                Inspect ↗
              </span>
            </button>

            <div className="br-trilogy__meta">
              <div className="br-trilogy__top">
                <span className="br-trilogy__num">{study.num}</span>
                <span className="br-trilogy__medium">{study.medium}</span>
              </div>
              <h3 className="br-trilogy__title">{study.title}</h3>
              <p className="br-trilogy__desc">{study.description}</p>
            </div>
          </article>
        ))}
      </div>

      <div className="br-closeups">
        <p className="br-closeups__label">Surface &amp; Contour Studies</p>
        <HorizontalDragCarousel ariaLabel="Abstract surface close-up studies" stepPx={320}>
          {ABSTRACT_CLOSEUPS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="br-closeup-card"
              onClick={() => onOpenLightbox?.(ABSTRACT_CLOSEUPS, idx)}
              aria-label={`Inspect ${item.title}`}
            >
              <span className="br-closeup-card__img-wrap">
                <img src={item.src} alt={item.title} loading="lazy" />
              </span>
              <span className="br-closeup-card__title">{item.title}</span>
              <span className="br-closeup-card__cap">{item.caption}</span>
            </button>
          ))}
        </HorizontalDragCarousel>
      </div>
    </div>
  </section>
);

export default AbstractStudies;
