import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LULLABY_COLLECTIONS } from './lullabyCollectionsManifest';
import { computeCollectionCushionState } from './CushionFlipAnimation';
import Cushion3DViewer from './Cushion3DViewer';
import EditorialCollectionText from './EditorialCollectionText';
import CollectionTransition from './CollectionTransition';
import CollectionSection from './CollectionSection';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * LullabyCollectionExperience
 * Reusable scroll-controlled 3D textile exhibition presenting all 7 Lullaby
 * print collections (36 original prints) on the single B074VM8DGX.glb cushion,
 * supporting both smooth scroll-scrubbing and side arrow navigation.
 */
const LullabyCollectionExperience = ({ scrollContainerRef, onExit }) => {
  const exhibitionRef = useRef(null);
  const stageRef = useRef(null);
  const editorialWrapRef = useRef(null);
  const sectionRefs = useRef([]);
  const metricsRef = useRef([]); // Cached { top, height } relative to scrollEl.scrollTop

  const [reducedMotion, setReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );

  const [uiState, setUiState] = useState({
    collectionIndex: 0,
    printIndex: 0,
    phase: 'explore',
    isClosing: false,
  });

  // Precompute cumulative continuous Y rotation at the start of each collection
  const baseRotations = useMemo(() => {
    const bases = [0];
    for (let i = 0; i < LULLABY_COLLECTIONS.length - 1; i += 1) {
      const n = LULLABY_COLLECTIONS[i].prints.length;
      bases.push(bases[i] + (n + 1) * Math.PI);
    }
    return bases;
  }, []);

  const animStateRef = useRef({
    activeCollectionIndex: 0,
    rotationY: 0,
    scale: 1,
    offsetX: 0,
    texturePath: LULLABY_COLLECTIONS[0].prints[0].path,
    textureRepeat: LULLABY_COLLECTIONS[0].textureRepeat || [1, 1],
    reducedMotion: false,
  });

  useEffect(() => {
    animStateRef.current.reducedMotion = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Measure section offsets once & on resize (avoids 7x getBoundingClientRect per scroll frame)
  const measureSections = useCallback(() => {
    const scrollEl = scrollContainerRef?.current;
    if (!scrollEl) return;
    const scrollRect = scrollEl.getBoundingClientRect();
    const curScrollTop = scrollEl.scrollTop;

    metricsRef.current = LULLABY_COLLECTIONS.map((_, i) => {
      const el = sectionRefs.current[i];
      if (!el) return { top: 0, height: 1 };
      const r = el.getBoundingClientRect();
      return {
        top: r.top - scrollRect.top + curScrollTop,
        height: Math.max(1, r.height),
      };
    });
  }, [scrollContainerRef]);

  useEffect(() => {
    const scrollEl = scrollContainerRef?.current;
    if (!scrollEl) return undefined;

    measureSections();
    let rafId = null;

    const updateFromScroll = () => {
      rafId = null;
      const metrics = metricsRef.current;
      if (!metrics.length) return;

      const vh = scrollEl.clientHeight || window.innerHeight || 800;
      const probeY = scrollEl.scrollTop + vh * 0.2;

      let activeIdx = 0;
      let localP = 0;

      for (let i = 0; i < metrics.length; i += 1) {
        const m = metrics[i];
        const bottom = m.top + m.height;

        if (i === 0 && probeY < m.top) {
          activeIdx = 0;
          localP = 0;
          break;
        }
        if (probeY >= m.top && probeY <= bottom) {
          activeIdx = i;
          localP = clamp01((probeY - m.top) / m.height);
          break;
        }
        if (i === metrics.length - 1 && probeY > bottom) {
          activeIdx = i;
          localP = 1;
        }
      }

      const col = LULLABY_COLLECTIONS[activeIdx];
      const state = computeCollectionCushionState({
        collectionIndex: activeIdx,
        localProgress: localP,
        printsCount: col.prints.length,
        isLastCollection: activeIdx === LULLABY_COLLECTIONS.length - 1,
        reducedMotion,
      });

      const displayCol = LULLABY_COLLECTIONS[state.displayCollectionIndex] || col;
      const displayPrint =
        displayCol.prints[state.displayPrintIndex] || displayCol.prints[0];

      animStateRef.current.activeCollectionIndex = state.displayCollectionIndex;
      animStateRef.current.rotationY = baseRotations[activeIdx] + state.rotationY;
      animStateRef.current.scale = state.scale;
      animStateRef.current.offsetX = state.offsetX;
      animStateRef.current.texturePath = displayPrint.path;
      animStateRef.current.textureRepeat =
        displayPrint.textureRepeat || displayCol.textureRepeat || [1, 1];
      animStateRef.current.reducedMotion = reducedMotion;

      if (stageRef.current && displayCol.atmosphere) {
        stageRef.current.style.backgroundColor = displayCol.atmosphere.bg;
      }
      if (editorialWrapRef.current) {
        editorialWrapRef.current.style.opacity = String(state.textOpacity);
      }

      setUiState((prev) => {
        if (
          prev.collectionIndex === state.displayCollectionIndex &&
          prev.printIndex === state.displayPrintIndex &&
          prev.phase === state.phase &&
          prev.isClosing === state.isClosing
        ) {
          return prev;
        }
        return {
          collectionIndex: state.displayCollectionIndex,
          printIndex: state.displayPrintIndex,
          phase: state.phase,
          isClosing: state.isClosing,
        };
      });
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateFromScroll);
    };

    const onResize = () => {
      measureSections();
      onScroll();
    };

    updateFromScroll();
    scrollEl.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      scrollEl.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [baseRotations, measureSections, reducedMotion, scrollContainerRef]);

  const handleJumpToCollection = useCallback((idx) => {
    const target = sectionRefs.current[idx];
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Scroll smoothly to the exact scroll offset of the previous/next print (with 180/360 flip)
  const handleStepPrint = useCallback(
    (delta) => {
      const scrollEl = scrollContainerRef?.current;
      if (!scrollEl) return;
      measureSections();

      const curCol = uiState.collectionIndex;
      const curPrint = uiState.printIndex;
      const totalInCur = LULLABY_COLLECTIONS[curCol].prints.length;

      let targetCol = curCol;
      let targetPrint = curPrint + delta;

      if (targetPrint >= totalInCur) {
        if (curCol < LULLABY_COLLECTIONS.length - 1) {
          targetCol = curCol + 1;
          targetPrint = 0;
        } else {
          // Scroll to closing presentation
          const closingEl = document.getElementById('lullaby-closing');
          closingEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      } else if (targetPrint < 0) {
        if (curCol > 0) {
          targetCol = curCol - 1;
          targetPrint = LULLABY_COLLECTIONS[targetCol].prints.length - 1;
        } else {
          return;
        }
      }

      const m = metricsRef.current[targetCol];
      if (!m) return;
      const vh = scrollEl.clientHeight || window.innerHeight || 800;
      const count = LULLABY_COLLECTIONS[targetCol].prints.length;
      const exploreEnd = 0.76;
      // Land squarely in the plateau of targetPrint
      const segCenter = ((targetPrint + 0.22) / count) * exploreEnd;
      const targetScrollTop = Math.max(0, m.top + segCenter * m.height - vh * 0.2);

      scrollEl.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
    },
    [measureSections, scrollContainerRef, uiState.collectionIndex, uiState.printIndex]
  );

  const activeCollection =
    LULLABY_COLLECTIONS[uiState.collectionIndex] || LULLABY_COLLECTIONS[0];

  const canGoPrev = !(uiState.collectionIndex === 0 && uiState.printIndex === 0);
  const canGoNext = !(
    uiState.collectionIndex === LULLABY_COLLECTIONS.length - 1 &&
    uiState.printIndex === activeCollection.prints.length - 1 &&
    uiState.isClosing
  );

  return (
    <div ref={exhibitionRef} id="lullaby-collection" className="lullaby-exhibition">
      {/* Sticky Full-Viewport Two-Column 3D Exhibition Stage */}
      <div
        ref={stageRef}
        className="lullaby-exhibition__stage"
        style={{ backgroundColor: activeCollection.atmosphere.bg }}
      >
        <div className="lullaby-exhibition__grid">
          <div ref={editorialWrapRef} className="lullaby-exhibition__left">
            <EditorialCollectionText
              collection={activeCollection}
              printIndex={uiState.printIndex}
              textOpacity={1}
              isTransitioning={uiState.phase === 'transition'}
            />

            <CollectionTransition
              visible={uiState.phase === 'transition'}
              fromNum={activeCollection.num}
              toNum={String(
                Math.min(LULLABY_COLLECTIONS.length, uiState.collectionIndex + 2)
              ).padStart(2, '0')}
              isFinal={uiState.isClosing}
            />
          </div>

          <div className="lullaby-exhibition__right">
            <Cushion3DViewer
              animStateRef={animStateRef}
              onPrevPrint={() => handleStepPrint(-1)}
              onNextPrint={() => handleStepPrint(1)}
              canGoPrev={canGoPrev}
              canGoNext={canGoNext}
            />
          </div>
        </div>

        <nav className="lullaby-chapters" aria-label="Lullaby Seven Collections">
          {LULLABY_COLLECTIONS.map((col, idx) => (
            <button
              key={col.id}
              type="button"
              className={`lullaby-chapters__dot ${
                uiState.collectionIndex === idx ? 'is-active' : ''
              }`}
              onClick={() => handleJumpToCollection(idx)}
              aria-label={`Jump to Collection ${col.num}: ${col.title}`}
              title={`${col.num} — ${col.title}`}
            >
              <span>{col.num}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="lullaby-exhibition__tracks">
        {LULLABY_COLLECTIONS.map((col, idx) => (
          <CollectionSection
            key={col.id}
            ref={(el) => {
              sectionRefs.current[idx] = el;
            }}
            collection={col}
          />
        ))}
      </div>

      <section id="lullaby-closing" className="lullaby-closing" aria-label="Lullaby Closing">
        <p className="lullaby-closing__eyebrow">SEVEN COLLECTIONS · THIRTY-SIX PRINTS</p>
        <h2 className="lullaby-closing__title">LULLABY</h2>
        <p className="lullaby-closing__script">Where Dreams Bloom.</p>
        <p className="lullaby-closing__body">
          Each print was conceived as a quiet textile story — painted by hand, woven in
          memory, and shaped for moments of stillness.
        </p>
        <div className="lullaby-closing__actions">
          <button
            type="button"
            className="lullaby-closing__btn"
            onClick={() => handleJumpToCollection(0)}
          >
            Revisit Collection 01 ↑
          </button>
          <button
            type="button"
            className="lullaby-closing__btn is-primary"
            onClick={onExit}
          >
            ← Return to Exhibition Hallway
          </button>
        </div>
      </section>
    </div>
  );
};

export default LullabyCollectionExperience;
