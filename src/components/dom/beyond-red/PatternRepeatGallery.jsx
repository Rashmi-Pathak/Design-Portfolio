import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { PATTERN_REPEAT_ITEMS } from './beyondRedData';

/**
 * PatternRepeatGallery — Section 03 ("From Art to Surface")
 * Contemporary textile-design museum wall installation featuring 6 artworks
 * mounted on handmade ivory paper with antique-gold screw pins and a continuous
 * flowing golden-yellow thread installation with natural swags behind the cards.
 */
const PatternRepeatGallery = ({ onOpenLightbox }) => {
  const sectionRef = useRef(null);
  const wallRef = useRef(null);
  const frameRefs = useRef([]);
  const animatedRef = useRef(false);

  const [hoveredId, setHoveredId] = useState(null);
  const [geometry, setGeometry] = useState({
    width: 1280,
    height: 760,
    threadPaths: [],
    pins: [],
  });

  // Preserve all six original artworks in their asymmetrical 2-tier editorial arrangement
  const wallPieces = useMemo(() => {
    const slotConfigs = [
      {
        uid: 'piece-upper-left',
        slotClass: 'slot-upper-left',
        aspect: '1 / 1',
        tilt: -1.3,
        parallaxFactor: -12,
      },
      {
        uid: 'piece-upper-centre',
        slotClass: 'slot-upper-centre',
        aspect: '4 / 5',
        tilt: 0.8,
        parallaxFactor: -18,
      },
      {
        uid: 'piece-upper-right',
        slotClass: 'slot-upper-right',
        aspect: '1 / 1',
        tilt: 1.4,
        parallaxFactor: -10,
      },
      {
        uid: 'piece-lower-left',
        slotClass: 'slot-lower-left',
        aspect: '4 / 5',
        tilt: -1.1,
        parallaxFactor: 10,
      },
      {
        uid: 'piece-lower-centre',
        slotClass: 'slot-lower-centre',
        aspect: '3 / 4',
        tilt: 0.9,
        parallaxFactor: 16,
      },
      {
        uid: 'piece-lower-right',
        slotClass: 'slot-lower-right',
        aspect: '11 / 10',
        tilt: -1.5,
        parallaxFactor: 8,
      },
    ];

    return PATTERN_REPEAT_ITEMS.slice(0, 6).map((item, idx) => ({
      ...slotConfigs[idx],
      lightboxIndex: idx,
      item,
    }));
  }, []);

  // Measure top-left & top-right screw pin coordinates on every artwork card
  const computeThreadNetwork = useCallback(() => {
    const wallEl = wallRef.current;
    if (!wallEl) return;

    const wallRect = wallEl.getBoundingClientRect();
    const w = wallRect.width;
    const h = wallRect.height;
    if (w <= 0 || h <= 0) return;

    const boxes = wallPieces.map((piece, idx) => {
      const el = frameRefs.current[idx];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const left = r.left - wallRect.left;
      const top = r.top - wallRect.top;
      const right = left + r.width;
      const bottom = top + r.height;
      return {
        uid: piece.uid,
        tl: { x: left + 7, y: top + 7 },
        tr: { x: right - 7, y: top + 7 },
        bl: { x: left + 7, y: bottom - 7 },
        br: { x: right - 7, y: bottom - 7 },
      };
    });

    if (boxes.some((b) => !b)) return;
    const [bUL, bUC, bUR, bLL, bLC, bLR] = boxes;
    const isNarrow = w < 768;

    // Two antique-gold screw pins (top-left & top-right) on EVERY artwork card
    const pins = boxes.flatMap((b) => [
      { id: `${b.uid}-pin-tl`, ...b.tl, owner: b.uid },
      { id: `${b.uid}-pin-tr`, ...b.tr, owner: b.uid },
    ]);

    // Continuous-looking flowing golden thread installation originating from the screw pins
    const swagDrop = isNarrow ? 34 : 58;
    const deepSwag = isNarrow ? 56 : 96;
    const sideLoop = isNarrow ? 42 : 95;

    const threadPaths = [
      // Upper-left -> Upper-centre natural hanging swag (primary + delicate secondary loop)
      {
        id: 'swag-ul-uc-1',
        d: `M ${bUL.tr.x} ${bUL.tr.y} Q ${(bUL.tr.x + bUC.tl.x) * 0.5} ${
          Math.max(bUL.tr.y, bUC.tl.y) + swagDrop
        } ${bUC.tl.x} ${bUC.tl.y}`,
        owners: [bUL.uid, bUC.uid],
        tone: 'is-antique',
      },
      {
        id: 'swag-ul-uc-2',
        d: `M ${bUL.tr.x} ${bUL.tr.y} Q ${(bUL.tr.x + bUC.tl.x) * 0.52} ${
          Math.max(bUL.tr.y, bUC.tl.y) + deepSwag * 0.72
        } ${bUC.tl.x} ${bUC.tl.y}`,
        owners: [bUL.uid, bUC.uid],
        tone: 'is-warm',
      },

      // Upper-centre -> Upper-right natural hanging swag (double curve)
      {
        id: 'swag-uc-ur-1',
        d: `M ${bUC.tr.x} ${bUC.tr.y} Q ${(bUC.tr.x + bUR.tl.x) * 0.5} ${
          Math.max(bUC.tr.y, bUR.tl.y) + swagDrop * 1.15
        } ${bUR.tl.x} ${bUR.tl.y}`,
        owners: [bUC.uid, bUR.uid],
        tone: 'is-antique',
      },
      {
        id: 'swag-uc-ur-2',
        d: `M ${bUC.tr.x} ${bUC.tr.y} Q ${(bUC.tr.x + bUR.tl.x) * 0.48} ${
          Math.max(bUC.tr.y, bUR.tl.y) + deepSwag * 0.95
        } ${bUR.tl.x} ${bUR.tl.y}`,
        owners: [bUC.uid, bUR.uid],
        tone: 'is-mustard',
      },

      // Sweeping left outer loop: Upper-left TL pin -> loops gracefully down to Lower-left TL pin
      {
        id: 'loop-left-outer',
        d: `M ${bUL.tl.x} ${bUL.tl.y} C ${bUL.tl.x - sideLoop} ${bUL.tl.y + 70}, ${
          bLL.tl.x - sideLoop * 1.25
        } ${bLL.tl.y - 30}, ${bLL.tl.x} ${bLL.tl.y}`,
        owners: [bUL.uid, bLL.uid],
        tone: 'is-warm',
      },

      // Flowing S-curve linking Upper-left TR / Upper-centre TL down into Lower-left TR
      {
        id: 'flow-ul-ll',
        d: `M ${bUL.tr.x} ${bUL.tr.y} C ${bUL.tr.x + 24} ${bUL.br.y + 42}, ${
          bLL.tl.x - 18
        } ${bLL.tl.y - 44}, ${bLL.tr.x} ${bLL.tr.y}`,
        owners: [bUL.uid, bLL.uid],
        tone: 'is-antique',
      },

      // Gentle mid-tier wave: Lower-left TR -> loops up slightly & settles into Lower-centre TL
      {
        id: 'flow-ll-lc-1',
        d: `M ${bLL.tr.x} ${bLL.tr.y} C ${bLL.tr.x + 48} ${bLL.tr.y - 54}, ${
          bLC.tl.x - 36
        } ${bLC.tl.y - 48}, ${bLC.tl.x} ${bLC.tl.y}`,
        owners: [bLL.uid, bLC.uid],
        tone: 'is-antique',
      },
      {
        id: 'flow-ll-lc-2',
        d: `M ${bLL.tr.x} ${bLL.tr.y} Q ${(bLL.tr.x + bLC.tl.x) * 0.5} ${
          Math.max(bLL.tr.y, bLC.tl.y) + 46
        } ${bLC.tl.x} ${bLC.tl.y}`,
        owners: [bLL.uid, bLC.uid],
        tone: 'is-mustard',
      },

      // Deliberate cross-tier loop: Upper-centre TL -> sweeps behind center into Lower-centre TL
      {
        id: 'flow-uc-lc',
        d: `M ${bUC.tl.x} ${bUC.tl.y} C ${bUC.tl.x - 28} ${bUC.bl.y + 38}, ${
          bLC.tl.x - 42
        } ${bLC.tl.y - 42}, ${bLC.tl.x} ${bLC.tl.y}`,
        owners: [bUC.uid, bLC.uid],
        tone: 'is-warm',
      },

      // Deliberate cross-tier loop: Upper-centre TR -> sweeps gracefully into Lower-right TL
      {
        id: 'flow-uc-lr',
        d: `M ${bUC.tr.x} ${bUC.tr.y} C ${bUC.tr.x + 42} ${bUC.br.y + 62}, ${
          bLR.tl.x - 54
        } ${bLR.tl.y - 58}, ${bLR.tl.x} ${bLR.tl.y}`,
        owners: [bUC.uid, bLR.uid],
        tone: 'is-antique',
      },

      // Lower-centre TR -> Lower-right TL gentle upper & lower loops
      {
        id: 'flow-lc-lr-1',
        d: `M ${bLC.tr.x} ${bLC.tr.y} C ${bLC.tr.x + 42} ${bLC.tr.y - 68}, ${
          bLR.tl.x - 38
        } ${bLR.tl.y - 52}, ${bLR.tl.x} ${bLR.tl.y}`,
        owners: [bLC.uid, bLR.uid],
        tone: 'is-warm',
      },
      {
        id: 'flow-lc-lr-2',
        d: `M ${bLC.tr.x} ${bLC.tr.y} Q ${(bLC.tr.x + bLR.tl.x) * 0.5} ${
          Math.max(bLC.tr.y, bLR.tl.y) + 52
        } ${bLR.tl.x} ${bLR.tl.y}`,
        owners: [bLC.uid, bLR.uid],
        tone: 'is-mustard',
      },

      // Sweeping right outer loop: Upper-right TR pin -> loops gracefully down to Lower-right TR pin
      {
        id: 'loop-right-outer',
        d: `M ${bUR.tr.x} ${bUR.tr.y} C ${bUR.tr.x + sideLoop} ${bUR.tr.y + 80}, ${
          bLR.tr.x + sideLoop * 1.15
        } ${bLR.tr.y - 24}, ${bLR.tr.x} ${bLR.tr.y}`,
        owners: [bUR.uid, bLR.uid],
        tone: 'is-antique',
      },

      // Upper-right TL pin -> sweeps behind Upper-right down to Lower-right TR pin
      {
        id: 'flow-ur-lr',
        d: `M ${bUR.tl.x} ${bUR.tl.y} C ${bUR.tl.x + 18} ${bUR.bl.y + 52}, ${
          bLR.tr.x + 36
        } ${bLR.tr.y - 36}, ${bLR.tr.x} ${bLR.tr.y}`,
        owners: [bUR.uid, bLR.uid],
        tone: 'is-warm',
      },
    ];

    setGeometry({ width: w, height: h, threadPaths, pins });
  }, [wallPieces]);

  useLayoutEffect(() => {
    computeThreadNetwork();
    const wallEl = wallRef.current;
    if (!wallEl) return undefined;

    const ro = new ResizeObserver(() => computeThreadNetwork());
    ro.observe(wallEl);
    window.addEventListener('resize', computeThreadNetwork);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeThreadNetwork);
    };
  }, [computeThreadNetwork]);

  // GSAP entrance animation (runs once when entering viewport, zero scroll-time layout thrash)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || animatedRef.current) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        observer.disconnect();
        computeThreadNetwork();

        requestAnimationFrame(() => {
          gsap.context(() => {
            const lines = el.querySelectorAll('.br-thread-line');
            lines.forEach((line) => {
              const len = typeof line.getTotalLength === 'function' ? line.getTotalLength() : 420;
              line.style.strokeDasharray = `${len}`;
              line.style.strokeDashoffset = `${len}`;
            });

            const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
            tl.fromTo('.br-thread-wall__ambient', { opacity: 0 }, { opacity: 1, duration: 0.85 })
              .fromTo(
                '.br-thread-frame',
                { opacity: 0, y: 18 },
                { opacity: 1, y: 0, duration: 0.65, stagger: 0.08 },
                '-=0.5'
              )
              .to(
                '.br-thread-line',
                { strokeDashoffset: 0, duration: 1.05, stagger: 0.04 },
                '-=0.35'
              )
              .fromTo(
                '.br-thread-pin',
                { opacity: 0, scale: 0.35, transformOrigin: 'center' },
                { opacity: 1, scale: 1, duration: 0.4, stagger: 0.02 },
                '-=0.55'
              );
          }, el);
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [computeThreadNetwork]);

  return (
    <section
      ref={sectionRef}
      id="br-patterns"
      className="br-section br-thread-section"
      aria-labelledby="br-patterns-heading"
    >
      <div className="br-container">
        <header className="br-section__header br-thread-section__header">
          <p className="br-eyebrow">03 — Pattern &amp; Repeat</p>
          <h2 id="br-patterns-heading" className="br-section__title">
            FROM ART TO <span className="is-gold">SURFACE</span>
          </h2>
          <p className="br-section__subtitle">
            “Where inspiration becomes interpretation, and fragments of thought find their way into form.”
          </p>
        </header>
      </div>

      {/* Espresso Textured Gallery Wall with Warm Directional Spotlights */}
      <div ref={wallRef} className="br-thread-wall">
        <div className="br-thread-wall__ambient" aria-hidden="true" />
        <div className="br-thread-wall__spotlights" aria-hidden="true" />

        {/* Back SVG Golden Thread Layer — strictly behind frames, originating from screw pins */}
        <svg
          className="br-thread-svg br-thread-svg--back"
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {geometry.threadPaths.map((tp) => {
            const isHighlighted = hoveredId && tp.owners.includes(hoveredId);
            return (
              <path
                key={tp.id}
                d={tp.d}
                className={`br-thread-line ${tp.tone} ${isHighlighted ? 'is-highlighted' : ''}`}
              />
            );
          })}
        </svg>

        {/* Asymmetrical Editorial Artwork Containers Above Threads */}
        <div className="br-thread-frames">
          {wallPieces.map((piece, idx) => {
            const isActive = hoveredId === piece.uid;
            return (
              <button
                key={piece.uid}
                ref={(el) => {
                  frameRefs.current[idx] = el;
                }}
                type="button"
                className={`br-thread-frame ${piece.slotClass} ${isActive ? 'is-active' : ''}`}
                style={{ '--br-frame-tilt': `${piece.tilt}deg`, aspectRatio: piece.aspect }}
                onMouseEnter={() => setHoveredId(piece.uid)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(piece.uid)}
                onBlur={() => setHoveredId(null)}
                onClick={() => onOpenLightbox?.(PATTERN_REPEAT_ITEMS, piece.lightboxIndex)}
                aria-label={`Inspect ${piece.item.title}`}
              >
                <span className="br-thread-frame__mat">
                  <img
                    src={piece.item.src}
                    alt={piece.item.title}
                    loading="lazy"
                    onLoad={computeThreadNetwork}
                  />
                </span>
                <span className="br-thread-frame__label">{piece.item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Antique-Gold Brass Screw Pins on Top-Left & Top-Right of Every Card */}
        <svg
          className="br-thread-svg br-thread-svg--pins"
          viewBox={`0 0 ${geometry.width} ${geometry.height}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="brBrassScrew" cx="34%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FFF5CC" />
              <stop offset="35%" stopColor="#E6BD5A" />
              <stop offset="72%" stopColor="#B88324" />
              <stop offset="100%" stopColor="#5C3D0A" />
            </radialGradient>
          </defs>
          {geometry.pins.map((pin) => {
            const isHighlighted = hoveredId && pin.owner === hoveredId;
            return (
              <g
                key={pin.id}
                className={`br-thread-pin ${isHighlighted ? 'is-highlighted' : ''}`}
              >
                {/* Tiny cast shadow onto ivory mount */}
                <circle
                  cx={pin.x + 1.5}
                  cy={pin.y + 2}
                  r={isHighlighted ? 5.2 : 4.4}
                  fill="rgba(0, 0, 0, 0.55)"
                />
                {/* Machined brass screw rim */}
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={isHighlighted ? 4.8 : 4.0}
                  fill="#7A5612"
                />
                {/* Spherical antique-gold screw head */}
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={isHighlighted ? 4.2 : 3.45}
                  fill="url(#brBrassScrew)"
                />
                {/* Subtle metallic specular glint */}
                <circle
                  cx={pin.x - 1.1}
                  cy={pin.y - 1.1}
                  r={0.95}
                  fill="rgba(255, 250, 225, 0.85)"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};

export default PatternRepeatGallery;
