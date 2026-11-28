import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import './CircularCarousel.css';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/**
 * CircularCarousel — 3D cylindrical ring of bendable/angled cards
 * with momentum drag, snapping, focus-on-click, depthFade, parallax,
 * assemble intro, and viewport-paused RAF loop.
 */
const CircularCarousel = ({
  items = [],
  preset = 'cylinder',
  intro = 'assemble',
  cardWidth = 260,
  aspectRatio = 0.8,
  gap = 32,
  autoplay = 'off',
  draggable = true,
  momentum = 0.65,
  snap = true,
  pauseOnHover = true,
  focusOnClick = true,
  parallax = 0.2,
  stretch = 0.15,
  depthFade = 0.35,
  cornerRadius = 8,
  captions = false,
  activeIndex: controlledIndex,
  onActiveChange,
  onCardClick,
  className = '',
}) => {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const angleRef = useRef(0);
  const targetAngleRef = useRef(null);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragMovedRef = useRef(false);
  const lastXRef = useRef(0);
  const hoveredRef = useRef(false);
  const visibleRef = useRef(true);
  const lastReportedIdxRef = useRef(-1);

  const [assembled, setAssembled] = useState(intro !== 'assemble');

  const count = items.length || 1;
  const stepDeg = 360 / count;
  const cardHeight = Math.round(cardWidth / aspectRatio);
  const radius = useMemo(() => {
    const circumference = count * (cardWidth + gap);
    return Math.max(260, Math.round(circumference / (2 * Math.PI)));
  }, [count, cardWidth, gap]);

  // Snap target when controlledIndex changes externally
  useEffect(() => {
    if (typeof controlledIndex !== 'number' || count <= 0) return;
    const currentIdx = ((Math.round(-angleRef.current / stepDeg) % count) + count) % count;
    if (currentIdx === controlledIndex) return;
    // Shortest angular path
    let diff = controlledIndex - currentIdx;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    const currentStep = Math.round(-angleRef.current / stepDeg);
    targetAngleRef.current = -(currentStep + diff) * stepDeg;
  }, [controlledIndex, count, stepDeg]);

  // Intro assemble observer + viewport visibility pause
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) setAssembled(true);
      },
      { threshold: 0.12 }
    );
    obs.observe(stage);
    return () => obs.disconnect();
  }, []);

  // Main 3D cylinder animation loop (pauses when off-screen)
  useEffect(() => {
    let rafId = 0;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!visibleRef.current) return;

      if (!draggingRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          angleRef.current += diff * (reduced ? 0.4 : 0.12);
          if (Math.abs(diff) < 0.05) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          }
        } else {
          // Apply momentum decay
          angleRef.current += velocityRef.current;
          velocityRef.current *= clamp(momentum, 0.3, 0.92);

          if (Math.abs(velocityRef.current) < 0.05) {
            velocityRef.current = 0;
            if (snap && autoplay === 'off') {
              const nearest = Math.round(angleRef.current / stepDeg) * stepDeg;
              angleRef.current += (nearest - angleRef.current) * 0.14;
            }
          }

          if (autoplay !== 'off' && !(pauseOnHover && hoveredRef.current)) {
            angleRef.current -= 0.22;
          }
        }
      }

      // Compute active front index
      const rawIdx = Math.round(-angleRef.current / stepDeg);
      const frontIdx = ((rawIdx % count) + count) % count;
      if (frontIdx !== lastReportedIdxRef.current) {
        lastReportedIdxRef.current = frontIdx;
        onActiveChange?.(frontIdx);
      }

      // Update each card's 3D cylindrical transform, depthFade, and parallax
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const itemDeg = i * stepDeg + angleRef.current;
        const rad = (itemDeg * Math.PI) / 180;
        const cos = Math.cos(rad); // +1 = front, -1 = back
        const sin = Math.sin(rad);

        // Depth normalization: 1 at front, 0 at back
        const depthNorm = (cos + 1) * 0.5;
        const opacity = clamp(1 - (1 - depthNorm) * depthFade * 1.4, 0.22, 1);
        const scale = 0.86 + depthNorm * (0.14 + stretch * 0.15);
        const zIndex = Math.round(depthNorm * 100);

        const rotateY = preset === 'cylinder' ? itemDeg : itemDeg * 0.85;
        el.style.transform = `translate3d(-50%, -50%, 0) rotateY(${rotateY.toFixed(
          2
        )}deg) translateZ(${radius}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);

        const img = el.querySelector('img');
        if (img) {
          img.style.transform = `translateX(${(-sin * parallax * 16).toFixed(2)}px) scale(1.04)`;
        }
      });
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    autoplay,
    count,
    depthFade,
    momentum,
    onActiveChange,
    parallax,
    pauseOnHover,
    preset,
    radius,
    snap,
    stepDeg,
    stretch,
  ]);

  const handlePointerDown = useCallback(
    (e) => {
      if (!draggable) return;
      draggingRef.current = true;
      targetAngleRef.current = null;
      velocityRef.current = 0;
      dragStartXRef.current = e.clientX;
      lastXRef.current = e.clientX;
      dragMovedRef.current = false;
    },
    [draggable]
  );

  const handlePointerMove = useCallback((e) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    if (Math.abs(e.clientX - dragStartXRef.current) > 6) {
      dragMovedRef.current = true;
    }
    const deltaDeg = dx * 0.24;
    angleRef.current += deltaDeg;
    velocityRef.current = deltaDeg * 0.85;
  }, []);

  const handlePointerUp = useCallback(() => {
    draggingRef.current = false;
  }, []);

  const handleCardPress = useCallback(
    (item, idx) => {
      if (dragMovedRef.current) return;
      const frontIdx = ((Math.round(-angleRef.current / stepDeg) % count) + count) % count;
      if (focusOnClick && idx !== frontIdx) {
        let diff = idx - frontIdx;
        if (diff > count / 2) diff -= count;
        if (diff < -count / 2) diff += count;
        const currentStep = Math.round(-angleRef.current / stepDeg);
        targetAngleRef.current = -(currentStep + diff) * stepDeg;
      } else {
        onCardClick?.(item, idx);
      }
    },
    [count, focusOnClick, onCardClick, stepDeg]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const currentStep = Math.round(-angleRef.current / stepDeg);
        targetAngleRef.current = -(currentStep + 1) * stepDeg;
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const currentStep = Math.round(-angleRef.current / stepDeg);
        targetAngleRef.current = -(currentStep - 1) * stepDeg;
      }
    },
    [stepDeg]
  );

  return (
    <div
      ref={stageRef}
      className={`cc-stage ${assembled ? 'is-assembled' : ''} ${className}`}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Embroidered Swatches 3D Carousel"
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        handlePointerUp();
        hoveredRef.current = false;
      }}
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
    >
      <div className="cc-cylinder" style={{ height: `${cardHeight + 60}px` }}>
        {items.map((item, idx) => (
          <button
            key={item.id || idx}
            type="button"
            ref={(el) => {
              cardRefs.current[idx] = el;
            }}
            className="cc-card"
            style={{
              width: `${cardWidth}px`,
              height: `${cardHeight}px`,
              borderRadius: `${cornerRadius}px`,
            }}
            onClick={() => handleCardPress(item, idx)}
            aria-label={item.title || `Swatch ${idx + 1}`}
          >
            <img src={item.src} alt={item.title || `Swatch ${idx + 1}`} draggable={false} />
            {captions && item.title && <span className="cc-card__caption">{item.title}</span>}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CircularCarousel;
