import { useEffect, useRef, useState } from 'react';
import { GULABI_HERO_VIDEO } from './gulabiAssets';

const SCROLL_PHRASES = [
  'A story told through threads.',
  'Where heritage meets imagination.',
  'Every motif carries a memory.',
  'Discover the making of Gulabi Sheher.',
];

/**
 * GulabiHero — Section One: Full-screen cinematic lehenga film
 * with scroll-synchronized poetic typography and smooth vignette transition.
 */
const GulabiHero = ({ scrollContainerRef, onEnterAtelier }) => {
  const sectionRef = useRef(null);
  const [heroProgress, setHeroProgress] = useState(0);

  useEffect(() => {
    const container = scrollContainerRef?.current;
    const section = sectionRef.current;
    if (!container || !section) return undefined;

    const onScroll = () => {
      const cRect = container.getBoundingClientRect();
      const sRect = section.getBoundingClientRect();
      const span = Math.max(section.offsetHeight - container.clientHeight, 1);
      const traveled = Math.min(Math.max(cRect.top - sRect.top, 0), span);
      setHeroProgress(traveled / span);
    };

    onScroll();
    container.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [scrollContainerRef]);

  // Determine which of the 4 poetic phrases is active as user scrolls
  const phraseIdx =
    heroProgress < 0.22
      ? -1
      : Math.min(
          SCROLL_PHRASES.length - 1,
          Math.floor(((heroProgress - 0.22) / 0.68) * SCROLL_PHRASES.length)
        );

  const titleOpacity = Math.max(0, 1 - heroProgress * 3.4);
  const videoScale = 1 - Math.max(0, heroProgress - 0.65) * 0.24;
  const vignetteOpacity = 0.32 + heroProgress * 0.48;

  return (
    <section ref={sectionRef} id="gs-hero" className="gs-hero-track">
      <div className="gs-hero">
        <div
          className="gs-hero__video-frame"
          style={{ transform: `scale(${videoScale.toFixed(4)})` }}
        >
          <video
            className="gs-hero__video"
            src={GULABI_HERO_VIDEO}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
          <div
            className="gs-hero__vignette"
            style={{ opacity: vignetteOpacity }}
            aria-hidden="true"
          />
        </div>

        {/* Opening Title Lockup (fades upward on initial scroll) */}
        <div
          className="gs-hero__intro"
          style={{
            opacity: titleOpacity,
            transform: `translateY(${heroProgress * -80}px)`,
            pointerEvents: titleOpacity > 0.15 ? 'auto' : 'none',
          }}
        >
          <p className="gs-hero__label">A TEXTILE STUDY BY SURABHI CHAUDHARY</p>
          <h1 className="gs-hero__title">GULABI SHEHER</h1>
          <p className="gs-hero__subtitle">
            An embroidered story, woven in colour and memory.
          </p>
        </div>

        {/* Scroll-synchronized floating poetic phrases (bottom-left/edge so embroidery stays clear) */}
        {phraseIdx >= 0 && (
          <div key={phraseIdx} className="gs-hero__phrase" aria-live="polite">
            <span className="gs-hero__phrase-line" />
            <p>{SCROLL_PHRASES[phraseIdx]}</p>
          </div>
        )}

        <button
          type="button"
          className="gs-hero__scroll-cta"
          style={{ opacity: Math.max(0, 1 - heroProgress * 4) }}
          onClick={onEnterAtelier}
        >
          <span>SCROLL TO ENTER THE ATELIER</span>
          <span className="arrow">↓</span>
        </button>
      </div>
    </section>
  );
};

export default GulabiHero;
