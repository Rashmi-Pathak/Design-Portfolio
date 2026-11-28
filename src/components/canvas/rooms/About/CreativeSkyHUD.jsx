import React, { useState, useEffect } from 'react';

const MILESTONES = [
  { id: 'about', label: 'About Me', z: 0 },
  { id: 'experience', label: 'Experience', z: 38 },
  { id: 'education', label: 'Education', z: 75 },
  { id: 'skills', label: 'Design & Craft', z: 112 },
  { id: 'contact', label: 'Tools & Connect', z: 150 }
];

const CreativeSkyHUD = ({
  scrollProgress = 0,
  onNavigateTo,
  onExit
}) => {
  // Listen to window scroll event if mounted as an overlay
  const [scroll, setScroll] = useState(
    scrollProgress || (typeof window !== 'undefined' ? (window.__skyScroll || 0) : 0)
  );

  useEffect(() => {
    if (scrollProgress !== undefined && scrollProgress !== null) {
      setScroll(scrollProgress);
    }
  }, [scrollProgress]);

  useEffect(() => {
    const handleScroll = (e) => {
      if (typeof e.detail === 'number') {
        setScroll(e.detail);
      }
    };
    window.addEventListener('sky-scroll', handleScroll);
    return () => window.removeEventListener('sky-scroll', handleScroll);
  }, []);

  const navigate = (z) => {
    onNavigateTo?.(z);
    window.__skyNavigate?.(z);
  };

  const handleExit = () => {
    onExit?.();
    window.__skyExit?.();
  };

  // Determine current active section based on scroll distance (0 to 150)
  const currentSection =
    scroll < 20
      ? 'about'
      : scroll < 55
      ? 'experience'
      : scroll < 95
      ? 'education'
      : scroll < 130
      ? 'skills'
      : 'contact';

  const currentIndex = MILESTONES.findIndex((m) => m.id === currentSection);
  const prevMilestone = currentIndex > 0 ? MILESTONES[currentIndex - 1] : null;
  const nextMilestone =
    currentIndex < MILESTONES.length - 1
      ? MILESTONES[currentIndex + 1]
      : { id: 'about', label: '↻ Loop to Start', z: 0 };

  const line1 = "Hello, I’m Surabhi.";
  const line2 = "Textile designer, colour enthusiast & collector of patterns and ideas.";
  const line3 = "Every colour has a story. Every pattern has a personality. I love turning everyday inspiration into visual experiences through textile, surface and graphic design.";

  const showIntroScreen = scroll < 18;
  const introOpacity = Math.max(0, 1 - scroll / 18);

  return (
    <div className="creative-sky-container">
      {/* 1. TOP UNIFIED NAVIGATION BAR (Always visible, positioned below browser edge) */}
      <nav
        className="creative-sky-topbar visible"
        aria-label="Creative Sky Navigation"
      >
        <button
          className="sky-nav-back"
          onClick={handleExit}
          title="Return to the Corridor"
        >
          ← Corridor
        </button>

        {prevMilestone && (
          <button
            className="sky-nav-pill sky-dock-arrow"
            onClick={() => navigate(prevMilestone.z)}
            title={`Go back to ${prevMilestone.label}`}
          >
            ← {prevMilestone.label}
          </button>
        )}

        <div className="sky-nav-pills-group">
          {MILESTONES.map((m) => (
            <button
              key={m.id}
              className={`sky-nav-pill ${currentSection === m.id ? 'active' : ''}`}
              onClick={() => navigate(m.z)}
            >
              {m.label}
            </button>
          ))}
        </div>

        {nextMilestone && (
          <button
            className="sky-nav-pill sky-dock-arrow next-highlight"
            onClick={() => navigate(nextMilestone.z)}
            title={`Advance to ${nextMilestone.label}`}
          >
            {nextMilestone.label} →
          </button>
        )}
      </nav>

      {/* 2. INTRO TEXT DIRECTLY BESIDE SURABHI (No typewriter delay, static and clean) */}
      {showIntroScreen && (
        <div
          className="sky-typewriter-screen"
          style={{
            opacity: introOpacity,
            pointerEvents: scroll < 15 ? 'auto' : 'none'
          }}
        >
          <h1 className="sky-typewriter-heading">
            {line1}
          </h1>

          <p className="sky-typewriter-subtitle">
            {line2}
          </p>

          <p className="sky-typewriter-quote">
            “{line3}”
          </p>

          <div className="sky-typewriter-action">
            <button
              className="sky-explore-cta"
              onClick={() => navigate(38)}
            >
              Explore Journey ➔
            </button>
            <span className="sky-scroll-note">
              ↓ Scroll or swipe to glide through my clouds ↓
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreativeSkyHUD;
