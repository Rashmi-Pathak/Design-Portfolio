import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Gallery } from '../../custom/blocks/GalleryBlock';
import { SPHERE_ITEMS } from './beyondRedData';

/**
 * BeyondRedHero
 * Entrance Hero featuring the Avara UI Video Sphere Gallery above
 * refined serif typography ("BEYOND RED") and GSAP entrance choreography.
 */
const BeyondRedHero = ({ isEntered, onExplore, onOpenLightbox }) => {
  const heroRef = useRef(null);

  useEffect(() => {
    if (!isEntered || !heroRef.current) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo(
        '.br-hero__sphere-wrap',
        { opacity: 0, y: 26, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.9 }
      )
        .fromTo(
          '.br-hero__wordmark-wrap',
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.7 },
          '-=0.45'
        )
        .fromTo(
          '.br-hero__divider',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.55 },
          '-=0.4'
        )
        .fromTo(
          ['.br-hero__subtitle', '.br-hero__meta', '.br-hero__cta'],
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.1 },
          '-=0.35'
        );
    }, heroRef);

    return () => ctx.revert();
  }, [isEntered]);

  return (
    <section ref={heroRef} id="br-hero" className="br-hero" aria-labelledby="br-hero-heading">
      <div className="br-hero__sphere-wrap">
        <Gallery
          variant="video-sphere"
          sphereItems={SPHERE_ITEMS}
          radius={220}
          itemCount={35}
          autoRotateSpeed={0.0015}
          itemWidth={96}
          itemHeight={132}
          blurStrength={12}
          enablePopup={false}
          cardBorderColor="rgba(242, 198, 43, 0.42)"
          onCardClick={(item) => {
            const foundIdx = SPHERE_ITEMS.findIndex((i) => i.id === item.id);
            onOpenLightbox?.(SPHERE_ITEMS, foundIdx >= 0 ? foundIdx : 0);
          }}
        />
      </div>

      <div className="br-hero__typography">
        <h1 id="br-hero-heading" className="br-hero__wordmark-wrap" aria-label="BEYOND RED">
          <img
            src="/assets/beyond-red/beyond_red_wordmark_light.png"
            alt="Beyond Red"
            className="br-hero__wordmark"
          />
        </h1>

        <div className="br-hero__divider" aria-hidden="true">
          <span className="br-hero__line" />
          <span className="br-hero__star">✦</span>
          <span className="br-hero__line" />
        </div>

        <p className="br-hero__subtitle">A study of love, memory &amp; colour.</p>

        <p className="br-hero__meta">
          TEXTILE DESIGN COLLECTION &nbsp;·&nbsp; PRINT EXPLORATION / COLOUR / PATTERN
        </p>

        <button type="button" className="br-hero__cta" onClick={onExplore}>
          EXPLORE THE COLLECTION ↓
        </button>
      </div>
    </section>
  );
};

export default BeyondRedHero;
