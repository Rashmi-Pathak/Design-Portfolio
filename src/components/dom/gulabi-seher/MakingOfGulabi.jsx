import { useEffect, useMemo, useState } from 'react';
import { Gallery } from '../../custom/blocks/GalleryBlock';
import { GULABI_PROCESS_IMAGES } from './gulabiAssets';

/**
 * MakingOfGulabi — Section Two: "The Threads Behind the Dream"
 * Uses the exact same 3D Video Sphere (`Gallery variant="video-sphere"`)
 * as Beyond Red's hero section, showcasing all 23 making-process photographs.
 */
const MakingOfGulabi = ({ onOpenLightbox }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [sphereConfig, setSphereConfig] = useState({
    radius: 310,
    itemWidth: 128,
    itemHeight: 172,
    blurStrength: 12,
  });

  useEffect(() => {
    const updateSphere = () => {
      const w = window.innerWidth;
      if (w < 540) {
        setSphereConfig({ radius: 155, itemWidth: 76, itemHeight: 104, blurStrength: 4 });
      } else if (w < 900) {
        setSphereConfig({ radius: 220, itemWidth: 98, itemHeight: 132, blurStrength: 6 });
      } else {
        setSphereConfig({ radius: 310, itemWidth: 128, itemHeight: 172, blurStrength: 12 });
      }
    };
    updateSphere();
    window.addEventListener('resize', updateSphere);
    return () => window.removeEventListener('resize', updateSphere);
  }, []);

  const sphereItems = useMemo(
    () =>
      GULABI_PROCESS_IMAGES.map((item) => ({
        id: item.id,
        type: 'image',
        src: item.src,
        title: item.title,
      })),
    []
  );

  const activeItem = GULABI_PROCESS_IMAGES[selectedIdx] || GULABI_PROCESS_IMAGES[0];
  const total = GULABI_PROCESS_IMAGES.length;

  return (
    <section id="gs-making" className="gs-making">
      <header className="gs-making__header">
        <p className="gs-eyebrow">02 — THE MAKING</p>
        <h2 className="gs-heading">Behind Every Thread</h2>
        <p className="gs-italic-sub">
          A quiet celebration of patience, craft and imagination.
        </p>
        <p className="gs-body">
          From the first embroidered motif to the final silhouette, discover the intricate journey
          behind Gulabi Sheher.
        </p>
      </header>

      {/* Beyond Red Video Sphere showcasing all 23 making photographs */}
      <div className="gs-making__sphere-wrap">
        <Gallery
          variant="video-sphere"
          sphereItems={sphereItems}
          radius={sphereConfig.radius}
          itemCount={23}
          autoRotateSpeed={0.0015}
          itemWidth={sphereConfig.itemWidth}
          itemHeight={sphereConfig.itemHeight}
          blurStrength={sphereConfig.blurStrength}
          enablePopup={false}
          cardBorderColor="rgba(216, 189, 145, 0.45)"
          onCardClick={(item) => {
            const idx = GULABI_PROCESS_IMAGES.findIndex((p) => p.id === item.id);
            const resolved = idx >= 0 ? idx : 0;
            setSelectedIdx(resolved);
            onOpenLightbox(GULABI_PROCESS_IMAGES, resolved);
          }}
        />
      </div>

      <div className="gs-making__controls">
        <button
          type="button"
          className="gs-pill-btn"
          onClick={() => setSelectedIdx((selectedIdx - 1 + total) % total)}
        >
          ← Prev
        </button>

        <div className="gs-making__status">
          <span className="gs-making__counter">
            {String(selectedIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <span className="gs-making__caption">{activeItem.caption}</span>
        </div>

        <button
          type="button"
          className="gs-pill-btn"
          onClick={() => setSelectedIdx((selectedIdx + 1) % total)}
        >
          Next →
        </button>

        <button
          type="button"
          className="gs-pill-btn gs-pill-btn--gold"
          onClick={() => onOpenLightbox(GULABI_PROCESS_IMAGES, selectedIdx)}
        >
          Inspect Detail ↗
        </button>
      </div>
    </section>
  );
};

export default MakingOfGulabi;
