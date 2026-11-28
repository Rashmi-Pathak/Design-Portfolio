import { useEffect, useMemo, useRef } from 'react';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const modulo = (value, divisor) => ((value % divisor) + divisor) % divisor;
const smoothstep = (min, max, value) => {
  const x = clamp((value - min) / (max - min || 1), 0, 1);
  return x * x * (3 - 2 * x);
};

/**
 * InfiniteSpiral — React Bits Vertical 3D Spiral Gallery
 * Supports scroll-driven parallax progress (listening to the exhibition scroll container),
 * drag interaction, gentle auto drift, depth blur/scale, and click-to-inspect.
 */
const InfiniteSpiral = ({
  items = [],
  speed = 0.25,
  direction = 'up',
  animationMode = 'all',
  radius = 270,
  cardWidth = 195,
  cardHeight = 245,
  verticalSpacing = 92,
  perspective = 1100,
  cardsPerTurn = 7,
  rotation = 0,
  cardTilt = 0,
  cardRadius = 10,
  centerScale = 1.22,
  edgeFade = 0.3,
  edgeBlur = 5,
  pauseOnHover = true,
  imageFit = 'cover',
  grayscale = 0,
  scrollContainerRef,
  scrollSectionRef,
  onItemClick,
  className = '',
}) => {
  const rootRef = useRef(null);
  const cardRefs = useRef([]);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const autoSpeedRef = useRef(0);
  const hoveredRef = useRef(false);
  const visibleRef = useRef(true);
  const draggingRef = useRef(false);
  const lastPointerYRef = useRef(0);
  const dragMovedRef = useRef(false);

  const normalizedItems = useMemo(
    () =>
      items.map((item, index) =>
        typeof item === 'string'
          ? { src: item, alt: `Spiral image ${index + 1}` }
          : { alt: item.title || `Spiral image ${index + 1}`, ...item }
      ),
    [items]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || normalizedItems.length === 0) return undefined;

    let frameId = 0;
    let previousTime = performance.now();
    let bounds = root.getBoundingClientRect();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const scrollEnabled = animationMode === 'scroll' || animationMode === 'all';
    const scrollEl = scrollContainerRef?.current || window;

    const getScrollTop = () =>
      scrollContainerRef?.current ? scrollContainerRef.current.scrollTop : window.scrollY;
    let lastScrollY = getScrollTop();

    const resizeObserver = new ResizeObserver(() => {
      bounds = root.getBoundingClientRect();
    });
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
    });
    intersectionObserver.observe(root);

    const handleScroll = () => {
      const nextScrollY = getScrollTop();
      const scrollDelta = nextScrollY - lastScrollY;
      lastScrollY = nextScrollY;
      if (!scrollEnabled || !visibleRef.current) return;

      // If a sticky wrapper section is provided, map its scroll progress 0..1 across all items
      const sectionEl = scrollSectionRef?.current;
      const containerEl = scrollContainerRef?.current;
      if (sectionEl && containerEl) {
        const containerRect = containerEl.getBoundingClientRect();
        const sectionRect = sectionEl.getBoundingClientRect();
        const scrollableSpan = Math.max(sectionEl.offsetHeight - containerEl.clientHeight, 1);
        const traveled = clamp(containerRect.top - sectionRect.top, 0, scrollableSpan);
        const ratio = traveled / scrollableSpan;
        targetProgressRef.current = ratio * Math.max(normalizedItems.length - 1, 1);
      } else if (scrollDelta !== 0) {
        const mult = Math.max(speed, 0.25) / 0.55;
        targetProgressRef.current += clamp(
          (scrollDelta * mult) / Math.max(verticalSpacing * 1.4, 1),
          -1.5,
          1.5
        );
      }
    };

    scrollEl.addEventListener('scroll', handleScroll, { passive: true });

    const render = (time) => {
      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;
      const autoEnabled = animationMode === 'auto' || animationMode === 'all';
      const motionPaused = draggingRef.current || (pauseOnHover && hoveredRef.current);
      const directionMultiplier = direction === 'down' ? -1 : 1;
      const desiredAutoSpeed =
        autoEnabled && visibleRef.current && !reducedMotion.matches && !motionPaused
          ? speed * directionMultiplier
          : 0;
      const speedBlend = 1 - Math.exp(-delta * 7);
      autoSpeedRef.current += (desiredAutoSpeed - autoSpeedRef.current) * speedBlend;
      targetProgressRef.current += autoSpeedRef.current * delta;

      const followBlend = 1 - Math.exp(-delta * (draggingRef.current ? 22 : 11));
      progressRef.current += (targetProgressRef.current - progressRef.current) * followBlend;

      const count = normalizedItems.length;
      const half = count / 2;
      const width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      const fit = Math.min(1, width / (cardWidth * 3.1), height / (cardHeight * 3.2));
      const responsiveRadius = Math.min(radius, Math.max(125, width * 0.32)) * fit;
      const fadeStart = clamp(1 - edgeFade, 0, 0.98);
      const turnSize = Math.max(cardsPerTurn, 1);
      const stepY = verticalSpacing * fit;

      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const offset = modulo(index - progressRef.current + half, count) - half;
        // Fade cards smoothly well before reaching top/bottom of the tall stage (chandelier taper)
        const edge = Math.min(Math.abs(offset) / Math.max(half * 0.62, 1), 1);
        const opacity = 1 - smoothstep(fadeStart, 1, edge);
        const focus = 1 - Math.min(Math.abs(offset) / Math.max(turnSize * 0.65, 1), 1);
        const chandelierTaper = 1 - Math.min(Math.abs(offset) / Math.max(half, 1), 1) * 0.28;
        const scale = (1 + (centerScale - 1) * focus) * fit * chandelierTaper;
        const angle = offset * (360 / turnSize) + rotation;
        const angleRadians = (angle * Math.PI) / 180;
        const x = Math.sin(angleRadians) * responsiveRadius;
        const z = Math.cos(angleRadians) * responsiveRadius;
        const depthScale = clamp(perspective / Math.max(perspective - z, 1), 0.72, 1.32);
        const visualScale = scale * depthScale;
        const depth = (z / Math.max(responsiveRadius, 1) + 1) / 2;
        const blur = edgeBlur * smoothstep(0.35, 1, edge);

        card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${(offset * stepY).toFixed(1)}px, 0) rotateZ(${cardTilt}deg) scale(${visualScale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none';
        card.style.zIndex = String(Math.round(depth * 100000) + index);
        card.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
      });

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      scrollEl.removeEventListener('scroll', handleScroll);
    };
  }, [
    normalizedItems,
    speed,
    direction,
    animationMode,
    radius,
    perspective,
    cardWidth,
    cardHeight,
    verticalSpacing,
    cardsPerTurn,
    rotation,
    cardTilt,
    centerScale,
    edgeFade,
    edgeBlur,
    pauseOnHover,
    scrollContainerRef,
    scrollSectionRef,
  ]);

  const dragEnabled = animationMode === 'drag' || animationMode === 'all';

  const rootStyle = {
    perspective: `${perspective}px`,
    '--infinite-spiral-card-width': `${cardWidth}px`,
    '--infinite-spiral-card-height': `${cardHeight}px`,
    '--infinite-spiral-card-radius': `${cardRadius}px`,
    cursor: dragEnabled ? 'grab' : 'default',
    touchAction: dragEnabled ? 'pan-x' : 'auto',
    userSelect: dragEnabled ? 'none' : 'auto',
  };

  const stopDragging = (event) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = dragEnabled ? 'grab' : 'default';
  };

  const cardStyle = { width: cardWidth, height: cardHeight, borderRadius: cardRadius };
  const imageStyle = {
    width: cardWidth,
    height: cardHeight,
    maxWidth: 'none',
    maxHeight: 'none',
    objectFit: imageFit,
    filter: grayscale > 0 ? `grayscale(${Math.min(1, Math.max(0, grayscale))})` : 'none',
  };

  return (
    <div
      ref={rootRef}
      className={`infinite-spiral ${className}`.trim()}
      style={rootStyle}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      onPointerDown={(event) => {
        if (!dragEnabled || event.button !== 0) return;
        draggingRef.current = true;
        dragMovedRef.current = false;
        lastPointerYRef.current = event.clientY;
        targetProgressRef.current = progressRef.current;
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // ignore
        }
        event.currentTarget.style.cursor = 'grabbing';
      }}
      onPointerMove={(event) => {
        if (!draggingRef.current) return;
        const pointerDelta = event.clientY - lastPointerYRef.current;
        lastPointerYRef.current = event.clientY;
        if (Math.abs(pointerDelta) > 2) dragMovedRef.current = true;
        targetProgressRef.current -= pointerDelta / Math.max(verticalSpacing, 1);
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onClickCapture={(event) => {
        if (!dragMovedRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        dragMovedRef.current = false;
      }}
    >
      <div className="infinite-spiral__stage" role="list" aria-label="Infinite vertical spiral gallery">
        {normalizedItems.map((item, index) => (
          <button
            key={item.id ?? `${item.src}-${index}`}
            type="button"
            ref={(node) => {
              cardRefs.current[index] = node;
            }}
            className="infinite-spiral__item"
            style={cardStyle}
            role="listitem"
            aria-label={item.title || item.alt}
            onClick={() => onItemClick?.(item, index)}
          >
            <img
              className="infinite-spiral__image"
              src={item.src}
              alt={item.alt}
              loading={index < 6 ? 'eager' : 'lazy'}
              draggable={false}
              style={imageStyle}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default InfiniteSpiral;
