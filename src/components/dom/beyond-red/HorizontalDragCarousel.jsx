import { useRef, useState, useEffect } from 'react';

/**
 * HorizontalDragCarousel
 * Smooth horizontal drag/touch/button carousel with snap-to-item.
 * Never traps vertical mouse-wheel scrolling.
 */
const HorizontalDragCarousel = ({
  children,
  ariaLabel = 'Horizontal artwork carousel',
  className = '',
  stepPx = 340,
}) => {
  const trackRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [isDragging, setIsDragging] = useState(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateBounds = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateBounds();
    window.addEventListener('resize', updateBounds);
    return () => window.removeEventListener('resize', updateBounds);
  }, []);

  const onPointerDown = (e) => {
    const el = trackRef.current;
    if (!el || e.button !== 0) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const onPointerMove = (e) => {
    if (!dragState.current.active || !trackRef.current) return;
    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 5) dragState.current.moved = true;
    trackRef.current.scrollLeft = dragState.current.scrollLeft - dx * 1.15;
  };

  const onPointerUp = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setIsDragging(false);
    setTimeout(() => {
      dragState.current.moved = false;
    }, 60);
  };

  const onClickCapture = (e) => {
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const scrollByStep = (dir) => {
    trackRef.current?.scrollBy({ left: dir * stepPx, behavior: 'smooth' });
  };

  return (
    <div className={`br-drag-carousel ${className}`.trim()}>
      <div
        ref={trackRef}
        className={`br-drag-carousel__track ${isDragging ? 'is-dragging' : ''}`}
        role="region"
        aria-label={ariaLabel}
        onScroll={updateBounds}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        onClickCapture={onClickCapture}
      >
        {children}
      </div>

      <div className="br-drag-carousel__controls">
        <button
          type="button"
          className="br-drag-carousel__arrow"
          onClick={() => scrollByStep(-1)}
          disabled={!canPrev}
          aria-label="Scroll carousel left"
        >
          ←
        </button>
        <span className="br-drag-carousel__hint">Drag horizontally</span>
        <button
          type="button"
          className="br-drag-carousel__arrow"
          onClick={() => scrollByStep(1)}
          disabled={!canNext}
          aria-label="Scroll carousel right"
        >
          →
        </button>
      </div>
    </div>
  );
};

export default HorizontalDragCarousel;
