import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DolceHero from './DolceHero';
import SwimwearShowcase from './SwimwearShowcase';
import PrintCollection from './PrintCollection';
import MotifFlipSection from './MotifFlipSection';
import DolceEnding from './DolceEnding';
import '../../../styles/LaDolceVita.scss';

const NAV_SECTIONS = [
  { id: 'ldv-hero', label: '01 — Film' },
  { id: 'ldv-swimwear', label: '02 — Swimwear' },
  { id: 'ldv-prints', label: '03 — Prints' },
  { id: 'ldv-motifs', label: '04 — Motifs' },
  { id: 'ldv-finale', label: '05 — Finale' },
];

const LaDolceVitaPage = ({ onExit, isExiting = false }) => {
  const scrollContainerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [lightboxState, setLightboxState] = useState(null);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll > 0) {
      setScrollProgress(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  const scrollToSection = useCallback((id) => {
    const container = scrollContainerRef.current;
    const target = document.getElementById(id);
    if (container && target) {
      container.scrollTo({
        top: target.offsetTop,
        behavior: 'smooth',
      });
    }
  }, []);

  const openLightbox = useCallback((items, index) => {
    setLightboxState({ items, index });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState(null);
  }, []);

  useEffect(() => {
    if (!lightboxState) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        setLightboxState((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.items.length } : null
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxState((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + prev.items.length) % prev.items.length }
            : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxState, closeLightbox]);

  const activeLightboxItem = lightboxState ? lightboxState.items[lightboxState.index] : null;

  return (
    <div
      className={`ldv-exhibition ${isExiting ? 'ldv-exhibition--exiting' : ''}`}
      aria-label="La Dolce Vita Textile Design Portfolio"
    >
      <div className="ldv-progress-bar" aria-hidden="true">
        <div
          className="ldv-progress-bar__fill"
          style={{ width: `${(scrollProgress * 100).toFixed(1)}%` }}
        />
      </div>

      <nav className="ldv-nav" aria-label="La Dolce Vita Navigation">
        <div className="ldv-nav__left">
          <button type="button" className="ldv-nav__back" onClick={onExit}>
            ← Hallway
          </button>
          <span className="ldv-nav__brand">LA DOLCE VITA</span>
        </div>

        <div className="ldv-nav__links">
          {NAV_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </nav>

      <div
        ref={scrollContainerRef}
        className="ldv-scroll-container"
        onScroll={handleScroll}
      >
        <DolceHero
          scrollContainerRef={scrollContainerRef}
          onScrollToShowcase={() => scrollToSection('ldv-swimwear')}
        />

        <SwimwearShowcase scrollContainerRef={scrollContainerRef} />

        <PrintCollection onOpenLightbox={openLightbox} />

        <MotifFlipSection />

        <DolceEnding
          scrollContainerRef={scrollContainerRef}
          onBackToTop={() => scrollToSection('ldv-hero')}
          onExit={onExit}
        />
      </div>

      {activeLightboxItem && (
        <div
          className="ldv-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          onClick={closeLightbox}
        >
          <div className="ldv-lightbox__card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="ldv-lightbox__close"
              onClick={closeLightbox}
              aria-label="Close print preview"
            >
              ✕
            </button>

            <div className="ldv-lightbox__media">
              <img src={activeLightboxItem.src} alt={activeLightboxItem.title} />
            </div>

            <div className="ldv-lightbox__meta">
              <span className="ldv-lightbox__count">
                {String(lightboxState.index + 1).padStart(2, '0')} /{' '}
                {String(lightboxState.items.length).padStart(2, '0')}
              </span>
              <h3 className="ldv-lightbox__title">{activeLightboxItem.title}</h3>
              <div className="ldv-lightbox__nav">
                <button
                  type="button"
                  className="ldv-pill-btn"
                  onClick={() =>
                    setLightboxState((prev) => ({
                      ...prev,
                      index: (prev.index - 1 + prev.items.length) % prev.items.length,
                    }))
                  }
                >
                  ← Previous
                </button>
                <button
                  type="button"
                  className="ldv-pill-btn"
                  onClick={() =>
                    setLightboxState((prev) => ({
                      ...prev,
                      index: (prev.index + 1) % prev.items.length,
                    }))
                  }
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaDolceVitaPage;
