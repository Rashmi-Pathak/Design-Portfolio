import { SUNFLOWER_ITEMS } from './beyondRedData';

/**
 * SunflowerCollection — Section 04 ("Sunflower Collection")
 * Lighter golden-accented botanical section featuring the isolated sunflower
 * study and repeating sunflower all-over print.
 */
const SunflowerCollection = ({ onOpenLightbox }) => {
  const [heroSunflower, alloverPrint] = SUNFLOWER_ITEMS;

  return (
    <section
      id="br-sunflowers"
      className="br-section br-sunflowers"
      aria-labelledby="br-sunflowers-heading"
    >
      <div className="br-container">
        <header className="br-section__header br-section__header--centered">
          <p className="br-eyebrow">04 — Sunflower Collection</p>
          <h2 id="br-sunflowers-heading" className="br-section__title">
            A LITTLE <span className="is-gold">SUNSHINE</span>
          </h2>
          <p className="br-section__subtitle">
            Bright, effortless, and impossible to ignore — the golden extension of the colour story.
          </p>
        </header>

        <div className="br-sunflowers__layout">
          <button
            type="button"
            className="br-sunflowers__hero-card"
            onClick={() => onOpenLightbox?.(SUNFLOWER_ITEMS, 0)}
            aria-label={`Inspect ${heroSunflower.title}`}
          >
            <img src={heroSunflower.src} alt={heroSunflower.title} loading="lazy" />
          </button>

          <div className="br-sunflowers__story">
            <span className="br-sunflowers__badge">{heroSunflower.tag}</span>
            <h3 className="br-sunflowers__name">{heroSunflower.title}</h3>
            <p className="br-sunflowers__copy">{heroSunflower.description}</p>

            <button
              type="button"
              className="br-sunflowers__repeat-preview"
              onClick={() => onOpenLightbox?.(SUNFLOWER_ITEMS, 1)}
              aria-label={`Inspect ${alloverPrint.title}`}
            >
              <img src={alloverPrint.src} alt={alloverPrint.title} loading="lazy" />
              <div className="br-sunflowers__repeat-meta">
                <span>{alloverPrint.tag}</span>
                <strong>{alloverPrint.title} ↗</strong>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SunflowerCollection;
