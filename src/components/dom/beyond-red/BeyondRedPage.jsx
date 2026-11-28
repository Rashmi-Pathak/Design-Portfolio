import { useState, useEffect, useRef, useCallback } from 'react';
import BeyondRedBackground from './BeyondRedBackground';
import BeyondRedNavigation from './BeyondRedNavigation';
import BeyondRedHero from './BeyondRedHero';
import StorySection from './StorySection';
import LanguageOfColourMuseum from './LanguageOfColourMuseum';
import PatternRepeatGallery from './PatternRepeatGallery';
import ArtworkGallery from './ArtworkGallery';
import BeyondRedFooter from './BeyondRedFooter';
import ImageLightbox from './ImageLightbox';
import { NAV_SECTIONS } from './beyondRedData';

/**
 * BeyondRedPage
 * Complete immersive art exhibition mounted ONLY after the Beyond Red door
 * opens and camera enters the room (currentRoom === 'beyond-red').
 */
const BeyondRedPage = ({ onExit, isExiting = false }) => {
  const scrollRef = useRef(null);

  const [isEntered, setIsEntered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('br-story');
  const [lightboxState, setLightboxState] = useState({
    open: false,
    items: [],
    index: 0,
  });

  useEffect(() => {
    const id = requestAnimationFrame(() => setIsEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Track scroll for sticky nav & active section highlight
  useEffect(() => {
    const rootEl = scrollRef.current;
    if (!rootEl) return undefined;

    const handleScroll = () => {
      setIsScrolled(rootEl.scrollTop > 64);
    };
    rootEl.addEventListener('scroll', handleScroll, { passive: true });

    const sectionEls = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        root: rootEl,
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0.05, 0.25],
      }
    );
    sectionEls.forEach((el) => sectionObserver.observe(el));

    // Subtle reveal animation as sections enter the viewport
    const revealEls = Array.from(rootEl.querySelectorAll('.br-section, .br-footer'));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { root: rootEl, threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    return () => {
      rootEl.removeEventListener('scroll', handleScroll);
      sectionObserver.disconnect();
      revealObserver.disconnect();
    };
  }, []);

  const handleNavigate = useCallback((sectionId) => {
    const rootEl = scrollRef.current;
    const target = document.getElementById(sectionId);
    if (!rootEl || !target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleOpenLightbox = useCallback((items, index = 0) => {
    if (!Array.isArray(items) || items.length === 0) return;
    setLightboxState({ open: true, items, index });
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightboxState((prev) => ({ ...prev, open: false }));
  }, []);

  const handleChangeLightboxIndex = useCallback((nextIndex) => {
    setLightboxState((prev) => ({ ...prev, index: nextIndex }));
  }, []);

  return (
    <div
      className={`beyond-red-shell ${isEntered && !isExiting ? 'is-visible' : ''} ${
        isExiting ? 'is-exiting' : ''
      }`}
    >
      <BeyondRedBackground />

      <div
        ref={scrollRef}
        className="beyond-red-scroll"
        role="region"
        aria-label="Beyond Red Textile Exhibition"
      >
        <BeyondRedNavigation
          activeSection={activeSection}
          isScrolled={isScrolled}
          onNavigate={handleNavigate}
          onExit={onExit}
        />

        <main className="beyond-red-main">
          {/* 1. Entrance Hero — Avara UI Video Sphere Gallery */}
          <BeyondRedHero
            isEntered={isEntered}
            onExplore={() => handleNavigate('br-story')}
            onOpenLightbox={handleOpenLightbox}
          />

          {/* 2. Editorial Exhibition Sections */}
          <StorySection onOpenLightbox={handleOpenLightbox} />
          <LanguageOfColourMuseum onOpenLightbox={handleOpenLightbox} />
          <PatternRepeatGallery onOpenLightbox={handleOpenLightbox} />
          <ArtworkGallery onOpenLightbox={handleOpenLightbox} />
        </main>

        <BeyondRedFooter onExit={onExit} onOpenLightbox={handleOpenLightbox} />
      </div>

      <ImageLightbox
        open={lightboxState.open}
        items={lightboxState.items}
        index={lightboxState.index}
        onClose={handleCloseLightbox}
        onChangeIndex={handleChangeLightboxIndex}
      />
    </div>
  );
};

export default BeyondRedPage;
