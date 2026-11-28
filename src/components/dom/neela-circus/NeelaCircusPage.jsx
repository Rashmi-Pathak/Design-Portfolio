import { useState, useEffect, useRef, useCallback } from 'react';
import NeelaCircusBackground from './NeelaCircusBackground';
import NeelaCircusNavigation from './NeelaCircusNavigation';
import { NAV_SECTIONS } from './neelaCircusData';
import NeelaCircusIntro from './NeelaCircusIntro';
import PrintShowcase from './PrintShowcase';
import MotifGallery from './MotifGallery';
import RepeatColourStudies from './RepeatColourStudies';
import MockupCarousel from './MockupCarousel';
import ProcessTimeline from './ProcessTimeline';
import NeelaCircusFooter from './NeelaCircusFooter';
import ImageLightbox from './ImageLightbox';

/**
 * NeelaCircusPage
 * Complete continuous editorial archival collection mounted ONLY after the 3D door
 * opens and camera enters the Neela Circus room (currentRoom === 'archive').
 */
const NeelaCircusPage = ({ onExit, isExiting = false }) => {
  const scrollRef = useRef(null);

  const [isEntered, setIsEntered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('neela-overview');
  const [lightboxState, setLightboxState] = useState({
    open: false,
    items: [],
    index: 0,
  });

  // Gentle fade-in once mounted after room entry transition finishes
  useEffect(() => {
    const id = requestAnimationFrame(() => setIsEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Track vertical scroll within the Neela Circus container for sticky nav tint & active section
  useEffect(() => {
    const rootEl = scrollRef.current;
    if (!rootEl) return undefined;

    const handleScroll = () => {
      setIsScrolled(rootEl.scrollTop > 72);
    };

    rootEl.addEventListener('scroll', handleScroll, { passive: true });

    const sectionEls = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the visible section nearest the upper reading fold
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        root: rootEl,
        rootMargin: '-22% 0px -55% 0px',
        threshold: [0.05, 0.25],
      }
    );

    sectionEls.forEach((el) => observer.observe(el));

    return () => {
      rootEl.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const scrollToSection = useCallback((sectionId) => {
    const rootEl = scrollRef.current;
    const target = document.getElementById(sectionId);
    if (!rootEl || !target) return;

    const navOffset = 68;
    const targetTop = target.offsetTop - navOffset;
    rootEl.scrollTo({
      top: Math.max(0, targetTop),
      behavior: 'smooth',
    });
    setActiveSection(sectionId);
  }, []);

  const openLightbox = useCallback((items, index = 0) => {
    if (!items || items.length === 0) return;
    setLightboxState({
      open: true,
      items,
      index: Math.max(0, Math.min(index, items.length - 1)),
    });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState((prev) => ({ ...prev, open: false }));
  }, []);

  const navigateLightbox = useCallback((nextIndex) => {
    setLightboxState((prev) => ({ ...prev, index: nextIndex }));
  }, []);

  const handleExit = useCallback(() => {
    closeLightbox();
    onExit?.();
  }, [closeLightbox, onExit]);

  return (
    <div
      className={`neela-circus-shell ${isEntered && !isExiting ? 'is-visible' : ''} ${
        isExiting ? 'is-exiting' : ''
      }`}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* 1. Single Continuous Archival Background Canvas */}
      <NeelaCircusBackground />

      {/* 2. Scrollable Document Layer Over Continuous Background */}
      <div
        ref={scrollRef}
        className="neela-circus-scroll"
        role="document"
        aria-label="Neela Circus Textile Design Collection"
      >
        <NeelaCircusNavigation
          activeSection={activeSection}
          isScrolled={isScrolled}
          onSelectSection={scrollToSection}
          onExit={handleExit}
        />

        <main className="nc-main">
          <NeelaCircusIntro onOpenLightbox={openLightbox} />
          <PrintShowcase onOpenLightbox={openLightbox} />
          <MotifGallery onOpenLightbox={openLightbox} />
          <RepeatColourStudies onOpenLightbox={openLightbox} />
          <MockupCarousel onOpenLightbox={openLightbox} />
          <ProcessTimeline onOpenLightbox={openLightbox} />
        </main>

        <NeelaCircusFooter onSelectSection={scrollToSection} onExit={handleExit} />
      </div>

      {/* 3. Translucent Parchment Lightbox Portal */}
      <ImageLightbox
        items={lightboxState.items}
        currentIndex={lightboxState.index}
        isOpen={lightboxState.open}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </div>
  );
};

export default NeelaCircusPage;
