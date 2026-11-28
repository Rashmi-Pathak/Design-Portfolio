import { useRef, useState, useEffect, useCallback } from 'react';

/**
 * HorizontalDragCarousel
 * Lightweight horizontal scroll-snap carousel supporting mouse-drag panning,
 * touch swiping, subtle minimal arrow buttons, and click-safe child cards.
 */
const HorizontalDragCarousel = ({
  children,
  ariaLabel = 'Image gallery carousel',
  className = '',
  showArrows = true,
  stepPx = 340,
}) => {
  const trackRef = useRef(null);
  const dragState = useRef({
    down: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const suppressClickUntil = useRef(0);

  const [isDragging, setIsDragging] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateEdgeState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateEdgeState();
    const el = trackRef.current;
    if (!el) return undefined;

    const ro = new ResizeObserver(updateEdgeState);
    ro.observe(el);
    window.addEventListener('resize', updateEdgeState);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateEdgeState);
    };
  }, [updateEdgeState, children]);

  const onPointerDown = (e) => {
    if (e.pointerType === 'touch') return; // Native touch scrolling is smoother
    if (e.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;

    dragState.current = {
      down: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    const state = dragState.current;
    if (!state.down) return;
    const el = trackRef.current;
    if (!el) return;

    const dx = e.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > 6) {
      state.moved = true;
      setIsDragging(true);
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
    }
    if (state.moved) {
      el.scrollLeft = state.startScrollLeft - dx;
    }
  };

  const endDrag = (e) => {
    const state = dragState.current;
    if (!state.down) return;
    if (state.moved) {
      suppressClickUntil.current = performance.now() + 120;
    }
    state.down = false;
    state.moved = false;
    setIsDragging(false);
    const el = trackRef.current;
    if (el && e?.pointerId !== undefined) {
      try {
        if (el.hasPointerCapture?.(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    updateEdgeState();
  };

  const onClickCapture = (e) => {
    if (performance.now() < suppressClickUntil.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const scrollByStep = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * stepPx, behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByStep(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByStep(-1);
    }
  };

  return (
    <div
      className={`nc-drag-carousel ${isDragging ? 'is-dragging' : ''} ${className}`.trim()}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <div
        ref={trackRef}
        className="nc-drag-carousel__track"
        tabIndex={0}
        onScroll={updateEdgeState}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
      >
        {children}
      </div>

      {showArrows && (
        <div className="nc-drag-carousel__controls" aria-hidden="false">
          <button
            type="button"
            className="nc-drag-carousel__arrow"
            onClick={() => scrollByStep(-1)}
            disabled={!canPrev}
            aria-label="Scroll carousel left"
          >
            ←
          </button>
          <span className="nc-drag-carousel__hint">Drag or scroll horizontally</span>
          <button
            type="button"
            className="nc-drag-carousel__arrow"
            onClick={() => scrollByStep(1)}
            disabled={!canNext}
            aria-label="Scroll carousel right"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
};

export default HorizontalDragCarousel;
