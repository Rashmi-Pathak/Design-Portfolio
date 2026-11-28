import HorizontalDragCarousel from './HorizontalDragCarousel';
import { MOTIF_ITEMS } from './neelaCircusData';

/**
 * MotifGallery — Section 3
 * Pinned sketchbook arrangement of actual isolated motif fragments connected by
 * a delicate dashed indigo thread inside a horizontal drag carousel.
 */
const MotifGallery = ({ onOpenLightbox }) => {
  return (
    <section
      id="neela-motifs"
      className="nc-section nc-motifs"
      aria-labelledby="nc-motifs-heading"
    >
      <header className="nc-section__header">
        <p className="nc-eyebrow">Section 03 · Pinned Sketchbook</p>
        <h2 id="nc-motifs-heading" className="nc-section__title">
          THE LITTLE DETAILS
        </h2>
        <p className="nc-section__subtitle">
          Motifs, fragments and visual elements.
        </p>
      </header>

      <div className="nc-motifs__stage">
        {/* Delicate sketchbook dashed connecting line behind pinned motifs */}
        <svg
          className="nc-motifs__thread"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 20 96 C 170 36, 300 148, 460 88 S 740 34, 900 98 S 1080 140, 1185 72"
            fill="none"
            stroke="#536C98"
            strokeWidth="1.25"
            strokeDasharray="5 6"
            opacity="0.38"
          />
        </svg>

        <HorizontalDragCarousel
          ariaLabel="Motif exploration carousel"
          className="nc-motifs__carousel"
          stepPx={320}
        >
          {MOTIF_ITEMS.map((motif, idx) => (
            <button
              key={motif.id}
              type="button"
              className={`nc-polaroid nc-motif-card nc-motif-card--${motif.size} ${
                idx % 2 === 1 ? 'is-staggered' : ''
              }`}
              style={{ '--tilt': `${motif.tilt}deg` }}
              onClick={() => onOpenLightbox?.(MOTIF_ITEMS, idx)}
              aria-label={`Inspect motif: ${motif.title}`}
            >
              <span className="nc-motif-card__pin" aria-hidden="true" />
              <span className="nc-polaroid__frame">
                <img
                  src={motif.src}
                  alt={motif.alt}
                  loading="lazy"
                  width="600"
                  height="600"
                  className="nc-polaroid__img"
                />
              </span>
              <span className="nc-motif-card__meta">
                <span className="nc-motif-card__name">{motif.title}</span>
                <span className="nc-motif-card__note">{motif.note}</span>
              </span>
            </button>
          ))}
        </HorizontalDragCarousel>
      </div>
    </section>
  );
};

export default MotifGallery;
