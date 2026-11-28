import { LULLABY_COLLECTION_PLATES, LULLABY_PALETTE } from './lullabyData';

/**
 * LullabyCollectionSection
 * Editorial textile exhibition section that the final hero frame gently fades into.
 * Showcases the Lullaby palette and original collection plates.
 */
const LullabyCollectionSection = ({ onSelectPlate }) => (
  <section
    id="lullaby-collection"
    className="lullaby-collection"
    aria-labelledby="lullaby-collection-heading"
  >
    <div className="lullaby-collection__inner">
      <header className="lullaby-collection__header">
        <p className="lullaby-collection__eyebrow">THE COLLECTION · TEXTILE STUDIES</p>
        <h2 id="lullaby-collection-heading" className="lullaby-collection__title">
          Where Dreams <span className="is-script">Bloom</span>
        </h2>
        <p className="lullaby-collection__lead">
          A tender botanical world of wildflowers, sleepy meadows, flowering branches, and
          hand-illustrated cushions — crafted in warm ivory, muted blush, soft rose, and
          sunlit gold.
        </p>

        <div className="lullaby-palette" aria-label="Lullaby Colour Palette">
          {LULLABY_PALETTE.map((swatch) => (
            <div key={swatch.name} className="lullaby-palette__item">
              <span
                className="lullaby-palette__dot"
                style={{ backgroundColor: swatch.hex }}
                aria-hidden="true"
              />
              <span className="lullaby-palette__name">{swatch.name}</span>
            </div>
          ))}
        </div>
      </header>

      <div className="lullaby-plates">
        {LULLABY_COLLECTION_PLATES.map((plate, idx) => (
          <button
            key={plate.id}
            type="button"
            className={`lullaby-plate ${idx < 2 ? 'is-featured' : ''}`}
            onClick={() => onSelectPlate?.(plate)}
            aria-label={`Inspect ${plate.title}`}
          >
            <span className="lullaby-plate__frame">
              <img src={plate.src} alt={plate.title} loading="lazy" />
            </span>
            <span className="lullaby-plate__meta">
              <strong>{plate.title}</strong>
              <span>{plate.caption}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  </section>
);

export default LullabyCollectionSection;
