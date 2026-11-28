import { useEffect, useRef, useState } from 'react';

/**
 * SpiralGallery — Interactive 3D Helical Ribbon Exhibition
 * Renders Beyond Red artworks along a continuous 3D spiral helix with
 * perspective depth, smooth auto-orbit, drag-to-spin/tilt, hover titles,
 * and direct click-to-enlarge on every artwork panel.
 */
const SpiralGallery = ({
  images = [],
  autoScroll = 0.38,
  onSelectArtwork,
}) => {
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isGrabbing, setIsGrabbing] = useState(false);

  const animRef = useRef({
    angleOffset: 0,
    targetDelta: 0,
    tiltX: -10,
    targetTiltX: -10,
    isDragging: false,
    hasMoved: false,
    startX: 0,
    lastX: 0,
    lastY: 0,
    lastReported: -1,
  });

  const hoveredRef = useRef(null);
  const autoPlayRef = useRef(true);

  useEffect(() => {
    hoveredRef.current = hoveredIdx;
  }, [hoveredIdx]);

  useEffect(() => {
    autoPlayRef.current = isAutoPlaying;
  }, [isAutoPlaying]);

  useEffect(() => {
    const count = images.length;
    if (count === 0) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const st = animRef.current;
      if (autoPlayRef.current && !prefersReduced && !st.isDragging && hoveredRef.current === null) {
        st.angleOffset += autoScroll * 18 * dt;
      }

      st.angleOffset += st.targetDelta;
      st.targetDelta *= 0.92;
      if (Math.abs(st.targetDelta) < 0.001) st.targetDelta = 0;

      st.tiltX += (st.targetTiltX - st.tiltX) * 0.08;

      const w = stageRef.current?.clientWidth || 1200;
      const radiusX = w < 640 ? 185 : w < 1024 ? 300 : 410;
      const radiusZ = w < 640 ? 170 : w < 1024 ? 260 : 340;
      const verticalSpread = w < 640 ? 220 : 290;
      const turns = 1.65;

      let bestIdx = 0;
      let bestZ = -Infinity;

      for (let i = 0; i < count; i += 1) {
        const el = cardRefs.current[i];
        if (!el) continue;

        const t = i / count;
        const deg = t * 360 * turns + st.angleOffset;
        const rad = (deg * Math.PI) / 180;

        // Helical coordinates
        const x = Math.sin(rad) * radiusX;
        const z = Math.cos(rad) * radiusZ;
        // Wrap vertical position smoothly as items orbit
        const wrappedPhase = (((deg / (360 * turns)) % 1) + 1) % 1;
        const y = (wrappedPhase - 0.5) * verticalSpread;

        if (z > bestZ) {
          bestZ = z;
          bestIdx = i;
        }

        const depthNorm = (z + radiusZ) / (2 * radiusZ); // 0 = back, 1 = front
        const isHov = hoveredRef.current === i;
        const scale = isHov ? 1.06 : 0.62 + depthNorm * 0.44;
        const opacity = isHov ? 1 : 0.28 + depthNorm * 0.72;
        const zIndex = isHov ? 500 : Math.round(depthNorm * 200);
        const rotY = (rad * 180) / Math.PI;

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateX(${st.tiltX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(2);
        el.style.zIndex = String(zIndex);
      }

      if (bestIdx !== st.lastReported) {
        st.lastReported = bestIdx;
        setActiveIndex(bestIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [images.length, autoScroll]);

  const onPointerDown = (e) => {
    const st = animRef.current;
    st.isDragging = true;
    st.hasMoved = false;
    st.startX = e.clientX;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    setIsGrabbing(true);
  };

  const onPointerMove = (e) => {
    const st = animRef.current;
    if (!st.isDragging) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    if (Math.hypot(e.clientX - st.startX, dy) > 5) {
      st.hasMoved = true;
    }
    st.angleOffset += dx * 0.28;
    st.targetDelta = dx * 0.08;
    st.targetTiltX = Math.max(-22, Math.min(10, st.targetTiltX - dy * 0.08));
    st.lastX = e.clientX;
    st.lastY = e.clientY;
  };

  const onPointerUp = () => {
    animRef.current.isDragging = false;
    setIsGrabbing(false);
    setTimeout(() => {
      animRef.current.hasMoved = false;
    }, 60);
  };

  const nudgeRibbon = (dir) => {
    animRef.current.targetDelta += dir * 3.2;
  };

  const activeArtwork = images[activeIndex] || images[0];

  return (
    <div className="br-spiral-wrap">
      <div
        ref={stageRef}
        className="br-spiral-canvas-host"
        role="region"
        aria-label="Interactive 3D spiral exhibition of Beyond Red artwork"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{ cursor: isGrabbing ? 'grabbing' : 'grab' }}
      >
        <div className="br-spiral-stage">
          {images.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="br-spiral-panel"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={(e) => {
                e.stopPropagation();
                if (!animRef.current.hasMoved) {
                  onSelectArtwork?.(images, idx);
                }
              }}
              aria-label={`Inspect ${item.title}`}
            >
              <img src={item.src} alt={item.title} loading="lazy" />
              <span className="br-spiral-panel__label">{item.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="br-spiral-controls">
        <div className="br-spiral-controls__nav">
          <button
            type="button"
            className="br-spiral-btn"
            onClick={() => nudgeRibbon(-1)}
            aria-label="Rotate spiral backward"
          >
            ←
          </button>
          <button
            type="button"
            className="br-spiral-btn br-spiral-btn--text"
            onClick={() => setIsAutoPlaying((p) => !p)}
          >
            {isAutoPlaying ? 'Pause Orbit' : 'Resume Orbit'}
          </button>
          <button
            type="button"
            className="br-spiral-btn"
            onClick={() => nudgeRibbon(1)}
            aria-label="Rotate spiral forward"
          >
            →
          </button>
        </div>

        {activeArtwork && (
          <button
            type="button"
            className="br-spiral-active-caption"
            onClick={() => onSelectArtwork?.(images, activeIndex)}
          >
            <span className="br-spiral-active-caption__title">{activeArtwork.title}</span>
            <span className="br-spiral-active-caption__sub">
              {activeArtwork.subtitle} · Inspect Artwork ↗
            </span>
          </button>
        )}

        <div className="br-spiral-thumbs" aria-label="Jump to spiral artwork">
          {images.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={`br-spiral-thumb ${idx === activeIndex ? 'is-active' : ''}`}
              onClick={() => onSelectArtwork?.(images, idx)}
              aria-label={`Inspect ${item.title}`}
              title={item.title}
            >
              <img src={item.src} alt={item.title} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SpiralGallery;
