import PrintProgressIndicator from './PrintProgressIndicator';

/**
 * EditorialCollectionText
 * Left-column museum typography displaying collection number, title,
 * poetic description, current print caption, and scroll guidance.
 */
const EditorialCollectionText = ({
  collection,
  printIndex,
  textOpacity,
  isTransitioning,
}) => {
  if (!collection) return null;
  const currentPrint = collection.prints[printIndex] || collection.prints[0];

  return (
    <div
      className={`lullaby-editorial ${isTransitioning ? 'is-transitioning' : ''}`}
      style={{
        opacity: textOpacity,
        color: collection.atmosphere?.ink || '#2A211D',
      }}
    >
      <p className="lullaby-editorial__eyebrow">
        COLLECTION {collection.num} · LULLABY EXHIBITION
      </p>

      <h2 className="lullaby-editorial__title">{collection.title}</h2>
      <p
        className="lullaby-editorial__script"
        style={{ color: collection.atmosphere?.accent || '#C98C92' }}
      >
        {collection.italicSubtitle}
      </p>

      <p className="lullaby-editorial__desc">{collection.description}</p>

      <div className="lullaby-editorial__print-meta">
        <PrintProgressIndicator
          current={printIndex}
          total={collection.prints.length}
          accentColor={collection.atmosphere?.accent}
        />

        {currentPrint && (
          <div key={currentPrint.id} className="lullaby-editorial__print-copy">
            <strong className="lullaby-editorial__print-name">{currentPrint.label}</strong>
            <span className="lullaby-editorial__print-caption">{currentPrint.caption}</span>
          </div>
        )}
      </div>

      <p className="lullaby-editorial__hint">
        Scroll to flip the cushion &amp; explore each colourway ↓
      </p>
    </div>
  );
};

export default EditorialCollectionText;
