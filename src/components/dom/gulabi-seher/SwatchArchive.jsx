import { useEffect, useState } from 'react';
import CircularCarousel from './CircularCarousel';
import { GULABI_SWATCH_IMAGES } from './gulabiAssets';

/**
 * SwatchArchive — Section Three: "Little Works of Art"
 * 12 individual embroidered swatches presented in a spotlight-lit 3D CircularCarousel.
 */
const SwatchArchive = ({ onOpenLightbox }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(172);

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      if (w < 540) setCardWidth(128);
      else if (w < 900) setCardWidth(150);
      else setCardWidth(172);
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const total = GULABI_SWATCH_IMAGES.length;

  return (
    <section id="gs-swatches" className="gs-swatches">
      <header className="gs-swatches__header">
        <p className="gs-eyebrow">03 — THE ART OF THE DETAIL</p>
        <h2 className="gs-heading">Every Motif, A Memory</h2>
        <p className="gs-italic-sub">
          A collection of embroidered expressions, each with its own character.
        </p>
        <p className="gs-body">
          Explore the individual swatches that bring the visual language of Gulabi Sheher to life.
        </p>
      </header>

      {/* Spotlight-lit 3D Circular Carousel Stage */}
      <div className="gs-swatches__stage">
        <div className="gs-swatches__spotlight" aria-hidden="true" />
        <CircularCarousel
          items={GULABI_SWATCH_IMAGES}
          preset="cylinder"
          intro="assemble"
          cardWidth={cardWidth}
          aspectRatio={0.8}
          gap={18}
          autoplay="on"
          draggable
          momentum={0.65}
          snap={false}
          pauseOnHover={false}
          focusOnClick
          parallax={0.2}
          stretch={0.15}
          depthFade={0.35}
          cornerRadius={8}
          captions={false}
          activeIndex={activeIndex}
          onActiveChange={setActiveIndex}
          onCardClick={(_item, idx) => onOpenLightbox(GULABI_SWATCH_IMAGES, idx)}
        />
      </div>

      {/* Active Swatch Counter & Navigation (no swatch names) */}
      <div className="gs-swatches__info" aria-live="polite">
        <div className="gs-swatches__nav-row">
          <button
            type="button"
            className="gs-pill-btn"
            onClick={() => setActiveIndex((activeIndex - 1 + total) % total)}
          >
            ← Prev
          </button>

          <span className="gs-swatches__eyebrow">
            SWATCH {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            className="gs-pill-btn"
            onClick={() => setActiveIndex((activeIndex + 1) % total)}
          >
            Next →
          </button>
        </div>

        <div className="gs-swatches__actions">
          <button
            type="button"
            className="gs-pill-btn gs-pill-btn--gold"
            onClick={() => onOpenLightbox(GULABI_SWATCH_IMAGES, activeIndex)}
          >
            Inspect Swatch ↗
          </button>
        </div>

        <div className="gs-swatches__dots" role="tablist" aria-label="Select Swatch">
          {GULABI_SWATCH_IMAGES.map((sw, idx) => (
            <button
              key={sw.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={idx === activeIndex ? 'is-active' : ''}
              onClick={() => setActiveIndex(idx)}
              title={`Swatch ${sw.number}`}
            >
              {sw.number}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SwatchArchive;
