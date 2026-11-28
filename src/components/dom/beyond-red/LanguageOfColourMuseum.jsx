import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import MuseumArtwork from './MuseumArtwork';
import { LANGUAGE_OF_COLOUR_ARTWORKS } from './beyondRedData';

/**
 * LanguageOfColourMuseum — Section 02 ("The Language of Colour")
 * Architectural warm-ivory museum exhibition with ceiling track, rich wooden floor,
 * individual spotlights, dual suspension wires, and six asymmetric suspended canvases.
 */
const LanguageOfColourMuseum = ({ onOpenLightbox }) => {
  const sectionRef = useRef(null);
  const animatedRef = useRef(false);

  const wingAngles = ['wing-l1', 'wing-l2', 'wing-l3', 'wing-r3', 'wing-r2', 'wing-r1'];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || animatedRef.current) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        observer.disconnect();

        gsap.context(() => {
          const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
          tl.fromTo(
            '.br-museum__ceiling-glow',
            { opacity: 0 },
            { opacity: 1, duration: 0.9 }
          )
            .fromTo(
              '.br-museum-piece__wire',
              { scaleY: 0, transformOrigin: 'top center' },
              { scaleY: 1, duration: 0.75, stagger: 0.05 },
              '-=0.55'
            )
            .fromTo(
              '.br-museum-piece__canvas',
              { opacity: 0, y: -24 },
              { opacity: 1, y: 0, duration: 0.85, stagger: 0.1 },
              '-=0.55'
            )
            .fromTo(
              '.br-museum-piece__beam',
              { opacity: 0 },
              { opacity: 1, duration: 0.7, stagger: 0.1 },
              '-=0.55'
            )
            .fromTo(
              '.br-museum-piece__plaque',
              { opacity: 0, y: 10 },
              { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 },
              '-=0.45'
            );
        }, el);
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="br-abstracts"
      className="br-museum"
      aria-labelledby="br-abstracts-heading"
    >
      {/* Subtle atmospheric dark-gold museum room matching the Hero background */}
      <div className="br-museum__room">
        <div className="br-container br-museum__content">
          <header className="br-museum__header">
            <p className="br-museum__eyebrow">02 — Museum Exhibition</p>
            <h2 id="br-abstracts-heading" className="br-museum__title">
              THE LANGUAGE OF <span className="is-gold">COLOUR</span>
            </h2>
            <p className="br-museum__subtitle">
              “Six expressions of love, movement and memory, translated into colour, texture and form.”
            </p>
            <p className="br-museum__descriptor">A STUDY IN YELLOW, BLACK &amp; GREY</p>
          </header>

          {/* Suspended 6-artwork 3D perspective wing installation matching the reference */}
          <div className="br-museum__gallery">
            {LANGUAGE_OF_COLOUR_ARTWORKS.map((art, idx) => (
              <div key={art.id} className={`br-museum__slot ${wingAngles[idx] || ''}`}>
                <MuseumArtwork
                  artwork={art}
                  onInspect={() => onOpenLightbox?.(LANGUAGE_OF_COLOUR_ARTWORKS, idx)}
                />
              </div>
            ))}
          </div>

          <div className="br-museum__bench-row" aria-hidden="true">
            <div className="br-museum__bench" />
          </div>
        </div>

        {/* Rich wooden museum floor */}
        <div className="br-museum__floor" aria-hidden="true" />
      </div>
    </section>
  );
};

export default LanguageOfColourMuseum;
