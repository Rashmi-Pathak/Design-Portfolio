import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * Avara UI Video Sphere Gallery (ported cleanly to React JSX for Beyond Red)
 * Preserves the exact Fibonacci sphere 3D projection, depth blur/grayscale,
 * drag inertia, wheel rotation, and card popup modal.
 */
export const VideoSphereGallery = forwardRef(
  (
    {
      items = [],
      radius = 280,
      itemCount = 35,
      autoRotateSpeed = 0.0015,
      itemWidth = 110,
      itemHeight = 150,
      perspective = 1200,
      blurStrength = 12,
      autoRotate = true,
      muted = true,
      loop = true,
      unmuteOnHover = false,
      maxConcurrentVideos = 12,
      hoverScale = 1.1,
      enableHoverScale = true,
      enablePopup = true,
      cardBorderColor = 'rgba(242, 198, 43, 0.35)',
      className = '',
      style,
      onCardClick,
      ...props
    },
    ref
  ) => {
    const containerRef = useRef(null);
    const cardRefs = useRef([]);
    const videoRefs = useRef([]);

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
      setMounted(true);
    }, []);

    const [selectedItem, setSelectedItem] = useState(null);
    const selectedItemRef = useRef(null);
    selectedItemRef.current = selectedItem;

    const [hoveredIndex, setHoveredIndex] = useState(null);
    const hoveredIndexRef = useRef(null);
    hoveredIndexRef.current = hoveredIndex;

    const [isGrabbing, setIsGrabbing] = useState(false);
    const isDragging = useRef(false);
    const hasMoved = useRef(false);
    const dragStartPos = useRef({ x: 0, y: 0 });
    const lastMousePos = useRef({ x: 0, y: 0 });
    const velocityX = useRef(0);
    const velocityY = useRef(0);
    const cardPressRef = useRef(null);
    const capturedPointerId = useRef(null);

    const rotX = useRef(0.12);
    const rotY = useRef(0);
    const currentRotX = useRef(0.12);
    const currentRotY = useRef(0);
    const isVisibleRef = useRef(true);
    const lastCheckTime = useRef(0);

    const [responsiveRadius, setResponsiveRadius] = useState(radius);
    const [responsiveWidth, setResponsiveWidth] = useState(itemWidth);
    const [responsiveHeight, setResponsiveHeight] = useState(itemHeight);

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return undefined;

      const updateSize = () => {
        const w = el.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 1200);
        if (w < 380) {
          setResponsiveRadius(Math.min(radius * 0.52, 145));
          setResponsiveWidth(Math.min(itemWidth * 0.65, 72));
          setResponsiveHeight(Math.min(itemHeight * 0.65, 98));
        } else if (w < 500) {
          setResponsiveRadius(Math.min(radius * 0.62, 172));
          setResponsiveWidth(Math.min(itemWidth * 0.74, 82));
          setResponsiveHeight(Math.min(itemHeight * 0.74, 112));
        } else if (w < 768) {
          setResponsiveRadius(Math.min(radius * 0.75, 210));
          setResponsiveWidth(Math.min(itemWidth * 0.85, 94));
          setResponsiveHeight(Math.min(itemHeight * 0.85, 128));
        } else if (w < 1024) {
          setResponsiveRadius(Math.min(radius * 0.88, 245));
          setResponsiveWidth(Math.min(itemWidth * 0.92, 102));
          setResponsiveHeight(Math.min(itemHeight * 0.92, 138));
        } else {
          setResponsiveRadius(radius);
          setResponsiveWidth(itemWidth);
          setResponsiveHeight(itemHeight);
        }
      };

      updateSize();

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(updateSize);
        ro.observe(el);
        return () => ro.disconnect();
      }

      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }, [radius, itemWidth, itemHeight]);

    const responsivePerspective = useMemo(
      () => Math.round(perspective * (responsiveRadius / radius)),
      [perspective, responsiveRadius, radius]
    );

    const displayItems = useMemo(() => {
      const valid = (items || []).filter((i) => i && i.src);
      if (valid.length === 0) return [];
      const count = Math.max(itemCount, valid.length);
      const result = [];
      for (let i = 0; i < count; i += 1) {
        result.push(valid[i % valid.length]);
      }
      return result;
    }, [items, itemCount]);

    const positions = useMemo(() => {
      const result = [];
      const total = displayItems.length;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < total; i += 1) {
        const yRatio = total > 1 ? 1 - (i / (total - 1)) * 2 : 0;
        const radiusAtY = Math.sqrt(Math.max(0, 1 - yRatio * yRatio));
        const theta = goldenAngle * i;
        result.push({
          x: Math.cos(theta) * radiusAtY * responsiveRadius,
          y: yRatio * responsiveRadius,
          z: Math.sin(theta) * radiusAtY * responsiveRadius,
        });
      }
      return result;
    }, [displayItems.length, responsiveRadius]);

    useEffect(() => {
      const el = containerRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') return undefined;
      const obs = new IntersectionObserver(
        ([entry]) => {
          isVisibleRef.current = entry.isIntersecting;
        },
        { threshold: 0.05 }
      );
      obs.observe(el);
      return () => obs.disconnect();
    }, []);

    useEffect(() => {
      let animId;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

      const frame = (time) => {
        if (
          autoRotate &&
          !prefersReduced &&
          !isDragging.current &&
          hoveredIndexRef.current === null &&
          !selectedItemRef.current
        ) {
          rotY.current += autoRotateSpeed;
        }

        currentRotX.current += (rotX.current - currentRotX.current) * 0.08;
        currentRotY.current += (rotY.current - currentRotY.current) * 0.08;

        const cosX = Math.cos(currentRotX.current);
        const sinX = Math.sin(currentRotX.current);
        const cosY = Math.cos(currentRotY.current);
        const sinY = Math.sin(currentRotY.current);

        const posLen = positions.length;
        const depthList = [];

        for (let i = 0; i < posLen; i += 1) {
          const p = positions[i];
          const el = cardRefs.current[i];
          if (!el) continue;

          const px = p.x * cosY + p.z * sinY;
          const py = p.y * cosX + (p.z * cosY - p.x * sinY) * sinX;
          const pz = (p.z * cosY - p.x * sinY) * cosX - p.y * sinX;

          depthList.push({ idx: i, z: pz });

          const isHov = hoveredIndexRef.current === i;
          const depth = Math.max(0, (responsiveRadius - pz) / (responsiveRadius * 2));
          const baseScale = Math.max(
            0.45,
            Math.min(1.2, 0.5 + ((pz + responsiveRadius) / (responsiveRadius * 2)) * 0.7)
          );
          const scale = isHov ? (enableHoverScale ? baseScale * hoverScale : baseScale) : baseScale;
          const opacity = isHov
            ? 1
            : Math.max(0.14, Math.min(1, 0.14 + ((pz + responsiveRadius) / (responsiveRadius * 2)) * 0.86));
          const zIndex = isHov ? 2000 : Math.round(pz + responsiveRadius);
          const blur = isHov ? 0 : depth * blurStrength;
          const gray = isHov ? 0 : depth * 85;

          el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), calc(-50% + ${py.toFixed(1)}px), ${pz.toFixed(1)}px) scale(${scale.toFixed(3)})`;
          el.style.opacity = `${opacity.toFixed(2)}`;
          el.style.zIndex = `${zIndex}`;
          el.style.filter = `blur(${blur.toFixed(1)}px) grayscale(${gray.toFixed(0)}%)`;
          el.style.pointerEvents = pz > -responsiveRadius * 0.35 ? 'auto' : 'none';
        }

        if (time - lastCheckTime.current > 150) {
          lastCheckTime.current = time;
          if (isVisibleRef.current && videoRefs.current.some(Boolean)) {
            depthList.sort((a, b) => b.z - a.z);
            const playSet = new Set();
            const limit = Math.min(maxConcurrentVideos, depthList.length);
            for (let j = 0; j < limit; j += 1) {
              if (depthList[j].z > -responsiveRadius * 0.25) {
                playSet.add(depthList[j].idx);
              }
            }
            videoRefs.current.forEach((v, idx) => {
              if (!v) return;
              if (playSet.has(idx)) {
                v.play().catch(() => {});
              } else {
                v.pause();
              }
            });
          }
        }

        animId = requestAnimationFrame(frame);
      };

      animId = requestAnimationFrame(frame);
      return () => cancelAnimationFrame(animId);
    }, [
      positions,
      responsiveRadius,
      autoRotate,
      autoRotateSpeed,
      blurStrength,
      enableHoverScale,
      hoverScale,
      maxConcurrentVideos,
    ]);

    const handleCardSelect = (item, idx) => {
      if (onCardClick) onCardClick(item, idx);
      if (enablePopup) setSelectedItem(item);
    };

    const handlePointerDown = (e) => {
      isDragging.current = true;
      hasMoved.current = false;
      dragStartPos.current = { x: e.clientX, y: e.clientY };
      lastMousePos.current = { x: e.clientX, y: e.clientY };
      velocityX.current = 0;
      velocityY.current = 0;
    };

    const handlePointerMove = (e) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMousePos.current.x;
      const dy = e.clientY - lastMousePos.current.y;
      const totalDist = Math.hypot(e.clientX - dragStartPos.current.x, e.clientY - dragStartPos.current.y);

      if (totalDist > 7) {
        hasMoved.current = true;
        setIsGrabbing(true);
        if (capturedPointerId.current === null) {
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
            capturedPointerId.current = e.pointerId;
          } catch {
            // ignore
          }
        }
      }

      if (hasMoved.current) {
        velocityX.current = dx * 0.004;
        velocityY.current = dy * 0.004;
        rotY.current += dx * 0.004;
        rotX.current += dy * 0.004;
        rotX.current = Math.max(-1.35, Math.min(1.35, rotX.current));
      }
      lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e) => {
      if (!isDragging.current) return;
      isDragging.current = false;
      setIsGrabbing(false);

      if (capturedPointerId.current !== null) {
        try {
          e.currentTarget.releasePointerCapture(capturedPointerId.current);
        } catch {
          // ignore
        }
        capturedPointerId.current = null;
      }

      if (hasMoved.current) {
        rotY.current += velocityX.current * 8;
        rotX.current += velocityY.current * 8;
        rotX.current = Math.max(-1.35, Math.min(1.35, rotX.current));
      } else if (cardPressRef.current) {
        const press = cardPressRef.current;
        const dist = Math.hypot(e.clientX - press.x, e.clientY - press.y);
        const elapsed = Date.now() - press.time;
        if (dist < 15 && elapsed < 800) {
          handleCardSelect(press.item, press.idx);
        }
      }

      cardPressRef.current = null;
      velocityX.current = 0;
      velocityY.current = 0;
    };

    useEffect(() => {
      if (!selectedItem) return undefined;
      const onKeyDown = (e) => {
        if (e.key === 'Escape') setSelectedItem(null);
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedItem]);

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={`br-sphere-gallery ${className}`.trim()}
        style={style}
        {...props}
      >
        <div className="br-sphere-gallery__glow" aria-hidden="true" />

        {/* Delicate tilted orbital ring visible only from the sides, matching the reference */}
        <svg
          className="br-sphere-gallery__orbit-ring"
          viewBox="0 0 900 420"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="brOrbitFade" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#F2C62B" stopOpacity="0.65" />
              <stop offset="26%" stopColor="#F2C62B" stopOpacity="0.35" />
              <stop offset="34%" stopColor="#F2C62B" stopOpacity="0" />
              <stop offset="66%" stopColor="#F2C62B" stopOpacity="0" />
              <stop offset="74%" stopColor="#F2C62B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#F2C62B" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <ellipse
            cx="450"
            cy="210"
            rx="405"
            ry="135"
            transform="rotate(-11 450 210)"
            stroke="url(#brOrbitFade)"
            strokeWidth="1.1"
          />
          <text x="58" y="294" fill="#F2C62B" fontSize="16" textAnchor="middle">
            ✦
          </text>
          <text x="842" y="138" fill="#F2C62B" fontSize="16" textAnchor="middle">
            ✦
          </text>
        </svg>

        <div
          className="br-sphere-gallery__stage"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            perspective: `${responsivePerspective}px`,
            cursor: isGrabbing ? 'grabbing' : 'grab',
          }}
        >
          <div className="br-sphere-gallery__rig">
            {displayItems.map((item, idx) => {
              const isVideo =
                item.type === 'video' ||
                (!item.type && !item.src.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i));

              return (
                <div
                  key={`${item.id || item.src}-${idx}`}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="br-sphere-gallery__card"
                  onMouseEnter={() => {
                    setHoveredIndex(idx);
                    if (unmuteOnHover && videoRefs.current[idx]) {
                      videoRefs.current[idx].muted = false;
                    }
                  }}
                  onMouseLeave={() => {
                    setHoveredIndex(null);
                    if (unmuteOnHover && videoRefs.current[idx]) {
                      videoRefs.current[idx].muted = true;
                    }
                  }}
                  onPointerDown={(e) => {
                    cardPressRef.current = {
                      item,
                      idx,
                      x: e.clientX,
                      y: e.clientY,
                      time: Date.now(),
                    };
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!hasMoved.current) {
                      handleCardSelect(item, idx);
                    }
                  }}
                  style={{
                    width: responsiveWidth,
                    height: responsiveHeight,
                    borderRadius: responsiveWidth < 85 ? '8px' : '10px',
                    border: `1px solid ${cardBorderColor}`,
                  }}
                >
                  {isVideo ? (
                    <video
                      ref={(el) => {
                        videoRefs.current[idx] = el;
                      }}
                      src={item.src}
                      poster={item.poster}
                      muted={muted}
                      autoPlay
                      loop={loop}
                      playsInline
                      preload="metadata"
                      className="br-sphere-gallery__media"
                    />
                  ) : (
                    <img
                      src={item.src}
                      alt={item.title || ''}
                      loading="eager"
                      decoding="async"
                      className="br-sphere-gallery__media"
                    />
                  )}
                  <div className="br-sphere-gallery__vignette" aria-hidden="true" />
                </div>
              );
            })}
          </div>
        </div>

        {mounted &&
          selectedItem &&
          enablePopup &&
          typeof document !== 'undefined' &&
          createPortal(
            <div className="br-sphere-modal" onClick={() => setSelectedItem(null)}>
              <div className="br-sphere-modal__card" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="br-sphere-modal__close"
                  aria-label="Close preview"
                >
                  ×
                </button>
                <div className="br-sphere-modal__media-wrap">
                  <img
                    src={selectedItem.src}
                    alt={selectedItem.title || ''}
                    className="br-sphere-modal__img"
                  />
                </div>
                {selectedItem.title && (
                  <div className="br-sphere-modal__caption">
                    <h4>{selectedItem.title}</h4>
                    {selectedItem.description && <p>{selectedItem.description}</p>}
                  </div>
                )}
              </div>
            </div>,
            document.body
          )}
      </div>
    );
  }
);

VideoSphereGallery.displayName = 'VideoSphereGallery';

export const Gallery = forwardRef(({ variant = 'video-sphere', sphereItems, ...props }, ref) => {
  if (variant === 'video-sphere' || variant === 'video-sphere-gallery') {
    return <VideoSphereGallery ref={ref} items={sphereItems} {...props} />;
  }
  return <VideoSphereGallery ref={ref} items={sphereItems} {...props} />;
});

Gallery.displayName = 'Gallery';

export default Gallery;
