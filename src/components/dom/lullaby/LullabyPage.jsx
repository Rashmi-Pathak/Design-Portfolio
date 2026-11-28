import { useCallback, useEffect, useRef, useState } from 'react';
import LullabyScrollHero from './LullabyScrollHero';
import LullabyCollectionExperience from './LullabyCollectionExperience';

/**
 * LullabyPage
 * Immersive editorial exhibition mounted when currentRoom === 'lullaby'.
 * Opens with the looping IMG_1596.MP4 film hero and transitions seamlessly
 * into the 7-collection scroll-controlled 3D cushion exhibition.
 */
const LullabyPage = ({ onExit, isExiting = false }) => {
  const scrollRef = useRef(null);
  const [isEntered, setIsEntered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setIsEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const rootEl = scrollRef.current;
    if (!rootEl) return undefined;

    const handleScroll = () => {
      const next = rootEl.scrollTop > 80;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    rootEl.addEventListener('scroll', handleScroll, { passive: true });
    return () => rootEl.removeEventListener('scroll', handleScroll);
  }, []);

  const handleExploreCollection = useCallback(() => {
    const target = document.getElementById('lullaby-collection');
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <div
      className={`lullaby-shell ${isEntered && !isExiting ? 'is-visible' : ''} ${
        isExiting ? 'is-exiting' : ''
      }`}
    >
      <header className={`lullaby-nav ${isScrolled ? 'is-scrolled' : ''}`}>
        <button
          type="button"
          className="lullaby-nav__back"
          onClick={onExit}
          aria-label="Return to Hallway"
        >
          ← Hallway
        </button>
        <span className="lullaby-nav__brand">LULLABY</span>
        <button
          type="button"
          className="lullaby-nav__jump"
          onClick={handleExploreCollection}
        >
          Collections ↓
        </button>
      </header>

      <div
        ref={scrollRef}
        className="lullaby-scroll"
        role="region"
        aria-label="Lullaby Textile Exhibition"
      >
        <main className="lullaby-main">
          <LullabyScrollHero
            scrollContainerRef={scrollRef}
            onExplore={handleExploreCollection}
          />
          <LullabyCollectionExperience
            scrollContainerRef={scrollRef}
            onExit={onExit}
          />
        </main>
      </div>
    </div>
  );
};

export default LullabyPage;
