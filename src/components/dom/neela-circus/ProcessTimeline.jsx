import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { PROCESS_VIDEOS } from './neelaCircusData';

/**
 * ProcessTimeline — Section 7 ("BEHIND THE CIRCUS")
 * Four horizontal rotating cards displaying the print-making timelapses
 * playing simultaneously in a continuous loop. Clicking any card opens it
 * enlarged in front of the viewer.
 */
const ProcessTimeline = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const videoRefs = useRef([]);

  const ensurePlaying = (video) => {
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    if (video.paused) {
      const playPromise = video.play?.();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }
  };

  // Ensure all 4 videos keep playing simultaneously even when rotated behind
  useEffect(() => {
    videoRefs.current.forEach(ensurePlaying);
  }, [activeIndex]);

  // Auto-rotate the 4 horizontal cards smoothly (respects reduced motion and open lightbox)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || isPaused || lightboxIndex !== null) return undefined;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PROCESS_VIDEOS.length);
    }, 4200);

    return () => clearInterval(timer);
  }, [isPaused, lightboxIndex]);

  // Keyboard navigation when enlarged video lightbox is open
  useEffect(() => {
    if (lightboxIndex === null) return undefined;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev + 1) % PROCESS_VIDEOS.length);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev - 1 + PROCESS_VIDEOS.length) % PROCESS_VIDEOS.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex]);

  const openVideoLightbox = (idx) => {
    setActiveIndex(idx);
    setLightboxIndex(idx);
  };

  const getSlotClass = (idx) => {
    const len = PROCESS_VIDEOS.length;
    const rel = (idx - activeIndex + len) % len;
    if (rel === 0) return 'is-center';
    if (rel === 1) return 'is-right';
    if (rel === len - 1) return 'is-left';
    return 'is-back';
  };

  return (
    <section
      id="neela-process"
      className="nc-section nc-process"
      aria-labelledby="nc-process-heading"
    >
      <header className="nc-section__header nc-section__header--centered">
        <p className="nc-eyebrow">Section 07 · Process Journal</p>
        <h2 id="nc-process-heading" className="nc-section__title">
          BEHIND THE CIRCUS
        </h2>
        <p className="nc-section__subtitle">
          The making of the prints, playing side by side.
        </p>
      </header>

      <div
        className="nc-video-stage"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocus={() => setIsPaused(true)}
        onBlur={() => setIsPaused(false)}
      >
        <div className="nc-video-stage__track">
          {PROCESS_VIDEOS.map((item, idx) => {
            const slotClass = getSlotClass(idx);
            return (
              <article
                key={item.id}
                className={`nc-video-card ${slotClass}`}
                onClick={() => openVideoLightbox(idx)}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openVideoLightbox(idx);
                  }
                }}
                aria-label={`Play enlarged video: ${item.title} — ${item.caption}`}
              >
                <div className="nc-video-card__media">
                  <video
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                      if (el) {
                        el.defaultMuted = true;
                        el.muted = true;
                      }
                    }}
                    src={item.src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    onLoadedData={(e) => ensurePlaying(e.currentTarget)}
                    onCanPlay={(e) => ensurePlaying(e.currentTarget)}
                    onPause={(e) => ensurePlaying(e.currentTarget)}
                    onEnded={(e) => {
                      const v = e.currentTarget;
                      v.currentTime = 0;
                      ensurePlaying(v);
                    }}
                    className="nc-video-card__video"
                  />
                </div>
                <div className="nc-video-card__meta">
                  <span className="nc-video-card__step">{item.step} · PRINT MAKING</span>
                  <h3 className="nc-video-card__title">{item.title}</h3>
                  <p className="nc-video-card__desc">{item.caption}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="nc-video-stage__controls">
          <button
            type="button"
            className="nc-drag-carousel__arrow"
            onClick={() =>
              setActiveIndex((prev) => (prev - 1 + PROCESS_VIDEOS.length) % PROCESS_VIDEOS.length)
            }
            aria-label="Rotate video cards left"
          >
            ←
          </button>
          <span className="nc-drag-carousel__hint">
            {String(activeIndex + 1).padStart(2, '0')} / {String(PROCESS_VIDEOS.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="nc-drag-carousel__arrow"
            onClick={() => setActiveIndex((prev) => (prev + 1) % PROCESS_VIDEOS.length)}
            aria-label="Rotate video cards right"
          >
            →
          </button>
        </div>
      </div>

      {lightboxIndex !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="nc-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={PROCESS_VIDEOS[lightboxIndex]?.title || 'Process video'}
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            <div className="nc-lightbox__frame">
              <button
                type="button"
                className="nc-lightbox__close"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close enlarged video"
              >
                ×
              </button>

              <div className="nc-lightbox__stage">
                <button
                  type="button"
                  className="nc-lightbox__nav"
                  onClick={() =>
                    setLightboxIndex(
                      (prev) => (prev - 1 + PROCESS_VIDEOS.length) % PROCESS_VIDEOS.length
                    )
                  }
                  aria-label="Previous video"
                >
                  ←
                </button>

                <figure className="nc-lightbox__figure">
                  <div className="nc-lightbox__media-wrap">
                    <video
                      key={PROCESS_VIDEOS[lightboxIndex].id}
                      src={PROCESS_VIDEOS[lightboxIndex].src}
                      autoPlay
                      loop
                      muted
                      playsInline
                      controls
                      onLoadedData={(e) => ensurePlaying(e.currentTarget)}
                      onEnded={(e) => {
                        const v = e.currentTarget;
                        v.currentTime = 0;
                        ensurePlaying(v);
                      }}
                      className="nc-lightbox__video"
                    />
                  </div>
                  <figcaption className="nc-lightbox__caption">
                    <h3 className="nc-lightbox__title">
                      {PROCESS_VIDEOS[lightboxIndex].title}
                    </h3>
                    <p className="nc-lightbox__subtitle">
                      {PROCESS_VIDEOS[lightboxIndex].caption}
                    </p>
                    <span className="nc-lightbox__counter">
                      {String(lightboxIndex + 1).padStart(2, '0')} /{' '}
                      {String(PROCESS_VIDEOS.length).padStart(2, '0')}
                    </span>
                  </figcaption>
                </figure>

                <button
                  type="button"
                  className="nc-lightbox__nav"
                  onClick={() =>
                    setLightboxIndex((prev) => (prev + 1) % PROCESS_VIDEOS.length)
                  }
                  aria-label="Next video"
                >
                  →
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default ProcessTimeline;
