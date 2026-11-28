import { useEffect, useMemo, useRef, useState, useCallback, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { useAudio } from '../../../context/AudioManager';
import {
  DESI_HERO_VIDEO,
  DESI_SEVEN_PRINTS,
  validateDesiManifest,
} from '../../../data/desiDreamscapeManifest';
import DesiExhibitionScene from './DesiExhibitionScene';

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

const DesiDreamscapePage = ({ onExit, isExiting }) => {
  const { isMuted, toggleMute } = useAudio();
  const scrollTrackRef = useRef(null);
  const heroSectionRef = useRef(null);
  const printSectionRefs = useRef([]);
  const lampVisibleRef = useRef(0);
  const printProgressRef = useRef(0);
  const manualSpinRef = useRef(0);
  const dragStateRef = useRef({ active: false, lastX: 0 });

  const [webglOk] = useState(() => isWebGLAvailable());
  const [heroScrollT, setHeroScrollT] = useState(0);
  const [inPrints, setInPrints] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const [textureMap, setTextureMap] = useState({});
  const [loadedCount, setLoadedCount] = useState(0);

  const manifestCheck = useMemo(() => validateDesiManifest(), []);
  const prints = DESI_SEVEN_PRINTS;

  // Preload all 7 original print textures cleanly
  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const loaded = {};

    prints.forEach((item) => {
      loader.load(
        item.src,
        (tex) => {
          if (cancelled) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.anisotropy = 8;
          tex.needsUpdate = true;
          loaded[item.id] = tex;
          setTextureMap((prev) => ({ ...prev, [item.id]: tex }));
          setLoadedCount((c) => c + 1);
        },
        undefined,
        () => {
          if (!cancelled) setLoadedCount((c) => c + 1);
        }
      );
    });

    return () => {
      cancelled = true;
      Object.values(loaded).forEach((t) => t.dispose());
    };
  }, [prints]);

  // Natural scroll listener driving hero typography, lamp visibility, and 7-print progress
  const handleScroll = useCallback(() => {
    const track = scrollTrackRef.current;
    if (!track) return;

    const scrollTop = track.scrollTop;
    const maxScroll = Math.max(1, track.scrollHeight - track.clientHeight);
    setScrollPct(Math.round((scrollTop / maxScroll) * 100));

    const heroEl = heroSectionRef.current;
    const heroH = heroEl ? heroEl.offsetHeight : window.innerHeight;
    const hT = THREE.MathUtils.clamp(scrollTop / Math.max(1, heroH * 0.85), 0, 1);
    setHeroScrollT(hT);

    const firstEl = printSectionRefs.current[0];
    const lastEl = printSectionRefs.current[prints.length - 1];
    if (firstEl && lastEl) {
      const startTop = firstEl.offsetTop;
      const endTop = lastEl.offsetTop;
      const span = Math.max(1, endTop - startTop);

      // Lamp fades/scales in smoothly as user scrolls past hero into interlude & Print 01
      const vis = THREE.MathUtils.clamp(
        (scrollTop - heroH * 0.65) / Math.max(1, startTop - heroH * 0.65),
        0,
        1
      );
      lampVisibleRef.current = vis;
      setInPrints(scrollTop >= heroH * 0.72);

      const pProg = THREE.MathUtils.clamp((scrollTop - startTop) / span, 0, 1);
      printProgressRef.current = pProg;

      const nearest = Math.round(pProg * (prints.length - 1));
      setActiveIndex(THREE.MathUtils.clamp(nearest, 0, prints.length - 1));
    }
  }, [prints.length]);

  useEffect(() => {
    handleScroll();
  }, [handleScroll]);

  const scrollToPrint = useCallback((idx) => {
    const track = scrollTrackRef.current;
    const el = printSectionRefs.current[idx];
    if (!track || !el) return;
    track.scrollTo({ top: el.offsetTop, behavior: 'smooth' });
    setMenuOpen(false);
  }, []);

  const scrollToHero = useCallback(() => {
    const track = scrollTrackRef.current;
    if (!track) return;
    track.scrollTo({ top: 0, behavior: 'smooth' });
    setMenuOpen(false);
  }, []);

  // Pointer drag anywhere outside buttons/text rotates the 3D lamp
  const handlePointerDown = useCallback((e) => {
    if (e.target.closest('button, aside, header, .desi-print-copy')) return;
    dragStateRef.current = { active: true, lastX: e.clientX };
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.lastX;
    dragStateRef.current.lastX = e.clientX;
    manualSpinRef.current += dx * 0.01;
  }, []);

  const handlePointerUp = useCallback(() => {
    dragStateRef.current.active = false;
  }, []);

  const numStr = String(activeIndex + 1).padStart(2, '0');
  const totalStr = String(prints.length).padStart(2, '0');
  const isLampLeft = activeIndex % 2 === 0;

  return (
    <div
      className={`desi-exhibition ${isExiting ? 'desi-exhibition--exiting' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Fixed Moody Studio Background Stack (smoothly crossfades Left <-> Right with the lamp) */}
      <div className="desi-bg-stack" aria-hidden="true">
        <img
          src="/desi-dreamscape/bg-transition.jpg"
          alt=""
          className="desi-bg-stack__layer is-visible"
        />
        <img
          src="/desi-dreamscape/bg-lamp-left.jpg"
          alt=""
          className={`desi-bg-stack__layer ${inPrints && isLampLeft ? 'is-visible' : ''}`}
        />
        <img
          src="/desi-dreamscape/bg-lamp-right.jpg"
          alt=""
          className={`desi-bg-stack__layer ${inPrints && !isLampLeft ? 'is-visible' : ''}`}
        />
      </div>

      {/* Persistent Transparent 3D Lamp Canvas */}
      <div className="desi-exhibition__canvas-layer" aria-hidden="true">
        {webglOk ? (
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.22, 4.55], fov: 42, near: 0.1, far: 40 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <Suspense fallback={null}>
              <DesiExhibitionScene
                lampVisibleRef={lampVisibleRef}
                printProgressRef={printProgressRef}
                prints={prints}
                textureMap={textureMap}
                manualSpinRef={manualSpinRef}
              />
            </Suspense>
          </Canvas>
        ) : (
          <div className="desi-exhibition__webgl-fallback">
            <img src={prints[activeIndex].src} alt={prints[activeIndex].provisionalName} />
          </div>
        )}
      </div>

      {/* Top Progress Bar */}
      <div className="desi-hud__progress-track" aria-hidden="true">
        <div className="desi-hud__progress-fill" style={{ width: `${scrollPct}%` }} />
      </div>

      {/* Lullaby-style Minimalist Top Navigation */}
      <header className={`desi-hud ${!inPrints ? 'desi-hud--over-video' : ''}`}>
        <div className="desi-hud__left">
          <button type="button" className="desi-hud__btn" onClick={onExit}>
            ← HALLWAY
          </button>
        </div>

        <div className="desi-hud__center">
          <span className="desi-hud__wordmark">DESI DREAMSCAPE</span>
          <span className="desi-hud__counter">
            {loadedCount < prints.length
              ? `LOADING ${loadedCount}/${prints.length}`
              : !inPrints
                ? 'PROLOGUE'
                : `PRINT ${numStr} / ${totalStr}`}
          </span>
        </div>

        <div className="desi-hud__right">
          <button
            type="button"
            className="desi-hud__icon-btn"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? 'CLOSE' : 'PRINTS 01–07'}
          </button>
          <button
            type="button"
            className="desi-hud__icon-btn"
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
          >
            {isMuted ? 'SOUND OFF' : 'SOUND ON'}
          </button>
        </div>
      </header>

      {/* Compact 7-Print Index Drawer */}
      {menuOpen && (
        <aside className="desi-index-drawer" aria-label="Seven Textile Prints">
          <div className="desi-index-drawer__head">
            <span>DESI DREAMSCAPE · 7 PRINTS</span>
            <small>{manifestCheck.valid ? '7/7 Verified' : 'Check Manifest'}</small>
          </div>
          <ol className="desi-index-drawer__grid">
            <li>
              <button type="button" onClick={scrollToHero}>
                <span className="num">00</span>
                <span className="name">Prologue — Hero Film</span>
                <span className="side">HERO</span>
              </button>
            </li>
            {prints.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={inPrints && idx === activeIndex ? 'is-active' : ''}
                  onClick={() => scrollToPrint(idx)}
                >
                  <span className="num">{item.number}</span>
                  <span className="name">{item.provisionalName}</span>
                  <span className="side">{idx % 2 === 0 ? 'LEFT' : 'RIGHT'}</span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      )}

      {/* Subtle Bottom 7-Step Progress Indicator */}
      {inPrints && (
        <nav className="desi-seven-dots" aria-label="Seven Prints Progress">
          {prints.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={idx === activeIndex ? 'is-active' : ''}
              onClick={() => scrollToPrint(idx)}
              title={`${item.number} — ${item.provisionalName}`}
            >
              {item.number}
            </button>
          ))}
        </nav>
      )}

      {/* REAL VERTICALLY SCROLLING DOCUMENT FLOW */}
      <div ref={scrollTrackRef} className="desi-scroll-track" onScroll={handleScroll}>
        {/* PART 1: FULL-SCREEN CONTINUOUS HERO VIDEO WITH SCROLL PARALLAX */}
        <section ref={heroSectionRef} className="desi-hero-section">
          <div
            className="desi-hero-section__media-wrap"
            style={{
              opacity: Math.max(0, 1 - Math.max(0, (heroScrollT - 0.35) / 0.65)),
            }}
          >
            <video
              className="desi-hero-section__video"
              src={DESI_HERO_VIDEO}
              autoPlay
              loop
              muted
              playsInline
              style={{
                transform: `translateY(${heroScrollT * 90}px) scale(${1 + heroScrollT * 0.08})`,
              }}
            />
            <div className="desi-hero-section__scrim" />
          </div>
          <div
            className="desi-hero-section__content"
            style={{
              transform: `translateY(${heroScrollT * -55}px)`,
              opacity: Math.max(0, 1 - heroScrollT * 1.15),
            }}
          >
            <p className="desi-hero-section__eyebrow">A CELEBRATION OF COLOUR, CRAFT AND LIGHT.</p>
            <h1 className="desi-hero-section__title">DESI DREAMSCAPE</h1>
            <p className="desi-hero-section__calligraphy">
              &ldquo;Where patterns find their light.&rdquo;
            </p>
            <p className="desi-hero-section__note">
              Seven original Indian textile prints illuminated on one sculptural table lamp.
            </p>
            <button
              type="button"
              className="desi-hero-section__scroll"
              onClick={() => scrollToPrint(0)}
            >
              <span>SCROLL TO DISCOVER</span>
              <span className="arrow">↓</span>
            </button>
          </div>
        </section>

        {/* PART 2: TRANSITION INTERLUDE */}
        <section className="desi-interlude-section">
          <div className="desi-interlude-section__inner">
            <p className="desi-interlude-section__kicker">THE ART OF LIGHT</p>
            <h2 className="desi-interlude-section__title">Seven prints. One sculptural form.</h2>
            <p className="desi-interlude-section__sub">
              A textile story told through light and pattern.
            </p>
          </div>
        </section>

        {/* PART 3 & 4: SEVEN DEDICATED PRINT SECTIONS (01..07) */}
        {prints.map((item, idx) => {
          const textSide = idx % 2 === 0 ? 'right' : 'left';
          return (
            <section
              key={item.id}
              ref={(el) => {
                printSectionRefs.current[idx] = el;
              }}
              className={`desi-print-section desi-print-section--${textSide}`}
            >
              <article className="desi-print-copy">
                <img
                  src={
                    textSide === 'right'
                      ? '/desi-dreamscape/ornament-right.png'
                      : '/desi-dreamscape/ornament-left.png'
                  }
                  alt=""
                  className={`desi-print-copy__ornament desi-print-copy__ornament--${textSide}`}
                  aria-hidden="true"
                />

                <h2 className="desi-print-copy__title-wrap">
                  <img
                    src={item.titleImage}
                    alt={item.provisionalName}
                    className="desi-print-copy__title-img"
                  />
                </h2>

                <div className="desi-print-copy__swatches">
                  {item.dominantColors.map((hex) => (
                    <span
                      key={hex}
                      className="desi-swatch"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </article>
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default DesiDreamscapePage;
