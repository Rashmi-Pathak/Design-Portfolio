import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ExhibitionNavigation from './ExhibitionNavigation';
import GulabiHero from './GulabiHero';
import MakingOfGulabi from './MakingOfGulabi';
import SwatchArchive from './SwatchArchive';
import FinalArtwork from './FinalArtwork';
import GulabiLightbox from './GulabiLightbox';
import { validateGulabiManifest } from './gulabiAssets';

/**
 * GulabiSeherPage — "Midnight Rose Atelier"
 * Four-chapter couture exhibition:
 *   01 — The Lehenga (Hero Film)
 *   02 — The Making (23-Photo Orbital Spiral)
 *   03 — Swatch Archive (12-Swatch 3D CircularCarousel)
 *   04 — The Finished Artwork (Final Reveal)
 */
const GulabiSeherPage = ({ onExit, isExiting }) => {
  const scrollContainerRef = useRef(null);
  const [activeSection, setActiveSection] = useState('gs-hero');
  const [scrollPct, setScrollPct] = useState(0);
  const [lightbox, setLightbox] = useState({ items: null, index: 0 });

  const manifestValidation = useMemo(() => validateGulabiManifest(), []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return undefined;

    const sectionIds = ['gs-hero', 'gs-making', 'gs-swatches', 'gs-finale'];
    const handleScroll = () => {
      const top = container.scrollTop;
      const maxScroll = Math.max(1, container.scrollHeight - container.clientHeight);
      setScrollPct(Math.round((top / maxScroll) * 100));

      const viewMid = container.clientHeight * 0.4;
      let current = 'gs-hero';
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cRect = container.getBoundingClientRect();
        if (rect.top - cRect.top <= viewMid) {
          current = id;
        }
      });
      setActiveSection(current);
    };

    handleScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);

  const navigateToSection = useCallback((id) => {
    const container = scrollContainerRef.current;
    const target = document.getElementById(id);
    if (!container || !target) return;
    container.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
  }, []);

  const handleOpenLightbox = useCallback((items, idx = 0) => {
    setLightbox({ items, index: idx });
  }, []);

  return (
    <div
      className={`gs-exhibition ${isExiting ? 'gs-exhibition--exiting' : ''}`}
      data-manifest-valid={manifestValidation.valid}
    >
      <div className="gs-progress-bar" aria-hidden="true">
        <div className="gs-progress-bar__fill" style={{ width: `${scrollPct}%` }} />
      </div>

      <ExhibitionNavigation
        activeSection={activeSection}
        onNavigate={navigateToSection}
        onExit={onExit}
      />

      <div ref={scrollContainerRef} className="gs-scroll-container">
        <GulabiHero
          scrollContainerRef={scrollContainerRef}
          onEnterAtelier={() => navigateToSection('gs-making')}
        />

        <MakingOfGulabi onOpenLightbox={handleOpenLightbox} />

        <SwatchArchive onOpenLightbox={handleOpenLightbox} />

        <FinalArtwork onRevisitTop={() => navigateToSection('gs-hero')} />
      </div>

      <GulabiLightbox
        items={lightbox.items}
        index={lightbox.index}
        onClose={() => setLightbox({ items: null, index: 0 })}
        onNavigate={(nextIdx) => setLightbox((prev) => ({ ...prev, index: nextIdx }))}
      />
    </div>
  );
};

export default GulabiSeherPage;
