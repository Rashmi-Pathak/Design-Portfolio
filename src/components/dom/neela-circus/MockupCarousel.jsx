import { useState } from 'react';
import FlexCarousel from './FlexCarousel';
import { MOCKUP_FLEX_ITEMS } from './neelaCircusData';

/**
 * MockupCarousel — Section 6
 * Photographic porcelain dining ware mockups using React Bits FlexCarousel (arch preset).
 */
const MockupCarousel = ({ onOpenLightbox }) => {
  const [activeMockupIdx, setActiveMockupIdx] = useState(0);

  return (
    <section
      id="neela-mockups"
      className="nc-section nc-mockups"
      aria-labelledby="nc-mockups-heading"
    >
      <header className="nc-section__header nc-section__header--centered">
        <p className="nc-eyebrow">Section 06 · Ceramic &amp; Tabletop Applications</p>
        <h2 id="nc-mockups-heading" className="nc-section__title">
          THE PRINT, IN ITS WORLD
        </h2>
        <p className="nc-section__subtitle">From pattern to material.</p>
      </header>

      <div className="nc-flex-stage nc-flex-stage--mockups">
        <FlexCarousel
          items={MOCKUP_FLEX_ITEMS}
          preset="arch"
          intro="bloom"
          cardHeight={0.55}
          gap={18}
          radius={14}
          borderWidth={2.5}
          borderColor="#1B315B"
          squeeze={0.18}
          focusOnClick
          autoplay
          interval={2.6}
          captions
          showTitle={false}
          captureWheel={false}
          onChange={(idx) => setActiveMockupIdx(idx)}
          className="nc-flex-carousel"
        />
      </div>

      <div className="nc-flex-footer">
        <span className="nc-flex-footer__hint">
          Drag or click any ceramic suite to inspect in focus
        </span>
        <button
          type="button"
          className="nc-text-action"
          onClick={() => onOpenLightbox?.(MOCKUP_FLEX_ITEMS, activeMockupIdx)}
        >
          Enlarge Mockup ↗
        </button>
      </div>
    </section>
  );
};

export default MockupCarousel;
