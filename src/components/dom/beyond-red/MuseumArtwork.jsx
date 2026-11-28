/**
 * MuseumArtwork
 * Individual suspended museum canvas with dual vertical suspension wires,
 * overhead directional spotlight, subtle canvas edge depth, and museum plaque.
 */
const MuseumArtwork = ({ artwork, onInspect }) => (
  <article
    className={`br-museum-piece ${artwork.depthClass || 'is-mid'} wire-${artwork.wireLength || 'medium'}`}
  >
    {/* Overhead track spotlight */}
    <div className="br-museum-piece__spotlight" aria-hidden="true">
      <span className="br-museum-piece__fixture" />
      <span className="br-museum-piece__beam" />
    </div>

    {/* Dual thin vertical suspension wires */}
    <div className="br-museum-piece__wires" aria-hidden="true">
      <span className="br-museum-piece__wire br-museum-piece__wire--left" />
      <span className="br-museum-piece__wire br-museum-piece__wire--right" />
    </div>

    {/* Suspended physical canvas */}
    <button
      type="button"
      className="br-museum-piece__canvas"
      onClick={onInspect}
      aria-label={`Inspect Artwork ${artwork.num}: ${artwork.title}`}
    >
      <span className="br-museum-piece__surface">
        <img src={artwork.src} alt={artwork.title} loading="lazy" />
      </span>
    </button>

    {/* Museum-style information plaque (also clickable to open enlarged view) */}
    <button
      type="button"
      className="br-museum-piece__plaque"
      onClick={onInspect}
      aria-label={`Read and inspect Artwork ${artwork.num}: ${artwork.title}`}
    >
      <div className="br-museum-piece__plaque-head">
        <span className="br-museum-piece__num">ARTWORK {artwork.num}</span>
        {artwork.medium && <span className="br-museum-piece__medium">{artwork.medium}</span>}
      </div>
      <h3 className="br-museum-piece__title">{artwork.title}</h3>
      <p className="br-museum-piece__desc">{artwork.description}</p>
    </button>
  </article>
);

export default MuseumArtwork;
