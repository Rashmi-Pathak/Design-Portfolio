import { GULABI_HERO_VIDEO } from './gulabiAssets';

/**
 * FinalArtwork — Section Four: "The Final Reveal"
 * Returns to the finished lehenga silhouette to complete the narrative:
 * The garment -> The making -> The individual motifs -> The finished artwork.
 */
const FinalArtwork = ({ onRevisitTop }) => {
  return (
    <section id="gs-finale" className="gs-finale">
      <div className="gs-finale__media-wrap">
        <video
          className="gs-finale__video"
          src={GULABI_HERO_VIDEO}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
        />
        <div className="gs-finale__vignette" aria-hidden="true" />
      </div>

      <div className="gs-finale__content">
        <p className="gs-eyebrow">04 — THE FINISHED ARTWORK</p>
        <h2 className="gs-finale__title">A DREAM, BROUGHT TO LIFE</h2>
        <p className="gs-italic-sub">Gulabi Sheher</p>
        <p className="gs-body gs-finale__copy">
          An expression of textile, craftsmanship and imagination, brought together in one complete
          silhouette.
        </p>

        <button type="button" className="gs-pill-btn gs-pill-btn--gold" onClick={onRevisitTop}>
          REVISIT THE COLLECTION ↑
        </button>
      </div>
    </section>
  );
};

export default FinalArtwork;
