import { useEffect, useRef, useState } from 'react';
import { DOLCE_SWATCHES } from './dolceVitaAssets';

const TOTAL = DOLCE_SWATCHES.length;

function wrapSignedDelta(idx, center, total) {
  let d = idx - center;
  while (d > total / 2) d -= total;
  while (d < -total / 2) d += total;
  return d;
}

const PrintCollection = ({ onOpenLightbox }) => {
  const [virtualPos, setVirtualPos] = useState(0);
  const [spacing, setSpacing] = useState(195);
  const posRef = useRef(0);
  const velRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartX = useRef(0);
  const dragLastX = useRef(0);
  const isPausedRef = useRef(false);
  const rafRef = useRef(null);

  useEffect(() => {
    const updateSpacing = () => {
      setSpacing(window.innerWidth <= 600 ? 140 : 195);
    };
    updateSpacing();
    window.addEventListener('resize', updateSpacing);
    return () => window.removeEventListener('resize', updateSpacing);
  }, []);

  useEffect(() => {
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!draggingRef.current) {
        if (Math.abs(velRef.current) > 0.002) {
          posRef.current += velRef.current;
          velRef.current *= 0.92;
        } else if (!isPausedRef.current) {
          // Continuous smooth rotation through all 10 prints (~0.32 cards/sec)
          posRef.current += dt * 0.34;
        }
      }

      // Normalize posRef cleanly within [0, TOTAL)
      posRef.current = ((posRef.current % TOTAL) + TOTAL) % TOTAL;
      setVirtualPos(posRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const activeIndex = Math.round(virtualPos) % TOTAL;
  const activeSwatch = DOLCE_SWATCHES[activeIndex];

  const stepBy = (delta) => {
    const target = Math.round(posRef.current) + delta;
    posRef.current = ((target % TOTAL) + TOTAL) % TOTAL;
    velRef.current = 0;
    setVirtualPos(posRef.current);
  };

  const jumpTo = (idx) => {
    posRef.current = idx;
    velRef.current = 0;
    setVirtualPos(idx);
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
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section id="ldv-prints" className="ldv-prints">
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
          onMouseEnter={() => {
            isPausedRef.current = false;
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="ldv-coverflow-stage" role="region" aria-label="10 Textile Prints Coverflow">
            {DOLCE_SWATCHES.map((swatch, index) => {
              const d = wrapSignedDelta(index, virtualPos, TOTAL);
              const absD = Math.abs(d);

              // Exact Coverflow math matching the reference:
              // offset in [-1, 0, 1] -> rotateY [20, 0, -20], scale [0.7, 1, 0.7]
              const clampedForAngle = Math.max(-1, Math.min(1, d));
              const rotateY = -clampedForAngle * 22;
              const scale = Math.max(0.55, 1 - Math.min(absD, 1.5) * 0.28);
              const translateX = d * spacing;
              const zIndex = Math.max(0, Math.round(1000 - absD * 200));
              const opacity = absD > 3.2 ? 0 : 1;
              const isCenter = absD < 0.45;

              return (
                <button
                  key={swatch.id}
                  type="button"
                  className={`ldv-coverflow-item ${isCenter ? 'is-center' : ''}`}
                  style={{
                    zIndex,
                    opacity,
                    transform: `translate3d(${translateX.toFixed(1)}px, 0, 0) perspective(520px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  }}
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
