import { useEffect, useRef, useState } from 'react';
import {
  LULLABY_FINAL_REVEAL,
  LULLABY_SCENES,
  LULLABY_VIDEO_SRC,
} from './lullabyData';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (edge0, edge1, x) => {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1));
  return t * t * (3 - 2 * t);
};

const getWindowAlpha = (p, [inStart, inEnd, outStart, outEnd]) => {
  if (p <= inStart || p >= outEnd) return 0;
  if (p < inEnd) return smoothstep(inStart, inEnd, p);
  if (p <= outStart) return 1;
  return 1 - smoothstep(outStart, outEnd, p);
};

/**
 * LullabyScrollHero
 * Continuous looping background film (IMG_1596.MP4) paired with smooth,
 * lag-free scroll-driven editorial & calligraphic storytelling that transitions
 * seamlessly into the Lullaby collection section.
 */
const LullabyScrollHero = ({ scrollContainerRef, onExplore }) => {
  const trackRef = useRef(null);
  const videoRef = useRef(null);
  const scrollHintRef = useRef(null);
  const sceneRefs = useRef([]);
  const finalRef = useRef(null);
  const progressBarRef = useRef(null);
  const exitVeilRef = useRef(null);

  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);

  const [isVideoReady, setIsVideoReady] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Ensure continuous muted background playback + graceful ready state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const startPlayback = () => {
      setIsVideoReady(true);
      if (prefersReducedMotion) {
        video.pause();
        return;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };

    const handleTimeUpdate = () => {
      if (!Number.isFinite(video.duration) || video.duration <= 4) return;
      // Loop just before the video's baked-in end title card so it never overlaps Scene 05
      const trimEnd = video.duration - 3.6;
      if (video.currentTime >= trimEnd) {
        video.currentTime = 0;
      }
    };

    if (video.readyState >= 2) {
      startPlayback();
    }

    video.addEventListener('loadeddata', startPlayback);
    video.addEventListener('canplay', startPlayback);
    video.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      video.removeEventListener('loadeddata', startPlayback);
      video.removeEventListener('canplay', startPlayback);
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [prefersReducedMotion]);

  // Smooth 60fps scroll-driven text storytelling & transition into next section
  useEffect(() => {
    const scrollEl = scrollContainerRef?.current;
    const trackEl = trackRef.current;
    if (!scrollEl || !trackEl) return undefined;

    if (prefersReducedMotion) {
      if (scrollHintRef.current) scrollHintRef.current.style.opacity = '0';
      if (finalRef.current) {
        finalRef.current.style.opacity = '1';
        finalRef.current.style.transform = 'translate3d(0, 0, 0)';
      }
      return undefined;
    }

    let rafId = null;

    const applyVisuals = (p) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = (1 - smoothstep(0.008, 0.06, p)).toFixed(3);
      }

      LULLABY_SCENES.forEach((scene, idx) => {
        const el = sceneRefs.current[idx];
        if (!el) return;
        const alpha = getWindowAlpha(p, scene.window);
        const [inStart, , , outEnd] = scene.window;
        const localP = clamp01((p - inStart) / (outEnd - inStart || 1));
        const driftY = (0.5 - localP) * 22;
        el.style.opacity = alpha.toFixed(3);
        el.style.transform = `translate3d(0, ${driftY.toFixed(1)}px, 0)`;
      });

      const finalAlpha = smoothstep(0.855, 0.92, p);
      if (finalRef.current) {
        const liftY = (1 - finalAlpha) * 18;
        finalRef.current.style.opacity = finalAlpha.toFixed(3);
        finalRef.current.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
        finalRef.current.style.pointerEvents = finalAlpha > 0.35 ? 'auto' : 'none';
      }

      if (exitVeilRef.current) {
        exitVeilRef.current.style.opacity = smoothstep(0.94, 1.0, p).toFixed(3);
      }

      // Pause background hero video while user is exploring the 3D cushion exhibition
      const video = videoRef.current;
      if (video && !prefersReducedMotion) {
        if (p >= 0.99 && !video.paused) {
          video.pause();
        } else if (p < 0.98 && video.paused && video.readyState >= 2) {
          const playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(() => {});
          }
        }
      }
    };

    const tick = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;
      smoothProgressRef.current += diff * 0.16;

      if (Math.abs(diff) < 0.0005) {
        smoothProgressRef.current = targetProgressRef.current;
        applyVisuals(smoothProgressRef.current);
        rafId = null;
        return;
      }

      applyVisuals(smoothProgressRef.current);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const trackRect = trackEl.getBoundingClientRect();
      const scrollRect = scrollEl.getBoundingClientRect();
      const vh = scrollEl.clientHeight || window.innerHeight || 800;
      const maxScroll = Math.max(1, trackRect.height - vh);
      const scrolled = scrollRect.top - trackRect.top;
      targetProgressRef.current = clamp01(scrolled / maxScroll);

      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    onScroll();
    scrollEl.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      scrollEl.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion, scrollContainerRef]);

  return (
    <section
      ref={trackRef}
      id="lullaby-hero"
      className={`lullaby-hero-track ${prefersReducedMotion ? 'is-reduced-motion' : ''}`}
      aria-label="Lullaby Cinematic Film Hero"
    >
      <div className="lullaby-hero__sticky">
        {/* Layer 1: Continuous Looping Background Film */}
        <div className="lullaby-hero__video-layer">
          <video
            ref={videoRef}
            className="lullaby-hero__video"
            src={LULLABY_VIDEO_SRC}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-label="Lullaby textile collection film"
          />
        </div>

        {/* Graceful Loading Veil */}
        <div
          className={`lullaby-hero__loader ${isVideoReady ? 'is-hidden' : ''}`}
          aria-hidden={isVideoReady}
        >
          <span className="lullaby-hero__loader-eyebrow">WHERE DREAMS BLOOM</span>
          <span className="lullaby-hero__loader-title">LULLABY</span>
          <span className="lullaby-hero__loader-sub">Preparing the film…</span>
        </div>

        {/* Center-Screen Scroll Invitation */}
        <div ref={scrollHintRef} className="lullaby-scroll-hint" aria-hidden="true">
          <span className="lullaby-scroll-hint__text">SCROLL DOWN TO ENTER THE DREAM</span>
          <span className="lullaby-scroll-hint__arrow">↓</span>
        </div>

        {/* Sequential Scroll-Triggered Narrative Beats (Scenes 01–04) */}
        <div className="lullaby-scenes" aria-live="polite">
          {LULLABY_SCENES.map((scene, idx) => (
            <article
              key={scene.id}
              ref={(el) => {
                sceneRefs.current[idx] = el;
              }}
              className={`lullaby-scene ${scene.placement} is-${scene.styleVariant}`}
            >
              <div className="lullaby-scene__meta">
                <span className="lullaby-scene__num">{scene.num}</span>
                <span className="lullaby-scene__sep" aria-hidden="true">
                  —
                </span>
                <span className="lullaby-scene__title">{scene.title}</span>
              </div>

              {scene.accentPhrase ? (
                <p className="lullaby-scene__quote">
                  {scene.quote.replace(scene.accentPhrase, '')}
                  <span className="is-script-accent">{scene.accentPhrase}.</span>
                </p>
              ) : (
                <p className="lullaby-scene__quote">{scene.quote}</p>
              )}

              <div className="lullaby-scene__caption">
                <span className="lullaby-scene__star" aria-hidden="true">
                  ✦
                </span>
                <span>{scene.annotation}</span>
              </div>
            </article>
          ))}
        </div>

        {/* Scene 05: Final Hero Reveal & Smooth Invitation */}
        <div ref={finalRef} className="lullaby-final-reveal">
          <p className="lullaby-final-reveal__eyebrow">{LULLABY_FINAL_REVEAL.eyebrow}</p>
          <h2 className="lullaby-final-reveal__title">{LULLABY_FINAL_REVEAL.title}</h2>
          <p className="lullaby-final-reveal__subtitle">{LULLABY_FINAL_REVEAL.subtitle}</p>
          <button
            type="button"
            className="lullaby-final-reveal__cta"
            onClick={onExplore}
          >
            <span>{LULLABY_FINAL_REVEAL.cta}</span>
            <span aria-hidden="true">↓</span>
          </button>
        </div>

        {/* Subtle Film Progress Hairline */}
        <div className="lullaby-hero__progress-track" aria-hidden="true">
          <div ref={progressBarRef} className="lullaby-hero__progress-bar" />
        </div>

        {/* Gentle Ivory Cross-Fade Veil into Collection Section */}
        <div ref={exitVeilRef} className="lullaby-hero__exit-veil" aria-hidden="true" />
      </div>
    </section>
  );
};

export default LullabyScrollHero;
