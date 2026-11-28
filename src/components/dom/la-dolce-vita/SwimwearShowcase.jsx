import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DOLCE_LOOKS, DOLCE_STRIPED_BG } from './dolceVitaAssets';

gsap.registerPlugin(ScrollTrigger);

const TOTAL_LOOKS = DOLCE_LOOKS.length;

const SwimwearShowcase = ({ scrollContainerRef }) => {
  const sectionRef = useRef(null);
  const modelRefs = useRef([]);
  const triggerRef = useRef(null);
  const touchStartX = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Preload all 6 transparent swimwear illustrations for zero-stutter crossfades
  useEffect(() => {
    DOLCE_LOOKS.forEach((look) => {
      const img = new Image();
      img.src = look.src;
    });
  }, []);

  useEffect(() => {
    const scroller = scrollContainerRef?.current;
    const section = sectionRef.current;
    if (!scroller || !section) return undefined;

    const ctx = gsap.context(() => {
      const models = modelRefs.current.filter(Boolean);
      if (models.length !== TOTAL_LOOKS) return;

      // Initial state: Look 01 visible, Looks 02-06 hidden
      models.forEach((el, idx) => {
        gsap.set(el, {
          opacity: idx === 0 ? 1 : 0,
          y: idx === 0 ? 0 : 18,
          scale: idx === 0 ? 1 : 0.975,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          scroller,
          start: 'top top',
          end: '+=3200',
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              TOTAL_LOOKS - 1,
              Math.max(0, Math.round(self.progress * (TOTAL_LOOKS - 1)))
            );
            setActiveIndex(idx);
          },
        },
      });

      triggerRef.current = tl.scrollTrigger;

      // Sequenced crossfade: outgoing fades out & drifts up before incoming completes fade-in
      for (let i = 0; i < TOTAL_LOOKS - 1; i += 1) {
        const currentEl = models[i];
        const nextEl = models[i + 1];
        const segmentStart = i * 1.0;

        tl.to(
          currentEl,
          {
            opacity: 0,
            y: -18,
            scale: 0.98,
            duration: 0.45,
            ease: 'power2.inOut',
          },
          segmentStart + 0.15
        );

        tl.fromTo(
          nextEl,
          { opacity: 0, y: 18, scale: 0.975 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.48,
            ease: 'power2.out',
          },
          segmentStart + 0.48
        );
      }
    }, section);

    return () => {
      triggerRef.current = null;
      ctx.revert();
    };
  }, [scrollContainerRef]);

  const goToLook = useCallback(
    (targetIdx) => {
      const clamped = Math.max(0, Math.min(TOTAL_LOOKS - 1, targetIdx));
      const scroller = scrollContainerRef?.current;
      const st = triggerRef.current;
      if (scroller && st) {
        const progress = clamped / (TOTAL_LOOKS - 1);
        const targetScroll = st.start + (st.end - st.start) * progress;
        scroller.scrollTo({ top: targetScroll, behavior: 'smooth' });
      }
      setActiveIndex(clamped);
    },
    [scrollContainerRef]
  );

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta < 0 && activeIndex < TOTAL_LOOKS - 1) goToLook(activeIndex + 1);
      else if (delta > 0 && activeIndex > 0) goToLook(activeIndex - 1);
    }
  };

  return (
    <section
      id="ldv-swimwear"
      ref={sectionRef}
      className="ldv-swimwear"
      style={{ backgroundImage: `url(${DOLCE_STRIPED_BG})` }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="ldv-swimwear__inner">
        <header className="ldv-swimwear__header">
          <h2 className="ldv-swimwear__title">Swim Suit Prints</h2>
        </header>

        <div className="ldv-swimwear__stage">
          <button
            type="button"
            className="ldv-swimwear__arrow ldv-swimwear__arrow--prev"
            onClick={() => goToLook(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous swimwear look"
          >
            ←
          </button>

          <div className="ldv-swimwear__models" aria-live="polite">
            {DOLCE_LOOKS.map((look, idx) => (
              <img
                key={look.id}
                ref={(el) => {
                  modelRefs.current[idx] = el;
                }}
                src={look.src}
                alt={look.alt}
                className="ldv-swimwear__model"
                draggable={false}
              />
            ))}
          </div>

          <button
            type="button"
            className="ldv-swimwear__arrow ldv-swimwear__arrow--next"
            onClick={() => goToLook(activeIndex + 1)}
            disabled={activeIndex === TOTAL_LOOKS - 1}
            aria-label="Next swimwear look"
          >
            →
          </button>
        </div>

        <footer className="ldv-swimwear__footer">
          <div className="ldv-swimwear__counter-row">
            <span className="ldv-swimwear__line" aria-hidden="true" />
            <span className="ldv-swimwear__counter">
              PRINT {String(activeIndex + 1).padStart(2, '0')} / 06
            </span>
            <span className="ldv-swimwear__line" aria-hidden="true" />
          </div>

          <div className="ldv-swimwear__dots" role="tablist" aria-label="Select swimwear look">
            {DOLCE_LOOKS.map((look, idx) => (
              <button
                key={look.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Look ${look.number}`}
                className={`ldv-swimwear__dot ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={() => goToLook(idx)}
              />
            ))}
          </div>
        </footer>
      </div>
    </section>
  );
};

export default SwimwearShowcase;
