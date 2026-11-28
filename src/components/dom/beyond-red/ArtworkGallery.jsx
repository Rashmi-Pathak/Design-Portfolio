import { CONTEXT_BOARDS } from './beyondRedData';

/**
 * ArtworkGallery — Section 05 ("The Artwork in Context")
 * Polaroid-style off-white framed presentation of the original boards
 * showing the arc from inspiration and painting to textile development.
 */
const ArtworkGallery = ({ onOpenLightbox }) => (
  <section id="br-context" className="br-section br-context" aria-labelledby="br-context-heading">
    <div className="br-container">
      <header className="br-section__header br-section__header--centered">
        <p className="br-eyebrow">05 — The Artwork</p>
        <h2 id="br-context-heading" className="br-section__title">
          BEYOND THE <span className="is-gold">CANVAS</span>
        </h2>
        <p className="br-section__subtitle">
          Original presentation boards — inspiration, painting, textile development &amp; final print.
        </p>
      </header>

      <div className="br-polaroid-grid">
        {CONTEXT_BOARDS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className="br-polaroid"
            style={{ '--br-tilt': `${item.tilt}deg` }}
            onClick={() => onOpenLightbox?.(CONTEXT_BOARDS, idx)}
            aria-label={`Inspect ${item.title}`}
          >
            <span className="br-polaroid__frame">
              <img src={item.src} alt={item.title} loading="lazy" />
            </span>
            <span className="br-polaroid__meta">
              <span className="br-polaroid__title">{item.title}</span>
              <span className="br-polaroid__cap">{item.caption}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  </section>
);

export default ArtworkGallery;
