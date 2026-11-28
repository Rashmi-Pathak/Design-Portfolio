import { useState } from 'react';
import FlexCarousel from './FlexCarousel';
import { MAIN_PRINT_ITEMS } from './neelaCircusData';

/**
 * PrintShowcase — Section 2
 * Featured signature prints presented inside React Bits FlexCarousel (WebGL liquid lens)
 * with generous breathing room and a clean hook into the archival Lightbox.
 */
const PrintShowcase = ({ onOpenLightbox }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="neela-prints"
      className="nc-section nc-print-showcase"
      aria-labelledby="nc-prints-heading"
    >
      <header className="nc-section__header nc-section__header--centered">
        <p className="nc-eyebrow">Section 02 · Signature Plates</p>
        <h2 id="nc-prints-heading" className="nc-section__title">
          THE PRINT COLLECTION
        </h2>
        <p className="nc-section__subtitle">A closer look at the designs.</p>
      </header>

      <div className="nc-flex-stage nc-flex-stage--prints">
        <FlexCarousel
          items={MAIN_PRINT_ITEMS}
          preset="liquid"
          intro="rise"
          cardHeight={0.56}
          gap={18}
          fit="square"
          radius={9999}
          borderWidth={2.5}
          borderColor="#1B315B"
          squeeze={0.2}
          focusOnClick
          autoplay
          interval={2.4}
          captions
          showTitle={false}
          captureWheel={false}
          onChange={(idx) => setActiveIndex(idx)}
          className="nc-flex-carousel"
        />
      </div>

      <div className="nc-flex-footer">
        <span className="nc-flex-footer__hint">
          Drag horizontally, use arrow keys, or click a plate to focus
        </span>
        <button
          type="button"
          className="nc-text-action"
          onClick={() => onOpenLightbox?.(MAIN_PRINT_ITEMS, activeIndex)}
        >
          Enlarge Plate ↗
        </button>
      </div>
    </section>
  );
};

export default PrintShowcase;
