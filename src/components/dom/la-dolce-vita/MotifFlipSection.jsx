import { useEffect, useRef, useState } from 'react';
import { DOLCE_MOTIFS } from './dolceVitaAssets';

const MotifFlipSection = () => {
  const sectionRef = useRef(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Pause auto-flipping when section is off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const timer = window.setInterval(() => {
      setIsFlipped((prev) => !prev);
    }, 3400);

    return () => window.clearInterval(timer);
  }, [isVisible]);

  const activeMotif = isFlipped ? DOLCE_MOTIFS[1] : DOLCE_MOTIFS[0];

  return (
    <section id="ldv-motifs" ref={sectionRef} className="ldv-motifs">
      <div className="ldv-motifs__container">
        <header className="ldv-section-header">
          <p className="ldv-eyebrow">04 — MOTIF STUDIES</p>
          <h2 className="ldv-heading">Details in Every Thread</h2>
          <p className="ldv-italic-sub">
            Exploring the motifs that define the collection.
          </p>
        </header>

        <div className="ldv-motifs__stage">
          <button
            type="button"
            className={`ldv-flip-card ${isFlipped ? 'is-flipped' : ''}`}
            onClick={() => setIsFlipped((prev) => !prev)}
            aria-label={`Currently showing ${activeMotif.label}. Click to flip motif artwork.`}
          >
            <div className="ldv-flip-card__inner">
              <div className="ldv-flip-card__face ldv-flip-card__face--front">
                <img
                  src={DOLCE_MOTIFS[0].src}
                  alt={DOLCE_MOTIFS[0].alt}
                  loading="lazy"
                  className="ldv-flip-card__img"
                />
              </div>
              <div className="ldv-flip-card__face ldv-flip-card__face--back">
                <img
                  src={DOLCE_MOTIFS[1].src}
                  alt={DOLCE_MOTIFS[1].alt}
                  loading="lazy"
                  className="ldv-flip-card__img"
                />
              </div>
            </div>
          </button>

          {/* Accessible static side-by-side fallback for prefers-reduced-motion */}
          <div className="ldv-motifs__reduced-pair">
            {DOLCE_MOTIFS.map((motif) => (
              <figure key={motif.id} className="ldv-motifs__reduced-card">
                <img src={motif.src} alt={motif.alt} loading="lazy" />
                <figcaption>{motif.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="ldv-motifs__controls">
          <span className="ldv-motifs__active-label">{activeMotif.label}</span>
          <button
            type="button"
            className="ldv-pill-btn"
            onClick={() => setIsFlipped((prev) => !prev)}
          >
            Flip Motif ↻
          </button>
        </div>
      </div>
    </section>
  );
};

export default MotifFlipSection;
