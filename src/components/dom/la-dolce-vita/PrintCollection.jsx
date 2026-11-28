import { useCallback, useEffect, useRef, useState } from 'react';
import { DOLCE_SWATCHES } from './dolceVitaAssets';

const TOTAL = DOLCE_SWATCHES.length;

function wrapSignedDelta(idx, center, total) {
  let d = idx - center;
  while (d > total / 2) d -= total;
  while (d < -total / 2) d += total;
  return d;
}

const PrintCollection = ({ onOpenLightbox }) => {
  const sectionRef = useRef(null);
  const itemRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const spacingRef = useRef(195);
  const posRef = useRef(0);
  const velRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartX = useRef(0);
  const dragLastX = useRef(0);
  const isVisibleRef = useRef(false);
  const lastReportedIdx = useRef(0);
  const rafRef = useRef(null);

  const applyTransforms = useCallback(() => {
    const center = posRef.current;
    const sp = spacingRef.current;

    itemRefs.current.forEach((el, index) => {
      if (!el) return;
      const d = wrapSignedDelta(index, center, TOTAL);
      const absD = Math.abs(d);
      const clampedForAngle = Math.max(-1, Math.min(1, d));
      const rotateY = -clampedForAngle * 22;
      const scale = Math.max(0.55, 1 - Math.min(absD, 1.5) * 0.28);
      const translateX = d * sp;
      const zIndex = Math.max(0, Math.round(1000 - absD * 200));
      const opacity = absD > 3.2 ? 0 : 1;

      el.style.zIndex = String(zIndex);
      el.style.opacity = String(opacity);
      el.style.transform = `translate3d(${translateX.toFixed(1)}px, 0, 0) perspective(520px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    });

    const nextIdx = Math.round(center) % TOTAL;
    if (nextIdx !== lastReportedIdx.current) {
      lastReportedIdx.current = nextIdx;
      setActiveIndex(nextIdx);
    }
  }, []);

  useEffect(() => {
    const updateSpacing = () => {
      spacingRef.current = window.innerWidth <= 600 ? 140 : 195;
      applyTransforms();
    };
    updateSpacing();
    window.addEventListener('resize', updateSpacing);
    return () => window.removeEventListener('resize', updateSpacing);
  }, [applyTransforms]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let lastTime = performance.now();
    applyTransforms();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isVisibleRef.current || draggingRef.current) {
        if (!draggingRef.current) {
          if (Math.abs(velRef.current) > 0.002) {
            posRef.current += velRef.current;
            velRef.current *= 0.92;
          } else {
            posRef.current += dt * 0.34;
          }
        }
        posRef.current = ((posRef.current % TOTAL) + TOTAL) % TOTAL;
        applyTransforms();
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [applyTransforms]);

  const activeSwatch = DOLCE_SWATCHES[activeIndex] || DOLCE_SWATCHES[0];

  const stepBy = (delta) => {
    const target = Math.round(posRef.current) + delta;
    posRef.current = ((target % TOTAL) + TOTAL) % TOTAL;
    velRef.current = 0;
    applyTransforms();
  };

  const jumpTo = (idx) => {
    posRef.current = idx;
    velRef.current = 0;
    applyTransforms();
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    dragStartX.current = e.clientX;
    dragLastX.current = e.clientX;
    velRef.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragLastX.current;
    dragLastX.current = e.clientX;
    const deltaCards = -dx / 210;
    posRef.current = ((posRef.current + deltaCards) % TOTAL + TOTAL) % TOTAL;
    velRef.current = deltaCards * 0.45;
    applyTransforms();
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section id="ldv-prints" ref={sectionRef} className="ldv-prints">
      <div className="ldv-prints__container">
        <header className="ldv-section-header">
          <p className="ldv-eyebrow">03 — PRINT ARCHIVE</p>
          <h2 className="ldv-heading">The Art of the Print</h2>
          <p className="ldv-italic-sub">
            Patterns, colours and little details that bring the collection to life.
          </p>
        </header>

        {/* Rotating Coverflow Carousel */}
        <div
          className="ldv-coverflow-mask"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="ldv-coverflow-stage" role="region" aria-label="10 Textile Prints Coverflow">
            {DOLCE_SWATCHES.map((swatch, index) => {
              const isCenter = index === activeIndex;

              return (
                <button
                  key={swatch.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  className={`ldv-coverflow-item ${isCenter ? 'is-center' : ''}`}
                  onClick={() => {
                    if (Math.abs(dragLastX.current - dragStartX.current) > 8) return;
                    if (isCenter) {
                      onOpenLightbox(DOLCE_SWATCHES, index);
                    } else {
                      jumpTo(index);
                    }
                  }}
                  aria-label={`${swatch.title} — click to ${isCenter ? 'enlarge' : 'focus'}`}
                >
                  <img
                    src={swatch.src}
                    alt={swatch.title}
                    draggable={false}
                    className="ldv-coverflow-item__img"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Synchronized Counter & Controls */}
        <div className="ldv-coverflow-controls">
          <div className="ldv-coverflow-controls__row">
            <button
              type="button"
              className="ldv-pill-btn"
              onClick={() => stepBy(-1)}
              aria-label="Previous print"
            >
              ← Prev
            </button>
            <span className="ldv-coverflow-controls__counter">
              PRINT {activeSwatch.number} / 10
            </span>
            <button
              type="button"
              className="ldv-pill-btn"
              onClick={() => stepBy(1)}
              aria-label="Next print"
            >
              Next →
            </button>
          </div>

          <div className="ldv-coverflow-dots" role="tablist" aria-label="Select print">
            {DOLCE_SWATCHES.map((swatch, idx) => (
              <button
                key={swatch.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={swatch.title}
                className={idx === activeIndex ? 'is-active' : ''}
                onClick={() => jumpTo(idx)}
              >
                {swatch.number}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrintCollection;
